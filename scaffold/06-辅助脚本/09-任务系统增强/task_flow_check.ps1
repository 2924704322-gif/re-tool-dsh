# ============================================================
# task_flow_check.ps1 — 任务卡健康检查（规则7 硬性门禁 · 框架版）
# 适用: 定型前 / 执行中阶段回填后 校验任务卡完整性
# 验证状态: 框架内置
# 用法:
#   powershell -ExecutionPolicy Bypass -File task_flow_check.ps1 -CardPath <任务卡路径>
#   校验通过(exit 0) 才允许「定型」；失败(exit 1) 列出缺失项
# ============================================================
param(
    [Parameter(Mandatory=$true)][string]$CardPath
)

$ErrorActionPreference = "Stop"
if (-not (Test-Path $CardPath)) { Write-Host "[FAIL] 任务卡不存在: $CardPath"; exit 1 }
$c = [System.IO.File]::ReadAllText($CardPath, [System.Text.Encoding]::UTF8)

$required = @(
    @{Key="任务名:|任务名\s*:"; Label="任务名"},
    @{Key="任务类型:"; Label="任务类型"},
    @{Key="目标:"; Label="目标"},
    @{Key="行动路线:"; Label="行动路线"},
    @{Key="复用计划:"; Label="复用计划"},
    @{Key="前置三查记录:"; Label="前置三查记录(规则7硬性)"},
    @{Key="交付物清单:"; Label="交付物清单"},
    @{Key="验收标准:"; Label="验收标准"},
    @{Key="可复用沉淀:"; Label="可复用沉淀"}
)

$missing = @()
foreach ($r in $required) {
    if ($c -notmatch $r.Key) { $missing += $r.Label }
}

# 前置三查内容深检：占位未填 = 仍含 "<查" 占位 或 行尾空白
if ($c -match "三查1-06脚本:\s*<查|三查1-06脚本:\s*$") { $missing += "三查1-06脚本(未填实际内容)" }
if ($c -match "三查2-技能路由:\s*<|三查2-技能路由:\s*$") { $missing += "三查2-技能路由(未填实际内容)" }
if ($c -match "三查3-知识库:\s*<|三查3-知识库:\s*$") { $missing += "三查3-知识库(未填实际内容)" }

if ($missing.Count -eq 0) {
    Write-Host "[PASS] 任务卡完整, 可定型 ← 回复「定型」开始执行"
    exit 0
} else {
    Write-Host "[FAIL] 任务卡缺失/未填以下项 (硬性, 补齐后才能定型):"
    $missing | ForEach-Object { Write-Host "   - $_" }
    exit 1
}
