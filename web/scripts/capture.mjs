import { mkdir } from "node:fs/promises";
import { resolve } from "node:path";
import { chromium } from "playwright";

const base = process.env.CAPTURE_URL ?? "http://localhost:4173";
const reviewDir = resolve(import.meta.dirname, "../../.impeccable/review");
await mkdir(reviewDir, { recursive: true });

const browser = await chromium.launch();

async function drive(page) {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(base, { waitUntil: "networkidle" });
  await page.getByRole("button", { name: "REGISTER" }).click();

  const patientTab = page.getByRole("button", { name: "NEW PATIENT" });
  await patientTab.click();
  const patientForm = page.locator("form").filter({ hasText: "Register a patient" });

  async function addPatient(id, organ, blood, urgency, patience) {
    await patientForm.locator('input[placeholder="P-01"]').fill(id);
    await patientForm.locator("select").nth(0).selectOption(organ);
    await patientForm.locator("select").nth(1).selectOption(blood);
    await patientForm.locator('input[type="number"]').nth(0).fill(String(urgency));
    await patientForm.locator('input[type="number"]').nth(1).fill(String(patience));
    await patientForm.getByRole("button", { name: "ADD TO LINE" }).click();
    await page.waitForTimeout(120);
  }

  await addPatient("P-01", "heart", "O+", "5", "48");
  await addPatient("P-02", "liver", "A-", "9", "72");
  await addPatient("P-03", "kidney", "B+", "7", "24");

  await page.getByRole("button", { name: "NEW ORGAN" }).click();
  const organForm = page.locator("form").filter({ hasText: "Register an organ" });

  async function addOrgan(id, type, blood, life) {
    await organForm.locator('input[placeholder="O-01"]').fill(id);
    await organForm.locator("select").nth(0).selectOption(type);
    await organForm.locator("select").nth(1).selectOption(blood);
    await organForm.locator('input[type="number"]').fill(String(life));
    await organForm.getByRole("button", { name: "ADD TO LINE" }).click();
    await page.waitForTimeout(120);
  }

  await addOrgan("O-01", "heart", "O+", "12");
  await addOrgan("O-02", "kidney", "O-", "6");
  await addOrgan("O-03", "liver", "A+", "10");

  await page.getByRole("button", { name: "CLOCK" }).click();
  await page.getByRole("button", { name: "+4h" }).click();
  await page.waitForTimeout(150);
}

const desktop = await browser.newPage({ viewport: { width: 1440, height: 900 } });
await drive(desktop);
await desktop.getByRole("button", { name: "BOARD" }).click();
await desktop.getByRole("button", { name: "RUN MATCH" }).click();
await desktop.waitForTimeout(250);
await desktop.screenshot({ path: resolve(reviewDir, "desktop.png") });
await desktop.getByRole("button", { name: "HISTORY" }).click();
await desktop.waitForTimeout(150);
await desktop.screenshot({ path: resolve(reviewDir, "desktop-history.png") });
await desktop.close();

const mobile = await browser.newPage({ viewport: { width: 390, height: 844 } });
await drive(mobile);
await mobile.getByRole("button", { name: "BOARD" }).click();
await mobile.getByRole("button", { name: "RUN MATCH" }).click();
await mobile.waitForTimeout(250);
await mobile.screenshot({ path: resolve(reviewDir, "mobile.png") });
await mobile.close();

await browser.close();
console.log("captures written to " + reviewDir);