// Keep file delivery settings here. Composition timing lives in src/Root.tsx.
export const catalog = {
  IdeasTakeShape: {
    slug: "ideas-take-shape",
    cover: 536,
    study: [225, 374],
    plates: [146, 599],
    match: 135,
    cues: [0.3, 2.5, 5, 7.5, 10, 12.5, 15, 17.5],
    studyCues: [0.14, 2.5, 4.5],
    synth: "scripts/score.mjs",
    score: "public/assets/audio/ideas-take-shape.wav",
    size: [1920, 1080],
    fps: 30,
    frames: 600,
  },
  LuojiaSpring: {
    slug: "luojia-spring",
    cover: 953,
    study: [0, 149],
    match: 108,
    plates: [0, 1019],
    engine: "luojia",
    synth: "scripts/luojia-spring/score.mjs",
    score: "public/assets/audio/luojia-spring.wav",
    cues: [
      0.05, 1.4, 3.5, 4, 7.18, 8.38, 9, 12, 14, 16, 20, 23, 24.5, 26, 29, 32,
      33.5,
    ],
    studyCues: [0.05, 1.4, 3.53, 4, 4.61],
    size: [1920, 1080],
    fps: 30,
    frames: 1020,
  },
  SignalMoth: {
    slug: "signal-moth",
    cover: 480,
    study: [360, 509],
    plates: [0, 1079],
    engine: "moth",
    score: "public/assets/audio/signal-moth.wav",
    synth: "scripts/signal-moth/score.mjs",
    cues: [
      0.2, 1, 2.5, 3.5, 4, 6, 8, 10, 12, 14, 16, 18, 20, 21, 23, 26, 28, 31, 33,
      34.5, 35.6,
    ],
    studyCues: [0.1, 1, 2, 3, 4, 4.5],
    size: [1920, 1080],
    fps: 30,
    frames: 1080,
  },
  YearOfTheFish: {
    slug: "year-of-the-fish",
    engine: "fish",
    cover: 3722,
    study: [1290, 1439],
    match: 1305,
    synth: "scripts/year-of-the-fish/score.mjs",
    score: "public/assets/audio/year-of-the-fish.wav",
    cues: [
      0.2, 3, 6, 10, 14, 19, 23, 26, 32, 36, 40, 44, 46, 50, 54, 58, 61, 64, 69,
      75, 80, 84, 88, 92, 96, 100, 104, 110, 116, 120, 123, 126, 127.2,
    ],
    studyCues: [0.17, 1, 2, 3, 4.5],
    size: [1920, 1080],
    fps: 30,
    frames: 3840,
  },
  // New projects
};
export function getFilm(id = "IdeasTakeShape") {
  if (!Object.hasOwn(catalog, id))
    throw Error("Unknown film. Choose " + Object.keys(catalog).join(", "));
  return { id, ...catalog[id], dir: "exports/" + catalog[id].slug };
}
