import { useLayoutEffect, useRef } from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";

type CanvasFrame = {
  frame: number;
  fps: number;
  width: number;
  height: number;
  seconds: number;
};
type Props = {
  draw: (ctx: CanvasRenderingContext2D, clock: CanvasFrame) => void;
};
// A clean surface on every seek, including frames rendered out of order.
export const FrameCanvas = ({ draw }: Props) => {
  const ref = useRef<HTMLCanvasElement>(null);
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();
  useLayoutEffect(() => {
    const ctx = ref.current?.getContext("2d");
    if (!ctx) throw Error("Canvas unavailable");
    ctx.reset();
    draw(ctx, { frame, fps, width, height, seconds: frame / fps });
  }, [width, height, frame, fps, draw]);
  return (
    <canvas
      ref={ref}
      width={width}
      height={height}
      style={{ position: "absolute", inset: 0 }}
    />
  );
};
