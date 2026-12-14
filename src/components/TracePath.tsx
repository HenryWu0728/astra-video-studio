import { Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";

type Props = {
  path: string;
  color: string;
  weight?: number;
  start?: number;
  frames?: number;
};
// A normalised path length keeps timing independent of the curve's pixel length.
export const TracePath = ({
  path,
  color,
  weight = 3,
  start = 0,
  frames = 60,
}: Props) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const fraction = interpolate(frame, [start, start + frames], [0, 1], {
    easing: Easing.bezier(0.46, 0, 0.24, 1),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <svg
      width={width}
      height={height}
      viewBox={"0 0 " + width + " " + height}
      style={{ position: "absolute", inset: 0 }}
    >
      <path
        d={path}
        pathLength={1}
        stroke={color}
        fill="none"
        strokeWidth={weight}
        opacity={fraction > 0 ? 1 : 0}
        strokeLinecap="round"
        strokeDasharray={1}
        strokeDashoffset={1 - fraction}
      />
    </svg>
  );
};
