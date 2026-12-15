"use client";
import { useEffect, useRef } from "react";
import { HAMMER_FLOOR } from "./duel-effects";
import frames from "./lyceum-frames.json";

type Atlas = keyof typeof frames;
type Pose = [number, Atlas, number, number?, number?]; // time in ms, sheet, cell, anchor from left, lift
type Clock = { time: number };
const art = new Map<Atlas, HTMLImageElement>();
function imageFor(sheet: Atlas) {
  let img = art.get(sheet);
  if (!img) {
    img = new Image();
    img.decoding = "async";
    img.src =
      sheet === "basics"
        ? "/game/classic-poses-v1.webp"
        : "/game/lyceum-" + sheet + ".webp";
    art.set(sheet, img);
  }
  return img;
}
const idle: Pose[] = [0, 1, 2, 3, 4, 5].map((cell, i) => [
  i * 215,
  "stance",
  cell,
]);
const guard: Pose[] = [
  [0, "motion", 8],
  [45, "motion", 9],
  [92, "motion", 10],
  [185, "motion", 11],
];
const walk: Pose[] = [0, 1, 2, 3, 4, 5, 6, 7].map((cell, i) => [
  i * 64,
  "motion",
  cell,
  [147, 116, 83, 108, 146, 104, 74, 88][i],
]);
const moves: Record<string, Pose[]> = {
  idle,
  advance: walk,
  retreat: walk
    .slice()
    .reverse()
    .map((p, i) => [i * 64, p[1], p[2], p[3]]),
  guard,
  "guard-hit": [
    [0, "motion", 11],
    [110, "motion", 10],
  ],
  jump: [
    [0, "motion", 11],
    [75, "impact", 8, 106, 18],
    [405, "impact", 9],
    [545, "motion", 11],
  ],
  "attack-punch": [
    [0, "attack", 0],
    [62, "attack", 1],
    [166, "attack", 2, 131],
    [262, "attack", 3],
    [339, "motion", 8],
    [433, "stance", 0],
  ],
  "attack-kick": [
    [0, "attack", 0],
    [65, "attack", 4, 58],
    [156, "attack", 5, 53],
    [253, "attack", 6, 86],
    [392, "attack", 7, 51],
    [534, "attack", 0],
  ],
  "attack-combo": [
    [0, "attack", 8],
    [90, "attack", 2, 127],
    [180, "attack", 1],
    [255, "attack", 10],
    [351, "attack", 9, 132, 22],
    [463, "attack", 5, 52],
    [539, "attack", 11, 61],
    [689, "attack", 0],
  ],
  hit: [
    [0, "impact", 0],
    [65, "impact", 1],
    [135, "impact", 2],
    [202, "impact", 3],
    [287, "impact", 2],
    [365, "motion", 8],
  ],
  "knocked-out": [
    [0, "impact", 3],
    [122, "impact", 4],
    [260, "impact", 7],
    [400, "impact", 5],
    [601, "impact", 6],
  ],
  victory: [
    [0, "stance", 10],
    [320, "stance", 11],
    [715, "impact", 10],
    [1450, "impact", 11],
  ],
};
function special(action: string, enemy: boolean): Pose[] | undefined {
  const t = enemy ? 640 : 610,
    u = enemy ? 780 : 760;
  switch (action) {
    case "special-syllogism":
      return [
        [0, "cast", 0],
        [106, "cast", 1],
        [206, "cast", 2],
        [340, "cast", 3],
        [460, "cast", 4],
        [t - 79, "cast", 5, 107],
        [t, "cast", 6, 109],
        [t + 247, "cast", 7],
        [t + 389, "stance", 0],
      ];
    case "special-mean":
      return [
        [0, "cast", 8],
        [142, "stance", 7],
        [257, "cast", 9],
        [476, "stance", 6],
        [599, "cast", 10],
        [u - 86, "stance", 8],
        [u, "cast", 11, 103],
        [u + 285, "stance", 9, 106],
        [u + 485, "stance", 6],
        [u + 585, "stance", 0],
      ];
    case "special-solid":
      return [
        [0, "scholars", 0],
        [130, "scholars", 1],
        [248, "scholars", 2, 121],
        [t - 240, "scholars", 3, 126],
        [t + 123, "scholars", 1],
        [t + 268, "academy", 1, 136],
      ];
    case "special-good":
      return [
        [0, "scholars", 4],
        [277, "scholars", 5],
        [531, "scholars", 6],
        [u, "scholars", 7],
        [u + 362, "scholars", 4],
        [u + 532, "academy", 1, 136],
      ];
    case "special-tabula-rasa":
      return [
        [0, "scholars", 8, 105],
        [t - 130, "scholars", 9, 104],
        [t + 228, "scholars", 8, 105],
      ];
    case "special-natural-rights":
      return [
        [0, "scholars", 10, 104],
        [u - 128, "scholars", 11],
        [u + 389, "scholars", 10, 104],
      ];
  }
}
// All anchors are measured from the left edge of the opaque drawing. Keep
// the floor fixed when the shoulders turn, the feet cross or a knee bends.
const hammerPoses: Pose[] = [
  [0, "hammer", 0, 133],
  [105, "hammer", 1, 131],
  [224, "hammer", 2, 142],
  [322, "hammer", 3, 150],
  [408, "hammer", 4, 144],
  [477, "hammer", 5, 136],
  [599, "hammer", 6, 146],
  [653, "hammer", 7, 154],
  [HAMMER_FLOOR, "hammer", 8, 154],
  [788, "hammer", 9, 155],
  [1070, "hammer", 10, 157],
  [1250, "hammer", 1, 131],
  [1360, "hammer", 11, 131],
];
function duelPoses(
  fighter: string,
  action: string,
  enemy: boolean,
): Pose[] | undefined {
  if (fighter !== "plato" && fighter !== "nietzsche") return;
  const p = fighter === "plato",
    sheet = p ? "academy" : "alpine";
  const ready: Pose = p ? [0, "academy", 0, 136] : [0, "hammer", 0, 133];
  const block: Pose = p ? [0, "academy", 3, 136] : [0, "alpine", 4, 148];
  const jab: Pose = p ? [0, "basics", 4, 111] : [0, "alpine", 5, 129];
  const knee: Pose = p ? [0, "basics", 5, 76] : [0, "alpine", 6, 86];
  const kick: Pose = p ? [0, "basics", 6, 69] : [0, "alpine", 7, 113];
  const at = (time: number, pose: Pose): Pose => [
    time,
    pose[1],
    pose[2],
    pose[3],
    pose[4],
  ];
  switch (action) {
    case "special-hammer":
      return hammerPoses;
    case "special-overman":
      return [
        ready,
        at(220, block),
        [555, "alpine", 11, 145],
        at(1350, jab),
        at(1640, block),
        at(1780, ready),
      ];
    case "special-solid":
    case "special-good":
      return special(action, enemy);
    case "advance":
    case "retreat":
      return [0, 1, 2, 3].map((i) => {
        const j = action === "advance" ? i : 3 - i;
        return [
          i * 110,
          sheet,
          (p ? 4 : 0) + j,
          (p ? [130, 96, 135, 103] : [132, 140, 144, 154])[j],
        ];
      });
    case "guard":
    case "guard-hit":
      return [block];
    case "attack-punch":
      return [
        ready,
        at(62, block),
        at(166, jab),
        at(321, block),
        at(430, ready),
      ];
    case "attack-kick":
      return [
        ready,
        at(74, knee),
        at(239, kick),
        at(402, knee),
        at(541, ready),
      ];
    case "attack-combo":
      return [
        ready,
        at(87, jab),
        at(217, block),
        at(300, jab),
        at(420, knee),
        at(530, kick),
        at(667, knee),
        at(738, ready),
      ];
    case "jump":
      return [block, [80, sheet, 8, 121, 33], at(516, knee), at(608, ready)];
    case "hit":
      return [[0, sheet, 9], at(233, block), at(344, ready)];
    case "knocked-out":
      return [
        [0, sheet, 9],
        [265, sheet, 10],
      ];
    case "victory":
      return [ready, [284, sheet, 11]];
    default:
      return p
        ? [
            ready,
            [390, "academy", 1, 136],
            [780, "academy", 2, 136],
            [1120, "academy", 1, 136],
          ]
        : [ready, [720, "hammer", 11, 131]];
  }
}

export function LyceumSprite({
  fighter,
  started,
  action,
  clock,
  enemy = false,
  sequence,
}: {
  fighter: string;
  started?: number;
  action: string;
  clock: Clock;
  enemy?: boolean;
  sequence: number;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const node = ref.current!,
      ctx = node.getContext("2d");
    if (!ctx) return;
    const duel = fighter === "plato" || fighter === "nietzsche";
    const poses =
      duelPoses(fighter, action, enemy) ??
      special(action, enemy) ??
      moves[action] ??
      idle;
    const finishing = action === "victory" || action === "knocked-out";
    const period =
      action === "advance" || action === "retreat"
        ? duel
          ? 440
          : 512
        : duel && action === "idle"
          ? 1480
          : poses === idle
            ? 1290
            : 0;
    const birth = finishing ? performance.now() : (started ?? clock.time);
    const span =
      action === "special-syllogism"
        ? enemy
          ? 1050
          : 1100
        : action === "special-mean"
          ? enemy
            ? 1400
            : 1450
          : 0;
    for (const [, key] of poses) imageFor(key);
    let handle = 0,
      last = -1;
    function draw(now: number) {
      const age = Math.max(0, (finishing ? now : clock.time) - birth),
        ms = period ? age % period : age;
      let i = poses.length - 1;
      while (i > 0 && ms < poses[i][0]) i--;
      const [, sheet, index, anchor, lift = 0] = poses[i],
        img = imageFor(sheet);
      if (img.complete && !img.naturalWidth) {
        delete node.dataset.ready;
        return;
      }
      if (img.complete && img.naturalWidth && (i !== last || span)) {
        const [x, y, w, h] = frames[sheet][index];
        const scale =
          sheet === "basics"
            ? 330 / h
            : sheet === "scholars" && index < 8
              ? Math.min(1, 330 / h)
              : sheet === "academy" &&
                  (index === 11 || (index >= 4 && index <= 7))
                ? 330 / h
                : sheet === "impact" && index === 11
                  ? 0.917
                  : sheet === "scholars" && index >= 8
                    ? 0.95
                    : 1;
        const dx = 360 - (anchor ?? w / 2) * scale,
          dy = 391 - h * scale - lift;
        ctx!.clearRect(0, 0, 720, 400);
        ctx!.drawImage(
          img,
          x - 2,
          y - 2,
          w + 4,
          h + 4,
          dx - 2 * scale,
          dy - 2 * scale,
          (w + 4) * scale,
          (h + 4) * scale,
        );
        if (action === "special-mean") balance(ctx!, i, age, enemy ? 780 : 760);
        node.dataset.ready = "yes";
        node.dataset.pose = sheet + "-" + index;
        last = i;
      }
      if (period || i < poses.length - 1 || last !== i || ms < span)
        handle = requestAnimationFrame(draw);
    }
    draw(performance.now());
    return () => cancelAnimationFrame(handle);
  }, [action, enemy, clock, sequence, fighter, started]);
  return (
    <canvas
      className="lyceum-art"
      width="720"
      height="400"
      aria-hidden="true"
      ref={ref}
    />
  );
}
function orb(
  c: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  hue: string,
) {
  c.save();
  c.translate(x, y);
  const light = c.createRadialGradient(0, 0, 0, 0, 0, r * 2.2);
  light.addColorStop(0, "#fffef1");
  light.addColorStop(0.27, "#fff3ba");
  light.addColorStop(0.43, hue);
  light.addColorStop(1, hue + "00");
  c.fillStyle = light;
  c.fillRect(-r * 2.2, -r * 2.2, r * 4.4, r * 4.4);
  c.strokeStyle = "#ffefbb";
  c.lineWidth = 1.8;
  c.beginPath();
  c.arc(0, 0, r, 0, 2 * Math.PI);
  c.stroke();
  c.restore();
}
function balance(
  c: CanvasRenderingContext2D,
  i: number,
  t: number,
  hit: number,
) {
  if (t >= hit + 110) return;
  const [x, y, a, b] =
    [
      [281, 157, 442, 157],
      [235, 105, 488, 105],
      [224, 92, 492, 92],
      [335, 131, 409, 127],
      [337, 130, 392, 130],
      [345, 135, 388, 135],
      [537, 133, 537, 133],
    ][i] ?? [];
  if (x === undefined) return;
  c.globalAlpha = Math.min(1, t / 80, (hit + 110 - t) / 110);
  if (i < 6) {
    orb(c, x, y, 22, "#ffae30");
    orb(c, a, b, 22, "#61deed");
  } else orb(c, x, y, 34, "#ffc041");
  c.globalAlpha = 1;
}

// Render both glyphs and contact on the combat clock, including hit-stop.
export function LogicEffect({
  action,
  clock,
  enemy = false,
  target,
}: {
  action: string;
  clock: Clock;
  enemy?: boolean;
  target: number;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  const goal = useRef(target);
  goal.current = target;
  useEffect(() => {
    const node = ref.current!,
      c = node.getContext("2d");
    if (!c) return;
    const syll = action === "special-syllogism",
      hit = syll ? (enemy ? 640 : 610) : enemy ? 780 : 760;
    const end = syll ? (enemy ? 1050 : 1100) : enemy ? 1400 : 1450,
      start = clock.time;
    let raf = 0;
    const draw = () => {
      const t = clock.time - start,
        w = node.clientWidth,
        h = node.clientHeight;
      if (w === 0 || h === 0) {
        raf = requestAnimationFrame(draw);
        return;
      }
      const d = Math.min(2, window.devicePixelRatio || 1);
      if (
        node.width !== Math.round(w * d) ||
        node.height !== Math.round(h * d)
      ) {
        node.width = Math.round(w * d);
        node.height = Math.round(h * d);
      }
      c.setTransform(d, 0, 0, d, 0, 0);
      c.clearRect(0, 0, w, h);
      const body = node
          .parentElement!.querySelector(
            enemy ? ".fighter-enemy" : ".fighter-player",
          )!
          .getBoundingClientRect(),
        box = node.getBoundingClientRect();
      const source = ((body.left + body.width / 2 - box.left) * w) / box.width,
        dir = enemy ? -1 : 1;
      const dx = (goal.current * w) / 100,
        y = h * 0.53;
      const clamp = (x: number) => Math.min(1, Math.max(0, x));
      const fade = clamp((end - t) / 235),
        r = Math.min(h * 0.107, w * 0.032);
      const stroke = (
        x: number,
        y: number,
        X: number,
        Y: number,
        line: number,
        ink: string,
      ) => {
        c.beginPath();
        c.moveTo(x, y);
        c.lineTo(X, Y);
        c.strokeStyle = ink;
        c.lineWidth = line;
        c.stroke();
      };
      const seal = (x: number, cy: number, size: number, glyph: string) => {
        c.fillStyle = "#17251ef0";
        c.strokeStyle = "#fce1a0";
        c.lineWidth = 1.5;
        c.beginPath();
        c.arc(x, cy, size, 0, Math.PI * 2);
        c.fill();
        c.stroke();
        c.beginPath();
        c.arc(x, cy, size * 1.17, 0, Math.PI * 2);
        c.stroke();
        c.fillStyle = "#fff0bd";
        c.textAlign = "center";
        c.textBaseline = "middle";
        c.font = "bold " + size * 1.35 + "px Georgia";
        c.fillText(glyph, x, cy + 1);
      };
      c.save();
      c.shadowColor = "#ffb428";
      c.shadowBlur = r * 0.6;
      if (syll) {
        const x =
            source + dir * Math.min(w * 0.235, Math.abs(dx - source) * 0.52),
          a = clamp((t - 60) / 130),
          b = clamp((t - 215) / 135);
        c.globalAlpha = fade * clamp((hit + 190 - t) / 190);
        if (t > 235)
          stroke(
            x - r * 1.55,
            y - r * 1.5,
            x + r * 1.55,
            y - r * 1.5,
            1.2,
            "#ffe8a4",
          );
        if (a) seal(x - r * 1.55, y - r * 1.5, r * a, "A");
        if (b) seal(x + r * 1.55, y - r * 1.5, r * b, "B");
        const prog = clamp((t - hit + 140) / 140),
          to = x + (dx - x) * prog;
        if (prog > 0) {
          for (const sign of [-1, 1])
            stroke(x + sign * r * 1.55, y - r * 1.5, to, y, 1.7, "#ffe9ae");
          orb(c, to, y, r * 0.53, "#ffb12d");
        }
      } else if (t > hit - 100) {
        const f = clamp((t - hit + 100) / 100),
          x = source + dir * h * 0.38;
        const to = x + (dx - x) * f;
        c.globalAlpha = fade * clamp((hit + 300 - t) / 300);
        for (let i = 0; i < 2; i++) {
          c.beginPath();
          c.moveTo(x, y);
          c.quadraticCurveTo((to + x) / 2, y + (i ? 1 : -1) * r * 1.8, to, y);
          c.strokeStyle = i ? "#79e8ff" : "#ffbe4d";
          c.lineWidth = r * 0.21;
          c.stroke();
        }
        orb(c, to, y, r, "#ffce62");
      }
      if (t >= hit) {
        const f = clamp((t - hit) / (end - hit));
        c.globalAlpha = fade;
        for (let i = 0; i < 12; i++) {
          const ang = (i * Math.PI) / 6 + f * 0.5;
          const point = (s: number) => [
            dx + Math.cos(ang) * s * r,
            y + Math.sin(ang) * s * r,
          ];
          const [x1, y1] = point(1.5 + f * 1.9),
            [x2, y2] = point(2.8 + f * 1.1);
          stroke(x1, y1, x2, y2, 1.8, "#ffe495");
        }
        if (syll) seal(dx, y, r * 1.23, "∴");
        else {
          c.beginPath();
          c.arc(dx, y, (1.25 + f * 2.4) * r, 0, Math.PI * 2);
          c.lineWidth = 2;
          c.strokeStyle = "#ffebaa";
          c.stroke();
          orb(c, dx, y, r * (1.35 - f), "#ffcb58");
        }
      }
      c.restore();
      raf = requestAnimationFrame(draw);
    };
    draw();
    return () => cancelAnimationFrame(raf);
  }, [action, clock, enemy]);
  return <canvas ref={ref} className="logic-effect" aria-hidden="true" />;
}
