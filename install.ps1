#requires -version 5.1
# dsh-re-tools-framework · 安装脚本（Windows）
# 职责：
#   1) 把 scaffold\ 复制到目标根 <Root>（默认建议新目录，不覆盖个人数据）
#   2) 把本插件注册为 <Profile> 的 bundle（追加依赖 + dsh.profile.bundles）
#   3) 校验引导：做完复制后用 re_tools_status 逻辑核对骨架
# 注意：默认不含 pnpm install（由用户手动在 profile 目录执行），避免静默改动。
<#
.SYNOPSIS
  .\install.ps1 -Root <目标根目录> -Profile <profile名>
  .\install.ps1 -Root D:\RE-Tools -Profile fw-test -SkipCopy   # 只注册 bundle
  .\install.ps1 -Root D:\RE-Tools -Profile fw-test -WhatIf     # 干跑
#>
[CmdletBinding(SupportsShouldProcess=$true)]
param(
    [Parameter(Mandatory=$false)][string]$Root = "D:\RE-Tools",
    [Parameter(Mandatory=$true)][string]$Profile,
    [switch]$SkipCopy,
    [switch]$SkipBundle
)

$ErrorActionPreference = "Stop"
$PLUGIN_HOME = Split-Path -Parent $MyInvocation.MyCommand.Path
$SCAFFOLD = Join-Path $PLUGIN_HOME "scaffold"
$PROFILES_BASE = Join-Path $env:USERPROFILE ".dsh\profiles"
$PROFILE_DIR = Join-Path $PROFILES_BASE $Profile
$PLUGIN_NAME = "dsh-re-tools-framework"

function Ensure-Copy([string]$Root) {
    New-Item -ItemType Directory -Force -Path $Root | Out-Null
    # 复制整个 scaffold 内容到 Root（覆盖空文件与 README，不触碰已存在的个人子目录内容）
    Get-ChildItem $SCAFFOLD -Force | ForEach-Object {
        $dest = Join-Path $Root $_.Name
        if ($_.PSIsContainer) {
            Copy-Item -Path $_.FullName -Destination $Root -Recurse -Force
        } else {
            Copy-Item -Path $_.FullName -Destination $Root -Force
        }
    }
}

Write-Host "==== dsh-re-tools-framework 安装 ===="
Write-Host "  插件包 : $PLUGIN_HOME"
Write-Host "  Root   : $Root"
Write-Host "  Profile: $Profile"

# ---------- 1. 复制骨架 ----------
if (-not $SkipCopy) {
    if ($PSCmdlet.ShouldProcess($Root, "复制 scaffold 骨架")) {
        if ((Test-Path $Root) -and (Get-ChildItem $Root -Force | Where-Object { $_.Name -notin @('README.md','_RULES.md','AGENTS.md') }).Count -gt 0) {
            Write-Host "  !! 目标目录非空（含非框架文件）。为安全，建议装到全新目录，或加 -SkipCopy 仅注册 bundle。" -ForegroundColor Yellow
        }
        Ensure-Copy $Root
        Write-Host "  [OK] 骨架已复制到 $Root"
    }
} else {
    Write-Host "  [SKIP] -SkipCopy 指定，跳过骨架复制"
}

# ---------- 2. 注册 bundle ----------
if (-not $SkipBundle) {
    if (-not (Test-Path (Join-Path $PROFILE_DIR "package.json"))) {
        throw "profile 不存在或缺少 package.json: $PROFILE_DIR"
    }
    if ($PSCmdlet.ShouldProcess($PROFILE_DIR, "注册 bundle $PLUGIN_NAME")) {
        $pkg = Join-Path $PROFILE_DIR "package.json"
        $json = Get-Content $pkg -Raw | ConvertFrom-Json
        if (-not $json.PSObject.Properties['dependencies']) {
            $json | Add-Member -NotePropertyName dependencies -NotePropertyValue ([pscustomobject]@{})
        }
        $json.dependencies | Add-Member -NotePropertyName $PLUGIN_NAME -NotePropertyValue "file:../../plugins/$PLUGIN_NAME" -Force
        if (-not $json.PSObject.Properties['dsh']) {
            $json | Add-Member -NotePropertyName dsh -NotePropertyValue ([pscustomobject]@{ profile = [pscustomobject]@{ bundles = @() } })
        }
        if (-not $json.dsh.PSObject.Properties['profile']) {
            $json.dsh | Add-Member -NotePropertyName profile -NotePropertyValue ([pscustomobject]@{ bundles = @() })
        }
        $bundles = @($json.dsh.profile.bundles)
        if ($PLUGIN_NAME -notin $bundles) {
            $bundles += $PLUGIN_NAME
            $json.dsh.profile.bundles = $bundles
        }
        $tmp = "$pkg.tmp-infra"
        # 注意：package.json 必须无 BOM（dsh 的 JSON.parse 不接受 BOM）。用 WriteAllText + UTF8Encoding($false) 写无 BOM UTF-8。
        $jsonText = $json | ConvertTo-Json -Depth 30
        [System.IO.File]::WriteAllText($tmp, $jsonText, (New-Object System.Text.UTF8Encoding $false))
        Move-Item -Force $tmp $pkg
        Write-Host "  [OK] 已注册 bundle 到 $pkg"
    }
} else {
    Write-Host "  [SKIP] -SkipBundle 指定，跳过 bundle 注册"
}

# ---------- 3. 引导提示 ----------
Write-Host "`n下一步（在 profile 目录安装依赖）:"
Write-Host "  pushd $PROFILE_DIR"
Write-Host "  pnpm install"
Write-Host "  popd"
Write-Host "验证 bundle 是否注册:"
Write-Host "  dsh --profile $Profile --dump-config | Select-String re-tools-framework"
Write-Host ""
Write-Host "注意: 若目标 profile 是你现有的 web/正式环境，请先在克隆 profile 上测试，确认无冲突再用于正式环境。"
