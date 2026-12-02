import { useCallback, useEffect, useRef, useState } from "react";

// Storage serves the clips with `Cache-Control: no-cache`, so the browser
// re-downloads them on every play. We download each clip once into memory
// (blob URL) — ahead of time for upcoming cards — so play starts instantly.
const MAX_CACHED = 12;
const cache = new Map<string, Promise<string>>();

export function loadAudio(url: string): Promise<string> {
  const cached = cache.get(url);
  if (cached) return cached;

  const promise = fetch(url)
    .then((response) => {
      if (!response.ok) throw new Error(`audio ${response.status}`);
      return response.blob();
    })
    .then((blob) => URL.createObjectURL(blob))
    .catch(() => {
      cache.delete(url);
      return url; // fall back to streaming the original file
    });

  cache.set(url, promise);

  // Drop the oldest clips so memory stays bounded over a long session.
  while (cache.size > MAX_CACHED) {
    const [oldestUrl, oldest] = cache.entries().next().value as [string, Promise<string>];
    cache.delete(oldestUrl);
    oldest.then((src) => src.startsWith("blob:") && URL.revokeObjectURL(src));
  }

  return promise;
}

export function useCardAudio(url: string, upcomingUrls: string[]) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    const audio = new Audio();
    audio.preload = "auto";
    audio.onplaying = () => setIsPlaying(true);
    audio.onpause = () => setIsPlaying(false);
    audio.onended = () => setIsPlaying(false);
    audioRef.current = audio;

    let cancelled = false;
    loadAudio(url).then((src) => {
      if (!cancelled) audio.src = src;
    });

    return () => {
      cancelled = true;
      audio.pause();
      audio.removeAttribute("src");
      audioRef.current = null;
      setIsPlaying(false);
    };
  }, [url]);

  const upcomingKey = upcomingUrls.join("|");
  useEffect(() => {
    if (!upcomingKey) return;
    upcomingKey.split("|").forEach((upcoming) => loadAudio(upcoming));
  }, [upcomingKey]);

  const play = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    loadAudio(url).then((src) => {
      if (audioRef.current !== audio) return;
      if (audio.src !== src) audio.src = src;
      audio.currentTime = 0;
      audio.play().catch(() => setIsPlaying(false)); // autoplay may be blocked before any user tap
    });
  }, [url]);

  const stop = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.pause();
    audio.currentTime = 0;
  }, []);

  return { play, stop, isPlaying };
}
