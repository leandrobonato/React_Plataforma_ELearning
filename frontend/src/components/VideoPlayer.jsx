import { useCallback, useEffect, useRef, useState } from 'react';
import { formatClock } from '../utils/format';

const RATES = [0.5, 0.75, 1, 1.25, 1.5, 2];
const COMPLETE_THRESHOLD = 0.9;

export default function VideoPlayer({ src, initialTime = 0, completed, onProgress, onComplete, onTimeUpdate }) {
  const videoRef = useRef(null);
  const containerRef = useRef(null);
  const hasAutoCompletedRef = useRef(completed);

  const [playing, setPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(initialTime);
  const [duration, setDuration] = useState(0);
  const [buffered, setBuffered] = useState(0);
  const [volume, setVolume] = useState(1);
  const [muted, setMuted] = useState(false);
  const [rate, setRate] = useState(1);
  const [showRateMenu, setShowRateMenu] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const [showControls, setShowControls] = useState(true);

  useEffect(() => {
    hasAutoCompletedRef.current = completed;
  }, [completed]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return undefined;

    function onLoadedMetadata() {
      setDuration(video.duration || 0);
      if (initialTime > 0 && initialTime < video.duration - 1) {
        video.currentTime = initialTime;
      }
    }
    function handleTimeUpdate() {
      setCurrentTime(video.currentTime);
      onTimeUpdate?.(video.currentTime);
      if (video.buffered.length > 0) {
        setBuffered(video.buffered.end(video.buffered.length - 1));
      }
      if (
        !hasAutoCompletedRef.current &&
        video.duration &&
        video.currentTime / video.duration >= COMPLETE_THRESHOLD
      ) {
        hasAutoCompletedRef.current = true;
        onComplete?.();
      }
    }
    function onPlay() {
      setPlaying(true);
    }
    function onPause() {
      setPlaying(false);
      onProgress?.(Math.floor(video.currentTime));
    }
    function onEnded() {
      setPlaying(false);
      onProgress?.(Math.floor(video.duration));
    }

    video.addEventListener('loadedmetadata', onLoadedMetadata);
    video.addEventListener('timeupdate', handleTimeUpdate);
    video.addEventListener('play', onPlay);
    video.addEventListener('pause', onPause);
    video.addEventListener('ended', onEnded);

    return () => {
      video.removeEventListener('loadedmetadata', onLoadedMetadata);
      video.removeEventListener('timeupdate', handleTimeUpdate);
      video.removeEventListener('play', onPlay);
      video.removeEventListener('pause', onPause);
      video.removeEventListener('ended', onEnded);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [src]);

  // Salva o progresso periodicamente enquanto o vídeo está tocando.
  useEffect(() => {
    if (!playing) return undefined;
    const interval = setInterval(() => {
      const video = videoRef.current;
      if (video) onProgress?.(Math.floor(video.currentTime));
    }, 10000);
    return () => clearInterval(interval);
  }, [playing, onProgress]);

  useEffect(() => {
    function onFullscreenChange() {
      setFullscreen(Boolean(document.fullscreenElement));
    }
    document.addEventListener('fullscreenchange', onFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', onFullscreenChange);
  }, []);

  const togglePlay = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) video.play();
    else video.pause();
  }, []);

  function handleSeek(e) {
    const video = videoRef.current;
    if (!video || !duration) return;
    const ratio = Number(e.target.value) / 1000;
    video.currentTime = ratio * duration;
    setCurrentTime(video.currentTime);
  }

  function handleVolume(e) {
    const video = videoRef.current;
    const value = Number(e.target.value);
    setVolume(value);
    if (video) {
      video.volume = value;
      video.muted = value === 0;
      setMuted(value === 0);
    }
  }

  function toggleMute() {
    const video = videoRef.current;
    if (!video) return;
    video.muted = !video.muted;
    setMuted(video.muted);
  }

  function changeRate(value) {
    const video = videoRef.current;
    setRate(value);
    setShowRateMenu(false);
    if (video) video.playbackRate = value;
  }

  function toggleFullscreen() {
    const el = containerRef.current;
    if (!el) return;
    if (!document.fullscreenElement) el.requestFullscreen?.();
    else document.exitFullscreen?.();
  }

  function skip(seconds) {
    const video = videoRef.current;
    if (!video) return;
    video.currentTime = Math.min(Math.max(video.currentTime + seconds, 0), duration || Infinity);
  }

  const seekPercent = duration ? (currentTime / duration) * 1000 : 0;
  const bufferedPercent = duration ? (buffered / duration) * 100 : 0;

  return (
    <div
      ref={containerRef}
      className="group relative aspect-video w-full overflow-hidden rounded-xl bg-black select-none"
      onMouseEnter={() => setShowControls(true)}
      onMouseLeave={() => playing && setShowControls(false)}
    >
      <video
        ref={videoRef}
        src={src}
        className="h-full w-full"
        onClick={togglePlay}
        playsInline
      />

      {!playing && (
        <button
          onClick={togglePlay}
          className="absolute inset-0 flex items-center justify-center bg-black/30 transition-opacity"
          aria-label="Reproduzir"
        >
          <span className="flex h-16 w-16 items-center justify-center rounded-full bg-brand-600/90 text-2xl text-white shadow-lg">
            ▶
          </span>
        </button>
      )}

      <div
        className={`absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 to-transparent px-4 pb-3 pt-8 transition-opacity duration-200 ${
          showControls ? 'opacity-100' : 'opacity-0'
        }`}
      >
        <div className="relative mb-2 h-1.5 w-full rounded-full bg-white/20">
          <div
            className="absolute h-1.5 rounded-full bg-white/30"
            style={{ width: `${bufferedPercent}%` }}
          />
          <div
            className="absolute h-1.5 rounded-full bg-brand-500"
            style={{ width: `${seekPercent / 10}%` }}
          />
          <input
            type="range"
            min={0}
            max={1000}
            value={Number.isFinite(seekPercent) ? seekPercent : 0}
            onChange={handleSeek}
            className="absolute inset-0 h-1.5 w-full cursor-pointer opacity-0"
            aria-label="Barra de progresso do vídeo"
          />
        </div>

        <div className="flex items-center gap-3 text-white">
          <button onClick={togglePlay} className="text-lg" aria-label={playing ? 'Pausar' : 'Reproduzir'}>
            {playing ? '⏸' : '▶'}
          </button>
          <button onClick={() => skip(-10)} className="text-sm" aria-label="Voltar 10 segundos">
            ⏪ 10s
          </button>
          <button onClick={() => skip(10)} className="text-sm" aria-label="Avançar 10 segundos">
            10s ⏩
          </button>

          <div className="flex items-center gap-1.5">
            <button onClick={toggleMute} aria-label={muted ? 'Ativar som' : 'Silenciar'}>
              {muted || volume === 0 ? '🔇' : '🔊'}
            </button>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={muted ? 0 : volume}
              onChange={handleVolume}
              className="w-16 accent-brand-500"
              aria-label="Volume"
            />
          </div>

          <span className="text-xs tabular-nums text-slate-300">
            {formatClock(currentTime)} / {formatClock(duration)}
          </span>

          <div className="ml-auto flex items-center gap-3">
            <div className="relative">
              <button
                onClick={() => setShowRateMenu((v) => !v)}
                className="rounded border border-white/20 px-2 py-0.5 text-xs"
              >
                {rate}x
              </button>
              {showRateMenu && (
                <div className="absolute bottom-8 right-0 flex flex-col rounded-lg border border-slate-700 bg-slate-900 py-1 shadow-lg">
                  {RATES.map((r) => (
                    <button
                      key={r}
                      onClick={() => changeRate(r)}
                      className={`px-4 py-1 text-left text-xs hover:bg-slate-800 ${
                        r === rate ? 'text-brand-400' : 'text-slate-200'
                      }`}
                    >
                      {r}x
                    </button>
                  ))}
                </div>
              )}
            </div>
            <button onClick={toggleFullscreen} aria-label="Tela cheia">
              {fullscreen ? '⤫' : '⛶'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
