import { useState } from "react";
import { GuessCard } from "./GuessCard";
import { FlexC } from "@/components/containers/flex";
import { Answers } from "./Answers";
import { type Card } from "@/types/types";
import { useAnsState } from "@/lib/hooks/useAnsState";
import { moveInSide, moveOutSide } from "./GuessCardAnimations";
import { FEEDBACK_MS } from "@/lib/hooks/useFetchCards";

export const GuessCards = ({ cards }: { cards: Card[] }) => {
  const { state } = useAnsState(cards[0].card_id);
  // The first card appears in place (where the home Play button was); later cards slide in.
  const [firstCardId] = useState(cards[0].card_id);
  const isFirstCard = cards[0].card_id === firstCardId;

  return (
    <FlexC
      id="container_img_e_btns"
      css={{
        // Same box as the home Play button (PlayAndRank), so the card lands exactly where Play was.
        padding: "18px 15px 0px",
        alignItems: "center",
        gap: 12,
        width: "100%",
        margin: "0 auto",
        position: "relative",
        animation:
          state !== "neutral"
            ? `${moveOutSide} ${FEEDBACK_MS}ms forwards`
            : isFirstCard
              ? "none"
              : `${moveInSide} 0.2s forwards`,
      }}
    >
      <GuessCard cards={cards} />
      <Answers card={cards[0]} />
    </FlexC>
  );
};
