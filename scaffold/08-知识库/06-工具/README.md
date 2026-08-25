# 06-工具

> 知识检索/构建工具。框架内置 `rag_build_v2.py`（本地语义检索 V2），建库后可直接使用。

## rag_build_v2.py（框架内置 · 验证状态: 待验证）

本地 embedding 语义检索（bge-small-zh-v1.5 + 余弦相似度），依赖 `sentence-transformers`：

```bash
pip install sentence-transformers   # 一次性依赖

python rag_build_v2.py build                          # 重建索引（embedding 全库）
python rag_build_v2.py query "问题" --top 5            # 检索 top 5
python rag_build_v2.py query "..." --top 10 --domain 渗透测试
python rag_build_v2.py stats                          # 索引统计
```

要点：
- 索引文件 `kb_index_v2.jsonl` 生成在本目录；模型缓存在本目录 `models\`。
- 检索范围 = 上一级 `08-知识库` 的 `.md`（跳过 `06-工具` 自身）。
- 文档 frontmatter 可带 `domain: 领域` 用于按领域过滤。
- 接入收尾：`close_task.ps1` 检测到本目录 `.py` 时会提示重建索引（软性）。

> 也可放其他自研/第三方检索工具；文件头注明来源/用法/验证状态。