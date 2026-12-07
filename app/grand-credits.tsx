"use client";

import { useEffect, useRef, useState } from "react";

export function GrandCredits({ soundOn, volume, onFinish }: {
  soundOn: boolean;
  volume: number;
  onFinish: () => void;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [needsPlay, setNeedsPlay] = useState(false);
  const [unavailable, setUnavailable] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    video.volume = volume;
    video.muted = !soundOn;
  }, [soundOn, volume]);

  useEffect(() => {
    let active = true;
    const video = videoRef.current;
    video?.play().catch(() => { if (active) setNeedsPlay(true); });
    return () => { active = false; };
  }, []);

  return (
    <section className="grand-credits" aria-label="Créditos finais do Philo Kombat">
      <div className="grand-credits-media">
        <video ref={videoRef} src="/game/philo-kombat-creditos.mp4" controls playsInline
          aria-label="Vídeo dos créditos finais com a música do Philo Kombat"
          onPlay={() => setNeedsPlay(false)} onEnded={onFinish}
          onError={() => setUnavailable(true)} />
        {needsPlay && !unavailable && (
          <button type="button" className="grand-credits-play"
            onClick={() => videoRef.current?.play().catch(() => setNeedsPlay(true))}>
            Reproduzir créditos
          </button>
        )}
      </div>
      <div className="grand-credits-actions">
        {unavailable && <span role="status">O vídeo dos créditos não pôde ser carregado.</span>}
        <button type="button" onClick={onFinish}>{unavailable ? "Continuar" : "Pular créditos"}</button>
      </div>
    </section>
  );
}
