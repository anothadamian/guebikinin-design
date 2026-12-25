"use client";

import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import {
  formatTime,
  MUSIC_CONFIG,
  PHOTOPACK_POLAROIDS,
  PHOTOPACK_STRIPS,
  revealLetterMusic,
  startLetterMusic,
  VIDEO_CONFIG,
} from "./experience-utils";

type Screen = "opening" | "envelope" | "time" | "question" | "gifts" | "letter" | "photopack" | "video";
type Curtain = "cover" | "reveal" | null;

const flowerPositions = Array.from({ length: 36 }, (_, index) => {
  const column = index % 6;
  const row = Math.floor(index / 6);
  return {
    left: `${column * 20}%`,
    top: `${row * 20}%`,
    delay: `${Math.hypot(column - 2.5, row - 2.5) * 28}ms`,
    rotate: `${(index * 71) % 360}deg`,
  };
});

const FLOWER_COVER_MS = 950;
const FLOWER_HOLD_MS = 2000;
const FLOWER_REVEAL_MS = 750;

function GiftBoxIcon() {
  return (
    <span className="gift-box" aria-hidden="true">
      <span className="gift-lid">
        <span className="gift-bow" />
      </span>
      <span className="gift-body">
        <span className="gift-ribbon-v" />
        <span className="gift-heart">♡</span>
      </span>
      <span className="gift-sparkle s1">✦</span>
      <span className="gift-sparkle s2">✧</span>
    </span>
  );
}

function FlowerCurtain({ phase }: { phase: Exclude<Curtain, null> }) {
  return (
    <div className={`flower-curtain ${phase}`} aria-hidden="true">
      <div className="curtain-wash" />
      {flowerPositions.map((flower, index) => (
        <span
          className="curtain-flower"
          key={index}
          style={{
            "--x": flower.left,
            "--y": flower.top,
            "--delay": flower.delay,
            "--rotate": flower.rotate,
          } as CSSProperties}
        />
      ))}
      <span className="curtain-heart">♡</span>
    </div>
  );
}

export default function Experience({ letter }: { letter: string }) {
  const [screen, setScreen] = useState<Screen>("opening");
  const [curtain, setCurtain] = useState<Curtain>(null);
  const [leavingFor, setLeavingFor] = useState<Screen | null>(null);
  const [noCount, setNoCount] = useState(0);
  const [letterProgress, setLetterProgress] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [audioNotice, setAudioNotice] = useState("");
  const [showMiniPlayer, setShowMiniPlayer] = useState(false);
  const [lightboxSrc, setLightboxSrc] = useState<string | null>(null);

  const audioRef = useRef<HTMLAudioElement>(null);
  const musicPlayerRef = useRef<HTMLDivElement>(null);
  const history = useRef<{ screen: Screen; scroll: number }[]>([]);
  const busy = useRef(false);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const pendingScroll = useRef(0);
  const pendingLetterMusic = useRef(false);

  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  useLayoutEffect(() => {
    window.scrollTo(0, pendingScroll.current);
  }, [screen]);

  useEffect(() => {
    if (screen !== "letter" || !pendingLetterMusic.current) return;
    pendingLetterMusic.current = false;
    const audio = audioRef.current;
    if (audio) revealLetterMusic(audio);
  }, [screen]);

  useEffect(() => {
    if (screen !== "letter") return;
    const update = () => {
      const total = document.documentElement.scrollHeight - window.innerHeight;
      setLetterProgress(total > 0 ? Math.min(100, (window.scrollY / total) * 100) : 100);
      setShowMiniPlayer((musicPlayerRef.current?.getBoundingClientRect().bottom ?? 0) < 0);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, [screen]);

  function change(next: Screen, back = false) {
    if (busy.current) return;
    let restoreScroll = 0;
    if (back) {
      const previous = history.current.pop();
      if (!previous) return;
      next = previous.screen;
      restoreScroll = previous.scroll;
    } else {
      history.current.push({ screen, scroll: window.scrollY });
    }
    if (next !== "letter") audioRef.current?.pause();
    busy.current = true;
    setLeavingFor(next);
    pendingScroll.current = restoreScroll;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setScreen(next);
      setLeavingFor(null);
      busy.current = false;
      return;
    }
    setCurtain("cover");
    timers.current.push(
      setTimeout(() => {
        setScreen(next);
        setCurtain("reveal");
        timers.current.push(
          setTimeout(() => {
            setCurtain(null);
            setLeavingFor(null);
            busy.current = false;
          }, FLOWER_REVEAL_MS)
        );
      }, FLOWER_COVER_MS + FLOWER_HOLD_MS)
    );
  }

  function playMusic() {
    const audio = audioRef.current;
    if (!audio) return;
    revealLetterMusic(audio);
    void audio.play().then(() => setAudioNotice("")).catch(() => setAudioNotice("Tap Play to listen to the song."));
  }

  function openGiftLetter() {
    if (busy.current) return;
    const audio = audioRef.current;
    if (audio) {
      pendingLetterMusic.current = true;
      void startLetterMusic(audio).then(() => setAudioNotice("")).catch(() => setAudioNotice("Tap Play to listen to the song."));
    }
    change("letter");
  }

  function openQuestion() {
    setNoCount(0);
    change("question");
  }

  const button = (label: string, next: Screen, className = "") => (
    <button className={`pill ${className}`} type="button" disabled={Boolean(curtain)} onClick={() => change(next)}>
      {label}
    </button>
  );

  const back = (label = "Back") => (
    <button className="pill back" type="button" disabled={Boolean(curtain)} onClick={() => change("opening", true)}>
      {label}
    </button>
  );

  const isGiantYes = noCount >= 3;
  const yesScaleStyle: CSSProperties = isGiantYes
    ? {}
    : {
        fontSize: `${15 + noCount * 5}px`,
        padding: `${12 + noCount * 6}px ${28 + noCount * 14}px`,
        minWidth: `${128 + noCount * 42}px`,
      };
  const noScaleStyle: CSSProperties = {
    fontSize: `${Math.max(11, 15 - noCount * 2)}px`,
    padding: `${Math.max(7, 12 - noCount * 2)}px ${Math.max(16, 28 - noCount * 5)}px`,
    opacity: Math.max(0.55, 1 - noCount * 0.15),
  };

  const leftPolaroids = PHOTOPACK_POLAROIDS.filter((p) => p.position.startsWith("left"));
  const rightPolaroids = PHOTOPACK_POLAROIDS.filter((p) => p.position.startsWith("right"));

  return (
    <main className="experience">
      <audio
        ref={audioRef}
        src={MUSIC_CONFIG.src}
        preload="metadata"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={() => setPlaying(false)}
        onTimeUpdate={(event) => setCurrentTime(event.currentTarget.currentTime)}
        onLoadedMetadata={(event) => setDuration(event.currentTarget.duration)}
        onError={() => {
          setPlaying(false);
          setAudioNotice("The song could not load. Please try Play again.");
        }}
      />
      <div className="ambient-petals" aria-hidden="true">
        {Array.from({ length: 7 }, (_, index) => (
          <span key={index} />
        ))}
      </div>

      {/* HALAMAN 1: Opening */}
      {screen === "opening" && (
        <section className="scene center opening" key="opening">
          <span className="tiny-star star-one" aria-hidden="true">✦</span>
          <span className="tiny-star star-two" aria-hidden="true">✦</span>
          <h1 className="script write">I&apos;m Sorry, Love...</h1>
          <p>A space to clear the air, share my heart, and bridge the gap between us</p>
          {button("Start", "envelope")}
        </section>
      )}

      {/* HALAMAN 2: Envelope */}
      {screen === "envelope" && (
        <section className="scene center envelope-scene" key="envelope">
          <button
            className={`envelope-art${leavingFor === "question" ? " opening" : ""}`}
            type="button"
            aria-label="Open the letter"
            onClick={openQuestion}
          >
            <span className="envelope-back" />
            <span className="envelope-letter" />
            <span className="envelope-front" />
            <span className="envelope-flap" />
            <span className="envelope-seal">♡</span>
          </button>
          <div className="choice-stack">
            <button className="pill" type="button" disabled={Boolean(curtain)} onClick={openQuestion}>
              Read
            </button>
            {button("I need more time", "time", "quiet-choice")}
          </div>
          {back()}
        </section>
      )}

      {/* HALAMAN 3: I need more time */}
      {screen === "time" && (
        <section className="scene center space-scene" key="time">
          <h1 className="script write">Take all the time you need to process, love</h1>
          <div className="space-row">
            <div className="space-copy">
              <p className="space-love">I Love You, Love!</p>
              <p className="space-sub">I respect your space. I&apos;m right here whenever you&apos;re ready.</p>
            </div>
            <div className="sticker-frame sticker-float">
              <img src="/gif/cry.webp" alt="Cute crying puppy" className="sticker-img" />
            </div>
          </div>
          {back()}
        </section>
      )}

      {/* HALAMAN 4: Question (YES grows when NO is pressed) */}
      {screen === "question" && (
        <section className={`scene center question-scene${isGiantYes ? " giant-mode" : ""}`} key="question">
          <div className={`sticker-frame ${isGiantYes ? "sticker-bounce" : "sticker-float"}`}>
            <img
              src={isGiantYes ? "/gif/shy2.webp" : "/gif/shy.gif"}
              alt={isGiantYes ? "Pleading cute cat" : "Shy cute character"}
              className="sticker-img"
            />
          </div>

          <h2 className="question-prompt">
            {isGiantYes ? "JUST PRESS YES ALREADY 😭 💙" : "Okay... are you still mad at me? 🥺"}
          </h2>

          <div className={`question-actions${isGiantYes ? " is-giant" : ""}`}>
            <button
              className={`pill yes-btn${isGiantYes ? " yes-giant" : ""}`}
              style={yesScaleStyle}
              type="button"
              disabled={Boolean(curtain)}
              onClick={() => change("gifts")}
            >
              YES
            </button>
            {!isGiantYes && (
              <button
                className="pill no-btn"
                style={noScaleStyle}
                type="button"
                disabled={Boolean(curtain)}
                onClick={() => setNoCount((prev) => prev + 1)}
              >
                NO
              </button>
            )}
          </div>

          <div className="question-back">{back()}</div>
        </section>
      )}

      {/* HALAMAN 5: 3 Gifts */}
      {screen === "gifts" && (
        <section className="scene center gifts-scene" key="gifts">
          <h1 className="gifts-heading">I knew you&apos;d say yes 💙</h1>
          <div className="sticker-frame sticker-bounce gifts-sticker">
            <img src="/gif/love.gif" alt="Happy loving cat" className="sticker-img" />
          </div>

          <div className="gift-grid">
            <button className="gift-card" type="button" disabled={Boolean(curtain)} onClick={openGiftLetter}>
              <GiftBoxIcon />
              <span className="gift-label">GIFT 1</span>
              <span className="gift-sub">Music &amp; Letter</span>
            </button>

            <button className="gift-card" type="button" disabled={Boolean(curtain)} onClick={() => change("photopack")}>
              <GiftBoxIcon />
              <span className="gift-label">GIFT 2</span>
              <span className="gift-sub">Photopack</span>
            </button>

            <button className="gift-card" type="button" disabled={Boolean(curtain)} onClick={() => change("video")}>
              <GiftBoxIcon />
              <span className="gift-label">GIFT 3</span>
              <span className="gift-sub">Our Song Video</span>
            </button>
          </div>

          {back()}
        </section>
      )}

      {/* HALAMAN 6: Gift 1 - Music & Text */}
      {screen === "letter" && (
        <section className="scene letter-scene" key="letter">
          <div className="read-progress" aria-hidden="true">
            <span style={{ width: `${letterProgress}%` }} />
          </div>
          <article className="letter-inner">
            <h1 className="script write">I&apos;m Sorry, Love...</h1>

            <div className="music-player" ref={musicPlayerRef} role="group" aria-label="Music player">
              <div className={`music-disc${playing ? " spinning" : ""}`} aria-hidden="true">
                <img src="/gif/disc-spinning.gif" alt="" className="disc-gif" />
              </div>
              <div className="music-details">
                <div className="music-title">
                  <strong>{MUSIC_CONFIG.title}</strong>
                  <span>{MUSIC_CONFIG.artist}</span>
                </div>
                <input
                  type="range"
                  aria-label={`Seek in ${MUSIC_CONFIG.title}`}
                  min="0"
                  max={duration || 0}
                  step="1"
                  value={Math.min(currentTime, duration || 0)}
                  disabled={!duration}
                  onChange={(event) => {
                    if (audioRef.current) audioRef.current.currentTime = Number(event.target.value);
                  }}
                  style={{ "--music-progress": `${duration ? (currentTime / duration) * 100 : 0}%` } as CSSProperties}
                />
                <div className="music-time">
                  <span>{formatTime(currentTime)}</span>
                  <span>{formatTime(duration)}</span>
                </div>
              </div>
              <button
                className="music-toggle"
                type="button"
                aria-label={playing ? "Pause music" : "Play music"}
                onClick={() => (playing ? audioRef.current?.pause() : playMusic())}
              >
                {playing ? "❚❚" : "▶"}
              </button>
              {audioNotice && (
                <p className="music-notice" role="status">
                  {audioNotice}
                </p>
              )}
            </div>

            <div className="letter-card-wrap">
              <div className="letter-sticker sticker-float" aria-hidden="true">
                <img src="/gif/love%202.gif" alt="" className="sticker-img" />
              </div>
              <p className="letter-intro">For you, my love.</p>
              <p className="letter-copy">{letter}</p>
            </div>

            <div className="letter-actions">{back("Back to Gifts")}</div>
          </article>
        </section>
      )}

      {/* HALAMAN 7: Gift 2 - Photopack */}
      {screen === "photopack" && (
        <section className="scene center photopack-scene" key="photopack">
          <div className="scrapbook-grid">
            {/* Left Polaroids */}
            <div className="scrapbook-col side-col">
              <div className="polaroid-stack">
                {leftPolaroids.map((photo, idx) => (
                  <button
                    key={idx}
                    type="button"
                    className={`polaroid ${idx === 0 ? "tilt-right" : "tilt-left overlap-up"}`}
                    onClick={() => setLightboxSrc(photo.src)}
                  >
                    <img src={photo.src} alt={photo.alt} />
                  </button>
                ))}
              </div>
              <p className="scrapbook-caption side-caption">memories with you</p>
            </div>

            {/* Center Photobooth Strips */}
            <div className="scrapbook-col center-col">
              <span className="scrapbook-sparkle sp1" aria-hidden="true">✦</span>
              <span className="scrapbook-sparkle sp2" aria-hidden="true">✧</span>
              <div className="strips-pair">
                {PHOTOPACK_STRIPS.map((strip, sIdx) => (
                  <div key={sIdx} className={`photostrip ${sIdx === 1 ? "strip-tilt" : ""}`}>
                    {strip.map((item, pIdx) => (
                      <button
                        key={pIdx}
                        type="button"
                        className="strip-frame"
                        onClick={() => setLightboxSrc(item.src)}
                      >
                        <img src={item.src} alt={item.alt} />
                      </button>
                    ))}
                  </div>
                ))}
              </div>
              <p className="scrapbook-caption main-caption">Captured memories</p>
            </div>

            {/* Right Polaroids */}
            <div className="scrapbook-col side-col">
              <span className="scrapbook-sparkle sp3" aria-hidden="true">✦</span>
              <div className="polaroid-stack">
                {rightPolaroids.map((photo, idx) => (
                  <button
                    key={idx}
                    type="button"
                    className={`polaroid ${idx === 0 ? "tilt-left" : "tilt-right"}`}
                    onClick={() => setLightboxSrc(photo.src)}
                  >
                    <img src={photo.src} alt={photo.alt} />
                  </button>
                ))}
              </div>
              <p className="scrapbook-caption side-caption">us. in frames</p>
            </div>
          </div>

          <div className="photopack-back">{back("Back to Gifts")}</div>
        </section>
      )}

      {/* HALAMAN 8: Gift 3 - Video */}
      {screen === "video" && (
        <section className="scene center video-scene" key="video">
          <div className="video-card">
            <div className="vinyl-panel">
              <div className="vinyl-wrap">
                <img src="/gif/disc-spinning.gif" alt="Spinning vinyl record" className="vinyl-gif" />
              </div>
              <div className="video-sticker sticker-float" aria-hidden="true">
                <img src="/gif/love%203.webp" alt="" className="sticker-img" />
              </div>
            </div>

            <div className="video-main">
              <h2 className="video-heading">{VIDEO_CONFIG.heading}</h2>
              <div className="youtube-frame">
                <iframe
                  src={VIDEO_CONFIG.youtubeEmbedUrl}
                  title={VIDEO_CONFIG.songTitle}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>
              <div className="media-bar" aria-label="Player decoration">
                <span className="media-icon" aria-hidden="true">♫</span>
                <div className="media-controls" aria-hidden="true">
                  <span>⏮</span>
                  <span className="media-play">▶</span>
                  <span>⏭</span>
                </div>
                <span className="media-icon" aria-hidden="true">♡</span>
                <div className="media-line" aria-hidden="true">
                  <span />
                </div>
              </div>
            </div>
          </div>

          <div className="video-back">{back("BACK")}</div>
        </section>
      )}

      {lightboxSrc && (
        <div className="photo-lightbox" role="dialog" aria-modal="true" onClick={() => setLightboxSrc(null)}>
          <div className="lightbox-inner" onClick={(e) => e.stopPropagation()}>
            <img src={lightboxSrc} alt="Memory preview" />
            <button type="button" className="pill back" onClick={() => setLightboxSrc(null)}>
              Close
            </button>
          </div>
        </div>
      )}

      {screen === "letter" && showMiniPlayer && (
        <button
          className="music-float"
          type="button"
          aria-label={playing ? `Pause ${MUSIC_CONFIG.title}` : `Play ${MUSIC_CONFIG.title}`}
          title={playing ? `Pause ${MUSIC_CONFIG.title}` : `Play ${MUSIC_CONFIG.title}`}
          onClick={() => (playing ? audioRef.current?.pause() : playMusic())}
        >
          <span aria-hidden="true">♫</span>
          <span aria-hidden="true">{playing ? "❚❚" : "▶"}</span>
        </button>
      )}

      {curtain && <FlowerCurtain phase={curtain} />}
    </main>
  );
}
