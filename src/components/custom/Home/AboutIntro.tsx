import React from "react";
import { styled } from "@/styles/stitches.config";
import { BlurText } from "@/components/text/BlurText";

// Collapsible "What is FilmGuess?" box. Uses <details> so the text stays in the
// HTML (Google still reads it) while only the title shows by default.
const IntroWrapper = styled("details", {
  position: "relative",
  padding: "14px 24px",
  margin: "20px auto",
  maxWidth: "90%",
  textAlign: "center",
  borderRadius: "16px",
  overflow: "hidden",
  "&[open]": {
    paddingBottom: "24px",
  },
  "&[open] .intro-chevron": {
    transform: "rotate(180deg)",
  },
});

const Summary = styled("summary", {
  listStyle: "none",
  cursor: "pointer",
  display: "flex",
  justifyContent: "center",
  alignItems: "center",
  gap: "10px",
  position: "relative",
  zIndex: 1,
  userSelect: "none",
  "&::-webkit-details-marker": {
    display: "none",
  },
});

const Chevron = styled("span", {
  display: "inline-block",
  color: "$white",
  fontSize: "14px",
  filter: "blur(0.7px)",
  textShadow: "0 0 3px #ff8000d6, 0 0 5px #ffe4169e",
  transition: "transform 0.2s ease",
});

const Body = styled("div", {
  marginTop: "16px",
  position: "relative",
  zIndex: 1,
});

const BlurBg = styled("div", {
  position: "absolute",
  inset: 0,
  background: "#1b005c",
  filter: "blur(3px)",
  zIndex: -1,
});

// Same glow as BlurText (footer links, headings), but as a normal wrapping paragraph.
const IntroText = styled("p", {
  fontFamily: "Parkinsans",
  fontWeight: 800,
  fontSize: "15px",
  lineHeight: "1.6",
  color: "$white",
  filter: "blur(0.7px)",
  textShadow: "0 0 3px #ff8000d6, 0 0 5px #ffe4169e",
  margin: "0 0 14px",
  "&:last-child": {
    marginBottom: 0,
  },
});

export function AboutIntro() {
  return (
    <IntroWrapper>
      <BlurBg />
      <Summary>
        <h2 style={{ margin: 0, fontSize: "inherit", display: "inline-block" }}>
          <BlurText title="What is FilmGuess?" css={{ fontSize: "20px" }} />
        </h2>
        <Chevron className="intro-chevron" aria-hidden="true">
          ▼
        </Chevron>
      </Summary>
      <Body>
        <IntroText>
          FilmGuess is a movie quiz you play with your ears. Listen to a short audio clip from a film and pick the
          right title out of four options.
        </IntroText>
        <IntroText>
          Tap the image to hear the clip, as many times as you want. A right answer adds a point to your score. A
          wrong answer costs a point and one of your three lives.
        </IntroText>
        <IntroText>Out of lives? They come back the next day, so you can try again tomorrow.</IntroText>
        <IntroText>
          Log in to save your score and climb the leaderboard against other players. How well do you really know
          your movies?
        </IntroText>
      </Body>
    </IntroWrapper>
  );
}
