import Image, { type ImageProps } from "next/image";
import { brandSrc, BRAND_LOGO_SIZE } from "@/src/lib/siteConfig";

/*
 * Both variants render, and CSS on <html data-theme> shows one (see globals.css). The logo then
 * switches in the same frame as the colors and is right before React hydrates.
 */

function ThemedImage({
  name,
  className,
  alt,
  ...props
}: { name: "logo" | "icon"; className: string } & Omit<ImageProps, "src">) {
  return (
    <>
      {(["dark", "light"] as const).map((theme) => (
        <Image
          key={theme}
          src={brandSrc(name, theme)}
          alt={alt}
          className={`${className} show-in-${theme}`}
          unoptimized
          {...props}
        />
      ))}
    </>
  );
}

export function ThemedLogo() {
  return (
    <ThemedImage
      name="logo"
      alt="Omnivix"
      {...BRAND_LOGO_SIZE}
      className="h-5 sm:h-[22.5px]"
      style={{ width: "auto" }}
      loading="eager"
    />
  );
}

export function ThemedIcon({ className, size }: { className: string; size: number }) {
  return <ThemedImage name="icon" alt="" width={size} height={size} className={className} />;
}
