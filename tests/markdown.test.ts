import { describe, expect, it } from "vitest";
import { textToTiptap } from "../lib/markdown";
describe("textToTiptap", () => {
  it("preserves headings and plain text as editor nodes", () => {
    const result = textToTiptap("# Plan\nFirst item\n## Notes");
    expect(result.content[0].type).toBe("heading");
    expect(result.content[1].content?.[0]).toEqual({ type: "text", text: "First item" });
    expect(result.content[2].attrs).toEqual({ level: 2 });
  });
});
