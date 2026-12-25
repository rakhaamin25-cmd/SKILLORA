import { NextResponse } from "next/server";
import { getServerSession } from "@/lib/auth/session";
import { readGameCatalog } from "@/lib/repositories/game-catalog";
import { checkRateLimit, roleplayTurnSchema } from "@/lib/validation/schemas";
import { generateRoleplayTurn } from "@/lib/ai/service";

export async function POST(request: Request) {
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!checkRateLimit(`ai:${session.userId}`, 30, 60_000)) {
    return NextResponse.json({ error: "Rate limit exceeded. Slow down briefly." }, { status: 429 });
  }

  try {
    const body = await request.json();
    const parsed = roleplayTurnSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid message" },
        { status: 400 }
      );
    }

    const game = (await readGameCatalog()).find((g) => g.slug === parsed.data.gameSlug);
    if (!game?.roleplay) {
      return NextResponse.json({ error: "Roleplay configuration not found" }, { status: 404 });
    }

    const result = await generateRoleplayTurn({
      character: game.roleplay,
      jobRole: parsed.data.jobRole,
      difficulty: parsed.data.difficulty,
      history: parsed.data.messages.map((message, index) => ({ ...message, id: String(index) })),
      userMessage: parsed.data.userMessage,
    });

    return NextResponse.json(result);
  } catch {
    return NextResponse.json({ error: "AI roleplay service error" }, { status: 500 });
  }
}
