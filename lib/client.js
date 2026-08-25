window.__ModuleLoader__.load({
  id: "dsh-re-tools-framework",
  factory: (require) => {
    const module = { exports: {} };
    const exports = module.exports;
    Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });
    const React = require("react");
    const { Button } = require("@deepseek-ai/dsh-client-ui-primitives");
    const h = React.createElement;
    const { useEffect, useState, useRef } = React;

    const PACKAGE_NAME = "dsh-re-tools-framework";
    const NS = "reTools";

    const zh = {
      title: "RE-Tools 框架",
      hint: "· 直观展示工具 / 知识库 / 技能库 / 脚本 / 项目",
      noRepo: "未检测到 RE-Tools 仓库。请先选择一个「已有的空文件夹」，在这里创建完整框架骨架。",
      pickEmpty: "选择已有的空文件夹路径（必须是空文件夹；非空将被拒绝）：",
      createBtn: "创建框架",
      creating: "创建中…",
      confirmBootstrap: "将在该空文件夹创建完整框架骨架，确认继续？",
      addRepoBtn: "引导建库到其他空目录",
      rootLabel: "根目录：",
      loading: "加载中…",
      error: "错误：",
      tools: "工具",
      prjField: "项目（07-项目）",
      kb: "知识库（08）",
      sk: "技能库（09）",
      sc: "复用脚本（06）",
      empty: "空",
      noDir: "目录不存在",
      manual: "手动指定根目录：",
      detected: "根目录管理：",
      defaultMark: "（默认）",
      setDefault: "设为默认",
      removeRoot: "移除",
      confirmRemove: "只取消登记，不删除磁盘文件。确认移除 ",
      confirmSetDefault: "设为默认根？（进入页面自动展示）",
      confirmAddRoot: "登记该文件夹为根目录？（仅登记，不改动文件夹）",
      addRootPh: "登记一个已有文件夹作为根目录（可选）",
      addRootBtn: "添加",
      rootTip: "默认根：进入页面自动展示。移除只取消登记，不删除磁盘上的任何文件。",
      defaultMissing: "提示：默认根目录已失效（可能被移动或删除）。可重新设默认，或清除失效的默认。",
      clearDefault: "清除失效默认",
      overview: "概览",
      filterPh: "过滤…",
      bootstrapNext: "建库完成！下一步：① 在 01~05 目录按《工具安装指南》安装工具；② 运行 rag_build_v2.py build 建立检索索引；③ 开始沉淀你的知识/技能。",
      ragTitle: "知识库检索（RAG）",
      ragPh: "输入问题，检索知识库…",
      ragBtn: "检索",
      ragSearching: "检索中…",
      ragBuildHint: "提示：先运行 rag_build_v2.py build 建立索引才能检索。",
      ragNoIdx: "索引不存在，请先运行 rag_build_v2.py build",
      ragEmpty: "无命中",
    };
    const en = {
      title: "RE-Tools Framework",
      hint: "· visual view of tools / knowledge / skills / scripts / projects",
      noRepo: "No RE-Tools repository detected. Pick an existing EMPTY folder to scaffold a full framework here.",
      pickEmpty: "Path to an existing empty folder (must be empty; non-empty is rejected):",
      createBtn: "Create framework",
      creating: "Creating…",
      confirmBootstrap: "Scaffold the full framework into this empty folder?",
      addRepoBtn: "Scaffold into another empty folder",
      rootLabel: "Root:",
      loading: "Loading…",
      error: "Error:",
      tools: "Tools",
      prjField: "Projects (07)",
      kb: "Knowledge (08)",
      sk: "Skills (09)",
      sc: "Scripts (06)",
      empty: "empty",
      noDir: "folder missing",
      manual: "Specify root manually:",
      detected: "Root management:",
      defaultMark: "(default)",
      setDefault: "Set default",
      removeRoot: "Remove",
      confirmRemove: "Unregister only; files on disk are untouched. Remove ",
      confirmSetDefault: "Set as default root? (shown on entry)",
      confirmAddRoot: "Register this folder as a root? (register only)",
      addRootPh: "Register an existing folder as a root (optional)",
      addRootBtn: "Add",
      rootTip: "Default root shows on entry. Remove only unregisters; it never deletes files on disk.",
      defaultMissing: "Notice: the default root is missing (moved or deleted). Set a new default, or clear the stale one.",
      clearDefault: "Clear stale default",
      overview: "Overview",
      filterPh: "Filter…",
      bootstrapNext: "Done! Next: ① install tools per the guides in 01~05; ② run rag_build_v2.py build to index; ③ start adding knowledge/skills.",
      ragTitle: "Knowledge search (RAG)",
      ragPh: "Ask the knowledge base…",
      ragBtn: "Search",
      ragSearching: "Searching…",
      ragBuildHint: "Hint: run rag_build_v2.py build first to index.",
      ragNoIdx: "No index; run rag_build_v2.py build first",
      ragEmpty: "No hits",
    };

    const identity = (value) => value;
    const wireCodec = (typeSymbol) => ({ mode: "strict", typeSymbol, schema: { parse: identity } });
    const jsonParameter = (name, typeSymbol) => ({
      name,
      wire: name,
      source: "json",
      codec: wireCodec(typeSymbol),
    });

    const CONTRIBUTION = {
      package: PACKAGE_NAME,
      descriptors: [
        { id: PACKAGE_NAME + "#reTools/getRoots", service: "reTools", namespace: "reTools", method: "getRoots", invocation: { kind: "direct" }, parameters: [], result: wireCodec(PACKAGE_NAME + "#ReToolsRoots") },
        { id: PACKAGE_NAME + "#reTools/getSnapshot", service: "reTools", namespace: "reTools", method: "getSnapshot", invocation: { kind: "direct" }, parameters: [jsonParameter("request", PACKAGE_NAME + "#ReToolsSnapshotRequest")], result: wireCodec(PACKAGE_NAME + "#ReToolsSnapshotResult") },
        { id: PACKAGE_NAME + "#reTools/bootstrap", service: "reTools", namespace: "reTools", method: "bootstrap", invocation: { kind: "direct" }, parameters: [jsonParameter("request", PACKAGE_NAME + "#ReToolsBootstrapRequest")], result: wireCodec(PACKAGE_NAME + "#ReToolsBootstrapResult") },
        { id: PACKAGE_NAME + "#reTools/forgetDefault", service: "reTools", namespace: "reTools", method: "forgetDefault", invocation: { kind: "direct" }, parameters: [], result: wireCodec(PACKAGE_NAME + "#ReToolsVoid") },
        { id: PACKAGE_NAME + "#reTools/addRoot", service: "reTools", namespace: "reTools", method: "addRoot", invocation: { kind: "direct" }, parameters: [jsonParameter("request", PACKAGE_NAME + "#ReToolsRootRequest")], result: wireCodec(PACKAGE_NAME + "#ReToolsRootResult") },
        { id: PACKAGE_NAME + "#reTools/removeRoot", service: "reTools", namespace: "reTools", method: "removeRoot", invocation: { kind: "direct" }, parameters: [jsonParameter("request", PACKAGE_NAME + "#ReToolsRootRequest")], result: wireCodec(PACKAGE_NAME + "#ReToolsRootResult") },
        { id: PACKAGE_NAME + "#reTools/setDefault", service: "reTools", namespace: "reTools", method: "setDefault", invocation: { kind: "direct" }, parameters: [jsonParameter("request", PACKAGE_NAME + "#ReToolsRootRequest")], result: wireCodec(PACKAGE_NAME + "#ReToolsRootResult") },
        { id: PACKAGE_NAME + "#reTools/ragQuery", service: "reTools", namespace: "reTools", method: "ragQuery", invocation: { kind: "direct" }, parameters: [jsonParameter("request", PACKAGE_NAME + "#ReToolsRagQueryRequest")], result: wireCodec(PACKAGE_NAME + "#ReToolsRagQueryResult") },
      ],
    };

    // ---- styling helpers ----
    const card = {
      border: "1px solid var(--ds-panel-border, rgba(128,128,128,.25))",
      borderRadius: 8,
      padding: 12,
      margin: "10px 0",
      background: "var(--ds-panel-bg, rgba(255,255,255,.03))",
    };
    const hd = { margin: "0 0 8px", fontSize: 14, fontWeight: 600 };
    const muted = { color: "#000", fontSize: 12 };
    const chip = {
      display: "inline-block",
      margin: "2px 4px 2px 0",
      padding: "1px 8px",
      fontSize: 12,
      borderRadius: 10,
      border: "1px solid var(--ds-panel-border, rgba(0,0,0,.35))",
      background: "var(--ds-field-bg, rgba(0,0,0,.05))",
      color: "#000",
    };
    const row = { display: "flex", gap: 16, flexWrap: "wrap" };
    const inputStyle = {
      width: "100%",
      marginTop: 6,
      padding: "6px 8px",
      borderRadius: 6,
      border: "1px solid var(--ds-panel-border, rgba(128,128,128,.3))",
      background: "var(--ds-field-bg, rgba(255,255,255,.05))",
      color: "inherit",
    };

    function matchesFilter(name, filter) {
      if (!filter) return true;
      return name.toLowerCase().includes(filter.toLowerCase());
    }

    function FileList({ files, filter }) {
      const list = (files || []).filter((f) => matchesFilter(f, filter));
      if (list.length === 0) return h("span", { style: muted }, filter ? "—" : "空");
      return h("div", null, list.map((f) => h("span", { key: f, style: chip }, f)));
    }

    function Categorized({ title, data, filter }) {
      if (!data || !data.exists) return h("div", { style: card }, h("div", { style: hd }, title), h("span", { style: muted }, "目录不存在"));
      const cats = (Object.keys(data.categories || {})).filter((c) => matchesFilter(c, filter));
      if (cats.length === 0) return h("div", { style: card }, h("div", { style: hd }, title), h("span", { style: muted }, filter ? "无匹配" : "空"));
      return h(
        "div",
        { style: card },
        h("div", { style: hd }, title),
        cats.map((c) => {
          const files = (data.categories[c] || []).filter((f) => matchesFilter(f, filter));
          return h(
            "div", { key: c, style: { marginBottom: 6 } },
            h("div", null, h("strong", null, c), " ", h("span", { style: muted }, "(" + files.length + ")")),
            h(FileList, { files, filter: "" })
          );
        })
      );
    }

    function ToolsBlock({ tools, filter }) {
      const keys = Object.keys(tools || {}).filter((k) => matchesFilter(k, filter));
      return h("div", { style: card },
        h("div", { style: hd }, "工具"),
        h("div", { style: row }, keys.map((k) => {
          const t = tools[k];
          const files = (t && t.entries || []).filter((f) => matchesFilter(f, filter));
          return h("div", { key: k, style: { minWidth: 200 } },
            h("div", null, k, t && t.exists ? h("span", { style: { color: "#3fb950", marginLeft: 6 } }, "✓") : null),
            h(FileList, { files, filter: "" })
          );
        }))
      );
    }

    function ProjectsBlock({ projects, filter }) {
      const entries = (projects && projects.entries || []).filter((f) => matchesFilter(f, filter));
      return h("div", { style: card },
        h("div", { style: hd }, "项目（07-项目）"),
        projects && projects.exists ? h(FileList, { files: entries, filter: "" }) : h("span", { style: muted }, "目录不存在")
      );
    }

    /** 概览统计卡（#11） */
    function Overview({ snapshot, t }) {
      if (!snapshot) return null;
      const countFiles = (group) => {
        if (!group) return 0;
        // mapCategorized 形态: {exists, categories: {cat: [files]}}
        if (group.categories && typeof group.categories === "object") {
          let n = 0;
          for (const c in group.categories) n += (group.categories[c] || []).length;
          return n;
        }
        // section 形态: {exists, entries: [names]} 或 {dir: {exists, entries}}
        let n = 0;
        if (Array.isArray(group.entries)) return group.entries.length;
        for (const k in group) {
          const v = group[k];
          if (v && Array.isArray(v.entries)) n += v.entries.length;
          else if (Array.isArray(v)) n += v.length;
        }
        return n;
      };
      const counts = {
        tools: countFiles(snapshot.tools),
        kb: countFiles(snapshot.knowledge),
        sk: countFiles(snapshot.skills),
        sc: countFiles(snapshot.scripts),
        prj: countFiles(snapshot.projects),
      };
      const stats = [
        ["工具", counts.tools],
        ["知识库", counts.kb],
        ["技能库", counts.sk], ["脚本", counts.sc],
        ["项目", counts.prj],
      ];
      return h("div", { style: { ...card, display: "flex", gap: 16, flexWrap: "wrap", alignItems: "center" } },
        h("strong", { style: hd }, t("overview")),
        stats.map(([k, v]) => h("span", { key: k, style: { fontSize: 13 } }, k, " ", h("strong", null, v)))
      );
    }

    /** 知识库检索框（#4） */
    function RagBox({ api, t, root }) {
      const [q, setQ] = useState("");
      const [hits, setHits] = useState(null);
      const [err, setErr] = useState("");
      const [busy, setBusy] = useState(false);
      const search = () => {
        const query = q.trim();
        if (!query || busy || !root) return;
        setBusy(true); setErr(""); setHits(null);
        api.ragQuery({ root, query, top: 5 })
          .then((res) => {
            if (res && res.ok) setHits(res.hits || []);
            else setErr((res && res.error) || "检索失败");
          })
          .catch((e) => setErr(String(e && e.message || e)))
          .finally(() => setBusy(false));
      };
      return h("div", { style: card },
        h("div", { style: hd }, t("ragTitle")),
        h("div", { style: { display: "flex", gap: 8, alignItems: "center" } },
          h("input", { value: q, onChange: (e) => setQ(e.target.value), onKeyDown: (e) => { if (e.key === "Enter") search(); }, placeholder: t("ragPh"), style: { ...inputStyle, marginTop: 0 } }),
          h(Button, { type: "button", size: "sm", variant: "primary", disabled: busy || !q.trim() || !root, onClick: search }, busy ? t("ragSearching") : t("ragBtn"))
        ),
        err ? h("div", { style: { color: "#f85149", marginTop: 6, fontSize: 12 } }, err) : null,
        hits ? h("div", { style: { marginTop: 8 } },
          hits.length === 0
            ? h("div", { style: muted }, t("ragEmpty"))
            : hits.map((hit) => h("div", { key: hit.doc + hit.score, style: { marginBottom: 6, fontSize: 13, borderTop: "1px solid var(--ds-panel-border, rgba(0,0,0,.2))", paddingTop: 4 } },
                h("div", null, h("strong", { style: { color: "#000", fontSize: 13 } }, hit.score.toFixed ? hit.score.toFixed(3) : hit.score), " ", h("code", { style: { color: "#000", fontSize: 12 } }, hit.doc), hit.domain ? h("span", { style: { color: "#000", fontSize: 12 } }, " [" + hit.domain + "]") : null),
                h("div", { style: { color: "#000", fontSize: 13, fontWeight: 500 } }, hit.title),
                hit.snippet ? h("div", { style: { color: "#000", fontSize: 12 } }, hit.snippet.slice(0, 160)) : null
              ))
        ) : null
      );
    }

    function SnapshotView({ snapshot, api, t, filter }) {
      if (!snapshot) return null;
      return h("div", null,
        h("div", { style: { fontSize: 12, marginBottom: 8 } }, "根目录：", h("code", null, snapshot.root)),
        h(Overview, { snapshot, t }),
        h(ToolsBlock, { tools: snapshot.tools, filter }),
        h(Categorized, { title: "知识库（08）", data: snapshot.knowledge, filter }),
        h(Categorized, { title: "技能库（09）", data: snapshot.skills, filter }),
        h(Categorized, { title: "复用脚本（06）", data: snapshot.scripts, filter }),
        h(ProjectsBlock, { projects: snapshot.projects, filter }),
        h(RagBox, { api, t, root: snapshot.root })
      );
    }

    function BootstrapGuide({ api, t, onDone }) {
      const [path, setPath] = useState("");
      const [busy, setBusy] = useState(false);
      const [msg, setMsg] = useState("");
      const [ok, setOk] = useState(false);

      const create = () => {
        if (!path.trim() || busy) return;
        if (!window.confirm(t("confirmBootstrap"))) return; // #12 确认
        setBusy(true); setMsg(""); setOk(false);
        api.bootstrap({ root: path.trim() })
          .then((res) => {
            if (res && res.ok) {
              setOk(true);
              setMsg("创建成功：" + path.trim());
              if (res.snapshot) onDone(path.trim(), res.snapshot);
            } else {
              setMsg((res && res.error) || "创建失败");
            }
          })
          .catch((e) => setMsg(String(e && e.message || e)))
          .finally(() => setBusy(false));
      };

      return h("div", { style: card },
        h("div", { style: hd }, t("noRepo")),
        h("div", { style: muted, marginTop: 4 }, t("pickEmpty")),
        h("div", { style: { display: "flex", gap: 8, marginTop: 8, alignItems: "center" } },
          h("input", { value: path, onChange: (e) => setPath(e.target.value), placeholder: "D:\\RE-Tools", style: inputStyle }),
          h(Button, { type: "button", size: "sm", variant: "primary", disabled: busy || !path.trim(), onClick: create }, busy ? t("creating") : t("createBtn"))
        ),
        msg ? h("div", { style: { marginTop: 8, color: ok ? "#3fb950" : "#f85149" } }, msg) : null,
        ok ? h("div", { style: { marginTop: 8, fontSize: 12, color: "#d29922" } }, t("bootstrapNext")) : null
      );
    }

    function FrameworkPage({ api, t }) {
      const [root, setRoot] = useState("");
      const [roots, setRoots] = useState([]);
      const [defaultRoot, setDefaultRoot] = useState(null);
      const [defaultMissing, setDefaultMissing] = useState(false);
      const [customRoots, setCustomRoots] = useState([]);
      const [snapshot, setSnapshot] = useState(null);
      const [error, setError] = useState("");
      const [busy, setBusy] = useState(false);
      const [fetched, setFetched] = useState(false);
      const [showGuide, setShowGuide] = useState(false);
      const [addPath, setAddPath] = useState("");
      const [filter, setFilter] = useState(""); // #10 过滤

      const loadRoots = () => {
        setFetched(false);
        api.getRoots()
          .then((value) => {
            const list = (value && value.roots) || [];
            setRoots(list);
            setDefaultRoot((value && value.default) || null);
            setDefaultMissing(!!(value && value.defaultMissing));
            setCustomRoots((value && value.custom) || []);
            if (list.length > 0) setRoot((prev) => (list.includes(prev) ? prev : list[0]));
          })
          .catch((e) => setError(String(e && e.message || e)))
          .finally(() => setFetched(true));
      };

      useEffect(() => { loadRoots(); }, [api]);

      const applyRootResult = (res) => {
        if (!res) return;
        if (res.roots) setRoots(res.roots);
        if (res.default !== undefined) setDefaultRoot(res.default);
        if (res.defaultMissing !== undefined) setDefaultMissing(res.defaultMissing);
        if (res.custom) setCustomRoots(res.custom);
      };

      const doSetDefault = (r) => {
        if (!window.confirm(t("confirmSetDefault"))) return; // #12
        api.setDefault({ root: r })
          .then((res) => { applyRootResult(res); if (res && res.ok) setError(""); else setError((res && res.error) || "设置默认失败"); })
          .catch((e) => setError(String(e && e.message || e)));
      };
      const doRemoveRoot = (r) => {
        if (!window.confirm(t("confirmRemove") + r + "？")) return; // #12
        api.removeRoot({ root: r })
          .then((res) => {
            applyRootResult(res);
            if (res && res.ok) { setError(""); if (root === r) { setRoot(""); setSnapshot(null); } }
            else setError((res && res.error) || "移除失败");
          })
          .catch((e) => setError(String(e && e.message || e)));
      };
      const doAddRoot = () => {
        if (!addPath.trim()) return;
        if (!window.confirm(t("confirmAddRoot"))) return; // #12
        api.addRoot({ root: addPath.trim() })
          .then((res) => { applyRootResult(res); if (res && res.ok) { setError(""); setAddPath(""); } else setError((res && res.error) || "添加失败"); })
          .catch((e) => setError(String(e && e.message || e)));
      };
      const doForgetDefault = () => {
        api.forgetDefault()
          .then(() => { setDefaultRoot(null); setDefaultMissing(false); setError(""); })
          .catch((e) => setError(String(e && e.message || e)));
      };

      const debounceRef = useRef(null);
      useEffect(() => {
        if (!root) return;
        let active = true;
        if (debounceRef.current) clearTimeout(debounceRef.current);
        setBusy(true);
        debounceRef.current = setTimeout(() => {
          api.getSnapshot({ root })
            .then((value) => { if (active) { setSnapshot(value && value.snapshot); setError(""); } })
            .catch((e) => { if (active) setError(String(e && e.message || e)); })
            .finally(() => { if (active) setBusy(false); });
        }, 300);
        return () => { active = false; if (debounceRef.current) clearTimeout(debounceRef.current); };
      }, [api, root]);

      const onBootstrapDone = (path, snap) => {
        setRoot(path);
        setSnapshot(snap);
        setDefaultRoot(path);
        setDefaultMissing(false);
        setCustomRoots((prev) => (prev.includes(path) ? prev : [path, ...prev]));
        setRoots((prev) => (prev.includes(path) ? prev : [path, ...prev]));
        setShowGuide(false);
      };

      const showNoRepo = fetched && roots.length === 0 && !snapshot && !busy;

      return h("div", { style: { maxWidth: 800 } },
        h("div", { style: { marginBottom: 12 } },
          h("strong", null, t("title")),
          h("span", { style: muted, marginLeft: 8 }, t("hint"))
        ),
        defaultMissing
          ? h("div", { style: { ...card, borderColor: "#d29922", color: "#d29922", padding: "8px 12px", display: "flex", gap: 8, alignItems: "center" } },
              h("span", null, t("defaultMissing")),
              h(Button, { type: "button", size: "sm", variant: "secondary", onClick: doForgetDefault }, t("clearDefault"))
            )
          : null,
        showNoRepo || showGuide
          ? h(BootstrapGuide, { api, t, onDone: onBootstrapDone })
          : null,
        roots.length > 0
          ? h("div", { style: { marginBottom: 8 } },
              h("div", { style: muted }, t("detected"), " ", h("span", { style: { fontSize: 11 } }, t("rootTip"))),
              h("div", { style: { marginTop: 6 } },
                roots.map((r) => h("div", { key: r, style: { display: "flex", alignItems: "center", gap: 6, marginBottom: 4, flexWrap: "wrap" } },
                  h(Button, { type: "button", size: "sm", variant: r === root ? "primary" : "secondary", onClick: () => setRoot(r) }, r),
                  r === defaultRoot ? h("span", { style: { color: "#d29922", fontSize: 12 } }, t("defaultMark")) : null,
                  r !== defaultRoot
                    ? h(Button, { type: "button", size: "sm", variant: "secondary", onClick: () => doSetDefault(r) }, t("setDefault"))
                    : null,
                  customRoots.includes(r)
                    ? h(Button, { type: "button", size: "sm", variant: "secondary", onClick: () => doRemoveRoot(r) }, t("removeRoot"))
                    : null
                ))
              ),
              h("div", { style: { marginTop: 8 } },
                h(Button, { type: "button", size: "sm", variant: "secondary", onClick: () => setShowGuide(!showGuide) }, t("addRepoBtn"))
              )
            )
          : null,
        !showNoRepo
          ? h("div", { style: { margin: "8px 0" } },
              h("div", { style: muted }, t("manual")),
              h("input", { value: root, onChange: (e) => setRoot(e.target.value), placeholder: "D:\\RE-Tools", style: inputStyle })
            )
          : null,
        roots.length > 0
          ? h("div", { style: { margin: "8px 0", display: "flex", gap: 8, alignItems: "center" } },
              h("input", { value: addPath, onChange: (e) => setAddPath(e.target.value), placeholder: t("addRootPh"), style: { ...inputStyle, marginTop: 0 } }),
              h(Button, { type: "button", size: "sm", variant: "secondary", disabled: !addPath.trim(), onClick: doAddRoot }, t("addRootBtn"))
            )
          : null,
        snapshot
          ? h("div", { style: { margin: "8px 0" } },
              h("div", { style: muted }, t("filterPh")),
              h("input", { value: filter, onChange: (e) => setFilter(e.target.value), placeholder: t("filterPh"), style: inputStyle })
            )
          : null,
        error ? h("div", { style: { color: "#f85149", margin: "6px 0" } }, t("error") + error) : null,
        busy && !snapshot ? h("div", { style: muted }, t("loading")) : null,
        h(SnapshotView, { snapshot, api, t, filter })
      );
    }

    const inject = ["slots", "locale", "remote"];

    function apply(ctx) {
      ctx.effect(() => ctx.locale.register(NS, { zh, en }), "re-tools-framework: dictionaries");
      const mount = ctx.remote.$mount(CONTRIBUTION);
      const remoteCall = async (method, request) => {
        await mount;
        const remote = ctx.get("remote.reTools");
        if (remote === undefined) throw new Error("reTools remote unavailable");
        const result = request === undefined ? await remote[method]() : await remote[method](request);
        if (!result.ok) throw new Error(result.error?.message || method + " failed");
        return result.value;
      };
      const api = {
        getRoots: () => remoteCall("getRoots"),
        getSnapshot: (request) => remoteCall("getSnapshot", request),
        bootstrap: (request) => remoteCall("bootstrap", request),
        forgetDefault: () => remoteCall("forgetDefault"),
        addRoot: (request) => remoteCall("addRoot", request),
        removeRoot: (request) => remoteCall("removeRoot", request),
        setDefault: (request) => remoteCall("setDefault", request),
        ragQuery: (request) => remoteCall("ragQuery", request),
      };
      const t = ctx.locale.bind(NS);

      ctx.slots.inject("settings.section", () => ctx.slots.register({
        name: "settings.section",
        id: "re-tools-framework",
        order: 30,
        label: () => t("title"),
        inject: () => ({ api, t }),
      }, FrameworkPage));
    }

    exports.apply = apply;
    exports.inject = inject;
    return module.exports;
  },
});