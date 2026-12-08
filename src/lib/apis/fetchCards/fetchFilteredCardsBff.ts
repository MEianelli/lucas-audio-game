import { Card } from "@/types/types";

// Returns null on a network or server error, so callers can tell a failed
// request apart from an empty list (no unseen cards left).
export const fetchFilteredCardsBff = async (
  category: "movie" | "music",
  limit: number,
  excludeIds: number[] = []
): Promise<Card[] | null> => {
  try {
    const response = await fetch(`${process.env.NEXT_PUBLIC_APP_URL}/api/data/fetch-cards`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        category,
        limit,
        excludeIds,
      }),
    });

    if (!response.ok) {
      console.log("Network response was not ok");
      return null;
    }

    return await response.json();
  } catch (error) {
    console.log("Error fetching cards:", error);
    return null;
  }
};
