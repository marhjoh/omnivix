import { describe, expect, it } from "vitest";
import { getTemplates } from "@/src/templates/registry";
import { checkTemplateSettings } from "@/src/templates/schemas";
import type { SettingField } from "@/src/templates/types";

// TypeScript already makes every template have a definition, a schema and a renderer.

/** Not a valid value for any setting, so a schema that checks the key must reject it. */
const NOT_A_SETTING = { not: "a setting" };

const issueKeys = (result: ReturnType<typeof checkTemplateSettings>) =>
  result.ok ? [] : result.issues.map((issue) => issue.path.split(".")[1]).sort();

/** The values a field's control can set. */
function valuesOf(field: SettingField): unknown[] {
  if (field.type === "toggle") return [true, false];
  if (field.type === "range") return [field.min, field.max];
  return field.options?.map((option) => option.value) ?? [];
}

describe.each(getTemplates())("$meta.id", ({ meta, schema, initialSettings }) => {
  const defaults: Readonly<Record<string, unknown>> = initialSettings;
  // A banner can start without the input it waits for: the AI usage banner's paste, or a username,
  // which the studio asks for in a dialog instead of a field.
  const waiting = [
    ...(meta.needsUsername && defaults.username === "" ? ["username"] : []),
    ...schema
      .filter((field) => field.required && defaults[field.key] === "")
      .map((field) => field.key),
  ].sort();

  it("checks every setting it starts with or has a field for", () => {
    const keys = new Set([...Object.keys(initialSettings), ...schema.map((field) => field.key)]);
    for (const key of keys) {
      const result = checkTemplateSettings(meta.id, { ...initialSettings, [key]: NOT_A_SETTING });
      expect(issueKeys(result), key).toContain(key);
    }
  });

  it("only offers values its schema takes", () => {
    for (const field of schema) {
      for (const value of valuesOf(field)) {
        const result = checkTemplateSettings(meta.id, { ...initialSettings, [field.key]: value });
        expect(issueKeys(result), `${field.key}: ${String(value)}`).toEqual(waiting);
      }
    }
  });
});
