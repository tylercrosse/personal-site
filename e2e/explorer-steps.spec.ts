/**
 * Pins what each scrolly map step in the articles shows.
 *
 * Every <MapStep state="..."> inside a <ScrollyMap> in src/content is loaded
 * the way the article loads it: the explorer in embed mode (?embed=1) in a
 * same-origin iframe the size of the article's map frame, driven by the same
 * { type: "pt-explorer:state", state } message ScrollyMap sends once the map
 * says it's ready. Each state gets a fresh frame. Once the view has settled the
 * test records the lens, which grid cells are lit, and for every node whether
 * it's shown, ghosted or hidden, with its dim / soft / sel / muted classes. That
 * is compared, independent of node order, with e2e/baselines/explorer-steps.json.
 *
 * Run it on a port of its own, so Playwright can't reuse a dev server from
 * another checkout:
 *
 *   PLAYWRIGHT_PORT=4399 pnpm exec playwright test e2e/explorer-steps.spec.ts
 *
 * After an intended change to what a step shows, rewrite the baseline and
 * review its diff:
 *
 *   UPDATE_EXPLORER_BASELINE=1 PLAYWRIGHT_PORT=4399 pnpm exec playwright test e2e/explorer-steps.spec.ts
 */
import { expect, test, type BrowserContext, type Page } from "@playwright/test";
import { readFileSync, readdirSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const contentDir = join(root, "src/content");
const baselinePath = join(root, "e2e/baselines/explorer-steps.json");
const UPDATE = process.env.UPDATE_EXPLORER_BASELINE === "1";
const UPDATE_HINT =
  "UPDATE_EXPLORER_BASELINE=1 PLAYWRIGHT_PORT=4399 pnpm exec playwright test e2e/explorer-steps.spec.ts";

// The article's map frame beside the text in a 1440 × 900 window. What an embed
// shows depends on its size: parts the frame would cut through are left out.
const FRAME = { width: 844, height: 848 };
// Any same-origin path the dev server doesn't serve; the test answers it with the host page.
const HOST_PATH = "/__explorer-steps-host__";

type View = { lens: string; cellsOn: string[]; nodes: Record<string, string> };
type Baseline = Record<string, Record<string, View>>;
type Step = { state: string; src: string };

// ---- What the articles ask for

/** The explorer URL ScrollyMap uses when a block doesn't pass `src`. */
function defaultSrc(): string {
  const file = join(root, "src/components/ideas/post-training/ScrollyMap.astro");
  const m = readFileSync(file, "utf8").match(/\bsrc\s*=\s*"([^"]+)"/);
  if (!m) throw new Error(`Couldn't find the default src in ${relative(root, file)}`);
  return m[1];
}

function attrs(s: string): Record<string, string> {
  const out: Record<string, string> = {};
  for (const m of s.matchAll(/([\w-]+)=(?:"([^"]*)"|'([^']*)')/g)) out[m[1]] = m[2] ?? m[3];
  return out;
}

const TAG_ATTRS = String.raw`((?:\s+[\w-]+(?:=(?:"[^"]*"|'[^']*'|\{[^}]*\}))?)*)\s*\/?>`;

/** Each article (by its path under src/content) with its map steps' states, in order, without repeats. */
function articles(): Map<string, Step[]> {
  const src = defaultSrc();
  const out = new Map<string, Step[]>();
  const files = (readdirSync(contentDir, { recursive: true }) as string[])
    .filter((f) => f.endsWith(".mdx"))
    .sort();
  for (const file of files) {
    const text = readFileSync(join(contentDir, file), "utf8");
    if (!text.includes("<ScrollyMap")) continue;
    const key = file.split(sep).join("/").replace(/\/index\.mdx$/, "").replace(/\.mdx$/, "");
    const steps: Step[] = [];
    const block = new RegExp(String.raw`<ScrollyMap${TAG_ATTRS}([\s\S]*?)<\/ScrollyMap>`, "g");
    for (const [, open, body] of text.matchAll(block)) {
      const blockSrc = attrs(open).src ?? src;
      for (const [, a] of body.matchAll(new RegExp(String.raw`<MapStep${TAG_ATTRS}`, "g"))) {
        const { state } = attrs(a);
        if (state === undefined) continue; // a figure step (fig=), not the map
        if (!steps.some((s) => s.state === state && s.src === blockSrc)) steps.push({ state, src: blockSrc });
      }
    }
    if (steps.length) out.set(key, steps);
  }
  return out;
}

// ---- Loading a step

// Google Fonts responses, fetched once per worker. The explorer measures its labels in Inter (it
// waits up to 1.5s for it), and what an embed frames depends on those widths, so every frame must
// get the real font, quickly. Node's fetch, not route.fetch(), which can take seconds a request.
const fontCache = new Map<string, { status: number; headers: Record<string, string>; body: Buffer }>();

async function cacheFonts(context: BrowserContext) {
  await context.route(/^https:\/\/fonts\.(googleapis|gstatic)\.com\//, async (route) => {
    const req = route.request();
    let hit = fontCache.get(req.url());
    if (!hit) {
      // The stylesheet Google sends depends on the browser asking.
      const res = await fetch(req.url(), { headers: { "user-agent": req.headers()["user-agent"] ?? "" } });
      const headers = Object.fromEntries(res.headers);
      // The body comes back decoded, so it goes out without its encoding and length.
      delete headers["content-encoding"];
      delete headers["content-length"];
      hit = { status: res.status, headers, body: Buffer.from(await res.arrayBuffer()) };
      if (res.ok) fontCache.set(req.url(), hit);
    }
    await route.fulfill(hit);
  });
}

// The explorer measures its labels with canvas text widths, so it waits for the Inter weights it
// measures with (document.fonts.load) before laying itself out, giving up after 1.5s. This records
// when those weights finished loading, so the test can check the explorer laid out with Inter rather
// than taking the timeout path in the fallback font. It only observes; it doesn't change any waiting.
function recordInter() {
  const fonts = ["400 11px Inter", "500 12.5px Inter", "600 13.5px Inter"];
  const load = FontFaceSet.prototype.load;
  FontFaceSet.prototype.load = function (this: FontFaceSet, ...args: Parameters<FontFaceSet["load"]>) {
    return load.apply(this, args).then((faces) => {
      if (fonts.every((f) => this.check(f))) (window as any).ptInterAt ??= Date.now();
      return faces;
    });
  };
}

async function serveHost(page: Page) {
  // A bare same-origin host page, so the frame sees a parent as it does in an article.
  await page.route(`**${HOST_PATH}`, (route) =>
    route.fulfill({
      contentType: "text/html",
      body: `<!doctype html><html data-effective-theme="light"><body style="margin:0">
<script>window.mapReady = 0; addEventListener("message", (ev) => { if (ev.data?.type === "pt-explorer:ready") window.mapReady = Date.now(); });</script>
<iframe id="map" style="border:0;display:block;width:${FRAME.width}px;height:${FRAME.height}px" tabindex="-1" aria-hidden="true" inert></iframe>
</body></html>`,
    }),
  );
}

async function showStep(page: Page, step: Step): Promise<View> {
  await page.goto(HOST_PATH);
  await page.evaluate((src) => {
    (document.getElementById("map") as HTMLIFrameElement).src = `${src}?embed=1`;
  }, step.src);
  await page.waitForFunction(() => (window as any).mapReady > 0, null, { timeout: 15_000 });

  const frame = page.frame({ url: (u) => u.searchParams.get("embed") === "1" });
  if (!frame) throw new Error("The map frame didn't load");
  // The map says it's ready at the end of laying itself out, so Inter must have loaded by then.
  const interAt = await frame.evaluate(() => (window as any).ptInterAt as number | undefined);
  const readyAt = await page.evaluate(() => (window as any).mapReady as number);
  expect(interAt !== undefined && interAt <= readyAt, "Inter didn't load before the map laid itself out; the baseline is recorded with Inter").toBe(true);

  // Exactly what ScrollyMap sends.
  await page.evaluate((state) => {
    const map = document.getElementById("map") as HTMLIFrameElement;
    map.contentWindow!.postMessage({ type: "pt-explorer:state", state }, location.origin);
  }, step.state);
  // The explorer's own globals: the host's view has arrived and no tween is running.
  await frame.waitForFunction(() => eval("driven") === true && eval("animating") === false);

  // Settled when two reads a couple of frames apart agree.
  let last = "";
  for (let i = 0; i < 50; i++) {
    const view = await frame.evaluate(readView);
    const json = JSON.stringify(view);
    if (json === last) return view;
    last = json;
    await frame.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(r, 50)))));
  }
  throw new Error(`The map never settled on ${step.state}`);
}

/** Runs in the frame. */
function readView() {
  const nodes: Record<string, string> = {};
  for (const g of document.querySelectorAll<SVGGElement>(".node[data-id]")) {
    const id = g.dataset.id!;
    const o = Number(g.getAttribute("opacity"));
    // Ghosted: a reveal hasn't reached it yet (the explorer's GHOST opacity, 0.07).
    const vis = o === 1 ? "shown" : o === 0 ? "hidden" : Math.abs(o - 0.07) < 1e-9 ? "ghost" : `opacity=${o.toFixed(3)}`;
    let desc = vis;
    if (vis !== "hidden") {
      const s = g.querySelector(":scope > .state");
      const flags = [
        s?.classList.contains("dim") && "dim",
        s?.classList.contains("soft") && "soft",
        g.classList.contains("sel") && "sel",
        g.classList.contains("muted") && "muted",
      ].filter(Boolean);
      desc = [vis, ...flags].join(" ");
    }
    nodes[id] = id in nodes ? `DUPLICATE ID (${nodes[id]} / ${desc})` : desc;
  }
  const cellsOn = [...document.querySelectorAll<SVGElement>("[data-cell].on")].map((c) => c.dataset.cell!).sort();
  return { lens: document.body.dataset.lens ?? "", cellsOn, nodes };
}

// ---- Comparing

function sortedNodes(nodes: Record<string, string>) {
  return Object.fromEntries(Object.entries(nodes).sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0)));
}

function diff(want: View, got: View): string[] {
  const lines: string[] = [];
  if (want.lens !== got.lens) lines.push(`lens: ${want.lens} → ${got.lens}`);
  if (String(want.cellsOn) !== String(got.cellsOn))
    lines.push(`grid cells on: [${want.cellsOn.join(", ")}] → [${got.cellsOn.join(", ")}]`);
  const ids = [...new Set([...Object.keys(want.nodes), ...Object.keys(got.nodes)])].sort();
  for (const id of ids) {
    const a = want.nodes[id], b = got.nodes[id];
    if (a === b) continue;
    if (a === undefined) lines.push(`node ${id}: new, ${b}`);
    else if (b === undefined) lines.push(`node ${id}: gone (was ${a})`);
    else lines.push(`node ${id}: ${a} → ${b}`);
  }
  return lines;
}

function readBaseline(): Baseline {
  try {
    return JSON.parse(readFileSync(baselinePath, "utf8"));
  } catch {
    return {};
  }
}

// ---- Tests

const found = articles();

// One article's steps run in order in one worker, so an update can write the file once per article.
test.describe.configure({ mode: "default" });

test.use({ viewport: { width: FRAME.width + 40, height: FRAME.height + 40 } });

for (const [article, steps] of found) {
  test(`map steps in ${article} show what the baseline says`, async ({ page, context }) => {
    test.setTimeout(30_000 + steps.length * 15_000);
    await cacheFonts(context);
    await serveHost(page);
    await page.addInitScript(recordInter);
    const baseline = readBaseline()[article] ?? {};
    const recorded: Record<string, View> = {};

    for (const step of steps) {
      await test.step(step.state, async () => {
        const view = await showStep(page, step);
        recorded[step.state] = { ...view, nodes: sortedNodes(view.nodes) };
        if (UPDATE) return;
        const want = baseline[step.state];
        if (!want) {
          expect.soft(want, `No baseline for "${step.state}" in ${article}. Record it with:\n  ${UPDATE_HINT}`).toBeDefined();
          return;
        }
        const lines = diff(want, view);
        expect.soft(lines.join("\n"), `"${step.state}" in ${article} shows something other than its baseline (baseline → now)`).toBe("");
      });
    }

    if (UPDATE) {
      const all = readBaseline();
      all[article] = recorded;
      for (const key of Object.keys(all)) if (!found.has(key)) delete all[key];
      mkdirSync(dirname(baselinePath), { recursive: true });
      writeFileSync(baselinePath, JSON.stringify(all, null, 2) + "\n");
    }
  });
}

test("the Era 2 map keeps its frame and reveals the reward-hacking question at the recap", async ({ page, context }) => {
  await cacheFonts(context);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/ideas/2026/post-training-misalignment-sources/");

  const section = page.locator("[data-scrolly]").filter({ has: page.locator('[data-map-state*="question=1"]') });
  const map = section.frameLocator("iframe");
  const question = map.locator(".blink.question path");
  const camera = map.locator("#vp");
  let initialCamera: string | null = null;
  for (const card of ["b-hack", "b-conceal", "b-def-graft", "b-hack,b-conceal", "b-def-graft", "b-conceal", "b-hack"]) {
    const recap = card.includes(",");
    const step = section.locator(recap ? '[data-map-state*="question=1"]' : `[data-map-state$="hl=col-pre,col-rlvr,${card}"]`);
    await step.evaluate((el) => window.scrollTo({ top: window.scrollY + el.getBoundingClientRect().top - innerHeight * 0.45, behavior: "instant" }));
    await expect(step).toHaveClass(/is-active/);
    const highlighted = map.locator(`.node[data-id="${card.split(",")[0]}"][opacity="1"] > .state`);
    await expect(highlighted).not.toHaveClass(/dim/);
    await expect(map.locator(".blink path")).toHaveCount(recap ? 1 : 0);
    if (initialCamera === null) initialCamera = await camera.getAttribute("transform");
    expect(await camera.getAttribute("transform")).toBe(initialCamera);

    if (recap) {
      const gaps = await question.evaluate((element: SVGPathElement) => {
        const matrix = element.getScreenCTM()!;
        const start = element.getPointAtLength(0).matrixTransform(matrix);
        const end = element.getPointAtLength(element.getTotalLength()).matrixTransform(matrix);
        const pre = document.querySelector('.node[data-id="col-pre"] .box')!.getBoundingClientRect();
        const hack = document.querySelector('.node[data-id="b-hack"] .box')!.getBoundingClientRect();
        return [start.y - pre.bottom, start.x - (pre.left + pre.width / 2), end.x - hack.left, end.y - (hack.top + hack.height / 2)];
      });
      expect(gaps.every((distance) => Math.abs(distance) < 1)).toBe(true);
      await expect(question).toBeVisible();
      expect(await question.evaluate((element) => getComputedStyle(element).strokeDasharray)).not.toBe("none");
      await expect(map.getByText("learned during RL?", { exact: true })).toBeVisible();

      const popupPromise = page.waitForEvent("popup");
      await section.locator(".scrolly-open").click();
      const fullMap = await popupPromise;
      expect(new URL(fullMap.url()).hash).toContain("question=1");
      await expect(fullMap.locator(".blink.question path")).toBeVisible();
      await expect(fullMap.locator('.node[data-id="b-def-graft"][opacity="1"]')).toBeVisible();
      await expect(fullMap.locator('.node[data-id="col-env"][opacity="1"]')).toHaveCount(0);
      await fullMap.locator('#bandsteps [data-band="pre"]').click();
      await expect(fullMap.locator('.node[data-id="b-pt-text"][opacity="1"]')).toBeVisible();
      await fullMap.close();
    }
  }
});

test("generalization arrows follow the columns with highlighted evidence", async ({ page, context }) => {
  await cacheFonts(context);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/ideas/2026/post-training-misalignment-sources/");
  const section = page.locator("[data-scrolly]").filter({ has: page.locator('[data-map-state*="band=gen"]') });
  const map = section.frameLocator("iframe");
  const arrows = map.locator(".blink.arrow");
  for (const [highlight, active] of [
    ["&hl=col-env,b-gen-rh,b-agentic,b-broad", ["col-env"]],
    ["&hl=col-sft,b-gen-code,b-broad", ["col-sft"]],
    ["", ["col-env", "col-pre", "col-sft"]],
    ["&hl=col-pre,col-env,b-gen-rh,b-broad", ["col-env"]],
    ["&hl=col-pre,b-gen-pt,b-broad", ["col-pre"]],
  ] as const) {
    const step = section.locator(highlight ? `[data-map-state$="${highlight}"]` : '[data-map-state*="band=gen"]:not([data-map-state*="&hl="])');
    await step.evaluate(el => window.scrollTo({ top: scrollY + el.getBoundingClientRect().top - innerHeight * 0.45, behavior: "instant" }));
    await expect(step).toHaveClass(/is-active/);
    await expect(arrows).toHaveCount(3);
    await expect(map.locator('.node[data-id="b-broad"][opacity="1"] > .state')).not.toHaveClass(/dim|soft/);
    await expect.poll(() => arrows.evaluateAll(groups => groups
      .filter(group => getComputedStyle(group).visibility === "visible" && getComputedStyle(group.querySelector("path")!).opacity === "1")
      .map(group => group.getAttribute("data-arrow-column")).sort())).toEqual(active);
  }
});

test("the monitor warning follows the two findings as the reader scrolls in either direction", async ({ page, context }) => {
  await cacheFonts(context);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/ideas/2026/post-training-misalignment-sources/");
  const section = page.locator("[data-scrolly]").filter({ has: page.locator('[data-map-state*="band=def"]') });
  const map = section.frameLocator("iframe");
  const warning = map.locator(".blink.warn");
  for (const monitor of [false, true, false]) {
    const step = section.locator(monitor ? '[data-map-state*="&hl=col-rlvr,col-eval,b-conceal,b-def-monitor"]' : '[data-map-state*="&hl=col-env,b-def-mona"]');
    await step.evaluate(el => window.scrollTo({ top: scrollY + el.getBoundingClientRect().top - innerHeight * 0.45, behavior: "instant" }));
    await expect(step).toHaveClass(/is-active/);
    await expect(map.locator('.node[data-id="b-def-mona"][opacity="1"]')).toBeVisible();
    await expect(warning).toBeVisible({ visible: monitor });
    if (monitor) {
      for (const id of ["b-conceal", "b-def-monitor"]) {
        await expect(map.locator(`.node[data-id="${id}"][opacity="1"] > .state`)).not.toHaveClass(/dim|soft/);
      }
    }
  }
});

test("the baseline has no steps the articles no longer use", () => {
  test.skip(UPDATE, "the update rewrites the baseline");
  const stale: string[] = [];
  for (const [article, views] of Object.entries(readBaseline())) {
    const states = new Set((found.get(article) ?? []).map((s) => s.state));
    for (const state of Object.keys(views)) if (!states.has(state)) stale.push(`${article}: ${state}`);
  }
  expect(stale, `Stale baseline entries. Drop them with:\n  ${UPDATE_HINT}`).toEqual([]);
});
