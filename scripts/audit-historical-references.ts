import type { HistoricalExternalResource } from "../src/lib/externalResources.ts";

type ActiveReference = { id: string; href: string };

const normalizeUrl = (href: string) => {
  try {
    const url = new URL(href);
    if (url.protocol !== "https:" || url.hostname !== "www.gov.br" || !url.pathname.startsWith("/fnde/")) return null;
    if (url.username || url.password || url.search || url.hash) return null;
    return url.href.replace(/\/$/, "");
  } catch {
    return null;
  }
};

/** A historical record must not stand in for an active source. It must retain auditable evidence and references. */
export const auditHistoricalReferenceMetadata = (
  historical: readonly HistoricalExternalResource[],
  active: readonly ActiveReference[],
) => {
  const findings: string[] = [];
  const ids = new Set<string>();
  const activeIds = new Set(active.map((resource) => resource.id));
  const activeUrls = new Set(active.map((resource) => normalizeUrl(resource.href)));
  const historicalUrls = new Set<string>();

  for (const record of historical) {
    const url = normalizeUrl(record.href);
    if (!url) findings.push(`Endereço histórico inválido ou não oficial: ${record.id}`);
    if (ids.has(record.id) || activeIds.has(record.id)) findings.push(`Identificador histórico duplicado ou ativo: ${record.id}`);
    if (url && (activeUrls.has(url) || historicalUrls.has(url))) findings.push(`Endereço histórico duplicado ou ativo: ${record.id}`);
    ids.add(record.id);
    if (url) historicalUrls.add(url);

    if (!record.title.trim() || record.issuingBody !== "FNDE" || !record.historicalRole.trim()) {
      findings.push(`Proveniência histórica incompleta: ${record.id}`);
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(record.lastObservedAt) || Number.isNaN(Date.parse(record.lastObservedAt))) {
      findings.push(`Data de observação histórica inválida: ${record.id}`);
    }
    if (record.accessState !== "restricted" || record.observedHttpStatus !== 401) {
      findings.push(`Estado histórico sem evidência de acesso restrito: ${record.id}`);
    }
    if (record.associatedResourceIds.length === 0 || new Set(record.associatedResourceIds).size !== record.associatedResourceIds.length || record.associatedResourceIds.some((id) => !activeIds.has(id))) {
      findings.push(`Recursos oficiais associados ausentes, duplicados ou não ativos: ${record.id}`);
    }
  }
  return findings;
};

/** A changed status (including restoration) requires an editorial review; never silently accepts a new status. */
export const auditHistoricalReferenceStatus = (record: HistoricalExternalResource, status: number) =>
  status === record.observedHttpStatus
    ? null
    : `Estado da referência histórica mudou: ${record.title}: HTTP ${status}, observado HTTP ${record.observedHttpStatus}. Revisar o catálogo antes de publicar.`;
