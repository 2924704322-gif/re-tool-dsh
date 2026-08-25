#requires -version 5.1
# dsh-re-tools-framework · 卸载脚本（Windows）
# 职责：把本插件从 <Profile> 的 bundle 列表中移除（可选删除依赖条目）。
<#
.SYNOPSIS
  .\uninstall.ps1 -Profile <profile名>
  .\uninstall.ps1 -Profile fw-test -AlsoDropDependency
#>
[CmdletBinding(SupportsShouldProcess=$true)]
param(
    [Parameter(Mandatory=$true)][string]$Profile,
    [switch]$AlsoDropDependency
)

$ErrorActionPreference = "Stop"
$PROFILE_DIR = Join-Path $env:USERPROFILE ".dsh\profiles\$Profile"
$PLUGIN_NAME = "dsh-re-tools-framework"
$pkg = Join-Path $PROFILE_DIR "package.json"

if (-not (Test-Path $pkg)) { throw "profile 不存在或缺少 package.json: $PROFILE_DIR" }

if ($PSCmdlet.ShouldProcess($pkg, "移除 bundle 注册")) {
    $json = Get-Content $pkg -Raw | ConvertFrom-Json
    # 从 bundles 移除
    if ($json.dsh -and $json.dsh.profile -and $json.dsh.profile.bundles) {
        $newBundles = @($json.dsh.profile.bundles | Where-Object { $_ -ne $PLUGIN_NAME })
        $json.dsh.profile.bundles = $newBundles
    }
    # 可选：删依赖条目
    if ($AlsoDropDependency -and $json.dependencies -and $json.dependencies.PSObject.Properties[$PLUGIN_NAME]) {
        $json.dependencies.PSObject.Properties.Remove($PLUGIN_NAME)
    }
    $tmp = "$pkg.tmp-uninstall"
    # 必须无 BOM（dsh 的 JSON.parse 不接受 BOM）
    $jsonText = $json | ConvertTo-Json -Depth 30
    [System.IO.File]::WriteAllText($tmp, $jsonText, (New-Object System.Text.UTF8Encoding $false))
    Move-Item -Force $tmp $pkg
    Write-Host "[OK] 已从 $pkg 移除 $PLUGIN_NAME"
}

# 清理插件自身状态文件（~/.dsh/.re-tools-framework/state.json）——不碰用户建出的库目录
$stateDir = Join-Path $env:USERPROFILE ".dsh\.re-tools-framework"
if (Test-Path $stateDir) {
    if ($PSCmdlet.ShouldProcess($stateDir, "删除插件状态目录")) {
        Remove-Item -Recurse -Force $stateDir
        Write-Host "[OK] 已清理插件状态: $stateDir"
    }
} else {
    Write-Host "[INFO] 无插件状态目录，跳过清理"
}

Write-Host ""
Write-Host "下一步:"
Write-Host "  pushd $PROFILE_DIR; pnpm install; popd   # 或 pnpm remove $PLUGIN_NAME"
Write-Host "若测试的是克隆 profile，可直接删除整个目录:"
Write-Host "  Remove-Item -Recurse `"$PROFILE_DIR`""
