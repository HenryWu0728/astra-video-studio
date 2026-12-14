import { AbsoluteFill, Sequence, staticFile } from "remotion";
import { Audio } from "@remotion/media";
import { ImageSequence } from "../../components/ImageSequence";
import { Origin } from "./Origin";
import { Lockup } from "./Lockup";

type Props = { quality: "preview" | "master" };
export const Film = ({ quality }: Props) => {
  return (
    <AbsoluteFill style={{ backgroundColor: "#030719" }}>
      <Sequence
        name="Sculpture · seven layers"
        from={146}
        durationInFrames={454}
      >
        <ImageSequence
          directory={"assets/plates/ideas-take-shape/" + quality}
          firstFrame={146}
        />
      </Sequence>
      <Sequence name="Spark · light field" durationInFrames={155}>
        <Origin />
      </Sequence>
      <Sequence name="Title" from={481} durationInFrames={119}>
        <Lockup />
      </Sequence>
      <Audio
        name="Ideas Take Shape · 96 BPM"
        src={staticFile("assets/audio/ideas-take-shape.wav")}
      />
    </AbsoluteFill>
  );
};
