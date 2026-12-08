import { useStore } from "@/lib/store";
import { useEffect, useState } from "react";
import { Card } from "@/types/types";
import { fetchFilteredCardsBff } from "../apis/fetchCards/fetchFilteredCardsBff";

// How long the right/wrong feedback stays on screen before the next card.
// Keep in sync with `moveOutSide` duration in GuessCards.
export const FEEDBACK_MS = 600;

// Cards kept ready ahead of time (current + upcoming), so answering never
// waits on the network: the next card is already loaded when we advance.
const BUFFER = 3;

// Pause before retrying after a failed card request.
const RETRY_MS = 2000;

export function useFetchCards(loading: boolean) {
  const hitids = useStore((s) => s.hitids);
  const missids = useStore((s) => s.missids);

  const [cards, setCards] = useState<Card[]>([]);
  const [fetching, setFetching] = useState(false);
  const [exhausted, setExhausted] = useState(false);

  // Advance to the already-loaded next card shortly after an answer.
  const currentId = cards[0]?.card_id;
  const answered = currentId !== undefined && (hitids.includes(currentId) || missids.includes(currentId));
  const hasNext = cards.length > 1;

  useEffect(() => {
    if (!answered || !hasNext) return;
    const timer = setTimeout(() => {
      setCards((queue) => (queue[0]?.card_id === currentId && queue.length > 1 ? queue.slice(1) : queue));
    }, FEEDBACK_MS);
    return () => clearTimeout(timer);
  }, [answered, hasNext, currentId]);

  // Keep the buffer topped up in the background.
  useEffect(() => {
    if (loading || fetching || exhausted || cards.length >= BUFFER) return;

    setFetching(true);
    const excludeIds = [...hitids, ...missids, ...cards.map((card) => card.card_id)];

    fetchFilteredCardsBff("movie", BUFFER - cards.length, excludeIds).then((data) => {
      if (data === null) {
        // Network or server error: try again shortly instead of giving up.
        setTimeout(() => setFetching(false), RETRY_MS);
        return;
      }
      if (data.length === 0) {
        setExhausted(true); // the server answered: no unseen cards left
      } else {
        setCards((queue) => {
          const ids = new Set(queue.map((card) => card.card_id));
          return [...queue, ...data.filter((card) => !ids.has(card.card_id))];
        });
      }
      setFetching(false);
    });
    //eslint-disable-next-line
  }, [loading, fetching, exhausted, cards.length]);

  return { cards };
}
