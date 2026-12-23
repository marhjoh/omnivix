import { BACKGROUND_PRESETS } from "@/src/banner/backgroundPresets";
import { BACKGROUND_UPLOAD, MAX_IMAGE_FILE_BYTES } from "@/src/images/uploadLimits";
import { imageTypeNames, uploadImageTypes } from "@/src/images/imageSource";
import { BANNER_FORMATS, fileTypesOf, pixelRatiosOf, platformNames } from "@/src/banner/formats";
import { listText, megabytes } from "@/src/lib/text";
import { DEFAULT_PIXEL_RATIO, PIXEL_RATIOS } from "@/src/images/fileTypes";
import { SITE_LICENSE, SITE_LINKS } from "@/src/lib/siteConfig";
import { TTL_LONG, TTL_SHORT } from "@/src/github/cacheTimes";
import { HOUR_MS, MINUTE_MS } from "@/src/lib/time";

// The landing page, the FAQPage JSON-LD and /llms.txt all use this text. Write each answer so it
// makes sense on its own, because search snippets and AI answers quote single passages.

function bannerFormatsSummary() {
  return Object.values(BANNER_FORMATS)
    .map((f) => `${f.label} (${f.width} × ${f.height} px) for ${platformNames(f)}`)
    .join("; ");
}

/** "1×, 2× or 3×" */
function pixelRatiosSummary() {
  return listText(PIXEL_RATIOS.map((ratio) => `${ratio}×`));
}

/** "YouTube and Reddit": platforms whose banners are only exported at 1×. */
function oneTimesOnlyPlatforms() {
  const formats = Object.values(BANNER_FORMATS).filter((format) =>
    fileTypesOf(format).every((file) => pixelRatiosOf(format, file).length === 1),
  );
  return listText(
    formats.flatMap((format) => format.platforms.map((platform) => platform.name)),
    "and",
  );
}

const NUMBER_WORDS = "zero one two three four five six seven eight nine".split(" ");

/** Numbers under ten as words ("six"), for the FAQ's cache time. */
function inWords(n: number): string {
  return NUMBER_WORDS[n] ?? String(n);
}

export const HOW_IT_WORKS = [
  {
    word: "Pick.",
    title: "Pick a template",
    body: "From your GitHub profile and tech stack to your blog posts or a favorite quote.",
  },
  {
    word: "Add.",
    title: "Add your content",
    body: "Your GitHub username, or your own text, links or feed. No sign-in needed.",
  },
  {
    word: "Download.",
    title: "Customize and download",
    body: "Choose a background and layout, then download your banner, copy it, embed it or share a link.",
  },
] as const;

/** The FAQ's topics, in the order the landing page shows them. */
export const FAQ_TOPICS = ["About Omnivix", "Banners", "Your data"] as const;

export const FAQ = [
  {
    topic: "About Omnivix",
    question: "What is Omnivix?",
    answer:
      "Omnivix is a web app that creates profile banners for LinkedIn, X (Twitter), Bluesky, Twitch and more from your GitHub profile, tech stack, blog posts or a favorite quote.",
  },
  {
    topic: "About Omnivix",
    question: "Is Omnivix free?",
    answer:
      "Yes. Every template, size and download is free, with no watermark. A small “made with Omnivix” credit is optional.",
  },
  {
    topic: "About Omnivix",
    question: "Do I need to sign in with GitHub?",
    answer:
      "No. Banners with GitHub data only need your GitHub username, and the others don't need GitHub at all. Omnivix never asks for your password or access to your account.",
  },
  {
    topic: "About Omnivix",
    question: "Is Omnivix open source?",
    answer: `Yes. Omnivix is open source under the ${SITE_LICENSE.name} license, and the code is on GitHub at ${SITE_LINKS.repo}.`,
  },
  {
    topic: "Banners",
    question: "Which banner formats does Omnivix support?",
    answer: `${Object.keys(BANNER_FORMATS).length} formats: ${bannerFormatsSummary()}.`,
  },
  {
    topic: "Banners",
    question: "What file types and resolutions can I download?",
    answer: `PNG or JPEG, at ${pixelRatiosSummary()} resolution (${oneTimesOnlyPlatforms()}: 1×, as their banners are already large). 1× is the platform's exact size, and ${DEFAULT_PIXEL_RATIO}× (the default) stays sharp on high-resolution screens. JPEG files are much smaller, for platforms with upload limits. Without a background image, you can also download a transparent PNG.`,
  },
  {
    topic: "Banners",
    question: "Can I use my own background image?",
    answer: `Yes. Pick one of the ${BACKGROUND_PRESETS.length} built-in backgrounds, link to an https image, or upload your own ${imageTypeNames(uploadImageTypes(BACKGROUND_UPLOAD))} image (up to ${megabytes(MAX_IMAGE_FILE_BYTES)}). Uploads are processed in your browser and only sent to the server while your banner is exported.`,
  },
  {
    topic: "Banners",
    question: "Can I add my company's logo?",
    answer:
      "Yes, on every banner. Link to an https image or upload one, including SVG, then drag it into place and pick its size. Like backgrounds, uploads stay in your browser until you export.",
  },
  {
    topic: "Banners",
    question: "Can I embed or share my banner?",
    answer:
      "Yes. The export options copy an image URL, Markdown or HTML for a README or website, and a studio link that opens the banner with your settings. An embedded image updates about once a day, with a daily limit on new renders. Uploaded images can't go in a link, so use a built-in background or an image link.",
  },
  {
    topic: "Your data",
    question: "What GitHub data does Omnivix use, and is it stored?",
    answer: `Only public data: your name, avatar, contributions, follower and pull request counts, public organizations, and repositories with their languages, stars and forks. GitHub data is cached briefly (up to ${inWords(TTL_LONG / HOUR_MS)} hours for past years' contributions), not saved to a database. To prevent abuse, Redis temporarily stores request counts linked to a hash of your IP address. Omnivix also counts visits and exports per day, without cookies and without storing who you are.`,
  },
  {
    topic: "Your data",
    question: "What happens to my AI usage and feed link?",
    answer:
      "The AI usage you paste is read in your browser, and only what the banner needs is kept. It's saved with your other settings, like the feed link, in your browser's cookies. The server uses them to show and export your banner, and only caches the feed briefly.",
  },
  {
    topic: "Your data",
    question: "Why are some of my contributions missing?",
    answer: `Omnivix shows the same contributions as your GitHub profile. Private work only counts once you turn on “Include private contributions on my profile” at https://github.com/settings/profile. Commits from another account or service, an email address not linked to your account, or a non-default branch never count. New contributions can take up to ${TTL_SHORT / MINUTE_MS} minutes to show. More in GitHub's guide at https://docs.github.com/en/account-and-profile/how-tos/contribution-settings/troubleshooting-missing-contributions.`,
  },
  {
    topic: "Your data",
    question: "Why don't my organizations show?",
    answer: `Omnivix only shows organizations where your membership is public, and GitHub makes new memberships private. To change one, open the organization on GitHub, go to People and set your membership to Public. It can take ${TTL_SHORT / MINUTE_MS} minutes to show. More in GitHub's guide at https://docs.github.com/en/account-and-profile/how-tos/organization-membership/publicizing-or-hiding-organization-membership.`,
  },
] as const satisfies readonly {
  topic: (typeof FAQ_TOPICS)[number];
  question: string;
  answer: string;
}[];
