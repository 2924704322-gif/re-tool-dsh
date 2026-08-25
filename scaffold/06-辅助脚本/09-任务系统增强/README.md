# 09-任务系统增强（框架内置）

> 任务卡系统的自动化三脚本（路径已参数化，随目标根目录自适应）：
>
> | 脚本 | 触发时机 | 用途 |
> |---|---|---|
> | `open_task.ps1` | 新任务开卡 | 建 07 项目夹 + 复制母版 + 注入「前置三查记录」+ 状态=草稿 |
> | `task_flow_check.ps1` | 定型前（硬性） | 校验必填字段 + 三查记录已填 → PASS 才可定型 |
> | `close_task.ps1` | 收尾 | 案例回填 / 脚本沉淀 / 断链确认 / RAG 重建提示 |
>
> 路径自适应：脚本通过 `$PSScriptRoot` 向上定位 `<TOOLS_ROOT>`，无需硬编码路径。
> 用法：`powershell -ExecutionPolicy Bypass -File .\open_task.ps1 -TaskName "xxx" [-Domain "领域"]`
