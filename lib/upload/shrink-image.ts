/** Vercel rejects request bodies over 4.5 MB; stay below it with headroom. */
export const MAX_UPLOAD_BYTES = 4 * 1024 * 1024;

/** Re-encode an image as a JPEG no larger than `maxDim` on its longest side.
 *  Returns the original file if the browser can't decode it. */
export async function downscaleImage(file: File, maxDim = 1600): Promise<Blob> {
  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, maxDim / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    const ctx = canvas.getContext("2d");
    if (!ctx) return file;
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    const blob: Blob | null = await new Promise((resolve) =>
      canvas.toBlob(resolve, "image/jpeg", 0.9),
    );
    return blob ?? file;
  } catch {
    return file;
  }
}

/** Shrink oversized images; leave everything that already fits untouched. */
export async function fitUpload(file: File): Promise<File> {
  if (file.size <= MAX_UPLOAD_BYTES) return file;
  if (file.type.startsWith("image/")) {
    const blob = await downscaleImage(file, 2400);
    if (blob.size <= MAX_UPLOAD_BYTES) {
      const name = file.name.replace(/\.[^.]+$/, "") + ".jpg";
      return new File([blob], name, { type: "image/jpeg" });
    }
  }
  throw new Error("This file is too large to upload. The limit is 4 MB.");
}
