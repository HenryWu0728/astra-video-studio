import { Audio } from "@remotion/media";
import { AbsoluteFill, Sequence, staticFile, Track } from "remotion";
import { ImageSequence } from "../../components/ImageSequence";
import { Title } from "./Title";
type Props = { quality: "preview" | "master" };
export const Film = ({ quality }: Props) => {
  const directory = "assets/plates/luojia-spring/" + quality;
  return (
    <AbsoluteFill style={{ backgroundColor: "#1b2644", overflow: "hidden" }}>
      <Track name="Flight over Luojia">
        <Sequence name="The gate" durationInFrames={120}>
          <ImageSequence directory={directory} />
        </Sequence>
        <Sequence name="Cherry blossom avenue" from={120} durationInFrames={90}>
          <ImageSequence directory={directory} firstFrame={120} />
        </Sequence>
        <Sequence name="Bicycle bell" from={210} durationInFrames={60}>
          <ImageSequence directory={directory} firstFrame={210} />
        </Sequence>
        <Sequence name="Sakura castle" from={270} durationInFrames={90}>
          <ImageSequence directory={directory} firstFrame={270} />
        </Sequence>
        <Sequence name="The steps" from={360} durationInFrames={60}>
          <ImageSequence directory={directory} firstFrame={360} />
        </Sequence>
        <Sequence name="Glazed tiles" from={420} durationInFrames={60}>
          <ImageSequence directory={directory} firstFrame={420} />
        </Sequence>
        <Sequence name="Above the dorms" from={480} durationInFrames={120}>
          <ImageSequence directory={directory} firstFrame={480} />
        </Sequence>
        <Sequence name="Old library" from={600} durationInFrames={90}>
          <ImageSequence directory={directory} firstFrame={600} />
        </Sequence>
        <Sequence name="Lingbo pier" from={690} durationInFrames={90}>
          <ImageSequence directory={directory} firstFrame={690} />
        </Sequence>
        <Sequence name="East Lake" from={780} durationInFrames={90}>
          <ImageSequence directory={directory} firstFrame={780} />
        </Sequence>
        <Sequence name="Homecoming" from={870} durationInFrames={150}>
          <ImageSequence directory={directory} firstFrame={870} />
        </Sequence>
      </Track>
      <Sequence name="End title" from={886} durationInFrames={134}>
        <Title />
      </Sequence>
      <Audio
        name="On the wind · original score and foley"
        src={staticFile("assets/audio/luojia-spring.wav")}
      />
    </AbsoluteFill>
  );
};
