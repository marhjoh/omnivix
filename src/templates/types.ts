import type { Theme } from "@/src/theme/theme";
import type { PlatformId } from "@/src/banner/formats";
import type { TemplateSettings } from "@/src/templates/schemas";
import type { Contributions, GithubUser, Organization, Repo } from "@/src/github/types";
import type { TechIcon } from "@/src/icons/iconSelection";
import type { Feed } from "@/src/feeds/feed";

export const TEMPLATE_IDS = [
  "github",
  "repos",
  "stats",
  "tech-stack",
  "intro",
  "terminal",
  "ai-usage",
  "certifications",
  "latest-posts",
  "contribution",
  "quote",
] as const;

export type TemplateId = (typeof TEMPLATE_IDS)[number];

/** Any template's settings. Check a key with `in` to read a setting only some templates have. */
export type BannerSettings = TemplateSettings[TemplateId];

/** The studio's settings: the banner's, and the platform picked for its format. */
export type StudioSettings = BannerSettings & { platform?: PlatformId };

/** The value each kind of control edits. */
interface FieldValues {
  text: string;
  textarea: string;
  toggle: boolean;
  select: string;
  backgroundPicker: string | undefined;
  logoPicker: string | undefined;
  photoPicker: string | undefined;
  colorPicker: string;
  formatSelect: string;
  range: number;
  repoMultiSelect: string;
  iconPicker: string;
  /** Opens the AI usage dialog, which saves what the banner draws (aiUsage.ts). */
  usagePaste: string;
  /** Rows of certifications, saved as certifications.ts encodes them. */
  certificationList: string;
  /** Opens the feed dialog, which saves a feed link. */
  feedLink: string;
}

export type SettingFieldType = keyof FieldValues;

/** The keys of `S` that hold a `V`. For a union of settings, the keys of each of them. */
type KeysWith<S, V> = S extends unknown
  ? { [K in keyof S]-?: S[K] extends V ? K : never }[keyof S] & string
  : never;

/** A control in the sidebar. Its key must name a setting of the type the control edits. */
export type SettingField<S = BannerSettings> = {
  [T in SettingFieldType]: {
    key: KeysWith<S, FieldValues[T]>;
    label: string;
    type: T;
    required?: boolean;
    options?: Array<{ label: string; value: string }>;
    min?: number;
    max?: number;
    step?: number;
    /** Longest allowed text, for text and textarea fields. */
    maxLength?: number;
    /** Text fields only: turns typed text into a value the setting takes. */
    normalize?: (value: string) => string;
    /** Keeps the field in the sidebar's Content group when its key has another group there. */
    inContent?: boolean;
  };
}[SettingFieldType];

export type FieldValue<F extends SettingField> = FieldValues[F["type"]];

interface TemplateMeta {
  id: TemplateId;
  title: string;
  description: string;
  needsUsername: boolean;
  /** GitHub data the banner draws. The export fetches only these. */
  githubData: GithubDataKind[];
}

export type GithubDataKind = "user" | "contributions" | "repos" | "organizations";

export interface TemplateDefinition<S extends BannerSettings = BannerSettings> {
  meta: TemplateMeta;
  /** The sidebar groups fields by key (settingGroups.ts), so the order only matters inside a group. */
  schema: SettingField<S>[];
  initialSettings: S;
}

export interface RenderData {
  user?: GithubUser;
  contributions?: Contributions;
  repos?: Repo[];
  organizations?: Organization[];
  /** The tech stack, intro and certifications banners' icons, loaded from Simple Icons. */
  icons?: TechIcon[];
  /** The latest posts banner's posts, loaded from its feed. */
  feed?: Feed;
}

/** What every template's renderer gets. It draws the content; BannerRenderer adds the frame. */
export interface RendererProps<K extends TemplateId> {
  settings: TemplateSettings[K];
  data: RenderData;
  uiTheme: Theme;
}
