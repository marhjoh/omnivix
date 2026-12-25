"use client";

import { Fragment, type ReactNode } from "react";
import { Select } from "@/src/ui/overlays/Dropdown";
import { FieldWrapper } from "@/src/ui/FieldLabel";
import { RangeField } from "@/src/ui/RangeField";
import type {
  BannerSettings,
  SettingField,
  SettingFieldType,
  StudioSettings,
} from "@/src/templates/types";
import { RepoMultiSelect, type RepoCatalog } from "@/src/studio/fields/RepoMultiSelect";
import { ColorSelect } from "@/src/studio/fields/ColorSelect";
import { IconPicker } from "@/src/studio/fields/IconPicker";
import { UsageField } from "@/src/studio/sources/UsageField";
import { FeedField } from "@/src/studio/sources/FeedField";
import { CertificationList } from "@/src/studio/fields/CertificationList";
import {
  AuthorPrefixSelect,
  FontSelect,
  FontStyleSelect,
  QuoteMarksSelect,
} from "@/src/studio/fields/QuoteFields";
import { BackgroundField, LogoField, PhotoField } from "@/src/studio/fields/ImageFields";
import { ResetButton } from "@/src/studio/fields/ResetButton";
import { AppearancePicker } from "@/src/studio/sidebar/AppearancePicker";
import { GridColorsPicker } from "@/src/studio/sidebar/GridColorsPicker";
import { PlatformPicker } from "@/src/studio/sidebar/PlatformPicker";
import { CollapsibleSection } from "@/src/ui/CollapsibleSection";
import { ShowList } from "@/src/studio/sidebar/ShowList";
import type { BannerBackground } from "@/src/banner/background";
import {
  alignmentShown,
  contentPositionFromSettings,
  isDefaultContentPosition,
} from "@/src/banner/layout/contentPosition";
import { isDefaultCreditPosition } from "@/src/banner/overlays/credit";
import { fieldValue } from "@/src/studio/fields/fieldValue";
import {
  fieldLabel,
  groupFields,
  PROFILE_GROUP,
  STYLE_GROUP,
} from "@/src/studio/sidebar/settingGroups";
import { UsernameField } from "@/src/studio/sources/UsernameField";
import { useTheme } from "@/src/theme/ThemeProvider";
import { bannerUiChrome, type Theme } from "@/src/theme/theme";
import { currentYear, LATEST_YEAR } from "@/src/github/contributionYear";

interface FieldContext {
  schema: SettingField[];
  settings: StudioSettings;
  onChange: (key: string, value: unknown) => void;
  disabledFields: ReadonlySet<string>;
  uiTheme: Theme;
  years: string[];
  repoCatalog: RepoCatalog;
  background: BannerBackground | undefined;
  onError: (message: string) => number;
  onErrorResolved: (toastId: number) => void;
  onOpenUsage: () => void;
  onOpenFeed: () => void;
}

type FieldOfType<T extends SettingFieldType> = Extract<SettingField, { type: T }>;

type FieldRenderer<T extends SettingFieldType> = (
  field: FieldOfType<T>,
  ctx: FieldContext,
) => ReactNode;

function textProps(field: FieldOfType<"select">, { settings, onChange }: FieldContext) {
  return {
    label: fieldLabel(field),
    value: fieldValue(settings, field),
    onChange: (value: string) => onChange(field.key, value),
  };
}

/** Selects that need more than their schema gives, so they're rendered by key, not type. */
const BY_KEY: Partial<Record<string, FieldRenderer<"select">>> = {
  gridColors: (field, ctx) => <GridColorsPicker {...textProps(field, ctx)} uiTheme={ctx.uiTheme} />,
  year: (field, ctx) => (
    <Select
      {...textProps(field, ctx)}
      options={[
        { value: LATEST_YEAR, label: "Last 365 days" },
        ...ctx.years.map((year) => ({ value: year, label: year })),
      ]}
    />
  ),
  font: (field, ctx) => <FontSelect {...textProps(field, ctx)} />,
  // The quote banner's typography is shown in its font.
  fontStyle: (field, ctx) =>
    "font" in ctx.settings && (
      <FontStyleSelect {...textProps(field, ctx)} settings={ctx.settings} />
    ),
  quoteMarks: (field, ctx) =>
    "font" in ctx.settings && (
      <QuoteMarksSelect {...textProps(field, ctx)} settings={ctx.settings} />
    ),
  authorPrefix: (field, ctx) =>
    "font" in ctx.settings && (
      <AuthorPrefixSelect {...textProps(field, ctx)} settings={ctx.settings} />
    ),
  // Alignment shows Custom when the content isn't on one of the three spots.
  alignment: (field, ctx) => {
    const disabled = ctx.disabledFields.has(field.key);
    return (
      <Select
        {...textProps(field, ctx)}
        value={alignmentShown(contentPositionFromSettings(ctx.settings)) ?? ""}
        options={field.options ?? []}
        disabled={disabled}
        placeholder="Custom"
        labelAction={
          // Only once the content has been moved in the preview.
          disabled || isDefaultContentPosition(ctx.settings) ? null : (
            <ResetButton
              label="Reset content position"
              onClick={() => ctx.onChange("contentPosition", undefined)}
            />
          )
        }
      />
    );
  },
  creditStyle: (field, ctx) => (
    <Select
      {...textProps(field, ctx)}
      options={field.options ?? []}
      labelAction={
        // Only once the credit has been moved in the preview.
        ctx.settings.creditStyle === "none" || isDefaultCreditPosition(ctx.settings) ? null : (
          <ResetButton
            label="Reset credit position"
            onClick={() => ctx.onChange("creditPosition", undefined)}
          />
        )
      }
    />
  ),
};

const BY_TYPE: { [T in SettingFieldType]: FieldRenderer<T> } = {
  text: (field, ctx) => (
    <FieldWrapper label={fieldLabel(field)} htmlFor={field.key}>
      <input
        id={field.key}
        type="text"
        className="field-input"
        maxLength={field.maxLength}
        value={fieldValue(ctx.settings, field)}
        onChange={(e) =>
          ctx.onChange(field.key, field.normalize?.(e.target.value) ?? e.target.value)
        }
      />
    </FieldWrapper>
  ),
  textarea: (field, ctx) => (
    <FieldWrapper label={fieldLabel(field)} htmlFor={field.key}>
      <textarea
        id={field.key}
        maxLength={field.maxLength}
        rows={4}
        className="field-input resize-y"
        value={fieldValue(ctx.settings, field)}
        onChange={(e) => ctx.onChange(field.key, e.target.value)}
      />
    </FieldWrapper>
  ),
  // Gathered into one Show list at the end of their group.
  toggle: () => null,
  select: (field, ctx) => (
    <Select
      {...textProps(field, ctx)}
      options={field.options ?? []}
      disabled={ctx.disabledFields.has(field.key)}
    />
  ),
  range: (field, ctx) => {
    const value = fieldValue(ctx.settings, field);
    return (
      // The value is in the label, which says what it counts ("Number of repos: 4").
      <RangeField
        id={field.key}
        label={`${fieldLabel(field)}: ${value}`}
        min={field.min}
        max={field.max}
        step={field.step}
        value={value}
        onChange={(next) => ctx.onChange(field.key, next)}
      />
    );
  },
  colorPicker: (field, ctx) => (
    <ColorSelect
      label={fieldLabel(field)}
      value={fieldValue(ctx.settings, field)}
      options={field.options ?? []}
      onChange={(value) => ctx.onChange(field.key, value)}
      disabled={ctx.disabledFields.has(field.key)}
      uiTheme={ctx.uiTheme}
      // The author is muted by default.
      defaultColor={field.key === "authorColor" ? bannerUiChrome(ctx.uiTheme).textMuted : undefined}
    />
  ),
  formatSelect: (field, ctx) => (
    <PlatformPicker
      label={fieldLabel(field)}
      settings={ctx.settings}
      onChange={(platform) => ctx.onChange("platform", platform)}
    />
  ),
  logoPicker: (field, ctx) => (
    <LogoField
      field={field}
      formatField={ctx.schema.find((f) => f.key === "logoSize")}
      settings={ctx.settings}
      onChange={ctx.onChange}
      onError={ctx.onError}
      onErrorResolved={ctx.onErrorResolved}
    />
  ),
  photoPicker: (field, ctx) => (
    <PhotoField
      field={field}
      settings={ctx.settings}
      onChange={ctx.onChange}
      onError={ctx.onError}
      onErrorResolved={ctx.onErrorResolved}
    />
  ),
  backgroundPicker: (field, ctx) => (
    <BackgroundField
      field={field}
      background={ctx.background}
      settings={ctx.settings}
      onChange={ctx.onChange}
      onError={ctx.onError}
      onErrorResolved={ctx.onErrorResolved}
    />
  ),
  repoMultiSelect: (field, { repoCatalog, settings, onChange }) => (
    <RepoMultiSelect
      catalog={repoCatalog}
      valueCsv={fieldValue(settings, field)}
      onChange={(csv) => onChange("selectedRepos", csv)}
    />
  ),
  iconPicker: (field, { settings, onChange }) => (
    <IconPicker
      id={field.key}
      label={fieldLabel(field)}
      value={fieldValue(settings, field)}
      onChange={(value) => onChange(field.key, value)}
    />
  ),
  certificationList: (field, { settings, onChange }) => (
    <CertificationList
      id={field.key}
      label={fieldLabel(field)}
      value={fieldValue(settings, field)}
      onChange={(value) => onChange(field.key, value)}
    />
  ),
  feedLink: (field, { settings, onOpenFeed }) => (
    <FeedField label={fieldLabel(field)} value={fieldValue(settings, field)} onOpen={onOpenFeed} />
  ),
  usagePaste: (field, { settings, onOpenUsage }) => (
    <UsageField
      label={fieldLabel(field)}
      value={fieldValue(settings, field)}
      onOpen={onOpenUsage}
    />
  ),
};

function renderControl(field: SettingField, ctx: FieldContext): ReactNode {
  if (field.type === "select") {
    const byKey = BY_KEY[field.key];
    if (byKey) return byKey(field, ctx);
  }
  return renderByType(field.type, field, ctx);
}

/** Takes the type on its own, so TypeScript can pair BY_TYPE's renderer with the field. */
function renderByType<T extends SettingFieldType>(
  type: T,
  field: FieldOfType<T>,
  ctx: FieldContext,
) {
  return BY_TYPE[type](field, ctx);
}

/** Settings shown inside another setting, or that don't apply right now. */
function isHidden(field: SettingField, settings: BannerSettings): boolean {
  // Shown inside the logo's picker once there's a logo.
  if (field.key === "logoSize") return true;
  // Only once there's a credit.
  if (field.key === "creditContent") return settings.creditStyle === "none";
  // Selected shows the repository picker instead of the Number of repos slider.
  const picksRepos = "repoSource" in settings && settings.repoSource === "selected";
  if (field.key === "repoCount") return picksRepos;
  if (field.type === "repoMultiSelect") return !picksRepos;
  return false;
}

export function ControlSidebar({
  profile,
  schema,
  settings,
  accountCreatedYear,
  onChange,
  repoCatalog,
  disabledFields,
  adjustableBackground,
  onError,
  onErrorResolved,
  onOpenUsage,
  onOpenFeed,
}: {
  schema: SettingField[];
  settings: StudioSettings;
  accountCreatedYear: number | null;
  onChange: (key: string, value: unknown) => void;
  repoCatalog: RepoCatalog;
  /** Fields that can't be used right now. They're disabled, and toggles show as off. */
  disabledFields: ReadonlySet<string>;
  /** The background to move and zoom. Undefined when there's none or it can't be used. */
  adjustableBackground: BannerBackground | undefined;
  /** Shows an error toast, e.g. for a rejected upload, and returns its id. */
  onError: (message: string) => number;
  /** Hides the toast with this id, if it's still showing. */
  onErrorResolved: (toastId: number) => void;
  onOpenUsage: () => void;
  onOpenFeed: () => void;
  /** The Profile section at the top, for templates that need a username. */
  profile?: { username: string; onChangeUsername: () => void };
}) {
  const { theme: uiTheme } = useTheme();
  const thisYear = currentYear();
  const startYear = accountCreatedYear ?? thisYear - 9;
  const ctx: FieldContext = {
    schema,
    settings,
    onChange,
    disabledFields,
    uiTheme,
    years: Array.from({ length: thisYear - startYear + 1 }, (_, i) => String(thisYear - i)),
    repoCatalog,
    background: adjustableBackground,
    onError,
    onErrorResolved,
    onOpenUsage,
    onOpenFeed,
  };

  const renderField = (field: SettingField) => {
    if (isHidden(field, settings)) return null;
    return <Fragment key={field.key}>{renderControl(field, ctx)}</Fragment>;
  };

  return (
    <div className="space-y-8">
      {groupFields(schema).map((group) => {
        if (group.title === PROFILE_GROUP && !profile) return null;
        const toggles = group.fields.filter((field) => field.type === "toggle");
        return (
          <CollapsibleSection
            key={group.title}
            title={group.title}
            titleClassName="gradient-text text-lg font-bold tracking-tight text-text"
            startsClosed={group.startsClosed}
          >
            <div className="space-y-4 pt-4">
              {group.title === PROFILE_GROUP && profile && <UsernameField {...profile} />}
              {group.title === STYLE_GROUP && <AppearancePicker />}
              {group.fields.filter((field) => field.type !== "toggle").map(renderField)}
              {toggles.length > 0 && (
                <ShowList
                  fields={toggles}
                  settings={settings}
                  disabledFields={disabledFields}
                  onChange={onChange}
                />
              )}
            </div>
          </CollapsibleSection>
        );
      })}
    </div>
  );
}
