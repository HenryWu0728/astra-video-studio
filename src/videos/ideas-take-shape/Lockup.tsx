import { loadFont } from "@remotion/fonts";
import {
  Easing,
  Interactive,
  interpolate,
  staticFile,
  useCurrentFrame,
} from "remotion";

void loadFont({
  family: "Noto SC",
  weight: "100 900",
  url: staticFile("assets/fonts/NotoSansSC.ttf"),
});

export const Lockup = () => {
  const frame = useCurrentFrame();
  return (
    <>
      <Interactive.Div
        name="Chinese title"
        style={{
          position: "absolute",
          left: 175,
          top: 424,
          color: "#091633",
          fontFamily: "Noto SC",
          fontSize: 119,
          fontWeight: 560,
          letterSpacing: 7,
          lineHeight: 1.35,
          translate: interpolate(frame, [0, 32], ["-24px 32px", "0px 0px"], {
            easing: Easing.bezier(0.16, 1, 0.3, 1),
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
          opacity: interpolate(frame, [0, 25], [0, 1], {
            easing: Easing.bezier(0.4, 0, 0.22, 1),
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
        }}
      >
        让想法成形
      </Interactive.Div>
      <Interactive.Div
        name="English signature"
        style={{
          position: "absolute",
          left: 184,
          top: 621,
          color: "#304572",
          fontFamily: "Noto SC",
          fontSize: 29,
          fontWeight: 540,
          letterSpacing: 8.4,
          lineHeight: 1.2,
          translate: interpolate(frame, [12, 44], ["0px 15px", "0px 0px"], {
            easing: Easing.bezier(0.16, 1, 0.3, 1),
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
          opacity: interpolate(frame, [12, 40], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
        }}
      >
        IDEAS TAKE SHAPE
      </Interactive.Div>
    </>
  );
};
