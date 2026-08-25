# ============================================================
# open_task.ps1 — 一键开卡（任务卡系统增强 v1 · 框架版·路径自适应）
# 适用: 任何新任务开卡（规则1 三步：建夹→复制母版→写任务卡）
# 验证状态: 框架内置
# 原理: 建 07-项目\<任务名>-<领域>\ → 复制母版 → 填基础字段
#       → 注入「前置三查记录」字段 → 状态=草稿
# 路径自适应: 通过 $PSScriptRoot 向上定位 <TOOLS_ROOT>，无需硬编码
# 用法:
#   powershell -ExecutionPolicy Bypass -File open_task.ps1 -TaskName "xxx" [-Domain "领域"]
# ============================================================
param(
    [Parameter(Mandatory=$true)][string]$TaskName,
    [string]$Domain = ""
)

$ErrorActionPreference = "Stop"

# 定位 <TOOLS_ROOT>：本脚本位于 <TOOLS_ROOT>\06-辅助脚本\09-任务系统增强\
$EnhanceDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$Scripts06  = Split-Path -Parent $EnhanceDir
$Root       = Split-Path -Parent $Scripts06
$CardSysDir = Join-Path $Scripts06 "00-任务卡系统"
$TemplatePath = Join-Path $CardSysDir "模板-任务卡-空白.md"

# 1) 任务夹名
$dirName = if ($Domain) { "$TaskName-$Domain" } else { $TaskName }
$projDir = Join-Path $Root "07-项目\$dirName"
if (Test-Path $projDir) { Write-Host "!! 已存在: $projDir (是否复测? 请人工确认)" }
New-Item -ItemType Directory -Force -Path $projDir | Out-Null

# 2) 复制母版
$cardPath = Join-Path $projDir "任务卡-$dirName.md"
if (-not (Test-Path $TemplatePath)) { throw "母版不存在: $TemplatePath" }
Copy-Item -Path $TemplatePath -Destination $cardPath -Force

# 3) 填基础字段
$content = [System.IO.File]::ReadAllText($cardPath, [System.Text.Encoding]::UTF8)
$date = Get-Date -Format "yyyy-MM-dd"
$content = $content.Replace("<一句话说明这个任务>", $TaskName)
$content = $content.Replace("<YYYY-MM-DD>", $date)
if ($content -match "状态:\s*\[") {
    $content = $content -replace "(状态:\s*)\[[^\]]*\]", '$1草稿'
}

# 4) 注入「前置三查记录」——仅当母版未含该段
if ($content -notmatch "# ---------- 前置三查记录") {
    $tri = [System.String]::Join("`r`n", @(
        "# ---------- 前置三查记录 (规则7 · 硬性 · 定型前必填) ----------",
        "前置三查记录:        # 动工前三查，缺一不可；填命中内容或`"无`"",
        "  三查1-06脚本:      <查 06-辅助脚本\索引.md 结果; 命中=脚本名, 未命中=无现成复用>",
        "  三查2-技能路由:    <查 09-技能库\00-路由\技能路由.md; 命中=加载技能名>",
        "  三查3-知识库:      <跑 rag_build_v2.py query `<关键手法>` --top 3 或查 08-知识库\ 速查; 库为空=待沉淀>",
        ""
    ))
    $marker = "# ---------- 复用计划"
    if ($content.Contains($marker)) {
        $content = $content.Replace($marker, $tri + $marker)
    } else {
        $content = $content + "`r`n" + $tri
    }
    Write-Host "[note] 已注入前置三查记录段"
} else {
    Write-Host "[note] 模板已含前置三查记录段, 跳过注入"
}

# 5) 写入（UTF-8 带 BOM，PS5.1 中文兼容）
[System.IO.File]::WriteAllText($cardPath, $content, (New-Object System.Text.UTF8Encoding $true))

Write-Host "=============================================="
Write-Host "[OK] 开卡完成"
Write-Host "  工具根: $Root"
Write-Host "  项目夹: $projDir"
Write-Host "  任务卡: $cardPath  (状态=草稿)"
Write-Host "=============================================="
Write-Host "下一步:"
Write-Host "  1) 用户补全: 目标/范围/工具集/阶段/交付"
Write-Host "  2) 助手自动补全: 行动路线"
Write-Host "  3) 必填「前置三查记录」(规则7 硬性)"
Write-Host "  4) 跑 task_flow_check.ps1 校验 → 通过后才可「定型」"
