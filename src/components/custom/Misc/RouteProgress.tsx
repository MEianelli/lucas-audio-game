import { keyframes, styled } from "@/styles/stitches.config";

const slide = keyframes({
  "0%": { transform: "translateX(-100%)" },
  "100%": { transform: "translateX(250%)" },
});

const Track = styled("div", {
  position: "fixed",
  top: 0,
  left: 0,
  right: 0,
  height: "3px",
  overflow: "hidden",
  zIndex: 1000,
  pointerEvents: "none",
});

const Bar = styled("div", {
  width: "40%",
  height: "100%",
  background: "#ffc815",
  boxShadow: "0 0 6px #ffb700, 0 0 12px #ffe416",
  animation: `${slide} 0.9s ease-in-out infinite`,
});

// Thin top bar shown during page navigation instead of replacing the whole screen.
export function RouteProgress() {
  return (
    <Track role="progressbar" aria-label="Loading">
      <Bar />
    </Track>
  );
}
