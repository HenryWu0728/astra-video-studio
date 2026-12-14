// The original beat stays fixed. In/out points are inclusive handle ranges.
export const transitions = [
  [120, 110, 130, "低头看倒影，抬头入樱林", 101, 144],
  [210, 198, 216, "横摇拉焦，落在车铃", 190, 218],
  [270, 261, 279, "穿过花枝，仰望樱堡", 257, 283],
  [360, 347, 373, "跟飞入拱，贴阶而上", 344, 377],
  [420, 410, 429, "迎光抬升，掠过飞檐", 404, 435],
  [480, 470, 489, "顺势横摇，展开全景", 462, 499],
  [600, 557, 623, "连续推进，环绕老图书馆"],
  [690, 674, 706, "借落日叠化到凌波门"],
  [780, 771, 789, "俯向倒影，贴水起飞", 756, 801],
  [870, 861, 882, "穿出云层，回望珞珈", 861, 897],
].map(([cut, start, end, title, motionStart = start, motionEnd = end], i) => ({
  cut,
  start,
  end,
  index: i + 1,
  title,
  motionStart,
  motionEnd,
  // The library approach and orbit share the same camera trajectory and geometry.
  overlay: cut !== 600,
}));
export const shots = [0, ...transitions.map(({ cut }) => cut), 1020];
export const edits = transitions
  .filter((t) => t.overlay)
  .map(({ cut, start, end, index }) => [cut, start, end, index]);
