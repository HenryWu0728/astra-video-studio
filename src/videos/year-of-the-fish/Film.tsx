import { Audio } from "@remotion/media";
import { loadFont } from "@remotion/fonts";
import {
  AbsoluteFill,
  Sequence,
  Interactive,
  staticFile,
  Track,
  useCurrentFrame,
  interpolate,
  useVideoConfig,
} from "remotion";
import { FrameCanvas } from "../../components/FrameCanvas";
import { scroll } from "./Scroll";
import { ease } from "./Ink";

void loadFont({
  family: "Fish Brush",
  url: staticFile("assets/fonts/MaShanZheng.ttf"),
});
void loadFont({
  family: "Fish Sans",
  weight: "100 900",
  url: staticFile("assets/fonts/NotoSansSC.ttf"),
});
const face = '"Fish Brush","Fish Sans",serif';
const Seal = () => (
  <svg width={54} height={54} viewBox="0 0 60 60" style={{ rotate: "-5deg" }}>
    <path
      d="M3 3L32 2L56 4L57 45L55 58L30 56L3 58L2 23Z"
      fill="#ba311f"
      stroke="#ffcf87"
      strokeWidth={1.8}
    />
    <path
      d="M9 9H50V50H10ZM14 23L22 12H38L29 22M17 22H42V37H17ZM29 22V37M17 30H42M16 45L20 41M25 41V45M33 41L35 45M41 41L45 45"
      fill="none"
      stroke="#ffdda0"
      strokeWidth={2.6}
    />
  </svg>
);
type LegendProps = {
  title: string;
  note: string;
  light: boolean;
  x: number;
  y: number;
};
const Legend = Interactive.create({
  layout: "absolute-fill",
  schema: {
    title: { type: "string", default: "" },
    note: { type: "string", default: "" },
    light: { type: "boolean", default: true },
    x: { type: "number", hiddenFromList: false, default: 320 },
    y: { type: "number", hiddenFromList: false, default: 160 },
  },
  Component: ({ title, note, light, x, y }: LegendProps) => {
    const f = useCurrentFrame();
    const { durationInFrames: n } = useVideoConfig();
    const visibility = ease(f, 1, 14) * (1 - ease(f, n - 15, n - 1));
    const shade = light ? "#14202e" : "#ffeac5";
    return (
      <div
        style={{
          position: "absolute",
          top: y,
          left: x,
          opacity: visibility,
          fontFamily: face,
          color: light ? "#fff1c4" : "#102f37",
          textShadow: `0 2px 16px ${shade}9e,0 1px 3px ${shade}82`,
        }}
      >
        <div
          style={{
            position: "absolute",
            width: 165,
            textAlign: "center",
            left: -74,
          }}
        >
          {title.split("").map((char, i) => (
            <div
              key={i}
              style={{
                fontSize: i === 0 ? 159 : 146,
                lineHeight: 0.94,
                rotate: i % 2 ? "3deg" : "-4deg",
                translate: `${i % 2 === 0 ? 3 : -12}px ${-32 * (1 - ease(f, i * 3, 19 + i * 3))}px`,
                opacity: ease(f, i * 3, 11 + i * 3),
              }}
            >
              {char}
            </div>
          ))}
        </div>
        <div
          style={{
            position: "absolute",
            left: -144,
            top: 20,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 21,
            opacity: ease(f, 7, 21),
          }}
        >
          <div
            style={{
              writingMode: "vertical-rl",
              whiteSpace: "nowrap",
              fontSize: 44,
              lineHeight: 1.06,
              letterSpacing: 8,
            }}
          >
            {note}
          </div>
          <Seal />
        </div>
      </div>
    );
  },
});
function Title({ cover }: { cover: boolean }) {
  const f = useCurrentFrame();
  const alpha = cover ? 1 : ease(f, 0, 26);
  return (
    <Interactive.Div
      name="Film title"
      style={{
        position: "absolute",
        top: cover ? 228 : 213,
        left: 122,
        color: "#ffe1a1",
        fontFamily: face,
        textShadow: "0 4px 30px #360c08a8",
        opacity: alpha,
        translate: cover
          ? "0px"
          : interpolate(f, [0, 34], ["0px 42px", "0px 0px"], {
              extrapolateRight: "clamp",
            }),
      }}
    >
      <div
        style={{
          fontSize: 198,
          letterSpacing: -14,
          lineHeight: 1.2,
          rotate: "-7deg",
          whiteSpace: "nowrap",
        }}
      >
        年年有鱼
      </div>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 26,
          fontSize: 50,
          letterSpacing: 10,
          marginLeft: 71,
          marginTop: 32,
          color: "#fff2d1",
        }}
      >
        <Seal />
        一盏灯游过四季
      </div>
    </Interactive.Div>
  );
}
export const Film = ({
  cover,
}: {
  cover: boolean;
  quality: "preview" | "master";
}) => (
  <AbsoluteFill style={{ backgroundColor: "#0c2133" }}>
    <FrameCanvas draw={(ctx, { frame, fps }) => scroll(ctx, frame, fps)} />
    {!cover && (
      <Track name="Festival inscriptions">
        <Legend
          name="departure"
          title="走三桥"
          note="正月十六夜"
          light={true}
          x={310}
          y={146}
          from={33}
          durationInFrames={119}
        />
        <Legend
          name="mend"
          title="天穿"
          note="五色补青天"
          light={true}
          x={355}
          y={190}
          from={189}
          durationInFrames={102}
        />
        <Legend
          name="grain"
          title="填仓"
          note="圆仓盛五谷"
          light={true}
          x={388}
          y={119}
          from={309}
          durationInFrames={102}
        />
        <Legend
          name="awakening"
          title="龙抬头"
          note="二月二春雷动"
          light={false}
          x={325}
          y={115}
          from={429}
          durationInFrames={132}
        />
        <Legend
          name="flowers"
          title="花朝"
          note="枝头系红绸"
          light={false}
          x={1550}
          y={158}
          from={579}
          durationInFrames={102}
        />
        <Legend
          name="cakes"
          title="寒食"
          note="冷灶一团青"
          light={true}
          x={1580}
          y={148}
          from={699}
          durationInFrames={72}
        />
        <Legend
          name="rain"
          title="清明"
          note="雨中忆故人"
          light={false}
          x={507}
          y={155}
          from={789}
          durationInFrames={160}
        />
        <Legend
          name="splash"
          title="泼水节"
          note="傣乡迎新岁"
          light={false}
          x={355}
          y={102}
          from={969}
          durationInFrames={102}
        />
        <Legend
          name="wine"
          title="上巳"
          note="一觞随曲水"
          light={true}
          x={1580}
          y={180}
          from={1089}
          durationInFrames={102}
        />
        <Legend
          name="lotus"
          title="浴佛节"
          note="香汤净尘心"
          light={true}
          x={415}
          y={150}
          from={1209}
          durationInFrames={102}
        />
        <Legend
          name="race"
          title="端午"
          note="鼓急万桨齐"
          light={false}
          x={343}
          y={113}
          from={1329}
          durationInFrames={160}
        />
        <Legend
          name="cloth"
          title="晒衣节"
          note="六月六晒红衣"
          light={false}
          x={1645}
          y={126}
          from={1509}
          durationInFrames={102}
        />
        <Legend
          name="fire"
          title="火把节"
          note="彝山夜如昼"
          light={true}
          x={360}
          y={144}
          from={1629}
          durationInFrames={102}
        />
        <Legend
          name="lovers"
          title="七夕"
          note="今夜渡星河"
          light={true}
          x={322}
          y={168}
          from={1749}
          durationInFrames={160}
        />
        <Legend
          name="river"
          title="中元"
          note="放灯寄相思"
          light={true}
          x={1547}
          y={140}
          from={1929}
          durationInFrames={132}
        />
        <Legend
          name="moon"
          title="中秋"
          note="天涯共此圆"
          light={true}
          x={374}
          y={182}
          from={2079}
          durationInFrames={160}
        />
        <Legend
          name="climb"
          title="重阳"
          note="扶君再登高"
          light={false}
          x={362}
          y={162}
          from={2259}
          durationInFrames={132}
        />
        <Legend
          name="fold"
          title="寒衣"
          note="天寒添件衣"
          light={true}
          x={1550}
          y={155}
          from={2409}
          durationInFrames={102}
        />
        <Legend
          name="prayer"
          title="下元"
          note="临水祈平安"
          light={true}
          x={348}
          y={154}
          from={2529}
          durationInFrames={102}
        />
        <Legend
          name="nine"
          title="冬至"
          note="数九点梅花"
          light={false}
          x={1525}
          y={142}
          from={2649}
          durationInFrames={102}
        />
        <Legend
          name="porridge"
          title="腊八"
          note="一碗暖千家"
          light={true}
          x={357}
          y={164}
          from={2769}
          durationInFrames={102}
        />
        <Legend
          name="kitchen"
          title="小年"
          note="灶前供糖瓜"
          light={true}
          x={1550}
          y={136}
          from={2889}
          durationInFrames={102}
        />
        <Legend
          name="spring"
          title="立春"
          note="东风送燕归"
          light={false}
          x={1560}
          y={101}
          from={3009}
          durationInFrames={102}
        />
        <Legend
          name="supper"
          title="除夕"
          note="围炉话团圆"
          light={true}
          x={303}
          y={181}
          from={3129}
          durationInFrames={160}
        />
        <Legend
          name="lion"
          title="春节"
          note="醒狮来拜年"
          light={true}
          x={343}
          y={133}
          from={3309}
          durationInFrames={160}
        />
        <Legend
          name="home"
          title="元宵"
          note="鱼灯又过桥"
          light={true}
          x={331}
          y={156}
          from={3489}
          durationInFrames={94}
        />
      </Track>
    )}
    <TitleGate cover={cover} />
    <Audio
      name="Year of the Fish"
      src={staticFile("assets/audio/year-of-the-fish.wav")}
    />
  </AbsoluteFill>
);
function TitleGate({ cover }: { cover: boolean }) {
  return (
    <Sequence name="End title" from={cover ? 0 : 3660} premountFor={0}>
      <Title cover={cover} />
    </Sequence>
  );
}
