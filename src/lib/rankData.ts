import { supabase } from "@/lib/supabase";
import { RankData } from "@/types/types";

// Leaderboard data: top 5 + the given user's position.
// Called directly by getServerSideProps (no HTTP hop to our own /api/rank)
// and by the /api/rank route for client-side refreshes.
export async function getRankData(id?: number | null): Promise<RankData | undefined> {
  const [scoreRes, userRankRes] = await Promise.all([
    supabase.from("users").select("id, name, score").order("score", { ascending: false }).limit(5),
    id ? supabase.rpc("get_user_score_row_index", { user_id: id }) : Promise.resolve(null),
  ]);

  if (scoreRes.error) {
    console.log("scoreRes :", scoreRes);
    return undefined;
  }

  if (!id) {
    return { top5score: scoreRes.data, userScorePos: null };
  }

  if (!userRankRes || userRankRes.error) {
    console.log("userRankScoreRes :", userRankRes);
    return undefined;
  }

  return { top5score: scoreRes.data, userScorePos: userRankRes.data[0].row_index };
}
