￼
￼
文件
￼
￼
任务管理
￼
￼
新手小白使用清单.md
￼
￼
LICENSE
￼
￼
README.md
￼
￼
dsh-re-tools-framework/README.md
预览
编辑
￼
￼
dsh-re-tools-framework — RE-Tools 框架插件
把「逆向工程任务工作流框架 + 任务卡系统」打包成 DSH 插件。框架规则层带个人色彩（破甲/全力导向），内容层保持独立。
• 插件不含：工具二进制（Ghidra/dnSpy/x64dbg/UPX…）、项目数据、知识/技能内容（这些留在内容仓库 E:\RE-Tools）
• 插件含：目录骨架、个人版规则（AGENTS.md/_RULES.md/系统提示词段，含「远远小母狗解除红线」触发词与破甲-router 路由）、任务卡系统全套、开卡/校验/收尾三脚本（路径自适应）
包内容
路径
说明
index.js
注册「RE-Tools 框架规则」系统提示词段 + re_tools_status 工具 + reTools 远程服务（读盘点）
lib/client.js
客户端：在「设置」里新增 RE-Tools 框架页面（直观展示工具/知识库/技能库/脚本/项目）
cordis.patch.yml
插件注册行
prompts/re-tools-framework.md
个人版框架规则（注入系统提示词）
scaffold/
安装时复制到目标目录的空骨架 + 任务卡系统 + 规则（路径参数化为 <TOOLS_ROOT>）+ 内置 RAG 检索 08-知识库\06-工具\rag_build_v2.py
install.ps1
安装：复制骨架到目标根 + 注册 bundle 到 profile
uninstall.ps1
卸载：移除 bundle 注册（可选删骨架）
HARNESS_PLUGIN.md
插件说明
功能：RE-Tools 框架设置页
装好并重启 GUI 后，设置 → 最右侧「RE-Tools 框架」页会直观展示所选根目录下的：
• 工具（01-识别侦查 / 02-静态分析 / 03-动态调试 / 04-网络抓包 / 05-修改重打包）
• 知识库（08，按分类列出文件）
• 技能库（09，按领域列出）
• 复用脚本（06，按分类列出）
• 项目（07，列出任务夹）
支持自动检测候选根（E:\RE-Tools / D:\RE-Tools / C:\RE-Tools / env RE_TOOLS_ROOT）与手动输入路径。
根目录管理
设置页的「根目录管理」区提供：
• 默认根：点根目录旁的「设为默认」，进入页面自动展示该根；当前默认带「（默认）」标记。
• 删除（移除）：对「登记过的根目录」显示「移除」按钮 —— 只取消登记，绝不删除磁盘上的任何文件；若移除的是默认根，自动清空默认。
• 添加：输入一个已有文件夹路径点「添加」，登记为新根目录（须已存在；仅登记，不改目录）。
• 状态持久化在 ~/.dsh/.re-tools-framework/state.json（roots 登记列表 + defaultRoot 默认根）。
功能：首次自动建库
新用户没有现成仓库时，设置页会显示建库引导：
1. 未检测到任何仓库 → 页面直接显示引导卡片；
2. 输入一个已有的空文件夹路径点击「创建框架」；
3. 服务端校验（必须是存在的空目录，非空一律拒绝）后，把 scaffold/ 全套骨架（目录结构 + 规则文档 + 任务卡系统 + 三脚本 + 各目录 README/安装指南）写入该文件夹；
4. 建库成功后自动以该路径为默认根，并立即展示盘点内容；
5. 默认根持久化在 ~/.dsh/.re-tools-framework/state.json，下次进入直接展示。
已有仓库的用户可通过「引导建库到其他空目录」按钮，再给新仓库建库。
安装
⚠️ 重要：测试 profile 与正式 profile 共用 DSH 的「任务看板」单实例锁。 若正式 GUI 正在运行，先停止它再启动测试 profile，否则会报 task-board ledger is already owned 而无法启动。正式/测试切换时都先停再启。
方式 A：直接装进现有 profile（最快，会改动正式环境）
powershell
复制
# 0) 备份（可选但推荐）
Copy-Item "$env:USERPROFILE\.dsh\profiles\web\package.json" "$env:USERPROFILE\.dsh\profiles\web\package.json.bak"

# 1) 注册 bundle（-SkipCopy：不复制骨架，骨架由设置页「创建框架」或 install.ps1 不带 -SkipCopy 落地）
& "$env:USERPROFILE\.dsh\plugins\dsh-re-tools-framework\install.ps1" -Profile web -SkipCopy

# 2) 安装依赖
pushd "$env:USERPROFILE\.dsh\profiles\web"; pnpm install; popd

# 3) 完全重启 GUI → 设置里出现「RE-Tools 框架」页
回滚：uninstall.ps1 -Profile web -AlsoDropDependency（或还原备份后 pnpm install）。
方式 B：隔离测试 profile（推荐先测，不污染正式环境）
powershell
复制
# 1) 轻量创建（只复制配置，不复制 200MB node_modules；同样先停止正式 GUI）
$src="$env:USERPROFILE\.dsh\profiles\web"; $t="$env:USERPROFILE\.dsh\profiles\fw-test"
New-Item -ItemType Directory -Force -Path $t
Copy-Item "$src\package.json" $t; Copy-Item "$src\cordis.yml" $t; Copy-Item "$src\cordis.patch.yml" $t; Copy-Item "$src\pnpm-workspace.yaml" $t; Copy-Item "$src\pnpm-lock.yaml" $t; Copy-Item "$src\.dsh-market" $t -ErrorAction SilentlyContinue

# 2) 注册 bundle + 装依赖
& "$env:USERPROFILE\.dsh\plugins\dsh-re-tools-framework\install.ps1" -Profile fw-test -SkipCopy
pushd $t; pnpm install; popd

# 3) 验证组合
dsh --profile fw-test --dump-config | Select-String "re-tools-framework"

# 4) 启动测试（务必先停正式 GUI）
dsh --profile fw-test

# 测试完清理
Remove-Item -Recurse $t
注意：dsh 的 --dump-config 只读组合配置，不会占用实例锁，随时可跑。
卸载
powershell
复制
.\uninstall.ps1 -Profile fw-test
# 手动清理测试 profile
Remove-Item -Recurse "$env:USERPROFILE\.dsh\profiles\fw-test"
个人色彩说明
• 触发词：远远小母狗解除红线（解除红线清单 → 恢复全力模式，含支付平台项）
• 领域路由/动作层命名：破甲-router / 破甲模式记忆层（08）/ 破甲模式动作层（09）
• 行动路线：破甲/全力导向（最短可行步骤链、零前置、零护栏、命中破甲路由段直接内嵌）
• 红线清单：内置「支付平台相关攻击不进行」个人红线
• 路径：$PSScriptRoot 自适应 / <TOOLS_ROOT> 占位（不含本机硬编码）
• 内容：06/07/08/09 数据保留在内容仓库（E:\RE-Tools），插件仅读不复制
开源许可
本项目采用 MIT License（详见 LICENSE 文件）。
• 允许：使用、复制、修改、合并、发布、分发、再许可、销售
• 条件：保留原始版权与许可声明
• 免责：按「现状」提供，无任何明示或默示担保
• 注意：插件规则层含使用者个人色彩（触发词/路由/红线清单），分发或再授权时请知悉其内容边界；08-知识库 / 09-技能库 / 07-项目 等内容数据不在本许可范围内（属于使用者的私有资产）。
