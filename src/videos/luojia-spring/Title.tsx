import { loadFont } from "@remotion/fonts";
import {
  AbsoluteFill,
  Interactive,
  interpolate,
  staticFile,
  useCurrentFrame,
  Easing,
} from "remotion";

const face = "Luojia Brush";
void loadFont({
  family: face,
  url: staticFile("assets/fonts/MaShanZheng.ttf"),
});

const ease = {
  extrapolateLeft: "clamp",
  extrapolateRight: "clamp",
  easing: Easing.bezier(0.19, 0.75, 0.17, 1),
} as const;
const letters = [
  { glyph: "珞", x: 91, y: 396, em: 217, tilt: -9, shear: -7 },
  { glyph: "珈", x: 305, y: 383, em: 194, tilt: -4, shear: -8 },
  { glyph: "起", x: 504, y: 351, em: 216, tilt: -9, shear: -11 },
  { glyph: "风", x: 704, y: 292, em: 261, tilt: -6, shear: -13 },
];
const gold = "#fff3c9";
const shadow = "0 5px 8px #43153269, 1px 12px 26px #33122586";

const SakuraSeal = () => (
  <svg width="63" height="63" viewBox="0 0 64 64" style={{ display: "block" }}>
    <path
      d="M6 2 L34 3 56 1Q61 2 62 8L61 30 63 55Q62 61 56 62L27 61 7 63Q2 62 2 57L3 26 1 8Z"
      fill="#bd3324"
    />
    <path
      d="M9 6 L43 7 55 5 57 10 58 56 46 57 10 58 6 55 7 35 5 8Z"
      fill="none"
      stroke="#ffdda4"
      strokeWidth="1.3"
    />
    {[0, 1, 2, 3, 4].map((j) => (
      <path
        key={j}
        fill={gold}
        transform={"rotate(" + j * 72 + " 32 32)"}
        d="M32 29C28 27 20 13 29 12L32 15 35 11Q45 15 32 29Z"
      />
    ))}
    <circle cx="32" cy="32" r="2.4" fill={gold} />
  </svg>
);

export const Title = () => {
  const f = useCurrentFrame();
  const reveal = (a: number, b: number) => interpolate(f, [a, b], [0, 1], ease);
  return (
    <AbsoluteFill style={{ fontFamily: face, color: "#fff9e8" }}>
      <AbsoluteFill
        style={{
          opacity: reveal(0, 31),
          background:
            "radial-gradient(ellipse 38% 37% at 22% 51%, #23132f8c, #3f1c375e 51%, transparent 100%)",
        }}
      />
      <Interactive.Div
        name="Brush title"
        style={{ position: "absolute", inset: 0 }}
      >
        {letters.map(({ glyph, x, y, em, tilt, shear }, index) => {
          const a = index * 5;
          const t = reveal(a, a + 24);
          const rest = reveal(a, a + 61);
          return (
            <div
              key={glyph}
              style={{
                position: "absolute",
                left: x,
                top: y,
                fontSize: em,
                lineHeight: 1,
                width: em,
                height: em,
                textAlign: "center",
                textShadow: shadow,
                opacity: t,
                transform:
                  "translate(" +
                  (1 - rest) * -32 +
                  "px, " +
                  (1 - rest) * 37 +
                  "px) rotate(" +
                  (tilt + 3 * (1 - t)) +
                  "deg) skewX(" +
                  shear +
                  "deg) scale(" +
                  (1 + 0.14 * (1 - t)) +
                  ")",
                transformOrigin: "center 72%",
              }}
            >
              {glyph}
            </div>
          );
        })}
      </Interactive.Div>
      <svg
        width="1030"
        height="235"
        viewBox="0 0 1030 235"
        style={{
          position: "absolute",
          left: 12,
          top: 476,
          overflow: "visible",
        }}
      >
        <g
          fill={gold}
          opacity={reveal(16, 38)}
          style={{
            clipPath: "inset(0 " + (1 - reveal(16, 52)) * 100 + "% 0 0)",
          }}
        >
          <path d="M77 193 Q267 135 534 112 T945 89 C697 92 315 137 128 191 L158 177Z" />
          <path opacity=".71" d="M101 199 Q291 146 680 105 Q344 144 101 199Z" />
          <path
            opacity=".74"
            d="M75 190 C164 161 313 129 442 122 C277 140 174 169 75 190Z"
          />
        </g>
      </svg>
      <Interactive.Div
        name="University"
        style={{
          position: "absolute",
          left: 341,
          top: 664,
          fontSize: 64,
          letterSpacing: 26,
          whiteSpace: "nowrap",
          lineHeight: 1,
          color: gold,
          transform: "translateY(" + (1 - reveal(25, 67)) * 24 + "px)",
          opacity: reveal(25, 51),
          textShadow: shadow,
        }}
      >
        武汉大学
      </Interactive.Div>
      <div
        style={{
          position: "absolute",
          top: 651,
          left: 723,
          opacity: reveal(34, 55),
          transform:
            "rotate(-7deg) scale(" + (1.32 - 0.32 * reveal(34, 53)) + ")",
          filter: "drop-shadow(0px 2px 5px #39132866)",
        }}
      >
        <SakuraSeal />
      </div>
    </AbsoluteFill>
  );
};
