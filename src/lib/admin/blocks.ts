// Plain-text ⇄ block conversion for the admin body fields. Tiptap is the plan
// (PLAN.md §6); until it lands, editors type a small, forgiving markup and the
// body is stored as the same block shape the article template already renders.
//
//   ## heading        → h2
//   > quote           → quote
//   - item            → list (consecutive dashes become one list)
//   anything else     → paragraph

export type LangBlock =
  | { t: "p" | "h2" | "quote"; text: string }
  | { t: "list"; items: string[] };

export type Block =
  | { t: "p" | "h2" | "quote"; bn: string; en: string }
  | { t: "list"; bn: string[]; en: string[] };

export function textToBlocks(text: string): LangBlock[] {
  const blocks: LangBlock[] = [];
  for (const line of text.split(/\r?\n/)) {
    const s = line.trim();
    if (!s) continue;

    if (s.startsWith("## ")) blocks.push({ t: "h2", text: s.slice(3).trim() });
    else if (s.startsWith("> ")) blocks.push({ t: "quote", text: s.slice(2).trim() });
    else if (s.startsWith("- ")) {
      const item = s.slice(2).trim();
      const last = blocks.at(-1);
      if (last?.t === "list") last.items.push(item);
      else blocks.push({ t: "list", items: [item] });
    } else blocks.push({ t: "p", text: s });
  }
  return blocks;
}

export function blocksToText(blocks: unknown): string {
  if (!Array.isArray(blocks)) return "";
  return (blocks as LangBlock[])
    .map((b) => {
      if (b.t === "h2") return `## ${b.text}`;
      if (b.t === "quote") return `> ${b.text}`;
      if (b.t === "list") return b.items.map((i) => `- ${i}`).join("\n");
      return b.text;
    })
    .join("\n\n");
}

/** Zips the two stored languages into the bilingual blocks the article template reads. */
export function zipBlocks(bn: unknown, en: unknown): Block[] {
  const a = (Array.isArray(bn) ? bn : []) as LangBlock[];
  const b = (Array.isArray(en) ? en : []) as LangBlock[];
  return a.map((block, i) => {
    const other = b[i]?.t === block.t ? b[i] : undefined;
    if (block.t === "list") {
      return { t: "list", bn: block.items, en: (other as { items: string[] })?.items ?? block.items };
    }
    return { t: block.t, bn: block.text, en: (other as { text: string })?.text ?? block.text };
  });
}
