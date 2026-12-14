import { Film as VideoYearOfTheFish } from "./videos/year-of-the-fish/Film";
import { Film as VideoSignalMoth } from "./videos/signal-moth/Film";
import { Film as VideoLuojiaSpring } from "./videos/luojia-spring/Film";
import { Composition } from "remotion";
import { Film } from "./videos/ideas-take-shape/Film";

export const RemotionRoot = () => (
  <>
    <Composition
      id="IdeasTakeShape"
      component={Film}
      width={1920}
      height={1080}
      fps={30}
      durationInFrames={600}
      defaultProps={{ quality: "preview" }}
    />
    <Composition
      id="LuojiaSpring"
      component={VideoLuojiaSpring}
      width={1920}
      height={1080}
      fps={30}
      durationInFrames={1020}
      defaultProps={{ quality: "preview" }}
    />
    <Composition
      id="SignalMoth"
      component={VideoSignalMoth}
      width={1920}
      height={1080}
      fps={30}
      durationInFrames={1080}
      defaultProps={{ quality: "preview", cover: false }}
    />
    <Composition
      id="YearOfTheFish"
      component={VideoYearOfTheFish}
      width={1920}
      height={1080}
      fps={30}
      durationInFrames={3840}
      defaultProps={{ quality: "preview", cover: false }}
    />
    {/* New compositions */}
  </>
);
