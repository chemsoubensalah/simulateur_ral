import { expect, test } from "@playwright/test";
import { collectErrors, goStep } from "./helpers";

test("home: brand logo, live demo repaints the walls when a colour is tapped", async ({ page }) => {
  const errors = collectErrors(page);
  await page.goto("/ar");
  await expect(page.getByRole("banner").getByRole("img", { name: /ALSY PAINTS/i })).toBeVisible();
  const demo = page.getByTestId("hero-demo");
  await expect(demo).toBeVisible();
  // The one automatic moment: the walls take a first colour.
  await expect(page.getByTestId("hero-current")).toContainText("RAL 5024", { timeout: 15_000 });

  // Tapping another chip repaints the wall (pixel in the middle of the back wall changes).
  const wallPixel = () =>
    demo.locator("canvas").first().evaluate((c: HTMLCanvasElement) => {
      const t = document.createElement("canvas");
      t.width = c.width;
      t.height = c.height;
      const x = t.getContext("2d")!;
      x.drawImage(c, 0, 0);
      return Array.from(x.getImageData(Math.round(c.width * 0.45), Math.round(c.height * 0.35), 1, 1).data.slice(0, 3));
    });
  const blue = await wallPixel();
  await page.locator('[data-testid="hero-chips"] [data-code="RAL 3015"]').click();
  await expect(page.getByTestId("hero-current")).toContainText("RAL 3015");
  await expect.poll(async () => {
    const p = await wallPixel();
    return p[0]! - blue[0]!;
  }).toBeGreaterThan(30); // pink is much redder than pastel blue

  // The main action opens the editor.
  await page.getByTestId("home-start").click();
  await expect(page).toHaveURL(/\/ar\/editor$/);
  expect(errors).toEqual([]);
});

test("home: a colour collection opens the colour chart on that collection", async ({ page }) => {
  const errors = collectErrors(page);
  await page.goto("/ar");
  await page.locator('[data-testid="home-collections"] [data-group="softGreen"]').click();
  await expect(page).toHaveURL(/\/ar\/editor\?group=softGreen$/);
  await page.getByTestId("sample-room").click();
  await expect(page.getByTestId("render-canvas")).toBeVisible();
  await goStep(page, "colors");
  await expect(page.getByTestId("group-softGreen")).toHaveAttribute("aria-checked", "true");
  expect(errors).toEqual([]);
});
