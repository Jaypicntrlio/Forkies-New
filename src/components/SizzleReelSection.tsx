import { useEffect, useRef, useState } from 'react';
import { Play, Pause, Film } from 'lucide-react';
import { REEL_CHAPTERS } from '../data/menu';

export function SizzleReelSection() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isPlaying, setIsPlaying] = useState(true);
  const [activeChapter, setActiveChapter] = useState(0);

  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    v.muted = true;
    v.play()
      .then(() => setIsPlaying(true))
      .catch(() => setIsPlaying(false));

    const handleTimeUpdate = () => {
      const idx = Math.min(3, Math.floor((v.currentTime % 12) / 3));
      setActiveChapter(idx);
    };

    v.addEventListener('timeupdate', handleTimeUpdate);
    return () => v.removeEventListener('timeupdate', handleTimeUpdate);
  }, []);

  const togglePlay = () => {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) {
      v.play().then(() => setIsPlaying(true)).catch(() => {});
    } else {
      v.pause();
      setIsPlaying(false);
    }
  };

  const jumpToChapter = (chapterIndex: number) => {
    const v = videoRef.current;
    if (!v) return;
    v.currentTime = chapterIndex * 3 + 0.1;
    setActiveChapter(chapterIndex);
    if (v.paused) {
      v.play().then(() => setIsPlaying(true)).catch(() => {});
    }
  };

  return (
    <section
      id="reel"
      className="relative overflow-hidden border-t border-[#F5EFE6]/8 bg-[#110E0C] py-20 lg:py-28"
    >
      {/* Ambient radial cinema backlight */}
      <div
        className="pointer-events-none absolute top-1/2 left-1/2 h-[540px] w-[780px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(232,93,42,0.20)_0%,rgba(242,184,75,0.06)_45%,transparent_70%)] blur-3xl"
        aria-hidden="true"
      />

      <div className="relative z-10 mx-auto max-w-6xl px-5 sm:px-8">
        <div className="text-center">
          <div className="inline-flex items-center gap-2.5 rounded-full border border-[#E85D2A]/35 bg-[#E85D2A]/10 px-3.5 py-1 font-mono text-[11px] tracking-[0.18em] text-[#F2B84B] uppercase">
            <Film className="h-3.5 w-3.5 text-[#E85D2A]" />
            <span>Inside The Kitchen · Sizzle Reel</span>
          </div>

          <h2 className="mt-4 font-display text-5xl leading-[0.92] font-extrabold tracking-tight text-[#F5EFE6] uppercase sm:text-6xl">
            Heat, Glaze &amp; Late-Night Sear.
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-[#B8ADA0] sm:text-base">
            Every frame synthesized straight from our Forkie&apos;s culinary shoot—from cast-iron
            Angus crust to glistening Honey Sriracha wings and grilled burritos.
          </p>
        </div>

        {/* Widescreen 16:9 Cinema Frame */}
        <div className="mt-10 overflow-hidden rounded-2xl border border-[#F5EFE6]/14 bg-[#0B0908] shadow-[0_30px_90px_rgba(0,0,0,0.85)]">
          <div className="relative aspect-video w-full overflow-hidden">
            <video
              ref={videoRef}
              autoPlay
              muted
              loop
              playsInline
              poster="/assets/videos/sizzle-reel-poster.jpg?v=4"
              className="h-full w-full object-cover"
            >
              <source src="/assets/videos/forkies-sizzle-reel.webm?v=4" type="video/webm" />
              <source src="/assets/videos/forkies-sizzle-reel.mp4?v=4" type="video/mp4" />
            </video>

            {/* Subtle top & bottom film HUD */}
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B0908]/85 via-transparent to-[#0B0908]/35" />

            <div className="absolute top-4 right-5 left-5 flex items-center justify-between font-mono text-[10px] tracking-[0.18em] text-[#F5EFE6]/80 uppercase">
              <span className="inline-flex items-center gap-2 rounded-full bg-[#0B0908]/70 px-3 py-1 backdrop-blur-sm">
                <span className="h-1.5 w-1.5 rounded-full bg-[#E85D2A]" />
                <span>10:00 AM — 2:00 AM · BALAGTAS</span>
              </span>
              <span className="hidden rounded-full bg-[#0B0908]/70 px-3 py-1 backdrop-blur-sm sm:inline">
                12S SEAMLESS REEL · 30FPS
              </span>
            </div>

            {/* Bottom Controls + Active Dish Caption */}
            <div className="absolute right-5 bottom-5 left-5 flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="font-mono text-[10px] tracking-[0.18em] text-[#F2B84B] uppercase">
                  {REEL_CHAPTERS[activeChapter].label}
                </p>
                <p className="font-display text-2xl font-bold tracking-wide text-[#F5EFE6] uppercase sm:text-3xl">
                  {REEL_CHAPTERS[activeChapter].dish}
                </p>
              </div>

              <button
                type="button"
                onClick={togglePlay}
                aria-label={isPlaying ? 'Pause sizzle reel' : 'Play sizzle reel'}
                className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-[#F5EFE6]/25 bg-[#0B0908]/80 px-4 py-2 font-mono text-xs font-medium tracking-wider text-[#F5EFE6] uppercase backdrop-blur-md transition-all hover:border-[#E85D2A] hover:bg-[#E85D2A] hover:text-[#0B0908]"
              >
                {isPlaying ? (
                  <>
                    <Pause className="h-3.5 w-3.5" />
                    <span>Pause</span>
                  </>
                ) : (
                  <>
                    <Play className="h-3.5 w-3.5" />
                    <span>Play</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* 4-Chapter Interactive Timeline Bar */}
          <div className="grid grid-cols-2 border-t border-[#F5EFE6]/10 bg-[#14110F] sm:grid-cols-4">
            {REEL_CHAPTERS.map((chapter, idx) => {
              const isCurrent = activeChapter === idx;
              return (
                <button
                  key={chapter.label}
                  type="button"
                  onClick={() => jumpToChapter(idx)}
                  className={`relative cursor-pointer border-r border-b border-[#F5EFE6]/8 px-4 py-3.5 text-left transition-colors last:border-r-0 sm:border-b-0 ${
                    isCurrent ? 'bg-[#1D1815]' : 'hover:bg-[#181411]'
                  }`}
                >
                  {isCurrent && (
                    <span className="absolute inset-x-0 top-0 h-[2px] bg-[#E85D2A]" />
                  )}
                  <p
                    className={`font-mono text-[10px] tracking-[0.14em] uppercase ${
                      isCurrent ? 'font-semibold text-[#F2B84B]' : 'text-[#7D7369]'
                    }`}
                  >
                    {chapter.label}
                  </p>
                  <p className="mt-0.5 truncate text-xs font-medium text-[#F5EFE6]">
                    {chapter.dish}
                  </p>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
