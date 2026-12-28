/* eslint-disable @typescript-eslint/no-explicit-any */
import { storefrontFetchSafe } from "@/shared/api/fetch";
import type { StorefrontConfigV1 } from "../types/types";
import { getStoreHostHeader } from "@/shared/api/storefront-headers";

export enum StorefrontConfigErrorCode {
  DOMAIN_NOT_FOUND = "DOMAIN_NOT_FOUND",
  CONFIG_NOT_PUBLISHED = "CONFIG_NOT_PUBLISHED",
  THEME_NOT_READY = "THEME_NOT_READY",
  LOCALHOST_BLOCKED = "LOCALHOST_BLOCKED",
  UNKNOWN = "UNKNOWN",
}

export type StorefrontConfigResult =
  | { ok: true; data: StorefrontConfigV1 }
  | {
      ok: false;
      statusCode?: number;
      message: string;
      code: StorefrontConfigErrorCode;
    };

export async function fetchRemoteStorefrontConfig(): Promise<StorefrontConfigResult> {
  const hostHeader = await getStoreHostHeader();
  const host = hostHeader["X-Store-Host"] ?? "";
  const previewToken = hostHeader["X-Preview-Token"];

  const qs = new URLSearchParams({
    host,
    // This storefront warns that a shop hasn't opened, so it may show one.
    unopened: "1",
  });
  if (previewToken) qs.set("preview_token", previewToken);

  const res = await storefrontFetchSafe<StorefrontConfigV1>(
    `/api/storefront-config/config?${qs.toString()}`,
    {
      method: "GET",
      cache: "no-store", // 🔴 critical
      headers: Object.fromEntries(
        Object.entries(hostHeader).filter(([, v]) => v !== undefined),
      ), // ✅ pass header too
    },
  );

  if (!res.ok) {
    const err = res.error as any;

    const code =
      err?.code ??
      err?.error?.code ??
      (res.statusCode === 400
        ? StorefrontConfigErrorCode.DOMAIN_NOT_FOUND
        : res.statusCode === 404
          ? StorefrontConfigErrorCode.THEME_NOT_READY
          : res.statusCode === 409
            ? StorefrontConfigErrorCode.THEME_NOT_READY
            : StorefrontConfigErrorCode.UNKNOWN);

    return {
      ok: false,
      statusCode: res.statusCode,
      message:
        err?.message ||
        err?.error ||
        `Failed to fetch remote config (status ${res.statusCode})`,
      code,
    };
  }

  return { ok: true, data: res.data };
}
