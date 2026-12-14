import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { format } from "prettier";
import { catalog } from "./catalog.mjs";

const id = process.argv[2];
if (!id || !/^[A-Z][A-Za-z0-9]{1,59}$/.test(id))
  throw Error("Pass a PascalCase id, e.g. ./studio new OrbitLab");
const slug = id
  .replace(/([A-Z]+)([A-Z][a-z])/g, "$1-$2")
  .replace(/([a-z0-9])([A-Z])/g, "$1-$2")
  .toLowerCase();
const component = "Video" + id;
const source = "src/videos/" + slug,
  brief = "briefs/" + slug,
  output = "exports/" + slug;
const registry = "src/Root.tsx",
  delivery = "scripts/catalog.mjs";
const root = readFileSync(registry, "utf8"),
  settings = readFileSync(delivery, "utf8");
const tag = "{/* New compositions */}",
  entry = "// New projects";
if (
  Object.hasOwn(catalog, id) ||
  [source, brief, output].some(existsSync) ||
  root.includes('id="' + id + '"')
)
  throw Error("The film or its folder already exists.");
if (!root.includes(tag) || !settings.includes(entry))
  throw Error(
    "Restore the insertion comments in Root.tsx and catalog.mjs first.",
  );

const registration =
  '<Composition id="' +
  id +
  '" component={' +
  component +
  '} width={1920} height={1080} fps={30} durationInFrames={150} defaultProps={{title:"' +
  id +
  '"}}/>';
const imported =
  "import {Film as " + component + '} from "./videos/' + slug + '/Film";\n';
const rootNext = await format(
  imported + root.replace(tag, registration + "\n" + tag),
  { parser: "typescript" },
);
const settingsNext = await format(
  settings.replace(
    entry,
    id +
      ': {slug:"' +
      slug +
      '",cover:110,study:[0,149],size:[1920,1080],fps:30,frames:150},\n  ' +
      entry,
  ),
  { parser: "babel" },
);
const tsx = await format(
  `import {AbsoluteFill,Interactive,interpolate,useCurrentFrame} from 'remotion';
import {FrameCanvas} from '../../components/FrameCanvas';
import {TracePath} from '../../components/TracePath';

export const Film=({title}:{title:string})=>{
 const frame=useCurrentFrame();
 return <AbsoluteFill style={{backgroundColor:'#080f22'}}>
  <FrameCanvas draw={(ctx,{seconds,width,height})=>{
    ctx.fillStyle='#2c6ec3';
    for(let i=0;i<120;i++){
     const x=i*width/120;
     const y=height*.7+75*Math.sin(x/180+seconds*1.8);
     ctx.beginPath();ctx.arc(x,y,2.4,0,Math.PI*2);ctx.fill();
    }
  }}/>
  <TracePath color="#8ad7ff" frames={115} path="M-5 760 C440 480 680 1000 1000 735 S1630 465 1930 755"/>
  <Interactive.Div name="Headline" style={{position:'absolute',top:325,left:172,fontFamily:'Noto SC',fontSize:114,fontWeight:560,color:'white',opacity:interpolate(frame,[0,27],[0,1],{extrapolateRight:'clamp'})}}>{title}</Interactive.Div>
 </AbsoluteFill>;
};`,
  { parser: "typescript" },
);
for (const folder of [source, brief, output + "/checks"])
  mkdirSync(folder, { recursive: true });
writeFileSync(source + "/Film.tsx", tsx, { flag: "wx" });
writeFileSync(
  brief + "/storyboard.md",
  "# " +
    id +
    "\n\n## 目标和受众\n\n## 脚本和分镜\n\n| 时间 | 画面 | 声音 |\n| --- | --- | --- |\n| 0–5 s | | |\n\n## 美术方向\n\n## 素材和许可\n\n## 检查记录\n",
  { flag: "wx" },
);
writeFileSync(delivery, settingsNext);
writeFileSync(registry, rootNext);
console.log(
  "Created " +
    source +
    "/Film.tsx. Run ./studio dev " +
    id +
    " and open /" +
    id +
    ".",
);
