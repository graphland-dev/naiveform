import { auth } from "@/lib/auth";

export type UploadResult = {
  key: string;
  url: string;
  contentType: string;
  size: number;
  originalName: string;
};

export async function uploadFile(file: File): Promise<UploadResult> {
  const apiUrl = import.meta.env.VITE_API_URL;
  if (!apiUrl) {
    throw new Error("VITE_API_URL is not configured");
  }

  const formData = new FormData();
  formData.append("file", file);

  const response = await fetch(`${apiUrl}/v1/uploads`, {
    method: "POST",
    credentials: "include",
    body: formData,
    headers: {
      // Let the browser set multipart boundary; keep cookies for Better Auth
    },
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(text || `Upload failed (${response.status})`);
  }

  return (await response.json()) as UploadResult;
}

/** Convenience helper that returns only the public/storage URL. */
export async function uploadFileAndGetUrl(file: File): Promise<string> {
  // Ensure session is warm before upload (helps after long idle)
  await auth.getSession();
  const result = await uploadFile(file);
  return result.url;
}
