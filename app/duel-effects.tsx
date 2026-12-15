"use client";
import { useEffect, useRef } from "react";

// Combat time is frozen by pause and hit-stop. The damage deadline stays at 1180 ms.
export const HAMMER_FLOOR = 710;
export const HAMMER_HIT = 1180;
type Pen = CanvasRenderingContext2D;
const sat = (value: number) => Math.max(0, Math.min(1, value));
function glow(c: Pen, x: number, y: number, r: number, ink: string) {
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, "#fffde4");
  g.addColorStop(0.18, ink);
  g.addColorStop(1, ink + "00");
  c.fillStyle = g;
  c.fillRect(x - r, y - r, 2 * r, 2 * r);
}
function sparks(c: Pen, x: number, y: number, r: number, t: number) {
  if (t < 0 || t > 1) return;
  c.save();
  c.translate(x, y);
  c.globalAlpha *= 1 - t;
  glow(c, 0, 0, r * 0.68, "#ff801a");
  for (let j = 0; j < 24; j++) {
    const d = Math.sin(j * 87.34),
      speed = 0.4 + ((j * 37) % 19) / 18;
    const px = d * r * speed * t,
      py = r * (1.3 * t * t - speed * t * 1.65);
    if (py > 0) continue;
    c.strokeStyle = j % 3 === 0 ? "#fffdea" : "#ffbd47";
    c.lineWidth = r * (j % 3 === 0 ? 0.026 : 0.014);
    c.beginPath();
    c.moveTo(px, py);
    c.lineTo(px - d * r * 0.075, py + r * 0.06 * (1 - t * 2));
    c.stroke();
  }
  c.restore();
}

// Local coordinates: the origin is the hammer face on the floor, positive x points at the opponent.
function wave(c: Pen, distance: number, h: number, t: number) {
  if (t < HAMMER_FLOOR) return;
  const p = sat((t - HAMMER_FLOOR) / (HAMMER_HIT - HAMMER_FLOOR));
  const after = sat((t - HAMMER_HIT) / 265);
  const front = distance * p,
    r = h * 0.152;
  c.save();
  sparks(c, 0, 0, r * 1.3, (t - HAMMER_FLOOR) / 306);
  c.globalAlpha = 1 - after;
  c.lineCap = "round";
  c.lineJoin = "round";
  // Lightning cracks grow behind the leading edge, with short angular branches.
  const step = h * 0.032;
  for (let layer = 0; layer < 3; layer++) {
    c.strokeStyle = ["#451914", "#ff6315", "#fff3a5"][layer];
    c.lineWidth = h * [0.031, 0.016, 0.006][layer];
    c.beginPath();
    c.moveTo(0, 0);
    for (let j = 1; j * step < front; j++) {
      const x = j * step,
        y = Math.sin(j * 27) * h * 0.011;
      c.lineTo(x, y);
      if (j % 3 === 0) {
        const v = j % 2 ? 1 : -1;
        c.lineTo(x - step * 0.7, y + step * v * 0.57);
        c.lineTo(x - step * 1.4, y + step * v * 0.63);
        c.moveTo(x, y);
      }
    }
    c.lineTo(front, 0);
    c.stroke();
  }
  // Three staggered cresting ridges, each rising from the ground and shedding embers.
  for (let j = 2; j >= 0; j--) {
    const x = front - j * r * 0.65;
    if (x < 0) continue;
    const size =
      (1 - j * 0.245) *
      (0.6 + 0.4 * sat(x / r)) *
      (1 + 0.13 * Math.sin(t * 0.034 + j));
    c.save();
    c.translate(x, 0);
    c.scale(r * size, r * size);
    const g = c.createLinearGradient(0, -1.48, 0, 0.05);
    g.addColorStop(0, "#ff4a0300");
    g.addColorStop(0.53, "#ff4810cd");
    g.addColorStop(0.85, "#ffa426");
    g.addColorStop(1, "#fffdda");
    c.fillStyle = g;
    c.beginPath();
    c.moveTo(-1, 0);
    c.quadraticCurveTo(-0.2, -0.31, -0.79, -1.35);
    c.quadraticCurveTo(0.13, -0.88, 0.08, 0);
    c.closePath();
    c.fill();
    c.lineCap = "round";
    c.strokeStyle = "#ffe892";
    c.lineWidth = 0.05;
    c.beginPath();
    c.moveTo(-0.6, -1.12);
    c.quadraticCurveTo(0.02, -0.7, 0.06, -0.04);
    c.stroke();
    glow(c, -0.06, -0.09, 0.45, "#ffb229");
    c.restore();
  }
  for (let j = 0; j < 17; j++) {
    const f = (t * 0.003 + j * 0.273) % 1,
      x = front - r * f * (0.42 + (j % 4) * 0.54);
    if (x < 0) continue;
    c.fillStyle = j % 2 ? "#fff5af" : "#ff9426";
    c.fillRect(
      x,
      -r * (1.1 + Math.sin(j * 11) * 0.8) * 4 * f * (1 - f),
      r * 0.054,
      r * 0.054,
    );
  }
  if (t >= HAMMER_HIT) {
    c.globalAlpha = 1 - after;
    sparks(c, distance, 0, r * 2.15, after);
    c.scale(1, 0.26);
    c.beginPath();
    c.arc(distance, 0, r * (0.5 + after * 1.95), 0, Math.PI * 2);
    c.strokeStyle = "#ffda5e";
    c.lineWidth = h * 0.018;
    c.stroke();
  }
  c.restore();
}
function platonicLight(
  c: Pen,
  solid: boolean,
  x: number,
  y: number,
  dx: number,
  dy: number,
  h: number,
  t: number,
  hit: number,
  dodecahedron: HTMLImageElement | null,
) {
  const launch = solid ? 385 : 529;
  if (t < launch) return;
  const p = sat((t - launch) / (hit - launch)),
    f = sat((t - hit) / 258);
  const cx = x + (dx - x) * p,
    cy = y + (dy - y) * p - h * 0.068 * Math.sin(Math.PI * p);
  const r = h * (solid ? 0.082 : 0.067) * (0.55 + 0.45 * p + f * 0.75);
  c.save();
  c.globalAlpha = (1 - f) * sat((t - launch) / 46);
  c.translate(cx, cy);
  c.rotate(t * 0.005);
  glow(c, 0, 0, r * 1.96, solid ? "#957bff" : "#ffcc40");
  c.lineWidth = h * 0.009;
  if (solid && dodecahedron?.naturalWidth) {
    c.drawImage(dodecahedron, -r * 1.4, -r * 1.4, r * 2.8, r * 2.8);
  } else if (!solid) {
    c.strokeStyle = "#fff6b8";
    for (let j = 0; j < 2; j++) {
      c.beginPath();
      c.arc(0, 0, r * (1 + j * 0.33), 0, Math.PI * 2);
      c.stroke();
    }
    for (let j = 0; j < 16; j++) {
      c.rotate(Math.PI / 8);
      c.beginPath();
      c.moveTo(r * 1.45, 0);
      c.lineTo(r * (j % 2 === 0 ? 2 : 1.62), 0);
      c.stroke();
    }
  }
  c.restore();
}
export function DuelEffects({
  action,
  started,
  clock,
  enemy = false,
}: {
  action: string;
  started: number;
  clock: { time: number };
  enemy?: boolean;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const node = ref.current!,
      c = node.getContext("2d");
    if (!c) return;
    const field = node.parentElement!,
      dir = enemy ? -1 : 1;
    const fighter = field.querySelector(
      enemy ? ".fighter-enemy" : ".fighter-player",
    );
    const target = field.querySelector(
      enemy ? ".fighter-player" : ".fighter-enemy",
    );
    const solid = action === "special-solid",
      hammer = action === "special-hammer";
    const dodecahedron = solid ? new Image() : null;
    if (dodecahedron) dodecahedron.src = "/game/solido-platonico.webp";
    const hit = hammer
      ? HAMMER_HIT
      : solid
        ? enemy
          ? 640
          : 610
        : enemy
          ? 780
          : 760;
    let raf = 0,
      contact: number | undefined;
    const draw = () => {
      const t = clock.time - started;
      if (t < (hammer ? HAMMER_FLOOR : solid ? 385 : 529)) {
        raf = requestAnimationFrame(draw);
        return;
      }
      const w = node.clientWidth,
        h = node.clientHeight,
        d = Math.min(2, window.devicePixelRatio || 1);
      if (!w || !h) {
        raf = requestAnimationFrame(draw);
        return;
      }
      if (
        node.width !== Math.round(w * d) ||
        node.height !== Math.round(h * d)
      ) {
        node.width = Math.round(w * d);
        node.height = Math.round(h * d);
      }
      c.setTransform(d, 0, 0, d, 0, 0);
      c.clearRect(0, 0, w, h);
      if (t >= hit + 270 || !target || !fighter) return;
      const box = node.getBoundingClientRect(),
        body = fighter.getBoundingClientRect(),
        opp = target.getBoundingClientRect();
      const center = (rect: DOMRect) =>
        ((rect.left + rect.width / 2 - box.left) * w) / box.width;
      const px = (body.height * h) / box.height / 400;
      const floor = ((body.bottom - box.top) * h) / box.height - 9 * px;
      // Lock contact before recoil moves the opponent away from the impact.
      if (t >= hit && contact === undefined) contact = center(opp) / w;
      const dest = contact === undefined ? center(opp) : contact * w;
      if (hammer) {
        const x =
          center(body) +
          dir * Math.min(129 * px, Math.abs(dest - center(body)) * 0.89);
        c.save();
        c.translate(x, floor);
        c.scale(dir, 1);
        wave(c, Math.max(0, (dest - x) * dir), h, t);
        c.restore();
      } else {
        const x =
          center(body) +
          dir *
            (solid
              ? Math.min(179 * px, Math.abs(dest - center(body)) * 0.88)
              : 0);
        platonicLight(
          c,
          solid,
          x,
          floor - (solid ? 257 : 311) * px,
          dest,
          floor - h * 0.44,
          h,
          t,
          hit,
          dodecahedron,
        );
      }
      raf = requestAnimationFrame(draw);
    };
    draw();
    return () => cancelAnimationFrame(raf);
  }, [action, enemy, clock, started]);
  return <canvas className="duel-effect" aria-hidden="true" ref={ref} />;
}
