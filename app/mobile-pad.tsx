import { useRef, useState, type PointerEvent } from "react";

export function MobilePad({ onHorizontal, onJump, onShift }: {
  onHorizontal: (direction: -1 | 0 | 1, pointerId: number) => void;
  onJump: () => void;
  onShift: (active: boolean) => void;
}) {
  const pointer = useRef<number | null>(null);
  const axes = useRef({ x: 0, y: 0 });
  const [knob, setKnob] = useState({ x: 0, y: 0 });
  function update(event: PointerEvent<HTMLDivElement>) {
    if (pointer.current !== event.pointerId) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width * 2 - 1;
    const y = (event.clientY - rect.top) / rect.height * 2 - 1;
    const magnitude = Math.max(1, Math.hypot(x, y));
    setKnob({ x: x / magnitude, y: y / magnitude });
    const horizontal = x < -.27 ? -1 : x > .27 ? 1 : 0;
    const vertical = y < -.38 ? -1 : y > .38 ? 1 : 0;
    if (horizontal !== axes.current.x) onHorizontal(horizontal, event.pointerId);
    if (vertical !== axes.current.y) {
      if (vertical === -1) onJump();
      onShift(vertical === 1);
    }
    axes.current = { x: horizontal, y: vertical };
  }
  function release(event: PointerEvent<HTMLDivElement>) {
    if (pointer.current !== event.pointerId) return;
    pointer.current = null;
    axes.current = { x: 0, y: 0 };
    onHorizontal(0, event.pointerId);
    onShift(false);
    setKnob({ x: 0, y: 0 });
  }
  return <div className="virtual-pad" role="group" aria-label="Direcional: mover, saltar e alternar golpes"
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
