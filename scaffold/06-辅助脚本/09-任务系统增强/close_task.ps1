# ============================================================
# close_task.ps1 — 收尾检查（任务卡系统增强 · 框架版）
# 适用: 任务结束时，置「已完成」之前的检查
# 验证状态: 框架内置
# 检查项:
#   ① 案例卡回填 — 任务夹是否有新案例卡 / 任务卡写明"无新知识"
#   ② 06 沉淀评估 — 列任务夹脚本 → 泛用性×验证打分建议（判断留给助手）
#   ③ 断链确认   — 任务卡内引用 06/08/09 的路径是否存在（软性）
#   ④ RAG 重建   — 若知识库 06-工具 有检索脚本则必须重建（硬门禁, -SkipRAG 可跳过仅测试）
# 用法:
#   powershell -ExecutionPolicy Bypass -File close_task.ps1 -ProjectPath <07-项目\x>
#        [-CardPath <任务卡路径>] [-SkipRAG]
# 退出码: 0=检查通过(可置已完成) / 1=有硬门禁未过(禁止置已完成)
# ============================================================
param(
    [Parameter(Mandatory=$true)][string]$ProjectPath,
    [string]$CardPath = "",
    [switch]$SkipRAG
)

$ErrorActionPreference = "Continue"
# 定位 <TOOLS_ROOT>：本脚本位于 <TOOLS_ROOT>\06-辅助脚本\09-任务系统增强\
$EnhanceDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$Scripts06  = Split-Path -Parent $EnhanceDir
$Root       = Split-Path -Parent $Scripts06
$kbRoot     = Join-Path $Root "08-知识库"

$blockers = @()   # 硬门禁违反项
$warnings = @()   # 软提示项

Write-Host "==== 收尾检查 [$ProjectPath] ===="

# ---- ① 案例卡回填 ----
Write-Host "`n[1/4] 案例卡回填检查"
$caseExists = (Get-ChildItem $ProjectPath -Recurse -Filter "*.md" -ErrorAction SilentlyContinue | Where-Object { $_.Name -match "案例|结论|复盘" }).Count -gt 0
if (-not $caseExists) {
    Write-Host "  !! 未见案例卡/结论文件 → 若本轮有新知识, 需补 08-知识库\04-案例库\ 案例卡"
    $warnings += "未见案例卡（若任务无新知识可忽略）"
} else {
    Write-Host "  [OK] 发现案例/结论文件"
}

# ---- ② 06 沉淀评估（产出建议，不决策）----
Write-Host "`n[2/4] 脚本沉淀评估"
$scripts = Get-ChildItem $ProjectPath -Recurse -Include *.py,*.ps1 -ErrorAction SilentlyContinue
if ($scripts.Count -eq 0) {
    Write-Host "  [OK] 无脚本, 无需评估"
} else {
    Write-Host "  发现 $($scripts.Count) 个脚本, 按「泛用性×验证程度」评估:"
    foreach ($s in $scripts) {
        Write-Host "    - $($s.Name) (建议: 助手判断是否提炼 06)"
    }
    $warnings += "存在脚本需助手评估 06 沉淀"
}

# ---- ③ 断链确认（软性）----
Write-Host "`n[3/4] 断链确认(软性)"
if ($CardPath -and (Test-Path $CardPath)) {
    $txt = [System.IO.File]::ReadAllText($CardPath, [System.Text.Encoding]::UTF8)
    $links = [regex]::Matches($txt, '(?:06-辅助脚本|08-知识库|09-技能库)\\[\u4e00-\u9fff\w\-（）()\s、.：]+?\.(?:md|ps1|py)')
    $broken = @()
    foreach ($m in $links) {
        $v = $m.Value.TrimEnd('。，、')
        if ($v -match '\*|待建|未入列|待沉淀') { continue }
        $path = Join-Path $Root $v
        if (-not (Test-Path $path)) { $broken += $v }
    }
    if ($broken.Count -eq 0) {
        Write-Host "  [OK] 断链 = 0"
    } else {
        Write-Host "  !! 断链 $($broken.Count) 处:"
        $broken | ForEach-Object { Write-Host "    - $_" }
        $warnings += "任务卡存在断链引用(软性, 建议修正)"
    }
} else {
    Write-Host "  [SKIP] 未提供任务卡路径, 跳过断链确认"
}

# ---- ④ RAG 重建（硬门禁 · 框架版）----
Write-Host "`n[4/4] 知识库检索重建(硬门禁)"
$ragTools = Get-ChildItem (Join-Path $kbRoot "06-工具") -Filter "*.py" -ErrorAction SilentlyContinue
if ($ragTools.Count -eq 0) {
    Write-Host "  [OK] 未装配检索工具（无脚本，跳过硬门禁）"
} elseif ($SkipRAG) {
    Write-Host "  [SKIP] -SkipRAG 指定, 跳过重建(仅测试用)"
    $blockers += "RAG 未重建(-SkipRAG, 正式收尾不可跳过)"
} else {
    $tool = $ragTools[0]
    Write-Host "  发现检索工具: $($tool.Name)，正在重建索引…"
    Push-Location (Split-Path $tool.FullName)
    try {
        & python $tool.FullName build 2>&1 | Select-Object -Last 2 | ForEach-Object { Write-Host "  " $_ }
        if ($LASTEXITCODE -eq 0) {
            Write-Host "  [OK] RAG 索引已重建"
        } else {
            $blockers += "RAG 重建失败（python 退出码 $LASTEXITCODE）"
        }
    } catch {
        $blockers += "RAG 重建异常: $($_.Exception.Message)"
    }
    Pop-Location
}

# ---- 汇总 ----
Write-Host "`n=============================================="
if ($blockers.Count -eq 0) {
    Write-Host "[PASS] 收尾检查通过 → 可置任务卡「已完成」"
    if ($warnings.Count -gt 0) { Write-Host "  软提示(不影响完成):"; $warnings | ForEach-Object { Write-Host "    - $_" } }
    exit 0
} else {
    Write-Host "[BLOCK] 硬门禁未过, 禁止置「已完成」:"
    $blockers | ForEach-Object { Write-Host "    - $_" }
    exit 1
}
