import type { BannerSettings, SettingField, FieldValue } from "@/src/templates/types";

/**
 * The value a sidebar field edits. SettingField only lets a field name a setting of its
 * control's type, but TypeScript can't follow that through a lookup by key.
 */
export function fieldValue<F extends SettingField>(settings: BannerSettings, field: F) {
  const values: Readonly<Record<string, unknown>> = settings;
  return values[field.key] as FieldValue<F>;
}
