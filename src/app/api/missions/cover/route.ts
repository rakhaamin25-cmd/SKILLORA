import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { getServerSession } from "@/lib/auth/session";
import { generateId } from "@/lib/utils";

export async function POST(request: Request) {
  const session = await getServerSession();
  if (!session || !["facilitator", "super_admin"].includes(session.role)) {
    return NextResponse.json({ error: "Akun fasilitator diperlukan." }, { status: 403 });
  }
  const form = await request.formData();
  const file = form.get("file");
  if (!(file instanceof File) || !["image/jpeg", "image/png", "image/webp"].includes(file.type) || file.size > 2 * 1024 * 1024) {
    return NextResponse.json({ error: "Gunakan JPEG, PNG, atau WebP hingga 2 MB." }, { status: 400 });
  }
  const bytes = Buffer.from(await file.arrayBuffer());
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key || url.includes("your-project")) {
    return NextResponse.json({ url: `data:${file.type};base64,${bytes.toString("base64")}` });
  }
  const client = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
  const extension = file.type.split("/")[1];
  const path = `covers/${generateId("cover")}.${extension}`;
  const bucket = client.storage.from("mission-covers");
  const { error } = await bucket.upload(path, bytes, { contentType: file.type });
  if (error) return NextResponse.json({ error: "Unggahan gagal. Periksa bucket mission-covers." }, { status: 500 });
  return NextResponse.json({ url: bucket.getPublicUrl(path).data.publicUrl });
}
