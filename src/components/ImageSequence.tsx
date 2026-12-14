import { Img, staticFile, useCurrentFrame } from "remotion";

type Props = {
  directory: string;
  firstFrame?: number;
  digits?: number;
  extension?: string;
};
export const ImageSequence = ({
  directory,
  firstFrame = 0,
  digits = 4,
  extension = "png",
}: Props) => {
  const frame = useCurrentFrame();
  const file =
    String(frame + firstFrame).padStart(digits, "0") + "." + extension;
  return (
    <Img
      name="Rendered frame"
      src={staticFile(directory + "/" + file)}
      style={{ width: "100%", height: "100%", objectFit: "cover" }}
    />
  );
};
