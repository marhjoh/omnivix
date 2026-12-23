import { expect, it } from "vitest";
import { linkText } from "./intro";

it("shows a link without its scheme, www. or trailing slash", () => {
  expect(linkText(" https://www.example.com/ada/ ")).toBe("example.com/ada");
  expect(linkText("HTTP://WWW.Example.com")).toBe("Example.com");
  expect(linkText("ada.dev")).toBe("ada.dev");
});
