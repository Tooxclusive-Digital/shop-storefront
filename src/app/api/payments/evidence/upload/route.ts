/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextResponse } from "next/server";
import { storefrontFetch } from "@/shared/api/fetch";

/** A receipt: a photo or a PDF, up to 10 MB. */
const MAX_BYTES = 10 * 1024 * 1024;

const fail = (error: string, status: number) =>
  NextResponse.json({ error }, { status, headers: { "Cache-Control": "no-store" } });

/**
 * A bank-transfer receipt, through the store's own site: the file comes
 * here and the server puts it in storage with a signed upload URL. The
 * browser sending it to storage itself failed on stores with their own
 * domain ("Failed to fetch"): storage accepts uploads from SalesCenta's
 * addresses only. Same origin, so it works on any domain.
 */
export async function POST(req: Request) {
  const form = await req.formData().catch(() => null);
  const file = form?.get("file");
  const paymentId = form?.get("paymentId");

  if (!(file instanceof File) || typeof paymentId !== "string" || !paymentId) {
    return fail("Choose a file to upload.", 400);
  }
  if (file.size > MAX_BYTES) {
    return fail("The file is too big. It can be up to 10 MB.", 400);
  }

  const fileName = file.name || `evidence-${Date.now()}`;
  const mimeType = file.type || "application/octet-stream";

  let upload: { key?: string; uploadUrl?: string; url?: string } | undefined;
  try {
    const presign = await storefrontFetch<any>(
      `/api/payments/${encodeURIComponent(paymentId)}/evidence/presign`,
      {
        method: "POST",
        cache: "no-store",
        headers: { "Content-Type": "application/json" },
        body: { fileName, mimeType },
      },
    );
    upload = presign?.data?.upload ?? presign?.upload;
  } catch (e: any) {
    return fail(e?.message ?? "Couldn't start the upload. Try again.", 400);
  }
  if (!upload?.uploadUrl || !upload?.key) {
    return fail("Couldn't start the upload. Try again.", 502);
  }

  const put = await fetch(upload.uploadUrl, {
    method: "PUT",
    body: Buffer.from(await file.arrayBuffer()),
    headers: { "Content-Type": mimeType },
  }).catch(() => null);
  if (!put?.ok) {
    return fail("The upload didn't go through. Try again.", 502);
  }

  return NextResponse.json(
    { upload: { key: upload.key, url: upload.url }, fileName, mimeType },
    { headers: { "Cache-Control": "no-store" } },
  );
}
