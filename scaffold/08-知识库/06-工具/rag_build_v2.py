#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
RE-Tools 知识库 · 本地语义检索 V2（embedding 向量版）

依赖: pip install sentence-transformers
用法:
    python rag_build_v2.py build              # embedding 整库重建索引(JSONL+向量)
    python rag_build_v2.py query "问题"        # top 5
    python rag_build_v2.py query "..." --top 10 --domain 渗透测试
    python rag_build_v2.py stats              # 索引统计

原理: bge-small-zh 中文 embedding → 文档分块向量 → 余弦相似度检索。
来源: dsh-re-tools-framework 框架插件 · 通用化版 · 验证状态: 待验证(框架内置)
"""
import argparse
import json
import math
import re
import sys
import time
from pathlib import Path

TOOL_DIR = Path(__file__).resolve().parent
KB_ROOT = TOOL_DIR.parent
DB = TOOL_DIR / "kb_index_v2.jsonl"
SKIP_DIRS = {"06-工具"}

_model = None

def get_model():
    global _model
    if _model is None:
        from sentence_transformers import SentenceTransformer
        _model = SentenceTransformer("BAAI/bge-small-zh-v1.5", cache_folder=str(TOOL_DIR / "models"))
    return _model

def embed(texts):
    return get_model().encode(texts, normalize_embeddings=True)

def parse_frontmatter(text):
    meta, body = {}, text
    m = re.match(r"^---\s*\n(.*?)\n---\s*\n", text, re.S)
    if m:
        for line in m.group(1).splitlines():
            if ":" in line:
                k, v = line.split(":", 1)
                meta[k.strip()] = v.split("#")[0].strip().strip('"')
        body = text[m.end():]
    return meta, body

def iter_markdown():
    for p in sorted(KB_ROOT.rglob("*.md")):
        if any(part in SKIP_DIRS for part in p.parts):
            continue
        yield p.relative_to(KB_ROOT).as_posix(), p

def chunks_of(text, min_len=140):
    """按标题块切分; 过长的块按段落再切"""
    parts = re.split(r"^#{1,3} ", text, flags=re.M)
    out = []
    for p in parts:
        p = p.strip()
        if len(p) < min_len:
            continue
        out.append(p)
    return out

def build():
    docs = []
    t0 = time.time()
    for rel, p in iter_markdown():
        raw = p.read_text(encoding="utf-8", errors="ignore")
        meta, body = parse_frontmatter(raw)
        title = re.split(r"\n", body)[0][:80]
        for c in chunks_of(body):
            docs.append({"doc": rel, "domain": meta.get("domain", ""), "title": title, "text": c})
    print(f"[build] 切块 {len(docs)} 个，embedding 中…")
    texts = [d["text"][:1200] for d in docs]
    vecs = embed(texts)
    with open(DB, "w", encoding="utf-8") as f:
        for d, v in zip(docs, vecs):
            d["vec"] = v.tolist()
            f.write(json.dumps(d, ensure_ascii=False) + "\n")
    print(f"[build] 完成 {len(docs)} 条 → {DB.name}  ({time.time()-t0:.1f}s)")

def query(q, top, domain):
    if not DB.exists():
        print("[ERR] 先运行 build"); return
    qv = embed([q])[0]
    rows = []
    with open(DB, encoding="utf-8") as f:
        for line in f:
            rows.append(json.loads(line))
    hits = []
    for r in rows:
        if domain and r["domain"] != domain:
            continue
        v = r["vec"]
        s = sum(a * b for a, b in zip(qv, v))
        if s > 0.2:
            hits.append((s, r))
    hits.sort(key=lambda x: -x[0])
    print(f"[query] {q} (命中 {len(hits)}/{len(rows)}, 取前 {top})")
    for s, r in hits[:top]:
        print("-" * 60)
        print(f"{s:.3f}  {r['doc']} [{r['domain']}]  #{r['title']}")
        print("  " + r['text'][:140].replace("\n", " "))

def stats():
    if not DB.exists():
        print("[ERR] 未建索引"); return
    rows = [json.loads(l) for l in open(DB, encoding="utf-8")]
    from collections import Counter
    print(f"向量条目 {len(rows)}")
    for d, c in Counter(r["domain"] or "(未标注)" for r in rows).most_common():
        print(f"  {d}: {c}")

def main():
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    ap = argparse.ArgumentParser(description="RE-Tools 知识库检索 V2")
    sub = ap.add_subparsers(dest="cmd", required=True)
    sub.add_parser("build")
    q = sub.add_parser("query")
    q.add_argument("text")
    q.add_argument("--top", type=int, default=5)
    q.add_argument("--domain", default="")
    sub.add_parser("stats")
    a = ap.parse_args()
    if a.cmd == "build": build()
    elif a.cmd == "query": query(a.text, a.top, a.domain)
    elif a.cmd == "stats": stats()

if __name__ == "__main__":
    main()