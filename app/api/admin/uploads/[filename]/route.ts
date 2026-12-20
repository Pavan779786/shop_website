import { NextResponse } from "next/server";
import { ApiError, apiError, requireAdmin } from "@/lib/api";
import { deleteUpload } from "@/lib/storage";

export async function DELETE(_request: Request, { params }: { params: Promise<{ filename: string }> }) {
  try {
    await requireAdmin();
    const { filename } = await params;
    try {
      await deleteUpload(filename);
    } catch {
      throw new ApiError(400, "Invalid file name.");
    }
    return NextResponse.json({ ok: true });
  } catch (error) {
    return apiError(error);
  }
}
