export const WHATSAPP_MESSAGE = "Hi, I’ve read your letter. Thank you for giving me time. I’m ready to talk when you are. 💙";

export const WHATSAPP_URL = `https://wa.me/?text=${encodeURIComponent(WHATSAPP_MESSAGE)}`;

export const MUSIC_CONFIG = {
  src: "/music/perfect.mp3",
  title: "Perfect",
  artist: "Ed Sheeran",
};

export const VIDEO_CONFIG = {
  heading: "A song that reminds me of us",
  songTitle: "Alex Warren - Ordinary",
  artist: "Alex Warren",
  youtubeEmbedUrl: "https://www.youtube.com/embed/u2ah9tWTkmk?rel=0",
};

export const PHOTOPACK_POLAROIDS = [
  { src: "/photos/ken-naya-couple.jpg", alt: "Memory 1", position: "left-top" as const },
  { src: "/photos/ken-naya-couple.jpg", alt: "Memory 2", position: "left-bottom" as const },
  { src: "/photos/ken-naya-couple.jpg", alt: "Memory 3", position: "right-top" as const },
  { src: "/photos/ken-naya-couple.jpg", alt: "Memory 4", position: "right-bottom" as const },
];

export const PHOTOPACK_STRIPS = [
  [
    { src: "/photos/ken-naya-couple.jpg", alt: "Strip 1 photo 1" },
    { src: "/photos/ken-naya-couple.jpg", alt: "Strip 1 photo 2" },
    { src: "/photos/ken-naya-couple.jpg", alt: "Strip 1 photo 3" },
    { src: "/photos/ken-naya-couple.jpg", alt: "Strip 1 photo 4" },
  ],
  [
    { src: "/photos/ken-naya-couple.jpg", alt: "Strip 2 photo 1" },
    { src: "/photos/ken-naya-couple.jpg", alt: "Strip 2 photo 2" },
    { src: "/photos/ken-naya-couple.jpg", alt: "Strip 2 photo 3" },
    { src: "/photos/ken-naya-couple.jpg", alt: "Strip 2 photo 4" },
  ],
];

export function formatTime(seconds: number) {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
  const whole = Math.floor(seconds);
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, "0")}`;
}

type LetterAudio = Pick<HTMLAudioElement, "currentTime" | "volume" | "play">;

export function startLetterMusic(audio: LetterAudio) {
  audio.currentTime = 0;
  audio.volume = 0;
  return audio.play();
}

export function revealLetterMusic(audio: Pick<HTMLAudioElement, "volume">) {
  audio.volume = 0.65;
}
