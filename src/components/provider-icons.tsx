"use client";

/** Brand glyphs for external identity providers, matched by keyword.
 *  Monochrome-safe (inherit currentColor where possible); multi-color only
 *  where the brand identity requires it (Google). */

type IconProps = { className?: string };

export function GoogleGlyph({ className }: IconProps) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
      <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
      <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
      <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
      <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
    </svg>
  );
}

export function AppleGlyph({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
      <path d="M16.36 12.76c.03 3.1 2.72 4.13 2.75 4.15-.02.07-.43 1.47-1.42 2.9-.86 1.25-1.75 2.49-3.16 2.52-1.38.03-1.83-.82-3.41-.82-1.58 0-2.08.79-3.38.85-1.36.05-2.39-1.33-3.26-2.57-1.77-2.56-3.13-7.23-1.31-10.39.9-1.57 2.52-2.56 4.28-2.59 1.34-.03 2.6.9 3.41.9.82 0 2.35-1.11 3.96-.95.68.03 2.58.25 3.8 2.03-.1.06-2.27 1.33-2.26 3.97zM13.87 4.02c.72-.87 1.2-2.08 1.07-3.29-1.03.04-2.28.69-3.02 1.56-.66.76-1.24 1.99-1.09 3.17 1.15.09 2.32-.58 3.04-1.44z" />
    </svg>
  );
}

export function GithubGlyph({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
      <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.55 0-.27-.01-1.17-.02-2.12-3.2.7-3.87-1.36-3.87-1.36-.52-1.33-1.28-1.68-1.28-1.68-1.04-.71.08-.7.08-.7 1.15.08 1.76 1.18 1.76 1.18 1.03 1.76 2.69 1.25 3.35.96.1-.75.4-1.25.72-1.54-2.55-.29-5.23-1.28-5.23-5.68 0-1.26.45-2.28 1.18-3.09-.12-.29-.51-1.46.11-3.05 0 0 .96-.31 3.15 1.18a10.9 10.9 0 0 1 2.87-.39c.97 0 1.95.13 2.87.39 2.19-1.49 3.15-1.18 3.15-1.18.62 1.59.23 2.76.11 3.05.73.81 1.18 1.83 1.18 3.09 0 4.41-2.69 5.38-5.25 5.67.41.35.77 1.05.77 2.12 0 1.53-.01 2.76-.01 3.14 0 .3.21.67.8.55A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5z" />
    </svg>
  );
}

export function MicrosoftGlyph({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <rect x="1" y="1" width="10" height="10" fill="#F25022" />
      <rect x="13" y="1" width="10" height="10" fill="#7FBA00" />
      <rect x="1" y="13" width="10" height="10" fill="#00A4EF" />
      <rect x="13" y="13" width="10" height="10" fill="#FFB900" />
    </svg>
  );
}

export function GitlabGlyph({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
      <path d="M23.6 9.6 20.3 1.9c-.2-.5-.9-.5-1.1 0l-2.2 5.2H7L4.8 1.9c-.2-.5-.9-.5-1.1 0L.4 9.6c-.2.5 0 1.1.4 1.4l11.2 8.3 11.2-8.3c.5-.3.6-.9.4-1.4z" opacity=".9" />
    </svg>
  );
}

export function LinkedinGlyph({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
      <path d="M20.45 20.45h-3.55v-5.57c0-1.33-.03-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.36V9h3.41v1.56h.05c.47-.9 1.63-1.85 3.36-1.85 3.6 0 4.27 2.37 4.27 5.45v6.29zM5.34 7.43a2.06 2.06 0 1 1 0-4.12 2.06 2.06 0 0 1 0 4.12zM7.12 20.45H3.56V9h3.56v11.45z" />
    </svg>
  );
}

export function DiscordGlyph({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
      <path d="M20.32 4.37a19.8 19.8 0 0 0-4.89-1.52.07.07 0 0 0-.08.04c-.21.38-.44.87-.6 1.25a18.3 18.3 0 0 0-5.49 0 12.6 12.6 0 0 0-.61-1.25.08.08 0 0 0-.08-.04 19.74 19.74 0 0 0-4.88 1.52.07.07 0 0 0-.04.03C.53 9.05-.32 13.58.1 18.06a.08.08 0 0 0 .03.05 19.9 19.9 0 0 0 6 3.03.08.08 0 0 0 .08-.03c.46-.63.87-1.3 1.22-2a.08.08 0 0 0-.04-.11 13.1 13.1 0 0 1-1.87-.9.08.08 0 0 1 0-.13c.13-.09.25-.19.37-.29a.07.07 0 0 1 .08-.01c3.93 1.8 8.18 1.8 12.06 0a.07.07 0 0 1 .08.01c.12.1.24.2.37.29a.08.08 0 0 1 0 .13 12.3 12.3 0 0 1-1.87.9.08.08 0 0 0-.04.11c.36.7.77 1.37 1.22 2a.08.08 0 0 0 .08.03 19.84 19.84 0 0 0 6.02-3.03.08.08 0 0 0 .03-.05c.5-5.18-.84-9.68-3.55-13.66a.06.06 0 0 0-.03-.03zM8.02 15.33c-1.18 0-2.16-1.08-2.16-2.42 0-1.33.96-2.42 2.16-2.42 1.21 0 2.18 1.1 2.16 2.42 0 1.34-.96 2.42-2.16 2.42zm7.97 0c-1.18 0-2.15-1.08-2.15-2.42 0-1.33.95-2.42 2.15-2.42 1.21 0 2.18 1.1 2.16 2.42 0 1.34-.95 2.42-2.16 2.42z" />
    </svg>
  );
}

export function SlackGlyph({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
      <path d="M5.04 15.16a2.52 2.52 0 1 1-2.52-2.52h2.52v2.52zm1.27 0a2.52 2.52 0 1 1 5.04 0v6.32a2.52 2.52 0 1 1-5.04 0v-6.32zM8.82 5.04a2.52 2.52 0 1 1 2.52-2.52v2.52H8.82zm0 1.27a2.52 2.52 0 1 1 0 5.04H2.52a2.52 2.52 0 1 1 0-5.04h6.3zM18.96 8.82a2.52 2.52 0 1 1 2.52 2.52h-2.52V8.82zm-1.27 0a2.52 2.52 0 1 1-5.04 0V2.5a2.52 2.52 0 1 1 5.04 0v6.32zM15.18 18.96a2.52 2.52 0 1 1-2.52 2.52v-2.52h2.52zm0-1.27a2.52 2.52 0 1 1 0-5.04h6.32a2.52 2.52 0 1 1 0 5.04h-6.3z" />
    </svg>
  );
}

export function AwsGlyph({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
      <path d="M6.76 8.75c0 .3.03.54.09.72.06.18.14.37.25.58.04.06.06.12.06.18 0 .08-.05.16-.15.24l-.5.33a.3.3 0 0 1-.2.07c-.08 0-.16-.04-.24-.11a2.5 2.5 0 0 1-.29-.38 6.3 6.3 0 0 1-.25-.47c-.62.73-1.4 1.1-2.35 1.1-.67 0-1.2-.19-1.6-.57-.39-.38-.59-.89-.59-1.53 0-.68.24-1.23.73-1.64.49-.42 1.14-.62 1.96-.62.27 0 .55.02.84.06.29.04.59.1.9.17v-.57c0-.6-.12-1.01-.37-1.26-.25-.24-.67-.36-1.27-.36-.27 0-.55.03-.83.1-.28.07-.56.16-.83.27a2.2 2.2 0 0 1-.27.1.47.47 0 0 1-.12.02c-.11 0-.16-.08-.16-.24v-.38c0-.12.01-.21.05-.27.03-.06.1-.11.2-.16.27-.14.6-.26.98-.36.38-.1.78-.15 1.21-.15.92 0 1.6.21 2.03.63.42.42.64 1.06.64 1.9v2.5h.05zm-3.25 1.21c.26 0 .53-.05.82-.15.29-.1.54-.28.76-.53.13-.15.22-.32.27-.51.05-.19.08-.42.08-.69v-.33a6.6 6.6 0 0 0-.73-.1 6 6 0 0 0-.74-.04c-.53 0-.92.1-1.18.32-.26.21-.39.51-.39.9 0 .36.1.64.29.82.19.2.46.29.82.29zm6.3.85c-.14 0-.23-.02-.29-.08-.06-.04-.12-.14-.16-.27L7.55 3.9a1.2 1.2 0 0 1-.07-.28c0-.11.06-.17.16-.17h1.07c.14 0 .23.02.29.08.06.04.11.14.16.27l1.84 7.24 1.7-7.24c.04-.14.08-.23.15-.27.06-.05.16-.08.29-.08h.87c.14 0 .24.02.3.08.06.04.12.14.15.27l1.72 7.34 1.89-7.34c.05-.14.1-.23.16-.27.06-.05.16-.08.28-.08h1.01c.11 0 .17.06.17.17 0 .03-.01.07-.02.11a1 1 0 0 1-.05.18l-2.63 8.56c-.04.14-.09.23-.16.28-.06.05-.16.08-.28.08h-.94c-.14 0-.24-.02-.3-.08-.06-.05-.12-.14-.15-.28l-1.69-7.03-1.68 7.02c-.04.14-.09.23-.15.28-.07.06-.17.08-.3.08h-.94zm10.1.21c-.43 0-.86-.05-1.27-.15-.41-.1-.73-.21-.95-.34-.13-.07-.22-.15-.25-.23a.58.58 0 0 1-.05-.23v-.39c0-.16.06-.24.17-.24.04 0 .09.01.13.03.05.02.12.05.2.08.27.12.57.22.88.28.32.06.63.1.95.1.5 0 .9-.09 1.16-.26.27-.17.41-.41.41-.72 0-.21-.07-.39-.2-.53-.14-.14-.39-.27-.76-.39l-1.09-.34c-.55-.17-.96-.43-1.21-.77a1.9 1.9 0 0 1-.38-1.15c0-.33.07-.63.21-.88.14-.25.33-.47.56-.65.24-.18.5-.31.82-.4.31-.1.64-.14.98-.14.17 0 .35.01.52.03.18.03.34.06.5.1.16.04.3.09.44.14.14.05.25.11.33.16.11.06.19.13.24.2.05.06.07.14.07.25v.36c0 .16-.06.24-.16.24a.73.73 0 0 1-.27-.09 3.3 3.3 0 0 0-1.34-.27c-.45 0-.8.07-1.05.23-.25.15-.38.38-.38.7 0 .21.08.4.23.54.15.14.43.28.83.41l1.07.34c.54.17.94.42 1.17.74.24.32.35.68.35 1.09 0 .34-.07.65-.2.91-.14.27-.33.5-.57.69-.24.19-.53.33-.86.43-.35.1-.72.16-1.11.16z" />
      <path d="M21.8 19.5C19.17 21.4 15.36 22.4 12.06 22.4c-4.66 0-8.86-1.72-12.03-4.59-.25-.22-.03-.53.27-.35 3.42 1.99 7.65 3.19 12.02 3.19 2.95 0 6.19-.61 9.17-1.87.45-.2.83.3.31.72z" />
      <path d="M22.92 18.2c-.34-.43-2.22-.2-3.07-.1-.26.03-.3-.19-.07-.37 1.5-1.05 3.96-.75 4.25-.4.29.36-.08 2.81-1.48 3.98-.22.18-.42.08-.33-.15.32-.79 1.03-2.54.7-2.96z" />
    </svg>
  );
}

export function FacebookGlyph({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
      <path d="M24 12.07C24 5.4 18.63 0 12 0S0 5.4 0 12.07C0 18.1 4.39 23.09 10.13 24v-8.44H7.08v-3.49h3.05V9.41c0-3.02 1.79-4.7 4.53-4.7 1.31 0 2.68.24 2.68.24v2.97h-1.51c-1.49 0-1.96.93-1.96 1.89v2.26h3.33l-.53 3.49h-2.8V24C19.61 23.09 24 18.1 24 12.07z" />
    </svg>
  );
}

export function XGlyph({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
      <path d="M18.9 1.15h3.68l-8.04 9.19L24 22.85h-7.41l-5.8-7.58-6.64 7.58H.47l8.6-9.83L0 1.15h7.59l5.24 6.93 6.07-6.93zm-1.29 19.5h2.04L6.49 3.24H4.3l13.31 17.41z" />
    </svg>
  );
}

export function GenericLinkGlyph({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
      <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
    </svg>
  );
}

/** Friendly display name for a provider, derived from its raw id/name. */
export function providerDisplayName(l: { idpResolvedName?: string; idpName?: string; idpDisplayName?: string }): string {
  const resolved = (l.idpResolvedName || "").trim();
  if (resolved) return resolved;
  const raw = (l.idpDisplayName || l.idpName || "").trim();
  const key = raw.toLowerCase();
  const table: Array<[string, string]> = [
    ["google", "Google"],
    ["apple", "Apple"],
    ["github", "GitHub"],
    ["microsoft", "Microsoft"],
    ["azure", "Microsoft"],
    ["gitlab", "GitLab"],
    ["linkedin", "LinkedIn"],
    ["discord", "Discord"],
    ["slack", "Slack"],
    ["aws", "AWS"],
    ["facebook", "Facebook"],
    ["twitter", "X (Twitter)"],
  ];
  for (const [needle, name] of table) {
    if (key.includes(needle)) return name;
  }
  if (raw) return raw;
  return "External provider";
}

/** Brand glyph for a provider, by brand key / type / raw name. */
export function ProviderGlyph({
  brand,
  type,
  idpName,
  idpDisplayName,
  className,
}: {
  brand?: string;
  type?: string;
  idpName?: string;
  idpDisplayName?: string;
  className?: string;
}) {
  const key = (brand || type || idpDisplayName || idpName || "").toLowerCase();
  const has = (needle: string) => key.includes(needle);
  if (has("google")) return <GoogleGlyph className={className} />;
  if (has("apple")) return <AppleGlyph className={className} />;
  if (has("github")) return <GithubGlyph className={className} />;
  if (has("azure") || has("microsoft")) return <MicrosoftGlyph className={className} />;
  if (has("gitlab")) return <GitlabGlyph className={className} />;
  if (has("linkedin")) return <LinkedinGlyph className={className} />;
  if (has("discord")) return <DiscordGlyph className={className} />;
  if (has("slack")) return <SlackGlyph className={className} />;
  if (has("aws") || has("cognito")) return <AwsGlyph className={className} />;
  if (has("facebook")) return <FacebookGlyph className={className} />;
  if (has("twitter")) return <XGlyph className={className} />;
  return <GenericLinkGlyph className={className} />;
}