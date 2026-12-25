import { expect, it } from "vitest";
import { countryFlag } from "./labels";

it("turns a country code into its flag, and other values into none", () => {
  expect(countryFlag("NO")).toBe("🇳🇴");
  expect(countryFlag("US")).toBe("🇺🇸");
  expect(countryFlag("unknown")).toBeUndefined();
  expect(countryFlag("T1")).toBeUndefined();
});
