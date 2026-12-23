"use client";

import { LabeledGroup } from "@/src/ui/FieldLabel";
import { CheckList, CheckRow } from "@/src/studio/fields/CheckList";
import { fieldLabel } from "@/src/studio/sidebar/settingGroups";
import type { BannerSettings, SettingField } from "@/src/templates/types";
import { fieldValue } from "@/src/studio/fields/fieldValue";

export function ShowList({
  fields,
  settings,
  disabledFields,
  onChange,
}: {
  fields: Extract<SettingField, { type: "toggle" }>[];
  settings: BannerSettings;
  disabledFields: ReadonlySet<string>;
  onChange: (key: string, value: unknown) => void;
}) {
  return (
    <LabeledGroup label="Show">
      <CheckList>
        {fields.map((field) => {
          const disabled = disabledFields.has(field.key);
          // Shown off while disabled, without changing the saved value.
          const checked = !disabled && fieldValue(settings, field);
          return (
            <CheckRow
              key={field.key}
              label={fieldLabel(field)}
              on={checked}
              disabled={disabled}
              onClick={() => onChange(field.key, !checked)}
            />
          );
        })}
      </CheckList>
    </LabeledGroup>
  );
}
