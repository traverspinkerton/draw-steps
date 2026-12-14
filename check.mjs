import { chromium } from "playwright";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
const server = spawn(process.execPath, [
  "node_modules/vite/bin/vite.js",
  "preview",
  "--port",
  "4217",
  "--strictPort",
]);
await new Promise((resolve, reject) => {
  server.stdout.on("data", (s) => {
    if (s.toString().includes("4217")) resolve();
  });
  server.on("exit", reject);
});
const b = await chromium.launch();
try {
  const page = await b.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text().slice(0, 200));
  });
  await page.goto("http://localhost:4217/");
  const click = (name) =>
    page.getByRole("button", { name, exact: true }).click();
  const difficulty = page.getByLabel("Difficulty");
  assert.equal(await difficulty.inputValue(), "0");
  await difficulty.selectOption("2");
  await page.reload();
  assert.equal(await difficulty.inputValue(), "2");
  assert.match(await page.locator("article").first().innerText(), /15 steps/);
  await difficulty.selectOption("0");
  await click("Animals");
  assert.equal(await page.locator("article").count(), 3);
  await click("Save Baby Dino");
  await page.reload();
  await click("My favorites");
  assert.equal(await page.locator("article").count(), 1);
  await click("All");
  await page.setViewportSize({ width: 390, height: 844 });
  assert(await page.evaluate(() => document.body.scrollWidth <= innerWidth));
  await page.fill("form input", "a purple cat wearing a crown");
  await page.click("form button");
  await click("Pause");
  await click("Next step");
  assert.match(await page.innerText(".instruction"), /Step 2/);
  await click("Previous step");
  await page.locator(".timeline").press("End");
  await page.waitForSelector("text=Hooray!");
  assert.equal((await page.locator("dialog .art>g").count()) > 7, true);
  await click("Replay");
  await click("Close");
  await page.fill("form input", "stitch and angel riding a tandem bicycle");
  await page.click("form button");
  assert.match(await page.innerText("[role=alert]"), /stitch.*angel/);
  await page.click(".suggestion button");
  await click("Pause");
  const timeline = page.locator(".timeline");
  const last = Number(await timeline.getAttribute("max")) - 1;
  assert.equal(last, 7);
  async function scrub(t) {
    await timeline.evaluate((el, t) => {
      Object.getOwnPropertyDescriptor(
        HTMLInputElement.prototype,
        "value",
      ).set.call(el, String(t));
      el.dispatchEvent(new Event("input", { bubbles: true }));
    }, t);
  }
  await scrub(last - 0.1);
  const palette = () =>
    page
      .locator("dialog .art > g:not(:last-child) path")
      .evaluateAll((nodes) => [
        ...new Set(
          nodes.flatMap((n) => [
            n.getAttribute("fill"),
            n.getAttribute("stroke"),
          ]),
        ),
      ]);
  assert.deepEqual((await palette()).sort(), ["#30283b", "#ffffff", "none"]);
  await scrub(last + 0.85);
  assert.match(await page.innerText(".instruction"), /color your drawing/);
  assert.ok((await palette()).includes("#ff655b"));
  await scrub(last - 0.1);
  assert.deepEqual((await palette()).sort(), ["#30283b", "#ffffff", "none"]);
  await click("Close");
  await click("Food");
  await page.locator("article .card").last().click();
  const file = page.waitForEvent("download", { timeout: 45000 });
  await click("Download video");
  const video = await file;
  const path = await video.path();
  const bytes = await import("node:fs").then((fs) => fs.readFileSync(path));
  assert(bytes.length > 50000);
  const info = await page.evaluate(async (base64) => {
    const el = document.createElement("video");
    el.src = "data:video/webm;base64," + base64;
    await new Promise((resolve, reject) => {
      el.onloadedmetadata = resolve;
      el.onerror = reject;
    });
    const canvas = document.createElement("canvas");
    canvas.width = 960;
    canvas.height = 720;
    const ctx = canvas.getContext("2d");
    async function sample(t) {
      await new Promise((resolve) => {
        el.onseeked = resolve;
        el.currentTime = t;
      });
      ctx.drawImage(el, 0, 0);
      const pixels = ctx.getImageData(200, 80, 560, 480).data;
      let red = 0;
      for (let i = 0; i < pixels.length; i += 4)
        if (pixels[i] - pixels[i + 1] > 80) red++;
      return red;
    }
    return [
      el.videoWidth,
      el.videoHeight,
      el.duration,
      await sample(23.8),
      await sample(29),
    ];
  }, bytes.toString("base64"));
  console.log(video.suggestedFilename(), info);
  assert.deepEqual(info.slice(0, 3), [960, 720, 30]);
  assert.ok(info[3] < 20 && info[4] > 5000);
  assert.deepEqual(errors, []);
} finally {
  await b.close();
  server.kill();
}
