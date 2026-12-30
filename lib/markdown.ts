export function textToTiptap(text: string) {
  const content = text.replace(/\r\n/g, "\n").split("\n").map((line) => {
    const heading = line.match(/^(#{1,2})\s+(.*)$/);
    if (heading) return { type: "heading", attrs: { level: heading[1].length }, content: heading[2] ? [{ type: "text", text: heading[2] }] : [] };
    const bullet = line.match(/^[-*]\s+(.*)$/);
    if (bullet) return { type: "paragraph", content: [{ type: "text", text: `• ${bullet[1]}` }] };
    return { type: "paragraph", content: line ? [{ type: "text", text: line }] : [] };
  });
  return { type: "doc", content: content.length ? content : [{ type: "paragraph" }] };
}
