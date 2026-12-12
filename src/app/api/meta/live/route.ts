import { NextResponse } from "next/server";
import { promises as fs } from "fs";
import path from "path";
import { spawn } from "child_process";
import { formatPatchBadge } from "@/data/patchMeta";

type CacheBox = {
  at: number;
  payload: Record<string, unknown>;
};

declare global {
  // eslint-disable-next-line no-var
  var __wgaPatchCache: CacheBox | undefined;
}

const CACHE_MS = 6 * 60 * 60 * 1000;
const PATCH_PATH = path.join(process.cwd(), "data", "patch.json");

async function readPatch(): Promise<Record<string, unknown>> {
  try {
    const raw = await fs.readFile(PATCH_PATH, "utf8");
    return JSON.parse(raw) as Record<string, unknown>;
  } catch {
    const now = new Date();
    const display = now.toLocaleDateString("ru-RU");
    return {
      updatedAt: now.toISOString().slice(0, 10),
      updatedAtDisplay: display,
      patch: "авто",
      badge: `🟢 Данные и сборки актуальны на: ${display} • Патч авто`,
      top10: [],
      changes: [],
      tiers: [],
    };
  }
}

function runScraper(): Promise<boolean> {
  return new Promise((resolve) => {
    const py = process.platform === "win32" ? "python" : "python3";
    const child = spawn(py, ["scraper/fetch_latest_data.py"], {
      cwd: process.cwd(),
      stdio: "ignore",
    });
    const t = setTimeout(() => {
      try {
        child.kill();
      } catch {
        /* */
      }
      resolve(false);
    }, 20000);
    child.on("exit", (code) => {
      clearTimeout(t);
      resolve(code === 0);
    });
    child.on("error", () => {
      clearTimeout(t);
      resolve(false);
    });
  });
}

export async function GET() {
  const now = Date.now();
  if (globalThis.__wgaPatchCache && now - globalThis.__wgaPatchCache.at < CACHE_MS) {
    return NextResponse.json({
      ...globalThis.__wgaPatchCache.payload,
      cached: true,
      cacheAgeSec: Math.round((now - globalThis.__wgaPatchCache.at) / 1000),
    });
  }
  const payload = await readPatch();
  if (!payload.badge) {
    payload.badge = formatPatchBadge(payload as never);
  }
  globalThis.__wgaPatchCache = { at: now, payload };
  return NextResponse.json({ ...payload, cached: false });
}

export async function POST(req: Request) {
  // Admin refresh — best-effort scrape, then bust cache
  let force = false;
  try {
    const body = await req.json();
    force = Boolean(body?.force);
  } catch {
    force = true;
  }
  if (force) {
    await runScraper();
  }
  const payload = await readPatch();
  const now = new Date();
  const display = now.toLocaleDateString("ru-RU");
  payload.updatedAt = now.toISOString().slice(0, 10);
  payload.updatedAtDisplay = display;
  payload.badge =
    typeof payload.patch === "string"
      ? `🟢 Данные и сборки актуальны на: ${display} • Патч ${payload.patch}`
      : formatPatchBadge(payload as never);
  try {
    await fs.writeFile(PATCH_PATH, JSON.stringify(payload, null, 2), "utf8");
  } catch {
    /* read-only FS on some hosts — still return fresh badge */
  }
  globalThis.__wgaPatchCache = { at: Date.now(), payload };
  return NextResponse.json({ ok: true, ...payload, cached: false });
}
