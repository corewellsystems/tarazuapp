import { ClockCounterClockwiseIcon, DownloadSimpleIcon, HandshakeIcon, KeyIcon, LockKeyIcon, StorefrontIcon } from "@phosphor-icons/react/ssr";

/** The picture for each promise in src/messages/trust.ts. */
export const trustIcons = {
  encrypted: LockKeyIcon,
  apart: StorefrontIcon,
  history: ClockCounterClockwiseIcon,
  login: KeyIcon,
  yours: DownloadSimpleIcon,
  people: HandshakeIcon,
};

export type TrustPoint = keyof typeof trustIcons;
export const trustPoints = Object.keys(trustIcons) as TrustPoint[];
