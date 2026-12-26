import { expect, test } from "@playwright/test";
import { auditHistoricalReferenceMetadata, auditHistoricalReferenceStatus } from "../scripts/audit-historical-references";
import { externalResourceList, externalResources, historicalExternalResourceList, historicalExternalResources } from "../src/lib/externalResources";

const record = historicalExternalResources.bbGestaoAgilHub;

test.use({ serviceWorkers: "block", reducedMotion: "reduce" });

test("classifica o endereço restrito exclusivamente como proveniência e falha quando o estado diverge", () => {
  expect(auditHistoricalReferenceMetadata(historicalExternalResourceList, externalResourceList)).toEqual([]);
  expect(auditHistoricalReferenceStatus(record, 401)).toBeNull();
  for (const status of [200, 403, 404, 429, 500]) {
    expect(auditHistoricalReferenceStatus(record, status)).toContain(`HTTP ${status}`);
  }
  expect(auditHistoricalReferenceMetadata([{ ...record, href: "https://example.com/" }], externalResourceList)).toContain(`Endereço histórico inválido ou não oficial: ${record.id}`);
  expect(auditHistoricalReferenceMetadata([{ ...record, href: externalResources.bbGestaoAgilManual.href }], externalResourceList)).toContain(`Endereço histórico duplicado ou ativo: ${record.id}`);
  expect(auditHistoricalReferenceMetadata([record, record], externalResourceList)).toContain(`Identificador histórico duplicado ou ativo: ${record.id}`);
  expect(auditHistoricalReferenceMetadata([{ ...record, associatedResourceIds: ["bbGestaoAgilManual", "bbGestaoAgilManual"] }], externalResourceList)).toContain(`Recursos oficiais associados ausentes, duplicados ou não ativos: ${record.id}`);
});

for (const viewport of [{ width: 1440, height: 900 }, { width: 390, height: 844 }]) {
  test(`apresenta o acesso verificado e o limite histórico sem duplicidade (${viewport.width}px)`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.goto("/?secao=anexo");
    const sources = page.getByRole("region", { name: "Fontes federais prioritárias" });
    const note = sources.getByRole("complementary", { name: "BB Gestão Ágil: acesso aos materiais oficiais" });
    await expect(note).toBeVisible();
    await expect(note.getByText(/acesso restrito na consulta de 26\/12\/2026/i)).toBeVisible();
    await expect(note.getByText(/não há confirmação de novo endereço equivalente/i)).toBeVisible();
    await expect(note.getByText(/não substituem a central nem comprovam vigência normativa/i)).toBeVisible();
    await expect(note.getByRole("link", { name: externalResources.bbGestaoAgilManual.title, exact: true })).toHaveAttribute("href", externalResources.bbGestaoAgilManual.href);
    await expect(note.getByRole("link", { name: externalResources.pddeResolucoes.title, exact: true })).toHaveAttribute("href", externalResources.pddeResolucoes.href);
    await expect(sources.locator(`a[href="${externalResources.bbGestaoAgilFaq.href}"]`)).toHaveCount(1);
    await expect(sources.locator(`a[href="${record.href}"]`)).toHaveCount(0);
    await note.getByText("Endereço histórico (acesso restrito)", { exact: true }).click();
    await expect(note.getByText(record.href, { exact: true })).toBeVisible();
    expect(await note.evaluate((node) => node.scrollWidth <= node.clientWidth + 2)).toBe(true);
  });
}
