import { NextResponse } from "next/server";
import { getServerSession, toSafeUser } from "@/lib/auth/session";
import { readStore, writeStore } from "@/lib/store/db";

export async function GET() {
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json({ user: null }, { status: 401 });
  }
  const store = readStore();
  const user = store.users.find((u) => u.id === session.userId);
  if (!user) {
    return NextResponse.json({ user: null }, { status: 401 });
  }
  return NextResponse.json({ user: toSafeUser(user) });
}

export async function PATCH(request: Request) {
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const body = await request.json();
  const store = readStore();
  const user = store.users.find((u) => u.id === session.userId);
  if (!user) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }

  if (typeof body.fullName === "string" && body.fullName.trim().length >= 2) {
    user.fullName = body.fullName.trim().slice(0, 80);
  }
  if (typeof body.title === "string") user.title = body.title.trim().slice(0, 80);
  if (typeof body.bio === "string") user.bio = body.bio.trim().slice(0, 500);
  if (typeof body.consentAnalytics === "boolean") user.consentAnalytics = body.consentAnalytics;
  if (typeof body.consentWellbeing === "boolean") user.consentWellbeing = body.consentWellbeing;

  if (typeof body.toggleFavoriteGameSlug === "string") {
    const slug = body.toggleFavoriteGameSlug;
    if (user.favoriteGameSlugs.includes(slug)) {
      user.favoriteGameSlugs = user.favoriteGameSlugs.filter((s) => s !== slug);
    } else {
      user.favoriteGameSlugs.push(slug);
    }
  }

  user.updatedAt = new Date().toISOString();
  writeStore(store);

  return NextResponse.json({ user: toSafeUser(user) });
}
