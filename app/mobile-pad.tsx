import { useRef, useState, type PointerEvent } from "react";

export function MobilePad({ onDirection, onJump, defending }: {
  onDirection: (key: "a" | "d" | "s" | null, pointerId: number) => void;
  onJump: () => void;
  defending: boolean;
}) {
  const pointer = useRef<number | null>(null);
  const direction = useRef<"a" | "d" | "s" | null>(null);
  const pointingUp = useRef(false);
  const [knob, setKnob] = useState({ x: 0, y: 0 });
  function update(event: PointerEvent<HTMLDivElement>) {
    if (pointer.current !== event.pointerId) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width * 2 - 1;
    const y = (event.clientY - rect.top) / rect.height * 2 - 1;
    const magnitude = Math.max(1, Math.hypot(x, y));
    setKnob({ x: x / magnitude, y: y / magnitude });
    const nextDirection = y > .38 ? "s" : x < -.27 ? "a" : x > .27 ? "d" : null;
    if (direction.current !== nextDirection) {
      direction.current = nextDirection;
      onDirection(nextDirection, event.pointerId);
    }
    const up = y < -.38;
    if (up && !pointingUp.current) onJump();
    pointingUp.current = up;
  }
  function release(event: PointerEvent<HTMLDivElement>) {
    if (pointer.current !== event.pointerId) return;
    pointer.current = null;
    direction.current = null;
    pointingUp.current = false;
    onDirection(null, event.pointerId);
    setKnob({ x: 0, y: 0 });
  }
  return <div className={`virtual-pad${defending ? " is-defending" : ""}`} role="group"
    aria-label="Direcional: esquerda e direita movem, cima salta, segure para baixo para defender"
    onPointerDown={event => {
      if (event.button !== 0 || pointer.current !== null) return;
      event.preventDefault();
      pointer.current = event.pointerId;
      event.currentTarget.setPointerCapture(event.pointerId);
      update(event);
    }}
    onPointerMove={update} onPointerUp={release} onPointerCancel={release} onLostPointerCapture={release}>
    {["up", "right", "down", "left"].map(side => <i key={side} className={"pad-" + side} aria-hidden="true" />)}
    <b aria-hidden="true" style={{ transform: `translate(calc(-50% + ${knob.x * 95}%), calc(-50% + ${knob.y * 95}%))` }} />
  </div>;
}
