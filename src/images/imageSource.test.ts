import { describe, expect, it } from "vitest";
import {
  imageTypeNames,
  hasImageTypeExtension,
  linkImageTypes,
  uploadImageTypes,
} from "./imageSource";

describe("image formats", () => {
  it("names HEIC and HEIF once", () => {
    expect(imageTypeNames(uploadImageTypes({ svg: false }))).toBe("PNG, JPEG, WebP, AVIF or HEIC");
  });

  it("leaves HEIC out of links, and SVG out unless allowed", () => {
    expect(imageTypeNames(linkImageTypes({ svg: false }))).toBe("PNG, JPEG, WebP or AVIF");
    expect(imageTypeNames(linkImageTypes({ svg: true }), "and")).toBe(
      "PNG, JPEG, WebP, AVIF and SVG",
    );
  });

  it("matches extensions in any case", () => {
    expect(hasImageTypeExtension("IMG.JPG", ["image/jpeg"])).toBe(true);
    expect(hasImageTypeExtension("photo.jpeg.gif", ["image/jpeg"])).toBe(false);
  });
});
