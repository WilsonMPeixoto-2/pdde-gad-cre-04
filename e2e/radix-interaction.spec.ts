import { expect, test } from "@playwright/test";

test("menu mobile fecha pelo teclado e mantém interface utilizável", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const menu = page.getByRole("button", { name: "Mais ações" });
  await menu.focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("menu")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("menu")).toBeHidden();
  await expect(menu).toBeFocused();
  await menu.click();
  await page.getByRole("menuitem", { name: "Modo escuro" }).click();
  await expect(page.getByRole("menu")).toBeHidden();
  await expect(page.locator("html")).toHaveClass(/dark/);
  await page.getByRole("button", { name: "Abrir busca global" }).click();
  const input = page.getByPlaceholder("Buscar seções, documentos, procedimentos...");
  await expect(input).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(input).toBeHidden();
  await menu.click();
  await expect(page.getByRole("menu")).toBeVisible();
});
