import type { FelipePose } from "./felipe-animation";

type Mark = readonly [x: number, y: number, angle: number];
type InjuryPlacement = readonly [shirt: Mark, trousers: Mark, cheek: Mark, arm: Mark];

// Each anchor belongs to the original pose cell, before chroma key and trimming.
const placement: Record<FelipePose, InjuryPlacement> = {
  idle:    [[.50, .413, -.35], [.258, .646, .32], [.537, .145, -.31], [.31, .301, -.75]],
  walkA:   [[.47, .414, -.25], [.61, .644, .42], [.55, .140, -.31], [.743, .397, .37]],
  walkB:   [[.46, .423, -.25], [.59, .642, .44], [.537, .144, -.31], [.239, .428, -.75]],
  punch:   [[.39, .395, -.43], [.57, .608, .34], [.403, .127, -.34], [.14, .287, -.73]],
  kick:    [[.244, .352, -.48], [.52, .298, -.41], [.200, .149, -.31], [.085, .285, -.70]],
  cast:    [[.396, .462, -.40], [.615, .687, .44], [.427, .153, -.31], [.201, .370, -.57]],
  thinker: [[.335, .409, -.35], [.777, .669, .13], [.532, .260, -.31], [.239, .462, .52]],
  victory: [[.529, .466, -.26], [.689, .705, .27], [.533, .200, -.36], [.309, .22, .47]],
  windup:  [[.50, .421, -.35], [.731, .666, .43], [.529, .153, -.31], [.272, .314, -.75]],
  jump:    [[.474, .404, -.34], [.778, .449, -.23], [.549, .149, -.31], [.263, .298, -.72]],
  hit:     [[.526, .407, .22], [.72, .652, .40], [.279, .111, -.31], [.231, .317, -.82]],
  fallen:  [[.533, .467, 1.15], [.356, .465, -.28], [.818, .544, 1.12], [.59, .527, .92]],
  rise:    [[.52, .511, -.46], [.824, .577, .52], [.642, .251, -.31], [.326, .562, -.90]],
  guard:   [[.46, .563, -.24], [.787, .662, .46], [.611, .226, -.31], [.302, .406, -.79]],
  hook:    [[.48, .428, -.30], [.678, .654, .48], [.495, .148, -.31], [.258, .312, -.78]],
};

// Feathered washes let the original shading and fabric texture show through.
function wash(
  context: CanvasRenderingContext2D,
  x: number, y: number, width: number, height: number,
  colors: readonly [center: string, middle: string, edge: string],
) {
  context.save();
  context.translate(x, y);
  context.scale(width, height);
  const gradient = context.createRadialGradient(0, 0, 0, 0, 0, 1);
  gradient.addColorStop(0, colors[0]);
  gradient.addColorStop(.55, colors[1]);
  gradient.addColorStop(1, colors[2]);
  context.fillStyle = gradient;
  context.fillRect(-1, -1, 2, 2);
  context.restore();
}

function speckle(
  context: CanvasRenderingContext2D,
  width: number, height: number, color: string, count: number,
) {
  context.save();
  context.fillStyle = color;
  for (let index = 0; index < count; index++) {
    const radius = Math.sqrt((index + .5) / count);
    const angle = index * 2.39996;
    const x = Math.cos(angle) * radius * width;
    const y = Math.sin(angle) * radius * height;
    const size = .00055 + (index % 5) * .00022;
    context.globalAlpha = .13 + (1 - radius) * .49;
    context.fillRect(x, y, size * (index % 3 + 1), size);
  }
  context.restore();
}

function tear(context: CanvasRenderingContext2D, shirt: boolean) {
  if (!shirt) context.scale(.87, .87);

  wash(context, -.013, .002, .085, .034, shirt
    ? ["#9d735663", "#94664239", "#8a593400"]
    : ["#69472f4d", "#69472f32", "#69472f00"]);
  speckle(context, .073, .027, shirt ? "#b2906c" : "#78533a", 92);

  const opening = new Path2D(shirt
    ? "M -.060 .013 L -.049 .005 -.038 .007 -.030 -.006 -.017 -.003 -.012 -.013 .002 -.010 .009 -.019 .022 -.014 .038 -.017 .052 -.024 .044 -.011 .030 -.005 .024 .006 .008 .006 -.001 .016 -.014 .014 -.024 .024 -.032 .016 -.044 .021 -.047 .014 Z"
    : "M -.057 -.009 L -.042 -.004 -.030 -.012 -.017 -.007 -.006 -.015 .009 -.007 .021 -.011 .036 -.004 .054 -.005 .045 .005 .030 .007 .018 .016 .007 .011 -.009 .019 -.024 .013 -.038 .013 -.043 .005 Z");
  const lip = context.createLinearGradient(0, -.019, 0, .022);
  lip.addColorStop(0, shirt ? "#150d0d" : "#3f2721");
  lip.addColorStop(.40, shirt ? "#9d593b" : "#97634b");
  lip.addColorStop(.76, shirt ? "#c99468" : "#b7815f");
  lip.addColorStop(1, shirt ? "#6f493b" : "#77503b");
  context.fillStyle = lip;
  context.fill(opening);
  context.strokeStyle = shirt ? "#171211b8" : "#59402db0";
  context.lineWidth = .0035;
  context.stroke(opening);

  // Faded seams and threads catch the light at the edges of the hole.
  context.strokeStyle = shirt ? "#b0a18e92" : "#e9cfaccc";
  context.lineWidth = .0018;
  context.stroke(new Path2D(
    "M -.055 .012 l .014 -.007 M -.041 .017 l .010 -.010 M -.027 .019 l .009 -.012 M -.014 .012 l .004 -.010 M .001 -.012 l .006 .009 M .013 .011 l .006 -.013 M .028 -.010 l .008 .009 M .041 -.013 l .010 -.005",
  ));
}

function bruise(context: CanvasRenderingContext2D) {
  // Bruising gathers around the cheekbone with a softer red edge and a violet core.
  wash(context, -.007, .003, .040, .027, ["#8f2c42bb", "#a6465571", "#9a405200"]);
  wash(context, -.014, -.003, .029, .017, ["#572d4ebb", "#65345269", "#5d3f6100"]);
  wash(context, .010, .009, .020, .014, ["#952c3ca8", "#b052575c", "#9e415900"]);
  wash(context, -.017, .010, .014, .009, ["#822f3b90", "#a13b4440", "#9e415900"]);
  wash(context, -.006, -.008, .013, .008, ["#d28c7b9b", "#c8756b4a", "#af778e00"]);
  speckle(context, .030, .018, "#702d42", 117);
  speckle(context, .026, .016, "#e8a793", 59);
}

function graze(context: CanvasRenderingContext2D) {
  // A single irregular scrape with inflammation and skin texture around it.
  wash(context, .000, .003, .057, .029, ["#b85143ab", "#b45b4e66", "#ac504000"]);
  wash(context, -.014, -.002, .034, .019, ["#91475598", "#a04b5c52", "#8c415600"]);
  speckle(context, .052, .021, "#7b3c34", 114);

  const scrape = new Path2D(
    "M -.045 .006 L -.036 .001 -.026 .003 -.020 -.003 -.008 -.002 .005 -.006 .016 -.004 .024 -.008 .041 -.007 .029 -.003 .020 .001 .010 .002 .001 .006 -.009 .004 -.019 .009 -.031 .007 Z",
  );
  const abrasionColor = context.createLinearGradient(0, -.008, 0, .008);
  abrasionColor.addColorStop(0, "#d08a6a12");
  abrasionColor.addColorStop(.44, "#98392ce8");
  abrasionColor.addColorStop(1, "#b14a37a6");
  context.fillStyle = abrasionColor;
  context.fill(scrape);

  context.strokeStyle = "#e6a48a82";
  context.lineWidth = .0015;
  context.stroke(new Path2D("M -.033 .009 l .012 -.002 M -.016 .008 l .010 -.003 M .003 .006 l .008 -.002"));
  speckle(context, .033, .008, "#933b2c", 47);
}

/** Paint only surface details; the original pose and its silhouette are reused. */
export function drawFelipeInjuries(context: CanvasRenderingContext2D, pose: FelipePose) {
  const { width, height } = context.canvas;
  const [shirt, trousers, cheek, arm] = placement[pose];
  const paint = ([x, y, angle]: Mark, draw: () => void) => {
    context.save();
    context.translate(x * width, y * height);
    context.rotate(angle);
    context.scale(width, width);
    draw();
    context.restore();
  };
  paint(shirt, () => tear(context, true));
  paint(trousers, () => tear(context, false));
  paint(cheek, () => bruise(context));
  paint(arm, () => graze(context));
}
