import { NextResponse } from "next/server";
import sharp from "sharp";
import { ApiError, apiError, requireAdmin } from "@/lib/api";
import { putUpload } from "@/lib/storage";

const ALLOWED = new Map<string, string>([
  ["image/jpeg", ".jpg"],
  ["image/png", ".png"],
  ["image/webp", ".webp"],
  ["image/gif", ".gif"],
  ["image/avif", ".avif"],
]);

export async function POST(request: Request) {
  try {
    await requireAdmin();
    let form: FormData;
    try {
      form = await request.formData();
    } catch {
      throw new ApiError(400, "Upload a valid image file.");
    }
    const file = form.get("file");
    if (!(file instanceof File)) throw new ApiError(400, "Choose an image to upload.");
    if (file.size === 0) throw new ApiError(400, "The selected image is empty.");
    if (file.size > 6 * 1024 * 1024) throw new ApiError(413, "Image is too large. Maximum size is 6 MB.");
    if (!ALLOWED.has(file.type)) {
      throw new ApiError(400, "Use a JPG, PNG, WebP, GIF or AVIF image.");
    }

    const input = Buffer.from(await file.arrayBuffer());
    let output: Buffer;
    try {
      output = await sharp(input)
        .rotate()
        .resize({ width: 1400, height: 1400, fit: "inside", withoutEnlargement: true })
        .webp({ quality: 84 })
        .toBuffer();
    } catch {
      throw new ApiError(400, "This image could not be read. Try another file.");
    }

    const key = `${Date.now()}-${crypto.randomUUID().slice(0, 8)}.webp`;
    await putUpload(key, output, "image/webp");
    return NextResponse.json({ url: `/api/uploads/${key}`, key }, { status: 201 });
  } catch (error) {
    return apiError(error);
  }
}
