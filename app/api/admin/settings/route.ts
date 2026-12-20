import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { shopSettings } from "@/db/schema";
import { apiError, readJson, requireAdmin } from "@/lib/api";
import { getSettings, toSettingsDTO } from "@/lib/settings";
import { settingsSchema } from "@/lib/validation";

export async function GET() {
  try {
    await requireAdmin();
    return NextResponse.json({ settings: await getSettings() });
  } catch (error) {
    return apiError(error);
  }
}

export async function PATCH(request: Request) {
  try {
    await requireAdmin();
    const input = settingsSchema.parse(await readJson(request));
    await getSettings();
    const updated = await db
      .update(shopSettings)
      .set({ ...input, updatedAt: new Date() })
      .where(eq(shopSettings.id, 1))
      .returning();
    return NextResponse.json({ settings: toSettingsDTO(updated[0]), message: "Shop settings saved." });
  } catch (error) {
    return apiError(error);
  }
}
