import type { ReactNode } from "react";
import type { GithubUser } from "@/src/github/types";
import { FitContent } from "@/src/banner/layout/FitContent";
import { contentFit } from "@/src/banner/layout/contentPosition";
import type { ContentSize } from "@/src/banner/layout/contentSize";
import type { BaseSettings, ProfileSettings } from "@/src/templates/sharedSchemas";
import { ELLIPSIS } from "@/src/banner/lineClamp";
import type { BannerUiChrome } from "@/src/theme/theme";

/** Sizes before scaling. FitContent scales the profile with the rest of the content. */
const SIZING = { avatar: 28, name: 13, handle: 12 };

/** Content for the GitHub, repos and stats banners: the avatar, name and @handle above `children`. */
export function ProfileLayout({
  settings,
  user,
  chrome,
  children,
}: {
  settings: BaseSettings & ProfileSettings & { contentSize: ContentSize };
  user: GithubUser | undefined;
  chrome: BannerUiChrome;
  children: ReactNode;
}) {
  const right = settings.profilePosition === "right";
  const login = user?.login ?? settings.username;
  const displayName = settings.showDisplayName ? user?.name?.trim() : undefined;

  return (
    <FitContent {...contentFit(settings)} size={settings.contentSize}>
      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        <div style={{ display: "flex", justifyContent: right ? "flex-end" : "flex-start" }}>
          <div style={{ display: "flex", gap: displayName ? 8 : 6, alignItems: "center" }}>
            {settings.showAvatar && user?.avatarUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={user.avatarUrl}
                alt=""
                style={{
                  width: SIZING.avatar,
                  height: SIZING.avatar,
                  borderRadius: "50%",
                  flexShrink: 0,
                }}
              />
            ) : null}
            <div style={{ textAlign: right ? "right" : "left" }}>
              {displayName ? (
                <>
                  <p
                    style={{
                      margin: "0 0 2px",
                      fontSize: SIZING.name,
                      fontWeight: 700,
                      lineHeight: 1.15,
                      letterSpacing: "-0.02em",
                      ...ELLIPSIS,
                    }}
                  >
                    {displayName}
                  </p>
                  <p style={{ margin: 0, fontSize: SIZING.handle, color: chrome.textMuted }}>
                    @{login}
                  </p>
                </>
              ) : (
                <p
                  style={{
                    margin: 0,
                    fontSize: SIZING.handle,
                    fontWeight: 600,
                    lineHeight: 1.2,
                    letterSpacing: "-0.02em",
                  }}
                >
                  @{login}
                </p>
              )}
            </div>
          </div>
        </div>
        {children}
      </div>
    </FitContent>
  );
}
