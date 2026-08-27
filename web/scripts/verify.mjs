import { chromium } from "playwright";

const base = process.env.CAPTURE_URL ?? "http://localhost:4173";
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
const problems = [];

page.on("console", (msg) => {
  if (msg.type() === "error") problems.push("console error: " + msg.text());
});
page.on("pageerror", (err) => problems.push("page error: " + err.message));

await page.emulateMedia({ reducedMotion: "reduce" });
await page.goto(base, { waitUntil: "networkidle" });
await page.getByRole("button", { name: "REGISTER" }).click();

const patientForm = page.locator("form").filter({ hasText: "Register a patient" });
await patientForm.locator('input[placeholder="P-01"]').fill("P-01");
await patientForm.locator('input[type="number"]').nth(0).fill("5");
await patientForm.locator('input[type="number"]').nth(1).fill("48");
await patientForm.getByRole("button", { name: "ADD TO LINE" }).click();
await patientForm.locator('input[placeholder="P-01"]').fill("P-02");
await patientForm.locator("select").nth(0).selectOption("liver");
await patientForm.locator("select").nth(1).selectOption("A-");
await patientForm.locator('input[type="number"]').nth(0).fill("9");
await patientForm.locator('input[type="number"]').nth(1).fill("72");
await patientForm.getByRole("button", { name: "ADD TO LINE" }).click();

await page.getByRole("button", { name: "NEW ORGAN" }).click();
const organForm = page.locator("form").filter({ hasText: "Register an organ" });
await organForm.locator('input[placeholder="O-01"]').fill("O-01");
await organForm.locator('input[type="number"]').fill("12");
await organForm.getByRole("button", { name: "ADD TO LINE" }).click();

await page.getByRole("button", { name: "CLOCK" }).click();
await page.getByRole("button", { name: "+4h" }).click();
await page.getByRole("button", { name: "RUN MATCH" }).click();
await page.getByRole("button", { name: "BOARD" }).click();
await page.waitForTimeout(200);

const bodyText = await page.locator("body").innerText();
const checks = {
  "clock advanced to T+4h": bodyText.includes("T+4h"),
  "patient tickets rendered": bodyText.includes("P-01") && bodyText.includes("P-02"),
  "organ tickets rendered": bodyText.includes("O-01"),
  "no-match placeholder gone": !bodyText.includes("No match yet"),
};

const overflow = await page.evaluate(
  () => document.documentElement.scrollWidth - document.documentElement.clientWidth
);
checks["no horizontal overflow"] = overflow <= 0;

const policyCheck = await page.evaluate(() => document.body.innerText.includes("urgency"));
checks["default policy urgency shown"] = policyCheck;

let failed = 0;
for (const [name, ok] of Object.entries(checks)) {
  if (!ok) failed++;
  console.log(`${ok ? "PASS" : "FAIL"} - ${name}`);
}
if (problems.length > 0) {
  failed++;
  for (const problem of problems) console.log("PROBLEM - " + problem);
}
console.log(failed === 0 ? "ALL CHECKS PASSED" : `${failed} CHECK(S) FAILED`);
await browser.close();
process.exit(failed === 0 ? 0 : 1);