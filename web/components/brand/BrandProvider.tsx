"use client";

import { createContext, useContext } from "react";

import type { BrandLogoImage } from "@itqaan/shared";

export type BrandLogos = { logo: BrandLogoImage | null; logoDark: BrandLogoImage | null };

const BrandContext = createContext<BrandLogos>({ logo: null, logoDark: null });

/** Makes the saved logos available to BrandLogo anywhere in the app. */
export function BrandProvider({ value, children }: { value: BrandLogos; children: React.ReactNode }) {
  return <BrandContext value={value}>{children}</BrandContext>;
}

export function useBrandLogos(): BrandLogos {
  return useContext(BrandContext);
}
