import { expect, test } from "@playwright/test";

const map = "/ideas/2026/post-training-map/";

test("the full map opens on the findings shown in each article step", async ({ page, context }) => {
  test.setTimeout(60_000);
  await page.goto("/ideas/2026/post-training-misalignment-sources/");
  const steps = page.locator('[data-map-state^="lens=band"]');
  const explorer = await context.newPage();
  const panel = explorer.locator("#panel");
  const ids = (root = panel) => root.locator("[data-node]").evaluateAll(nodes => nodes.map(n => n.getAttribute("data-node")).sort());
  expect(await steps.count()).toBeGreaterThan(0);
  for (const step of await steps.all()) {
    await step.evaluate(el => window.scrollTo({ top: scrollY + el.getBoundingClientRect().top - innerHeight * 0.45, behavior: "instant" }));
    await expect(step).toHaveClass(/is-active/);
    const href = await step.evaluate(el => el.closest("[data-scrolly]")!.querySelector<HTMLAnchorElement>(".scrolly-open")!.href);
    await explorer.goto(href);
    const params = new URLSearchParams((await step.getAttribute("data-map-state"))!);
    const cards = params.get("cards")!.split(",").sort();
    const focus = params.get("hl")?.split(",");
    const highlighted = cards.filter(id => focus?.includes(id));
    await expect.poll(() => ids()).toEqual(cards);
    await expect.poll(() => ids(panel.locator(".blinks").first())).toEqual(highlighted.length ? highlighted : cards);
    const question = panel.locator("[data-ask=rl]");
    if (params.get("question") === "1") {
      await question.click();
      await expect(explorer).toHaveURL(/#lens=band&band=questions&ask=rl$/);
      await expect(panel.locator("h2")).toContainText("Does RL");
      await explorer.goBack();
      await expect(explorer).toHaveURL(href);
      await expect(explorer.locator(".blink.question path")).toBeVisible();
      await expect.poll(() => ids()).toEqual(cards);
    } else {
      await expect(question).toHaveCount(0);
    }
  }
});

test("the article's closing link opens all six questions in a new tab on a phone", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 680 });
  await page.goto("/ideas/2026/post-training-misalignment-sources/");
  const link = page.getByRole("link", { name: /Explore six of these open questions/ });
  await expect(link).toBeVisible();
  expect(await link.evaluate(el => el.scrollWidth <= el.clientWidth && el.getBoundingClientRect().right <= innerWidth)).toBe(true);
  const popup = page.waitForEvent("popup");
  await link.click();
  const explorer = await popup;
  await expect(explorer).toHaveURL(map + "#lens=band&band=questions");
  await expect(explorer.locator("#panel .q-choice")).toHaveCount(6);
  await expect(explorer.locator(".q-row")).toHaveCount(6);
});

test("browsing an article selection stays within the visible cards until the reader expands it", async ({ page }) => {
  await page.goto(map + "#lens=band&band=def&show=col-rlvr,col-eval&cards=b-conceal,b-def-monitor,b-def-cai&hl=b-def-monitor");
  const panel = page.locator("#panel");
  await expect(panel.locator("[data-node=b-def-cai]")).toHaveCount(0);
  await panel.locator("[data-node=b-def-monitor]").click();
  await expect(panel.locator(".bsetting")).toContainText("Simulated deployment");
  await expect(panel.locator("[data-node=b-def-graft]")).toHaveCount(0);
  await panel.locator("[data-node=b-conceal]").click();
  await panel.locator("[data-node=col-rlvr]").click();
  await expect(panel.locator("[data-node=b-def-graft]")).toHaveCount(0);
  await panel.locator("[data-clear]").click();
  await expect(panel.locator("[data-node]")).toHaveCount(2);
  await panel.locator("[data-band=def]").click();
  await expect(panel.locator("[data-node=b-def-graft]").first()).toBeVisible();
  await expect(page).toHaveURL(/#lens=band&band=def$/);
});

test("a finding links to its sources and to related behavior in another stage", async ({ page }) => {
  await page.goto(map + "#lens=band&band=era1");
  const panel = page.locator("#panel");
  await panel.locator(".blinks [data-node=b-syc-cave]").click();
  await expect(panel.getByRole("link", { name: /Yao/ })).toHaveAttribute("href", "https://arxiv.org/abs/2610.37788");
  await panel.locator("[data-node=b-syc-pref]").click();
  await expect(page).toHaveURL(/sel=b-syc-pref/);
  await expect(page.locator(".node.sel")).toHaveAttribute("data-id", "b-syc-pref");
  await panel.locator("[data-node=col-pref]").click();
  await expect(panel.getByRole("heading", { name: "Preference training" })).toBeVisible();
  await panel.locator("[data-node=b-def-cai]").click();
  await expect(page).toHaveURL(/band=def&sel=b-def-cai/);
  await expect(page.locator(".node.sel")).toHaveAttribute("data-id", "b-def-cai");
  await page.goBack();
  await expect(page).toHaveURL(/band=era1&sel=col-pref/);
});

test("standalone search finds explanations and cited authors on a phone", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(map);
  await expect(page.locator("#panel h2")).toBeVisible();
  await page.getByRole("button", { name: "Search", exact: true }).click();
  const search = page.getByRole("searchbox");
  await search.fill("sycophancy");
  const results = page.getByRole("dialog", { name: "Search" });
  await expect(results).toContainText("Caving when the user objects");
  await search.fill("Simulated deployment");
  await expect(results).toContainText("Monitors and control protocols");
  await search.fill("Yao");
  await results.getByRole("button", { name: /Deferring to a view/ }).click();
  await expect(page).toHaveURL(/lens=band&sel=b-syc-defer/);
  await expect(page.locator("#panel h2")).toHaveText("Deferring to a view stated in the prompt");
  await expect(page.locator("#panel").evaluate(el => el.scrollWidth <= el.clientWidth)).resolves.toBe(true);
});

test("each open question connects its stages, cited evidence and findings", async ({ page }) => {
  await page.goto(map + "#lens=band");
  await page.locator("#bandsteps [data-band=questions]").click();
  const panel = page.locator("#panel");
  const rows = page.locator("#map .q-row");
  const index = panel.locator(".q-choice");
  await expect(rows).toHaveCount(6);
  await expect(index).toHaveCount(6);
  for (let i = 0; i < 6; i++) {
    const row = rows.nth(i);
    const title = await index.nth(i).locator("span").innerText();
    await expect(row).toHaveAccessibleName(title);
    expect(await row.locator(".q-stop").count()).toBeGreaterThan(1);
    await row.click();
    await expect(panel.locator("h2")).toHaveText(title);
    await expect(panel.locator(".q-gap")).toContainText("What remains open");
    expect(await panel.locator(".q-evidence").count()).toBeGreaterThan(1);
    await expect(panel.locator(".q-evidence:not(:has(a.cite)), .q-evidence span.cite")).toHaveCount(0);
    const ids = await panel.locator(".blinks button").evaluateAll(links => links.map(a => a.getAttribute("data-node")).sort());
    expect(ids.length).toBeGreaterThan(1);
    await expect.poll(() => page.locator('#map .node[data-id^="b-"][opacity="1"]').evaluateAll(nodes =>
      nodes.map(n => n.getAttribute("data-id")).sort())).toEqual(ids);
    await panel.getByRole("button", { name: /All questions/ }).click();
  }
});

test("a question stays on the map while other findings are shown for context", async ({ page }) => {
  const panel = page.locator("#panel");
  const context = panel.getByRole("checkbox", { name: "Show other findings on the map" });
  const other = page.locator('.node[data-id=b-gpt4o][opacity="1"]');
  await page.goto(map + "#lens=band&band=questions");
  await expect(page.locator("#bandsteps .on")).toHaveText("Open questions");
  await expect(page.locator("#question-views, #panel [data-band]")).toHaveCount(0);
  await expect(context).toHaveCount(0);
  await page.locator(".q-row[data-ask=rl]").press("Enter");
  await expect(panel.locator("h2")).toContainText("Does RL");
  await expect(context).not.toBeChecked();
  await expect(other).toHaveCount(0);
  await context.press("Space");
  await expect(page).toHaveURL(/#lens=band&band=questions&ask=rl&view=findings$/);
  await expect(context).toBeFocused();
  await expect(other).toBeVisible();
  await page.reload();
  await expect(context).toBeChecked();
  await expect(page.locator("#bandsteps .on")).toHaveText("Open questions");
  await expect(page.locator(".q-row")).toHaveAttribute("data-ask", "rl");
  await expect(page.locator(".node[data-id=b-hack] .state")).not.toHaveClass(/soft/);
  await expect(other.locator(".state")).toHaveClass(/soft/);
  await other.click();
  await expect(panel.locator(".q-choice")).toHaveAttribute("data-ask", "sycophancy");
  await expect(panel).not.toContainText("Other findings for this question");
  await panel.getByRole("button", { name: /Back to question/ }).click();
  await panel.locator("[data-node=b-hack]").click();
  await expect(panel.locator("h2")).toContainText("Special-casing");
  await panel.getByRole("button", { name: /Back to question/ }).click();
  await expect(panel.locator("h2")).toContainText("Does RL");
  await panel.getByRole("button", { name: /Next question/ }).click();
  await expect(page).toHaveURL(/ask=strategy&view=findings$/);
  await page.goBack();
  await expect(panel.locator("h2")).toContainText("Does RL");
  await expect(context).toBeChecked();
  await context.uncheck();
  await expect(page).toHaveURL(/#lens=band&band=questions&ask=rl$/);
  await expect(other).toHaveCount(0);
  await expect(page.locator(".q-row")).toHaveAttribute("data-ask", "rl");
  await context.check();
  await page.keyboard.press("Escape");
  await expect(page).toHaveURL(/#lens=band&band=questions$/);
  await expect(context).toHaveCount(0);
  await expect(page.locator(".q-row")).toHaveCount(6);
  await panel.locator(".q-choice[data-ask=sycophancy]").click();
  await expect(context).not.toBeChecked();
  await expect(other.locator(".state")).not.toHaveClass(/soft/);
  await expect(page.locator(".q-row")).toHaveAttribute("data-ask", "sycophancy");
});

test("phone search opens a question and can leave it for an unrelated finding", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(map);
  const search = page.getByRole("searchbox");
  const results = page.getByRole("dialog", { name: "Search" });
  await page.getByRole("button", { name: "Search", exact: true }).click();
  await search.fill("open questions");
  await results.getByRole("button", { name: /Does RL select/ }).click();
  await expect(page).toHaveURL(/band=questions&ask=rl$/);
  await expect(page.locator("#bandsteps .on")).toBeInViewport();
  await expect(page.locator("#bandsteps [data-band=all]")).toBeInViewport({ ratio: 0.99 });
  await expect(page.locator("#panel h2")).toContainText("Does RL");
  await page.getByRole("button", { name: "Search", exact: true }).click();
  await search.fill("GPT-4o rollback");
  await results.getByRole("button", { name: /GPT-4o rollback/ }).click();
  await expect(page).toHaveURL(/#lens=band&sel=b-gpt4o$/);
  await expect(page.locator(".node.sel")).toHaveAttribute("data-id", "b-gpt4o");
  await expect(page.locator("#panel [data-other-findings]")).toHaveCount(0);
});

test("the questions layout is unavailable to embedded article maps", async ({ page }) => {
  await page.goto(map + "?embed=1#lens=band&band=questions&ask=rl");
  await expect(page.locator("body")).toHaveAttribute("data-lens", "band");
  await expect(page.locator("[data-band=questions], .q-row, [data-other-findings]")).toHaveCount(0);
});

// The build's link checker can't see links the explorer's script writes.
test("each overview links to its article, and going back returns to the same view", async ({ page }) => {
  for (const [hash, title] of [
    ["", "The building blocks of post-training"],
    ["#lens=band", "Where misaligned behavior comes from"],
  ]) {
    await page.goto("about:blank");
    await page.goto(map + hash);
    await page.locator("#panel").getByRole("link", { name: title }).click();
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(title);
    await page.goBack();
    await expect(page.locator("#panel").getByRole("link", { name: title })).toBeVisible();
  }
  await page.goto("about:blank");
  await page.goto(map);
  const series = page.locator("#panel .foot").getByRole("link", { name: "post-training articles" });
  expect((await page.request.get((await series.getAttribute("href"))!)).ok()).toBe(true);
});
