import { chromium } from "playwright";

const GAME_URL = process.env.GAME_URL || "https://tranquil-gecko-96ae89.netlify.app/";
const browser = await chromium.launch({
  headless: true,
  args: ["--no-sandbox", "--enable-webgl", "--use-gl=angle", "--use-angle=swiftshader"]
});
const page = await browser.newPage({ viewport: { width: 1365, height: 768 } });
const pageErrors = [];
const consoleErrors = [];

page.on("pageerror", error => pageErrors.push(error.message));
page.on("console", message => {
  if (message.type() === "error") consoleErrors.push(message.text());
});

try {
  const response = await page.goto(GAME_URL, { waitUntil: "domcontentloaded", timeout: 60000 });
  if (!response || !response.ok()) {
    throw new Error(`Game page returned HTTP ${response?.status() ?? "no response"}`);
  }

  await page.locator("#load").waitFor({ state: "visible", timeout: 90000 });
  await page.waitForFunction(() => {
    const status = document.querySelector("#load")?.textContent || "";
    return status.includes("World ready");
  }, { timeout: 90000 });

  const canvas = page.locator("canvas").first();
  await canvas.waitFor({ state: "visible", timeout: 15000 });
  const canvasSize = await canvas.evaluate(el => ({ width: el.width, height: el.height }));
  if (canvasSize.width < 100 || canvasSize.height < 100) {
    throw new Error(`Game canvas has an invalid size: ${JSON.stringify(canvasSize)}`);
  }

  await page.locator("#start").click();
  await page.waitForFunction(() => {
    const overlay = document.querySelector("#overlay");
    return overlay && getComputedStyle(overlay).display === "none";
  }, { timeout: 10000 });

  // Exercise basic movement and interaction input for a short play session.
  await page.keyboard.down("KeyW");
  await page.waitForTimeout(1200);
  await page.keyboard.up("KeyW");
  await page.keyboard.press("KeyF");
  await page.keyboard.press("KeyE");
  await page.waitForTimeout(2500);

  await page.screenshot({ path: "deadzone-playtest.png", fullPage: true });
  const overlayDisplay = await page.locator("#overlay").evaluate(el => getComputedStyle(el).display);
  if (overlayDisplay !== "none") throw new Error("The game returned to its menu during the short play test.");
  if (pageErrors.length) throw new Error("Uncaught browser errors: " + pageErrors.join(" | "));

  console.log("PASS: game loaded, world initialized, canvas rendered, Play Solo started, and movement/interaction inputs were sent.");
  console.log("Canvas:", JSON.stringify(canvasSize));
  console.log("Console errors:", JSON.stringify(consoleErrors));
} finally {
  await browser.close();
}
