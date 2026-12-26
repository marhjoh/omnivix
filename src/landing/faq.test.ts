import { describe, expect, it } from "vitest";
import { answerMarkdown, FAQ } from "./faq";

describe("answerMarkdown", () => {
  it("writes paragraphs and lists as Markdown", () => {
    expect(answerMarkdown(["First.", ["one", "two"], "Last."])).toBe(
      "First.\n\n- one\n- two\n\nLast.",
    );
  });
});

describe("FAQ", () => {
  it("names the formats that can't be downloaded in every file type and resolution", () => {
    const answer = FAQ.find(({ question }) => question.includes("file types"))!.answer;
    expect(answer.at(-1)).toEqual(["Reddit: 1× JPEG only, under 500 KB", "YouTube: 1× only"]);
  });
});
