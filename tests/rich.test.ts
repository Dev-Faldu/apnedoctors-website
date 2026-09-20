import { describe, it, expect } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Rich } from "@/components/page/Rich";
import { Text } from "@/components/page/Text";

const rich = (text: string) => renderToStaticMarkup(createElement(Rich, { text }));
const text = (s: string) => renderToStaticMarkup(createElement(Text, { s }));

describe("Rich", () => {
  it("splits paragraphs on blank lines", () => {
    expect(rich("First paragraph.\n\nSecond paragraph.")).toBe(
      "<div><p>First paragraph.</p><p>Second paragraph.</p></div>",
    );
  });
  it("renders **bold** as <strong>", () => {
    expect(rich("Plain **bold** plain")).toBe("<div><p>Plain <strong>bold</strong> plain</p></div>");
  });
  it("renders [text](href) as a link", () => {
    expect(rich("Write to [privacy](mailto:privacy@apnedoctors.in).")).toBe(
      '<div><p>Write to <a href="mailto:privacy@apnedoctors.in">privacy</a>.</p></div>',
    );
  });
  it("renders a block of - lines as a list", () => {
    expect(rich("Intro\n\n- one\n- **two**\n- [three](/x)")).toBe(
      '<div><p>Intro</p><ul><li>one</li><li><strong>two</strong></li><li><a href="/x">three</a></li></ul></div>',
    );
  });
  it("renders a plain string as a single paragraph", () => {
    expect(rich("Nothing special here.")).toBe("<div><p>Nothing special here.</p></div>");
  });
  it("passes the className through", () => {
    expect(renderToStaticMarkup(createElement(Rich, { text: "x", className: "t-lead" }))).toBe(
      '<div class="t-lead"><p>x</p></div>',
    );
  });
});

describe("Text", () => {
  it("returns the plain string untouched when it carries no markup", () => {
    expect(text("Plain copy — with punctuation, and (parens).")).toBe("Plain copy — with punctuation, and (parens).");
  });
  it("routes through Rich on a newline, a bracket or bold", () => {
    expect(text("a\nb")).toBe("<div><p>a\nb</p></div>");
    expect(text("see [x](/y)")).toBe('<div><p>see <a href="/y">x</a></p></div>');
    expect(text("**x**")).toBe("<div><p><strong>x</strong></p></div>");
  });
});
