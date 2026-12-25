import { createClient } from "@supabase/supabase-js";
import { DEMO_GAMES } from "@/lib/data/games";
import { getAllGames, type SkilloraStore } from "@/lib/store/db";
import type { GameItem } from "@/lib/types";

type GameRow = {
  slug: string;
  title: string;
  subtitle: string | null;
  description: string;
  gameplay_type: GameItem["gameplayType"];
  difficulty: GameItem["difficulty"];
  mode: GameItem["mode"];
  duration_minutes: number;
  min_players: number;
  max_players: number;
  skills: string[];
  learning_objectives: string[];
  instructions: string[];
  accent_gradient: string | null;
  plays_count: number;
  average_rating: number;
  status: GameItem["status"];
  updated_at: string;
  config_json: Partial<GameItem> | null;
  game_categories: { name: string } | null;
};

function catalogClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || url.includes("your-project") || !key) return null;
  return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
}

function fromRow(row: GameRow): GameItem {
  const builtin = DEMO_GAMES.find((game) => game.slug === row.slug);
  const config = row.config_json ?? {};
  const useBuiltinCopy = Boolean(builtin && !config.id);
  return {
    id: config.id ?? builtin?.id ?? row.slug,
    slug: row.slug,
    title: row.title,
    subtitle: useBuiltinCopy ? builtin!.subtitle : row.subtitle ?? "",
    description: useBuiltinCopy ? builtin!.description : row.description,
    category: config.category ?? row.game_categories?.name ?? builtin?.category ?? "General",
    gameplayType: row.gameplay_type,
    difficulty: row.difficulty,
    mode: row.mode,
    durationMinutes: row.duration_minutes,
    minPlayers: row.min_players,
    maxPlayers: row.max_players,
    skills: row.skills,
    learningObjectives: useBuiltinCopy ? builtin!.learningObjectives : row.learning_objectives,
    instructions: useBuiltinCopy ? builtin!.instructions : row.instructions,
    accentGradient: row.accent_gradient ?? config.accentGradient ?? builtin?.accentGradient ?? "from-[#7E6AE0] to-[#321652]",
    iconName: config.iconName ?? builtin?.iconName ?? "Sparkles",
    playsCount: row.plays_count,
    averageRating: Number(row.average_rating),
    status: row.status,
    createdBy: config.createdBy ?? builtin?.createdBy ?? "catalog",
    updatedAt: row.updated_at,
    scenario: config.scenario ?? builtin?.scenario,
    roleplay: config.roleplay ?? builtin?.roleplay,
    boardGame: config.boardGame ?? builtin?.boardGame,
    quizQuestions: config.quizQuestions ?? builtin?.quizQuestions,
    coverImageUrl: config.coverImageUrl,
    xpPerCorrect: config.xpPerCorrect,
    rubric: config.rubric ?? builtin?.rubric ?? [],
  };
}

export async function readGameCatalog(store?: SkilloraStore): Promise<GameItem[]> {
  const client = catalogClient();
  if (!client) return getAllGames(store);
  const { data, error } = await client.from("games").select(
    "slug,title,subtitle,description,gameplay_type,difficulty,mode,duration_minutes,min_players,max_players,skills,learning_objectives,instructions,accent_gradient,plays_count,average_rating,status,updated_at,config_json,game_categories(name)"
  ).order("updated_at", { ascending: false });
  if (error) throw new Error("Unable to read the game catalog from Supabase");
  const games = (data as unknown as GameRow[]).map(fromRow);
  const merged = [...games, ...DEMO_GAMES.filter((game) => game.gameplayType === "quiz" && !games.some((row) => row.slug === game.slug))];
  const seen = new Set<string>();
  return merged.filter((g) => {
    if (seen.has(g.slug)) return false;
    seen.add(g.slug);
    return true;
  });
}

// Returns false in local mode so the caller can use the existing local store.
export async function saveGameToCatalog(game: GameItem): Promise<boolean> {
  const client = catalogClient();
  if (!client) return false;
  if (!process.env.SUPABASE_SERVICE_ROLE_KEY) {
    throw new Error("Supabase catalog writes require server configuration");
  }
  const { error } = await client.from("games").upsert({
    slug: game.slug,
    title: game.title,
    subtitle: game.subtitle,
    description: game.description,
    gameplay_type: game.gameplayType,
    difficulty: game.difficulty,
    mode: game.mode,
    duration_minutes: game.durationMinutes,
    min_players: game.minPlayers,
    max_players: game.maxPlayers,
    skills: game.skills,
    learning_objectives: game.learningObjectives,
    instructions: game.instructions,
    accent_gradient: game.accentGradient,
    plays_count: game.playsCount,
    average_rating: game.averageRating,
    status: game.status,
    config_json: game,
    updated_at: game.updatedAt,
  }, { onConflict: "slug" });
  if (error) throw new Error("Unable to save the game catalog to Supabase");
  return true;
}
