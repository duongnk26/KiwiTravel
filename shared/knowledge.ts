export type KnowledgeSource = {
  label: string;
  url?: string;
};

export type KnowledgeDoc = {
  id: string;
  tier: 1 | 2;
  siteId: string;
  stationId?: string;
  title: string;
  hanNom?: string[];
  visualClues: string[];
  facts: string;
  safeSummary?: string;
  avoidErrors?: string[];
  sources: KnowledgeSource[];
};

export type KnowledgeBundle = {
  siteId: string;
  name: string;
  builtAt: string;
  docs: KnowledgeDoc[];
};

export type PromptKnowledgeDoc = KnowledgeDoc & {
  spoilerProtected?: boolean;
};

export function selectKnowledgeForSite(
  siteDocs: KnowledgeDoc[],
  commonDocs: KnowledgeDoc[],
  pendingStationIds: Iterable<string> = [],
): PromptKnowledgeDoc[] {
  const pending = new Set(pendingStationIds);
  const sanitize = (doc: KnowledgeDoc): PromptKnowledgeDoc => {
    if (doc.stationId && pending.has(doc.stationId)) {
      return {
        ...doc,
        facts:
          doc.safeSummary ??
          `${doc.title} — trạm đang mở trong trò chơi, tạm ẩn chi tiết đáp án.`,
        spoilerProtected: true,
        visualClues: [], hanNom: [], avoidErrors: [],
      };
    }
    return doc;
  };
  return [...siteDocs.map(sanitize), ...commonDocs.map(sanitize)];
}

export function formatKnowledgeForPrompt(docs: PromptKnowledgeDoc[]): string {
  return docs
    .map((doc) => {
      const lines = [
        `[${doc.id} | Tier ${doc.tier}${doc.spoilerProtected ? " | CHỐNG LỘ ĐÁP ÁN" : ""}] ${doc.title}`,
      ];
      if (doc.hanNom?.length) lines.push(`Chữ Hán/Nôm: ${doc.hanNom.join(", ")}`);
      if (doc.visualClues.length) {
        lines.push(`Dấu hiệu nhận biết: ${doc.visualClues.join("; ")}`);
      }
      lines.push(`Sử liệu: ${doc.facts}`);
      if (doc.avoidErrors?.length) {
        lines.push(`Tránh nhầm lẫn: ${doc.avoidErrors.join(" | ")}`);
      }
      if (doc.sources.length) {
        lines.push(
          `Nguồn: ${doc.sources.map((s) => s.label).join("; ")}`,
        );
      }
      return lines.join("\n");
    })
    .join("\n\n");
}
