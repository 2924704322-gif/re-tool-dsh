import { readFileSync, existsSync, readdirSync, statSync } from "node:fs";
import { cp as cpAsync, mkdir as mkdirAsync, writeFile as writeFileAsync } from "node:fs/promises";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { join as pathJoin } from "node:path";
import { fileURLToPath } from "node:url";
import os from "node:os";
import { TypertRemoteService } from "@deepseek-ai/dsh-typert-protocol";
import { z } from "zod";

const FRAMEWORK_URL = new URL("./prompts/re-tools-framework.md", import.meta.url);
const FRAMEWORK_TEXT = readFileSync(FRAMEWORK_URL, "utf8");

const VERSION = "1.5.0";
const PACKAGE_NAME = "dsh-re-tools-framework";

// Candidate RE-Tools roots to detect (any that exist are shown in the UI).
const ROOT_CANDIDATES = [
  process.env.RE_TOOLS_ROOT,
  "E:\\RE-Tools",
  "D:\\RE-Tools",
  "C:\\RE-Tools",
].filter(Boolean);

// 插件包内的 scaffold（bootstrap 建库内容源）
const SCAFFOLD_DIR = fileURLToPath(new URL("./scaffold/", import.meta.url));

// 持久化状态文件：~/.dsh/.re-tools-framework/state.json
const DSH_HOME = process.env.DSH_HOME || pathJoin(os.homedir(), ".dsh");
const STATE_DIR = pathJoin(DSH_HOME, ".re-tools-framework");
const STATE_FILE = pathJoin(STATE_DIR, "state.json");

function readState() {
  try {
    return JSON.parse(readFileSync(STATE_FILE, "utf8"));
  } catch {
    return {};
  }
}
async function writeState(patch) {
  try {
    await mkdirAsync(STATE_DIR, { recursive: true });
    const cur = readState();
    await writeFileAsync(STATE_FILE, JSON.stringify({ ...cur, ...patch }, null, 2), "utf8");
    return true;
  } catch {
    return false;
  }
}

/** 去掉末尾分隔符的路径规范化（兼容 "D:\\" -> "D:" 这类盘的根，但仍接受常规路径）。 */
function normRoot(root) {
  if (typeof root !== "string") return "";
  let r = root.trim();
  while (r.length > 3 && (r.endsWith("\\") || r.endsWith("/"))) r = r.slice(0, -1);
  return r;
}

/** 当前状态视图：custom（用户登记的可删根）、roots（展示全集：default+roots+candidates 去重）、default。 */
function stateView() {
  const st = readState();
  const customRaw = Array.isArray(st.roots) ? st.roots.filter((r) => typeof r === "string" && r.length > 0) : [];
  const custom = [...new Set(customRaw.map(normRoot))].filter(Boolean);
  const def = normRoot(st.defaultRoot || "");
  const defExists = def && isDir(def);
  const roots = [];
  for (const r of [def, ...custom, ...ROOT_CANDIDATES]) {
    const nr = normRoot(r);
    if (nr && isDir(nr) && !roots.includes(nr)) roots.push(nr);
  }
  return { roots, default: defExists ? def : null, custom, defaultMissing: !!(def && !defExists) };
}

const objectOutput = {
  schema: { type: "object", additionalProperties: true },
  render: (_args, value) => [{ type: "text", text: JSON.stringify(value, null, 2) }],
};

/* ----------------------------- inventory helpers ----------------------------- */

function isDir(p) {
  try {
    return statSync(p).isDirectory();
  } catch {
    return false;
  }
}

function entries(p) {
  try {
    return readdirSync(p, { withFileTypes: true });
  } catch {
    return [];
  }
}

function section(root, dir) {
  const p = pathJoin(root, dir);
  if (!isDir(p)) return { exists: false, entries: [] };
  return { exists: true, entries: entries(p).map((d) => d.name).sort() };
}

function mapCategorized(root, dir) {
  const base = pathJoin(root, dir);
  const result = { exists: false, categories: {} };
  if (!isDir(base)) return result;
  result.exists = true;
  for (const d of entries(base)) {
    if (!d.isDirectory()) continue;
    result.categories[d.name] = entries(pathJoin(base, d.name)).map((f) => f.name).sort();
  }
  return result;
}

function inventoryRoot(root) {
  return {
    root,
    tools: {
      "01-识别侦查": section(root, "01-识别侦查"),
      "02-静态分析": section(root, "02-静态分析"),
      "03-动态调试": section(root, "03-动态调试"),
      "04-网络抓包": section(root, "04-网络抓包"),
      "05-修改重打包": section(root, "05-修改重打包"),
    },
    knowledge: mapCategorized(root, "08-知识库"),
    skills: mapCategorized(root, "09-技能库"),
    scripts: mapCategorized(root, "06-辅助脚本"),
    projects: section(root, "07-项目"),
    extras: {
      downloads: section(root, "_downloads"),
      scriptsDir: section(root, "_scripts"),
    },
  };
}

/* ----------------------------- remote service ----------------------------- */

const snapshotSchema = z.object({ root: z.string() });
const snapshotResultSchema = z.any();
const rootsResultSchema = z.object({ roots: z.array(z.string()), default: z.string().nullable(), custom: z.array(z.string()), defaultMissing: z.boolean() });
const bootstrapRequestSchema = z.object({ root: z.string() });
const bootstrapResultSchema = z.any();
const rootRequestSchema = z.object({ root: z.string() });
const rootResultSchema = z.object({
  ok: z.boolean(),
  error: z.string().nullable(),
  roots: z.array(z.string()),
  default: z.string().nullable(),
  custom: z.array(z.string()),
  defaultMissing: z.boolean(),
});
const ragQueryRequestSchema = z.object({ root: z.string(), query: z.string(), top: z.number().int().default(5), domain: z.string().default("") });
const ragQueryResultSchema = z.any();

function codec(typeSymbol, schema) {
  return { mode: "strict", typeSymbol, schema };
}
function jsonParameter(name, typeSymbol, schema) {
  return {
    name,
    wire: name,
    source: "json",
    codec: codec(typeSymbol, schema),
  };
}

const MANIFEST = {
  package: PACKAGE_NAME,
  face: "host",
  schemas: [],
  invocations: [
    {
      id: PACKAGE_NAME + "#reTools/getRoots",
      service: "reTools",
      namespace: "reTools",
      method: "getRoots",
      invocation: { kind: "direct" },
      parameters: [],
      result: codec(PACKAGE_NAME + "#ReToolsRoots", rootsResultSchema),
    },
    {
      id: PACKAGE_NAME + "#reTools/getSnapshot",
      service: "reTools",
      namespace: "reTools",
      method: "getSnapshot",
      invocation: { kind: "direct" },
      parameters: [jsonParameter("request", PACKAGE_NAME + "#ReToolsSnapshotRequest", snapshotSchema)],
      result: codec(PACKAGE_NAME + "#ReToolsSnapshotResult", snapshotResultSchema),
    },
    {
      id: PACKAGE_NAME + "#reTools/bootstrap",
      service: "reTools",
      namespace: "reTools",
      method: "bootstrap",
      invocation: { kind: "direct" },
      parameters: [jsonParameter("request", PACKAGE_NAME + "#ReToolsBootstrapRequest", bootstrapRequestSchema)],
      result: codec(PACKAGE_NAME + "#ReToolsBootstrapResult", bootstrapResultSchema),
    },
    {
      id: PACKAGE_NAME + "#reTools/forgetDefault",
      service: "reTools",
      namespace: "reTools",
      method: "forgetDefault",
      invocation: { kind: "direct" },
      parameters: [],
      result: codec(PACKAGE_NAME + "#ReToolsVoid", z.object({ ok: z.boolean() })),
    },
    {
      id: PACKAGE_NAME + "#reTools/addRoot",
      service: "reTools",
      namespace: "reTools",
      method: "addRoot",
      invocation: { kind: "direct" },
      parameters: [jsonParameter("request", PACKAGE_NAME + "#ReToolsRootRequest", rootRequestSchema)],
      result: codec(PACKAGE_NAME + "#ReToolsRootResult", rootResultSchema),
    },
    {
      id: PACKAGE_NAME + "#reTools/removeRoot",
      service: "reTools",
      namespace: "reTools",
      method: "removeRoot",
      invocation: { kind: "direct" },
      parameters: [jsonParameter("request", PACKAGE_NAME + "#ReToolsRootRequest", rootRequestSchema)],
      result: codec(PACKAGE_NAME + "#ReToolsRootResult", rootResultSchema),
    },
    {
      id: PACKAGE_NAME + "#reTools/setDefault",
      service: "reTools",
      namespace: "reTools",
      method: "setDefault",
      invocation: { kind: "direct" },
      parameters: [jsonParameter("request", PACKAGE_NAME + "#ReToolsRootRequest", rootRequestSchema)],
      result: codec(PACKAGE_NAME + "#ReToolsRootResult", rootResultSchema),
    },
    {
      id: PACKAGE_NAME + "#reTools/ragQuery",
      service: "reTools",
      namespace: "reTools",
      method: "ragQuery",
      invocation: { kind: "direct" },
      parameters: [jsonParameter("request", PACKAGE_NAME + "#ReToolsRagQueryRequest", ragQueryRequestSchema)],
      result: codec(PACKAGE_NAME + "#ReToolsRagQueryResult", ragQueryResultSchema),
    },
  ],
  model: { services: [], events: [], objects: [] },
};

class ReToolsGateway extends TypertRemoteService {
  constructor(ctx) {
    super(ctx, "reTools");
  }

  async getRoots() {
    return stateView();
  }

  async getSnapshot(request) {
    const root = normRoot(request?.root);
    if (!root) return { snapshot: null };
    return { snapshot: inventoryRoot(root) };
  }

  /** 登记一个已有目录为自定义根（可删）；绝不创建/修改目录本身。 */
  async addRoot(request) {
    const root = normRoot(request?.root);
    if (!root) return { ok: false, error: "未提供路径", ...stateView() };
    if (!existsSync(root)) return { ok: false, error: "路径不存在：请先创建该文件夹", ...stateView() };
    if (!isDir(root)) return { ok: false, error: "路径不是文件夹", ...stateView() };
    const st = readState();
    const custom = Array.isArray(st.roots) ? st.roots.map(normRoot) : [];
    if (!custom.includes(root)) custom.push(root);
    await writeState({ roots: [...new Set(custom)].filter(Boolean) });
    return { ok: true, error: null, ...stateView() };
  }

  /** 从登记里移除一个自定义根（不碰磁盘）；若它是默认根则同时清空默认。 */
  async removeRoot(request) {
    const root = normRoot(request?.root);
    if (!root) return { ok: false, error: "未提供路径", ...stateView() };
    const st = readState();
    const custom = Array.isArray(st.roots) ? st.roots.map(normRoot) : [];
    const next = custom.filter((r) => r !== root);
    const patch = { roots: next };
    if ((st.defaultRoot && normRoot(st.defaultRoot) === root)) patch.defaultRoot = undefined;
    await writeState(patch);
    return { ok: true, error: null, ...stateView() };
  }

  /** 设默认根（须为已存在目录；不要求已登记）。 */
  async setDefault(request) {
    const root = normRoot(request?.root);
    if (!root) return { ok: false, error: "未提供路径", ...stateView() };
    if (!existsSync(root)) return { ok: false, error: "路径不存在：请先创建该文件夹", ...stateView() };
    if (!isDir(root)) return { ok: false, error: "路径不是文件夹", ...stateView() };
    await writeState({ defaultRoot: root });
    return { ok: true, error: null, ...stateView() };
  }

  async forgetDefault() {
    await writeState({ defaultRoot: undefined });
    return { ok: true };
  }

  async bootstrap(request) {
    const root = normRoot(request?.root);
    if (!root) {
      return { ok: false, error: "未提供路径", snapshot: null };
    }
    // 1) 必须存在、必须是目录
    if (!existsSync(root)) {
      return { ok: false, error: "路径不存在：请选择一个已有的文件夹", snapshot: null };
    }
    if (!isDir(root)) {
      return { ok: false, error: "路径不是文件夹", snapshot: null };
    }
    // 2) 拒绝非空
    if (entries(root).length > 0) {
      return { ok: false, error: "目标文件夹非空，已拒绝（框架只会写入一个全新/空文件夹）", snapshot: null };
    }
    // 3) scaffold 必须在本插件包内
    if (!isDir(SCAFFOLD_DIR)) {
      return { ok: false, error: "插件内未找到脚手架（scaffold 缺失）", snapshot: null };
    }
    // 4) 复制脚手架内容到目标根（async 复制，避免同步阻塞宿主事件循环）
    try {
      await cpAsync(SCAFFOLD_DIR, root, { recursive: true });
    } catch (cause) {
      return { ok: false, error: "创建失败：" + String(cause?.message || cause), snapshot: null };
    }
    // 5) 记账：设默认 + 登记为自定义根
    const st = readState();
    const custom = Array.isArray(st.roots) ? st.roots.map(normRoot) : [];
    if (!custom.includes(root)) custom.push(root);
    await writeState({ defaultRoot: root, roots: custom.filter(Boolean) });
    return { ok: true, error: null, snapshot: inventoryRoot(root) };
  }

  /** 运行知识库 RAG 检索（scaffold 内置 rag_build_v2.py），返回结构化命中。 */
  async ragQuery(request) {
    const root = normRoot(request?.root);
    const q = (request?.query || "").trim();
    if (!root || !q) return { ok: false, error: "缺少 root 或查询词", hits: [] };
    const toolDir = pathJoin(root, "08-知识库", "06-工具");
    const script = pathJoin(toolDir, "rag_build_v2.py");
    if (!existsSync(script)) return { ok: false, error: "未找到 rag_build_v2.py（先建库或用脚本构建）", hits: [] };
    const db = pathJoin(toolDir, "kb_index_v2.jsonl");
    if (!existsSync(db)) return { ok: false, error: "索引不存在，请先运行 rag_build_v2.py build", hits: [] };
    const top = Number.isInteger(request?.top) && request.top > 0 ? request.top : 5;
    const domain = request?.domain || "";
    const args = [script, "query", q, "--top", String(top)];
    if (domain) args.push("--domain", domain);
    try {
      const { stdout } = await promisify(execFile)("python", args, {
        cwd: toolDir,
        maxBuffer: 4 * 1024 * 1024,
        windowsHide: true,
      });
      const hits = [];
      const lines = stdout.split(/\r?\n/);
      let cur = null;
      for (const line of lines) {
        const m = line.match(/^(\d\.\d{3})\s+(.+?)\s+\[([^\]]*)\]\s+#(.*)$/);
        if (m) {
          if (cur) hits.push(cur);
          cur = { score: parseFloat(m[1]), doc: m[2].trim(), domain: m[3].trim(), title: m[4].trim(), snippet: "" };
        } else if (cur && line.trim().length > 0) {
          cur.snippet = (cur.snippet ? cur.snippet + " " : "") + line.trim();
        }
      }
      if (cur) hits.push(cur);
      return { ok: true, error: null, hits: hits.slice(0, top) };
    } catch (cause) {
      return { ok: false, error: "检索失败：" + String(cause?.stderr || cause?.message || cause), hits: [] };
    }
  }
}

/* ----------------------------- status tool ----------------------------- */

const SCAFFOLD_DIRS = [
  "01-识别侦查",
  "02-静态分析",
  "03-动态调试",
  "04-网络抓包",
  "05-修改重打包",
  "06-辅助脚本",
  "07-项目",
  "08-知识库",
  "09-技能库",
];

const statusTool = {
  name: "re_tools_status",
  description:
    "RE-Tools 框架状态检查：given a root path (e.g. D:/RE-Tools), report whether the framework skeleton directories exist and whether each has any content. Read-only.",
  parameters: {
    type: "object",
    properties: {
      root: { type: "string", description: "Absolute path to the RE-Tools root directory." },
    },
    required: ["root"],
    additionalProperties: false,
  },
  output: objectOutput,
  execute({ root }) {
    if (!root) return { root, version: VERSION, error: "no root" };
    const report = { root, version: VERSION, dirs: {} };
    for (const name of SCAFFOLD_DIRS) {
      const p = pathJoin(root, name);
      const exists = existsSync(p);
      let entriesCount = 0;
      let nonReadme = 0;
      if (exists && isDir(p)) {
        const items = entries(p);
        entriesCount = items.length;
        nonReadme = items.filter((d) => d.name !== "README.md" && d.name !== "索引.md").length;
      }
      report.dirs[name] = { exists, entries: entriesCount, nonReadme };
    }
    return report;
  },
};

/* ----------------------------- plugin ----------------------------- */

export const name = PACKAGE_NAME;
export const inject = ["tools", "systemPrompt", "typert"];

export function apply(ctx) {
  // 远程服务挂在根上下文：确保 Typert Gateway（其自身就在根上下文 + host isolate）
  // 能通过 this.ctx.get("reTools") 解析到活动实例，规避 scope/isolate 不可见。
  const gateway = new ReToolsGateway(ctx.root ?? ctx);

  ctx.effect(() =>
    ctx.systemPrompt.section({
      name: "re-tools-framework:rules",
      order: 90,
      text: FRAMEWORK_TEXT,
    })
  );
  ctx.effect(() => ctx.tools.register(statusTool), "re-tools-framework: status tool");
  ctx.effect(() => ctx.typert.register(MANIFEST), "re-tools-framework: remote manifest");
  void gateway;
}
