import {
  siBluesky,
  siBuymeacoffee,
  siDiscord,
  siKofi,
  siMastodon,
  siPatreon,
  siReddit,
  siTwitch,
  siX,
  siYoutube,
  type SimpleIcon,
} from "simple-icons";
import type { PlatformId } from "@/src/banner/formats";

// simple-icons removed LinkedIn at LinkedIn's request, so we draw a text mark instead.
const ICONS: Record<Exclude<PlatformId, "linkedin">, SimpleIcon> = {
  x: siX,
  bluesky: siBluesky,
  mastodon: siMastodon,
  kofi: siKofi,
  buymeacoffee: siBuymeacoffee,
  twitch: siTwitch,
  patreon: siPatreon,
  discord: siDiscord,
  youtube: siYoutube,
  reddit: siReddit,
};

/** Monochrome brand mark in `currentColor`. */
export function PlatformIcon({ icon, size = 12 }: { icon: PlatformId; size?: number }) {
  if (icon === "linkedin") {
    return (
      <span
        aria-hidden
        style={{ fontSize: size * 0.9, lineHeight: `${size}px`, width: size }}
        className="inline-block text-center font-bold"
      >
        in
      </span>
    );
  }
  return (
    <svg aria-hidden width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
      <path d={ICONS[icon].path} />
    </svg>
  );
}
