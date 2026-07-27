import { NextRequest, NextResponse } from "next/server";
import { desc } from "drizzle-orm";
import { isAuthenticated } from "@/lib/auth";
import { uploadImage } from "@/lib/cloudinary";
import { getDb, photos } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  if (!(await isAuthenticated())) {
    return NextResponse.json({ ok: false, error: "Non autorisé" }, { status: 401 });
  }
  try {
    const form = await req.formData();
    const file = form.get("file") as File | null;
    const category = String(form.get("category") || "gallery");
    const alt = String(form.get("alt") || "");
    const roomIdRaw = form.get("roomId");
    const roomId = roomIdRaw ? Number(roomIdRaw) : null;

    if (!file) return NextResponse.json({ ok: false, error: "Aucun fichier reçu." }, { status: 400 });
    if (!file.type.startsWith("image/")) {
      return NextResponse.json({ ok: false, error: "Le fichier doit être une image." }, { status: 400 });
    }
    if (file.size > 12 * 1024 * 1024) {
      return NextResponse.json({ ok: false, error: "Image trop lourde (maximum 12 Mo)." }, { status: 400 });
    }

    const buf = Buffer.from(await file.arrayBuffer());
    const up = await uploadImage(buf, { folder: "elizoziles/uploads" });

    const db = getDb();
    const max = await db.select({ s: photos.sortOrder }).from(photos).orderBy(desc(photos.sortOrder)).limit(1);
    const [inserted] = await db
      .insert(photos)
      .values({
        publicId: up.publicId,
        url: up.url,
        alt,
        category,
        roomId,
        width: up.width,
        height: up.height,
        sortOrder: (max[0]?.s ?? 0) + 1,
      })
      .returning();

    return NextResponse.json({ ok: true, photo: inserted });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Erreur";
    return NextResponse.json({ ok: false, error: msg }, { status: 500 });
  }
}
