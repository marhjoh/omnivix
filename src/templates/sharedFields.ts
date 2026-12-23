import { CONTENT_ALIGN_OPTIONS, DEFAULT_CONTENT_ALIGN } from "@/src/banner/layout/contentPosition";
import { PROFILE_POSITION_OPTIONS } from "@/src/banner/layout/profilePosition";
import { CONTENT_SIZE_OPTIONS } from "@/src/banner/layout/contentSize";
import {
  CONTRIBUTION_CELL_SHAPE_OPTIONS,
  DEFAULT_CELL_SHAPE,
} from "@/src/banner/contribution-grid/cellShape";
import { DEFAULT_GRID_COLORS_ID } from "@/src/banner/contribution-grid/gridColors";
import { DEFAULT_BANNER_FORMAT } from "@/src/banner/formats";
import { DEFAULT_LOGO_SIZE } from "@/src/banner/overlays/logo";
import {
  CREDIT_CONTENT_OPTIONS,
  CREDIT_STYLE_OPTIONS,
  DEFAULT_CREDIT_CONTENT,
  DEFAULT_CREDIT_STYLE,
} from "@/src/banner/overlays/credit";
import { currentYear } from "@/src/github/contributionYear";
import type { SettingField } from "@/src/templates/types";
import type {
  BaseSettings,
  ContributionGridSettings,
  GridStyleSettings,
  ProfileSettings,
} from "@/src/templates/sharedSchemas";

/** Defaults every banner shares. The background has none. */
export const bannerInitialSettings: Pick<
  BaseSettings,
  "format" | "logoSize" | "alignment" | "creditStyle" | "creditContent"
> = {
  format: DEFAULT_BANNER_FORMAT,
  logoSize: DEFAULT_LOGO_SIZE,
  alignment: DEFAULT_CONTENT_ALIGN,
  creditStyle: DEFAULT_CREDIT_STYLE,
  creditContent: DEFAULT_CREDIT_CONTENT,
};

export const formatField: SettingField<BaseSettings> = {
  key: "format",
  label: "Platform",
  type: "formatSelect",
};

export const backgroundField: SettingField<BaseSettings> = {
  key: "backgroundImage",
  label: "Background",
  type: "backgroundPicker",
};

/** The logo and the credit, which sit on top of every banner. */
export const overlayFields: SettingField<BaseSettings>[] = [
  { key: "logoImage", label: "Logo", type: "logoPicker" },
  { key: "logoSize", label: "Logo size", type: "select", options: CONTENT_SIZE_OPTIONS },
  { key: "creditStyle", label: "Credit", type: "select", options: CREDIT_STYLE_OPTIONS },
  {
    key: "creditContent",
    label: "Credit content",
    type: "select",
    options: CREDIT_CONTENT_OPTIONS,
  },
];

export const alignmentField: SettingField<BaseSettings> = {
  key: "alignment",
  label: "Alignment",
  type: "select",
  options: CONTENT_ALIGN_OPTIONS,
};

export const contentSizeField: SettingField<{ contentSize: string }> = {
  key: "contentSize",
  label: "Content size",
  type: "select",
  options: CONTENT_SIZE_OPTIONS,
};

/** Shared by the GitHub and contribution banners. */
export const contributionGridInitialSettings: ContributionGridSettings = {
  year: String(currentYear()),
  gridColors: DEFAULT_GRID_COLORS_ID,
  cellShape: DEFAULT_CELL_SHAPE,
};

export const gridColorsField: SettingField<GridStyleSettings> = {
  key: "gridColors",
  label: "Grid colors",
  type: "select",
};

export const yearField: SettingField<ContributionGridSettings> = {
  key: "year",
  label: "Year",
  type: "select",
};

export const cellShapeField: SettingField<GridStyleSettings> = {
  key: "cellShape",
  label: "Cell shape",
  type: "select",
  options: CONTRIBUTION_CELL_SHAPE_OPTIONS,
};

/** Shared by the GitHub, repos and stats banners. */
export const profileInitialSettings: ProfileSettings = {
  username: "",
  showAvatar: true,
  showDisplayName: false,
  profilePosition: "left",
};

export const profilePositionField: SettingField<ProfileSettings> = {
  key: "profilePosition",
  label: "Profile position",
  type: "select",
  options: PROFILE_POSITION_OPTIONS,
};

export const profileFields: SettingField<ProfileSettings>[] = [
  { key: "showAvatar", label: "Profile photo", type: "toggle" },
  { key: "showDisplayName", label: "Full name", type: "toggle" },
];
