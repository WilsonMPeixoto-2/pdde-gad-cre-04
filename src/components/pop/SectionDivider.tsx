import { forwardRef, useCallback } from "react";
import { Check, Link2, type LucideIcon } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { IconTile } from "@/components/visual/IconTile";
import { useClipboardAction } from "@/hooks/useClipboardAction";
import { buildGuideShareUrl } from "@/lib/guideRoutes";
import type { GuideSectionId } from "@/lib/guideContent";

interface SectionDividerProps {
  sectionId: GuideSectionId;
  number: string;
  title: string;
  subtitle: string;
  icon: LucideIcon;
}

const subtitleOverrides: Partial<Record<GuideSectionId, string>> = {
  "secao-2": "Função dos documentos, regras aplicáveis, organização dos autos e conferência final",
  "secao-3": "Classificação, inclusão, metadados e identificação dos documentos externos",
  "secao-4": "Autenticação dos arquivos digitalizados e conferência do registro na árvore",
  "secao-5": "Documentos internos, assinaturas, conferência final e remessa do processo",
  "secao-6": "Acompanhamento da análise, diligências e providências posteriores formalmente comunicadas",
};

export const SectionDivider = forwardRef<HTMLDivElement, SectionDividerProps>(
  ({ sectionId, number, title, subtitle, icon }, ref) => {
    const { copiedValue, copyText } = useClipboardAction<GuideSectionId>();
    const displaySubtitle = subtitleOverrides[sectionId] ?? subtitle;

    const handleCopySectionLink = useCallback(async () => {
      const didCopy = await copyText(sectionId, buildGuideShareUrl(sectionId));
      if (didCopy) {
        toast.success("Link da seção copiado.");
        return;
      }
      toast.error("Não foi possível copiar o link desta seção.");
    }, [copyText, sectionId]);

    return (
      <header ref={ref} className="section-divider-print overflow-hidden rounded-xl border border-slate-400 bg-card shadow-sm dark:border-slate-700">
        <div className="grid md:grid-cols-[6.25rem_minmax(0,1fr)]">
          <div className="flex items-center justify-center border-b border-slate-400 bg-slate-200 px-5 py-6 md:border-b-0 md:border-r md:py-7 dark:border-slate-700 dark:bg-slate-900">
            <div className="text-center" aria-hidden="true">
              <span className="block text-xs font-bold uppercase tracking-widest text-slate-900 dark:text-slate-100">Seção</span>
              <span className="mt-1 block text-4xl font-extrabold tracking-tight text-blue-700 sm:text-5xl dark:text-sky-300">
                {number.padStart(2, "0")}
              </span>
            </div>
          </div>

          <div className="px-5 py-5 sm:px-7 sm:py-6 lg:px-8">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
              <div className="flex min-w-0 items-start gap-4">
                <IconTile icon={icon} size="lg" />
                <div className="min-w-0">
                  <h2 className="text-xl font-bold tracking-tight text-foreground sm:text-2xl lg:text-3xl">{title}</h2>
                  <p className="mt-2 max-w-3xl text-sm leading-7 text-slate-800 sm:text-base dark:text-slate-200">{displaySubtitle}</p>
                </div>
              </div>

              <Button type="button" variant="outline" size="sm" onClick={() => void handleCopySectionLink()} className="no-print shrink-0 self-start" aria-label={`${copiedValue === sectionId ? "Link copiado" : "Compartilhar"} — copiar link da seção ${number}: ${title}`}>
                {copiedValue === sectionId ? <><Check className="text-success" aria-hidden="true" />Link copiado</> : <><Link2 aria-hidden="true" />Compartilhar</>}
              </Button>
            </div>
          </div>
        </div>
      </header>
    );
  },
);

SectionDivider.displayName = "SectionDivider";
