import { NextResponse } from "next/server";
import { readGameCatalog } from "@/lib/repositories/game-catalog";
import { getServerSession } from "@/lib/auth/session";

export async function GET(
  _req: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  const session = await getServerSession();
  const game = (await readGameCatalog()).find((g) => g.slug === slug &&
    (g.status === "published" || session?.role === "facilitator" || session?.role === "super_admin"));
  if (!game) {
    return NextResponse.json({ error: "Game not found" }, { status: 404 });
  }
  return NextResponse.json({ game });
}
