import { NextResponse } from "next/server";
import { readGameCatalog } from "@/lib/repositories/game-catalog";
import { getServerSession } from "@/lib/auth/session";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const q = (searchParams.get("q") || "").toLowerCase();
  const category = searchParams.get("category") || "all";
  const type = searchParams.get("type") || "all";
  const difficulty = searchParams.get("difficulty") || "all";
  const mode = searchParams.get("mode") || "all";
  const includeDrafts = searchParams.get("includeDrafts") === "true";

  const session = await getServerSession();
  let games = await readGameCatalog();

  if (!includeDrafts || (session?.role !== "facilitator" && session?.role !== "super_admin")) {
    games = games.filter((g) => g.status === "published");
  }

  if (q) {
    games = games.filter(
      (g) =>
        g.title.toLowerCase().includes(q) ||
        g.description.toLowerCase().includes(q) ||
        g.skills.some((s) => s.toLowerCase().includes(q)) ||
        g.category.toLowerCase().includes(q)
    );
  }
  if (category !== "all") games = games.filter((g) => g.category === category);
  if (type !== "all") games = games.filter((g) => g.gameplayType === type);
  if (difficulty !== "all") games = games.filter((g) => g.difficulty === difficulty);
  if (mode !== "all") games = games.filter((g) => g.mode === mode || g.mode === "both");

  return NextResponse.json({ games });
}
