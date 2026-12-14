import { AbsoluteFill, Interactive, staticFile } from "remotion";
import { loadFont } from "@remotion/fonts";
import { ImageSequence } from "../../components/ImageSequence";
void loadFont({
  family: "Moth Tight",
  url: staticFile("assets/fonts/InterTight.ttf"),
});

export const Poster = ({ directory }: { directory: string }) => (
  <AbsoluteFill style={{ backgroundColor: "#061527" }}>
    <AbsoluteFill style={{ left: 303 }}>
      <ImageSequence directory={directory} />
    </AbsoluteFill>
    <AbsoluteFill
      style={{
        background:
          "linear-gradient(90deg,#061527 0%,#061527 16%,rgba(6,21,39,.76) 25%,rgba(6,21,39,0) 38%)",
      }}
    />
    <Interactive.Svg
      name="Original signal lettering"
      width={449}
      height={468}
      viewBox="0 0 449 468"
      style={{ position: "absolute", left: 119, top: 266 }}
    >
      <g fill="#fff0cf">
        <Interactive.Path
          name="Silk"
          d="M38 3H73L42 59L62 57L76 35H108L54 124L98 114V143L8 164V138L46 84L5 89V68Z M5 187L98 163V192L5 217Z"
        />
        <Interactive.Path
          name="Work"
          d="M111 20H209V51H175V179H216V210H102V179H141V51H111Z"
        />
        <Interactive.Path
          name="Fire"
          d="M264 5H296V61L311 35L329 54L295 95L294 117L333 178L314 204L279 150Q268 189 232 218V174Q262 142 264 91Z M230 41L254 52L259 106L235 98Z"
        />
        <Interactive.Path
          name="Lamp"
          d="M318 19H445V51H412V183Q412 215 382 215H348L336 182H370Q378 182 378 173V51H318Z"
        />
        <Interactive.Path
          name="Left wing"
          d="M6 255H102V422Q102 454 73 454H39L27 424H60Q70 424 70 413V285H6Z M9 306L57 331V363L9 337Z M6 388L58 358V391L6 422Z"
        />
        <Interactive.Path
          name="Right wing"
          d="M116 255H212V422Q212 454 183 454H149L137 424H170Q180 424 180 413V285H116Z M119 306L167 331V363L119 337Z M116 388L168 358V391L116 422Z"
        />
        <Interactive.Path
          name="Change"
          d="M283 243H319L292 300V456H258V347L232 373V325Q263 292 283 243Z M334 244H370V313L436 262V303L370 353V410Q370 422 381 422H399Q411 422 411 405V376L443 386V419Q443 454 409 454H365Q334 454 334 421V378L305 398V357L334 337Z"
        />
      </g>
      <circle cx="354" cy="94" r="17" fill="#ff432e" />
      <circle cx="354" cy="139" r="12" fill="#f4b05d" />
    </Interactive.Svg>
    <Interactive.Div
      name="English title"
      style={{
        fontFamily: "Moth Tight",
        fontWeight: 600,
        letterSpacing: 11.7,
        fontSize: 47,
        position: "absolute",
        left: 125,
        top: 771,
        color: "#ffe8ba",
      }}
    >
      SIGNAL MOTH
    </Interactive.Div>
  </AbsoluteFill>
);
