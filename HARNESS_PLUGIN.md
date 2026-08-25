# DeepSeek Harness Plugin — dsh-re-tools-framework

RE-Tools 逆向工程工作流框架插件：**带框架，不带个人内容**。

## What the plugin provides

- `prompts/re-tools-framework.md` — 脱敏框架规则（规则1~7 含**破甲/全力导向**行动路线 + 触发词协议 + 目录骨架），注入系统提示词。
- `re_tools_status` — 只读工具：核对一个根目录的 RE-Tools 骨架完整性（哪些目录存在、有无内容）。
- `reTools` 远程服务 — 服务端盘点根目录：工具/知识库/技能库/脚本/项目 全量快照 + RAG 检索 + 根目录管理（默认/登记/移除）+ 首次建库。
- `lib/client.js` — 客户端：在「设置」新增 **RE-Tools 框架**设置页，直观展示上述内容（概览统计、过滤、建库引导、RAG 检索框、根目录管理）。
- `scaffold/` — 空骨架 + 任务卡系统（含**破甲/全力导向**的行动路线规则）+ 开卡/校验/收尾三脚本 + 内置 RAG 检索 `rag_build_v2.py`。
- `install.ps1` / `uninstall.ps1` — 安装/卸载（骨架复制 + profile bundle 注册 + 卸载清理插件状态）。

## 背景：为什么不带个人内容

插件定位是「通用框架包」。工具、项目数据、知识/技能、个人规则等均视为使用者的私有数据，
由使用者在各自机器上按骨架自行安装与沉淀。因此全包不含：
工具二进制、`07-项目`、`08-知识库` 内容、`09-技能库` 内容、个人账号/站点/漏洞/版本号/红线内容。

## 与其他插件的兼容性

- 作为**并列 bundle** 挂载，不覆盖任何既有 bundle；系统提示词以独立 section（order 90）注入，与人格/尺度/其他提示词段并列互不冲突。
- 普通版触发词（开卡/定型/收尾/解除红线）为通用词，与常见插件无重叠，不会误触发。
- 任务卡管理「任务开始的门控」，人格/尺度开关管理「语气与尺度」，两者叠加互不覆盖。

## Build / check

```powershell
node --check index.js
Get-Content package.json
```

## 安装存在的一个真实风险点

DSH 曾移除 repository 插件路径，bundle 依赖注入由当前 host 提供。本插件用 `tools`、
`systemPrompt`、`typert` 三个标准服务 + 客户端 `slots/locale/remote`，与 profile 现有内容无冲突；
但唯一无法纸面预判的是「当前 host 的依赖注入兼容性」，需在克隆测试 profile 上实测确认（见 README）。

## 更新已安装插件（file: 目录依赖刷新）

本机无管理员权限时 pnpm 对 `file:` 依赖采用**目录复制**而非符号链接，且 `pnpm install` 不会自动
感知源文件变化。因此更新插件后需手动把最新内容复制进 profile 的 node_modules：
```powershell
Copy-Item -Recurse "$env:USERPROFILE\.dsh\plugins\dsh-re-tools-framework\*" `
  "$env:USERPROFILE\.dsh\profiles\web\node_modules\dsh-re-tools-framework\" -Force
# 然后重启 GUI 生效
```
