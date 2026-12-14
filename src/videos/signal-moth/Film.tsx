import { AbsoluteFill, Sequence, Track, staticFile } from "remotion";
import { Audio } from "@remotion/media";
import { ImageSequence } from "../../components/ImageSequence";
import { Poster } from "./Poster";

type Props = { quality: "preview" | "master"; cover: boolean };

export const Film = ({ quality, cover }: Props) => {
  const directory = "assets/plates/signal-moth/" + quality;
  if (cover) return <Poster directory={directory} />;
  return (
    <AbsoluteFill style={{ backgroundColor: "#041321" }}>
      <Track name="Signal Moth">
        <Sequence name="Escape" durationInFrames={120}>
          <ImageSequence directory={directory} />
        </Sequence>
        <Sequence name="Through the crossing" from={120} durationInFrames={120}>
          <ImageSequence directory={directory} firstFrame={120} />
        </Sequence>
        <Sequence
          name="Bend the vanishing point"
          from={240}
          durationInFrames={120}
        >
          <ImageSequence directory={directory} firstFrame={240} />
        </Sequence>
        <Sequence name="Unfold the blocks" from={360} durationInFrames={180}>
          <ImageSequence directory={directory} firstFrame={360} />
        </Sequence>
        <Sequence name="Over the ring road" from={540} durationInFrames={90}>
          <ImageSequence directory={directory} firstFrame={540} />
        </Sequence>
        <Sequence name="Flight" from={630} durationInFrames={150}>
          <ImageSequence directory={directory} firstFrame={630} />
        </Sequence>
        <Sequence name="Another crossing" from={780} durationInFrames={150}>
          <ImageSequence directory={directory} firstFrame={780} />
        </Sequence>
        <Sequence name="Return" from={930} durationInFrames={150}>
          <ImageSequence directory={directory} firstFrame={930} />
        </Sequence>
      </Track>
      <Audio
        name="Signal theme and city sounds"
        src={staticFile("assets/audio/signal-moth.wav")}
      />
    </AbsoluteFill>
  );
};
