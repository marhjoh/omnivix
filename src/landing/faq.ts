import { BACKGROUND_PRESETS } from "@/src/banner/backgroundPresets";
import { BANNER_FORMATS, fileTypesOf, pixelRatiosOf, platformNames } from "@/src/banner/formats";
import { TTL_LONG, TTL_SHORT } from "@/src/github/cacheTimes";
import { DEFAULT_PIXEL_RATIO, PIXEL_RATIOS } from "@/src/images/fileTypes";
import { imageTypeNames, uploadImageTypes } from "@/src/images/imageSource";
import { BACKGROUND_UPLOAD, MAX_IMAGE_FILE_BYTES } from "@/src/images/uploadLimits";
import { SITE_LICENSE, SITE_LINKS } from "@/src/lib/siteConfig";
import { listText, megabytes } from "@/src/lib/text";
import { HOUR_MS, MINUTE_MS } from "@/src/lib/time";

// The landing page, the FAQPage JSON-LD and /llms.txt all show these answers. Write for someone who
// has never opened the studio. Each answer must make sense on its own, because search snippets and
// AI answers quote single passages.

/** A paragraph, or the items of a list. */
export type AnswerBlock = string | readonly string[];

interface FaqTopic {
  title: string;
  questions: readonly { question: string; answer: readonly AnswerBlock[] }[];
}

export function answerMarkdown(answer: readonly AnswerBlock[]): string {
  return answer
    .map((block) =>
      typeof block === "string" ? block : block.map((item) => `- ${item}`).join("\n"),
    )
    .join("\n\n");
}

const formats = Object.values(BANNER_FORMATS);

const formatSizes = formats.map(
  (format) => `${platformNames(format)}: ${format.width} × ${format.height} px (${format.label})`,
);

/** The formats that can't be downloaded in every file type and resolution. */
const downloadLimits = formats.flatMap((format) => {
  const only1x = fileTypesOf(format).every((file) => pixelRatiosOf(format, file).length === 1);
  if (!only1x && !format.fileTypes) return [];
  const fileTypes = format.fileTypes?.map((file) => file.toUpperCase());
  const only = [only1x && "1×", fileTypes && listText(fileTypes), "only"].filter(Boolean).join(" ");
  const under = format.uploadLimit ? `, under ${format.uploadLimit / 1000} KB` : "";
  return [`${platformNames(format)}: ${only}${under}`];
});

const NUMBER_WORDS = "zero one two three four five six seven eight nine".split(" ");

function inWords(n: number): string {
  return NUMBER_WORDS[n] ?? String(n);
}

export const FAQ_TOPICS: readonly FaqTopic[] = [
  {
    title: "About",
    questions: [
      {
        question: "What is Omnivix?",
        answer: [
          "A web app that makes banners for your profile on LinkedIn, X (Twitter), Bluesky, Twitch and other platforms, from your GitHub activity, blog posts, tech stack or your own words.",
        ],
      },
      {
        question: "Is Omnivix free?",
        answer: [
          "Yes. Everything is free, and banners have no watermark. A small “made with Omnivix” credit is optional. You can download a limited number of banners per day.",
        ],
      },
      {
        question: "Do I need to sign in with GitHub?",
        answer: [
          "No. Banners with GitHub data only need your GitHub username, and the others don't need GitHub at all. Omnivix never asks for your password or access to your account.",
        ],
      },
      {
        question: "Is Omnivix open source?",
        answer: [`Yes, under the ${SITE_LICENSE.name} license. The code is at ${SITE_LINKS.repo}.`],
      },
    ],
  },
  {
    title: "Banners",
    questions: [
      {
        question: "Which platforms can I make banners for?",
        answer: [
          `Omnivix has ${inWords(formats.length)} formats, each the right size for its platforms:`,
          formatSizes,
        ],
      },
      {
        question: "What file types and resolutions can I download?",
        answer: [
          "The file type is PNG or JPEG. JPEG files are much smaller. A banner without a background image can also be a transparent PNG.",
          `The resolution is ${listText(PIXEL_RATIOS.map((ratio) => `${ratio}×`))}. 1× is the exact size the platform asks for, and ${DEFAULT_PIXEL_RATIO}× (the default) looks sharper on high-resolution screens.`,
          "Exceptions:",
          downloadLimits,
        ],
      },
      {
        question: "Can I use my own background image?",
        answer: [
          `Yes. Link to an https image, or upload a ${imageTypeNames(uploadImageTypes(BACKGROUND_UPLOAD))} file of up to ${megabytes(MAX_IMAGE_FILE_BYTES)}. You can also pick one of the ${BACKGROUND_PRESETS.length} built-in backgrounds.`,
          "An uploaded image stays in your browser, and is only sent to the server to make the banner you download.",
        ],
      },
      {
        question: "Can I add my company's logo?",
        answer: [
          "Yes, on every banner. Link to an https image or upload one (SVG works too), then drag it into place and pick its size.",
          "An uploaded logo stays in your browser, and is only sent to the server to make the banner you download.",
        ],
      },
      {
        question: "Can I embed or share my banner?",
        answer: [
          "Yes, from the export options in the studio, the page where you make a banner.",
          [
            "To embed it in a README or website, copy its image URL, Markdown or HTML.",
            "To share it, copy a studio link, which opens the banner with your settings.",
          ],
          "An embedded banner updates about once a day, and there is a daily limit on new images. Uploaded images can't go in a link, so use a built-in background or an image link.",
        ],
      },
    ],
  },
  {
    title: "Privacy",
    questions: [
      {
        question: "What GitHub data does Omnivix use, and is it stored?",
        answer: [
          "Only public data, such as your profile, contributions, repositories and organizations.",
          `It isn't saved to a database. Omnivix only keeps a copy for up to ${inWords(TTL_LONG / HOUR_MS)} hours, so it doesn't have to ask GitHub every time.`,
        ],
      },
      {
        question: "What does Omnivix store about me?",
        answer: [
          "Very little, as Omnivix has no accounts.",
          "To prevent abuse, Omnivix counts requests per IP address for a limited time, and stores only a hash of the address, not the address itself. It also counts visits and downloads per day, without storing who you are.",
          "Your banner settings are saved in cookies in your browser, not on the server.",
        ],
      },
      {
        question: "What happens to the AI usage and feed link I add?",
        answer: [
          "Both are saved in cookies in your browser with your other settings, not on the server. The AI usage you paste is read in your browser, and only what the banner shows is kept.",
          "The server only uses them to make your banner, and keeps a copy of the feed for a short while.",
        ],
      },
    ],
  },
  {
    title: "Troubleshooting",
    questions: [
      {
        question: "Why are some of my contributions missing?",
        answer: [
          "Omnivix shows the same contributions as your GitHub profile, which leaves out:",
          [
            "private work, unless you turn on “Include private contributions on my profile” at https://github.com/settings/profile",
            "commits from another account or service",
            "commits with an email address that isn't linked to your account",
            "commits on a branch other than the default branch or gh-pages",
          ],
          `New contributions can take up to ${TTL_SHORT / MINUTE_MS} minutes to show. More in GitHub's guide: https://docs.github.com/en/account-and-profile/how-tos/contribution-settings/troubleshooting-missing-contributions.`,
        ],
      },
      {
        question: "Why are my organizations missing?",
        answer: [
          "Your membership is probably private, which is GitHub's default. To change it, open the organization on GitHub, go to People and set your membership to Public.",
          `The change can take up to ${TTL_SHORT / MINUTE_MS} minutes to show. More in GitHub's guide: https://docs.github.com/en/account-and-profile/how-tos/organization-membership/publicizing-or-hiding-organization-membership.`,
        ],
      },
    ],
  },
];

export const FAQ = FAQ_TOPICS.flatMap((topic) => topic.questions);
