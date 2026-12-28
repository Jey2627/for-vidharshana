import { useCallback, useEffect, useRef, useState } from 'react';

const STORAGE_KEYS = {
  volume: 'vidharshana_music_volume',
  muted: 'vidharshana_music_muted',
  shouldPlay: 'vidharshana_music_should_play',
};

const DEFAULT_TRACK_ID = 'default';

function clamp01(val) {
  if (!Number.isFinite(val)) return 0;
  return Math.max(0, Math.min(1, val));
}

function readStoredNumber(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    if (raw === null) return fallback;
    const parsed = Number(raw);
    return Number.isFinite(parsed) ? clamp01(parsed) : fallback;
  } catch {
    return fallback;
  }
}

function readStoredBool(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    if (raw === null) return fallback;
    return raw === 'true';
  } catch {
    return fallback;
  }
}

function writeStorage(key, value) {
  try {
    window.localStorage.setItem(key, String(value));
  } catch {
    // Ignore storage quota/private mode errors
  }
}

/**
 * Unified single-controller background music manager supporting:
 * - Optional global default soundtrack
 * - Dedicated chapter tracks (e.g. Chapter 01 seamless looping with fade-in/fade-out)
 * - Autoplay fallback on first user interaction, mute/volume sync, and duplicate prevention
 */
export function useBackgroundMusic({
  src = '',
  trackTitle = 'Midnight Waltz',
  defaultVolume = 0.6,
  fadeDurationMs = 1200,
} = {}) {
  const [volume, setVolumeState] = useState(() => readStoredNumber(STORAGE_KEYS.volume, defaultVolume));
  const [isMuted, setIsMutedState] = useState(() => readStoredBool(STORAGE_KEYS.muted, false));
  const [isPlaying, setIsPlaying] = useState(false);
  const [hasInteracted, setHasInteracted] = useState(false);
  const [activeTrackId, setActiveTrackId] = useState(DEFAULT_TRACK_ID);
  const [activeTrackTitle, setActiveTrackTitle] = useState(trackTitle);
  const [trackReadyMap, setTrackReadyMap] = useState(() => ({
    [DEFAULT_TRACK_ID]: Boolean(src),
  }));

  const poolRef = useRef(new Map()); // trackId -> { audio, src, config, errored, fadeFrame, cleanup }
  const activeTrackIdRef = useRef(DEFAULT_TRACK_ID);
  const activeConfigMapRef = useRef(
    new Map([
      [
        DEFAULT_TRACK_ID,
        {
          id: DEFAULT_TRACK_ID,
          src,
          trackTitle,
          fadeInMs: fadeDurationMs,
          fadeOutMs: Math.min(900, fadeDurationMs),
          volumeMultiplier: 1,
        },
      ],
    ]),
  );
  const isPlayingRef = useRef(false);
  const hasInteractedRef = useRef(false);
  const volumeRef = useRef(volume);
  const isMutedRef = useRef(isMuted);
  const chapterUserPausedRef = useRef(false);
  const pendingAutoplayTrackRef = useRef(null);

  const getTargetVolume = useCallback((trackId = activeTrackIdRef.current) => {
    if (isMutedRef.current) return 0;
    const cfg = activeConfigMapRef.current.get(trackId);
    const multiplier = cfg?.volumeMultiplier ?? 1;
    return clamp01(volumeRef.current * multiplier);
  }, []);

  const cancelTrackFade = useCallback((entry) => {
    if (entry && entry.fadeFrame !== null) {
      window.cancelAnimationFrame(entry.fadeFrame);
      entry.fadeFrame = null;
    }
  }, []);

  const animateTrackVolume = useCallback(
    (entry, fromVol, toVol, durationMs, onComplete) => {
      cancelTrackFade(entry);
      const audio = entry?.audio;
      if (!audio) {
        onComplete?.();
        return;
      }

      const startTime = performance.now();
      const safeDuration = Math.max(100, durationMs);

      const step = (now) => {
        const progress = Math.min(1, (now - startTime) / safeDuration);
        const eased = 0.5 * (1 - Math.cos(Math.PI * progress));
        audio.volume = clamp01(fromVol + (toVol - fromVol) * eased);

        if (progress < 1) {
          entry.fadeFrame = window.requestAnimationFrame(step);
        } else {
          entry.fadeFrame = null;
          onComplete?.();
        }
      };

      entry.fadeFrame = window.requestAnimationFrame(step);
    },
    [cancelTrackFade],
  );

  const ensureTrackEntry = useCallback(
    (config) => {
      const id = config.id;
      activeConfigMapRef.current.set(id, config);

      if (!config.src) {
        return null;
      }

      const existing = poolRef.current.get(id);
      if (existing && existing.src === config.src) {
        existing.config = config;
        return existing;
      }

      if (existing) {
        cancelTrackFade(existing);
        existing.cleanup();
        existing.audio.pause();
        existing.audio.src = '';
        poolRef.current.delete(id);
      }

      const audio = new Audio(config.src);
      audio.loop = true;
      audio.preload = 'metadata';
      audio.volume = 0;

      const entry = {
        id,
        src: config.src,
        audio,
        config,
        errored: false,
        fadeFrame: null,
        cleanup: () => {},
      };

      const handleCanPlay = () => {
        entry.errored = false;
        setTrackReadyMap((prev) => (prev[id] === true ? prev : { ...prev, [id]: true }));
      };

      const handleError = () => {
        entry.errored = true;
        cancelTrackFade(entry);
        setTrackReadyMap((prev) => (prev[id] === false ? prev : { ...prev, [id]: false }));
        if (activeTrackIdRef.current === id) {
          isPlayingRef.current = false;
          setIsPlaying(false);
        }
      };

      // Reliable seamless loop fallback alongside native HTMLAudioElement.loop
      const handleEnded = () => {
        if (
          activeTrackIdRef.current === id &&
          isPlayingRef.current &&
          !chapterUserPausedRef.current &&
          !entry.errored
        ) {
          try {
            audio.currentTime = 0;
          } catch {
            // Ignore seek errors on unbuffered streams
          }
          const replayPromise = audio.play();
          if (replayPromise && typeof replayPromise.catch === 'function') {
            replayPromise.catch(() => {});
          }
        }
      };

      audio.addEventListener('canplay', handleCanPlay);
      audio.addEventListener('error', handleError);
      audio.addEventListener('ended', handleEnded);

      entry.cleanup = () => {
        audio.removeEventListener('canplay', handleCanPlay);
        audio.removeEventListener('error', handleError);
        audio.removeEventListener('ended', handleEnded);
      };

      poolRef.current.set(id, entry);
      setTrackReadyMap((prev) => ({ ...prev, [id]: true }));
      return entry;
    },
    [cancelTrackFade],
  );

  // Register default track config on mount/change and clean up all pooled audio on unmount
  useEffect(() => {
    const defaultCfg = {
      id: DEFAULT_TRACK_ID,
      src,
      trackTitle,
      fadeInMs: fadeDurationMs,
      fadeOutMs: Math.min(900, fadeDurationMs),
      volumeMultiplier: 1,
    };
    activeConfigMapRef.current.set(DEFAULT_TRACK_ID, defaultCfg);
    if (src) {
      ensureTrackEntry(defaultCfg);
    }
  }, [ensureTrackEntry, fadeDurationMs, src, trackTitle]);

  useEffect(() => {
    const pool = poolRef.current;
    return () => {
      pool.forEach((entry) => {
        cancelTrackFade(entry);
        entry.cleanup();
        entry.audio.pause();
        entry.audio.src = '';
      });
      pool.clear();
    };
  }, [cancelTrackFade]);

  const stopOtherTracks = useCallback(
    (keepId) => {
      poolRef.current.forEach((entry, id) => {
        if (id !== keepId) {
          cancelTrackFade(entry);
          entry.audio.pause();
          entry.audio.volume = 0;
        }
      });
    },
    [cancelTrackFade],
  );

  const playEntryWithFadeIn = useCallback(
    async (entry, { resetPosition = false, fadeInMs } = {}) => {
      if (!entry || entry.errored) return false;
      const audio = entry.audio;

      stopOtherTracks(entry.id);
      cancelTrackFade(entry);
      audio.loop = true;

      if (resetPosition) {
        try {
          audio.currentTime = 0;
        } catch {
          // Ignore seek errors before metadata loads
        }
      }

      audio.volume = 0;

      try {
        const playPromise = audio.play();
        if (playPromise && typeof playPromise.then === 'function') {
          await playPromise;
        }
        // Verify this track is still active after async play resolves (avoid race on quick exit)
        if (activeTrackIdRef.current !== entry.id || chapterUserPausedRef.current) {
          audio.pause();
          return false;
        }
        const duration = fadeInMs ?? entry.config.fadeInMs ?? fadeDurationMs;
        animateTrackVolume(entry, 0, getTargetVolume(entry.id), duration);
        return true;
      } catch {
        // Blocked by browser autoplay policy — queue resume on first permitted user gesture
        pendingAutoplayTrackRef.current = entry.config;
        return false;
      }
    },
    [animateTrackVolume, cancelTrackFade, fadeDurationMs, getTargetVolume, stopOtherTracks],
  );

  // Unlock pending chapter playback on first permitted user interaction if browser blocked initial scroll-play
  useEffect(() => {
    const resumePending = () => {
      hasInteractedRef.current = true;
      setHasInteracted(true);
      const pendingCfg = pendingAutoplayTrackRef.current;
      if (!pendingCfg || activeTrackIdRef.current !== pendingCfg.id || chapterUserPausedRef.current) {
        return;
      }
      pendingAutoplayTrackRef.current = null;
      const entry = ensureTrackEntry(pendingCfg);
      if (!entry) return;
      isPlayingRef.current = true;
      setIsPlaying(true);
      void playEntryWithFadeIn(entry, { resetPosition: false });
    };

    window.addEventListener('pointerdown', resumePending, { passive: true });
    window.addEventListener('keydown', resumePending, { passive: true });

    return () => {
      window.removeEventListener('pointerdown', resumePending);
      window.removeEventListener('keydown', resumePending);
    };
  }, [ensureTrackEntry, playEntryWithFadeIn]);

  const fadeInPlay = useCallback(async () => {
    hasInteractedRef.current = true;
    setHasInteracted(true);
    chapterUserPausedRef.current = false;

    const currentId = activeTrackIdRef.current;
    const cfg = activeConfigMapRef.current.get(currentId);
    if (!cfg) return;

    const entry = ensureTrackEntry(cfg);

    if (currentId === DEFAULT_TRACK_ID) {
      if (isPlayingRef.current && entry && !entry.audio.paused) return;
      isPlayingRef.current = true;
      setIsPlaying(true);
      writeStorage(STORAGE_KEYS.shouldPlay, true);
      if (entry) {
        await playEntryWithFadeIn(entry, { resetPosition: false });
      }
      return;
    }

    if (entry && !entry.audio.paused && isPlayingRef.current) return;
    isPlayingRef.current = true;
    setIsPlaying(true);
    if (entry) {
      await playEntryWithFadeIn(entry, { resetPosition: false });
    }
  }, [ensureTrackEntry, playEntryWithFadeIn]);

  const fadeOutPause = useCallback(() => {
    const currentId = activeTrackIdRef.current;
    chapterUserPausedRef.current = true;
    pendingAutoplayTrackRef.current = null;
    isPlayingRef.current = false;
    setIsPlaying(false);

    if (currentId === DEFAULT_TRACK_ID) {
      writeStorage(STORAGE_KEYS.shouldPlay, false);
    }

    const entry = poolRef.current.get(currentId);
    if (!entry) return;

    const currentVol = entry.audio.volume;
    animateTrackVolume(entry, currentVol, 0, Math.min(800, fadeDurationMs), () => {
      entry.audio.pause();
    });
  }, [animateTrackVolume, fadeDurationMs]);

  const startOnInteraction = useCallback(async () => {
    if (hasInteractedRef.current) return;
    hasInteractedRef.current = true;
    setHasInteracted(true);

    if (activeTrackIdRef.current === DEFAULT_TRACK_ID) {
      const shouldResume = readStoredBool(STORAGE_KEYS.shouldPlay, true);
      if (shouldResume) {
        await fadeInPlay();
      }
      return;
    }

    if (pendingAutoplayTrackRef.current) {
      const cfg = pendingAutoplayTrackRef.current;
      pendingAutoplayTrackRef.current = null;
      const entry = ensureTrackEntry(cfg);
      if (entry) {
        isPlayingRef.current = true;
        setIsPlaying(true);
        await playEntryWithFadeIn(entry, { resetPosition: false });
      }
    }
  }, [ensureTrackEntry, fadeInPlay, playEntryWithFadeIn]);

  /**
   * Enter a dedicated chapter track (e.g. Chapter 01 – Little Vidhu).
   * Prevents duplicate instances, starts cleanly from 0:00 with looping enabled,
   * and smoothly fades in over 2–3s.
   */
  const enterChapterTrack = useCallback(
    async (trackConfig) => {
      if (!trackConfig?.id) return;

      const entry = ensureTrackEntry(trackConfig);
      const isSameActive = activeTrackIdRef.current === trackConfig.id;

      // Guard against duplicate playback if already active & playing cleanly,
      // or if a continuous track was manually paused by the user.
      if (isSameActive && isPlayingRef.current && entry && !entry.audio.paused) {
        return;
      }
      if (isSameActive && trackConfig.continuous && chapterUserPausedRef.current) {
        return;
      }

      activeTrackIdRef.current = trackConfig.id;
      setActiveTrackId(trackConfig.id);
      setActiveTrackTitle(trackConfig.trackTitle || trackTitle);
      chapterUserPausedRef.current = false;

      if (!entry || entry.errored) {
        isPlayingRef.current = false;
        setIsPlaying(false);
        return;
      }

      isPlayingRef.current = true;
      setIsPlaying(true);

      // If another track is currently playing or fading out, fade it cleanly down to 0 and pause
      // before starting the next track so multiple songs never play simultaneously.
      const activeOthers = [];
      poolRef.current.forEach((otherEntry, otherId) => {
        if (otherId !== entry.id && !otherEntry.audio.paused) {
          activeOthers.push(otherEntry);
        }
      });

      if (activeOthers.length > 0) {
        if (entry.audio.readyState === 0 && typeof entry.audio.load === 'function') {
          try {
            entry.audio.load();
          } catch {
            // Ignore preload errors
          }
        }
        const leadOut = activeOthers[0];
        activeOthers.slice(1).forEach((extra) => {
          cancelTrackFade(extra);
          extra.audio.pause();
          extra.audio.volume = 0;
        });
        const fromVol = leadOut.audio.volume;
        const switchFadeMs = Math.min(600, leadOut.config.fadeOutMs ?? 600);
        animateTrackVolume(leadOut, fromVol, 0, switchFadeMs, () => {
          leadOut.audio.pause();
          try {
            leadOut.audio.currentTime = 0;
          } catch {
            // Ignore seek errors on unloaded media
          }
          if (activeTrackIdRef.current === entry.id && !chapterUserPausedRef.current) {
            void playEntryWithFadeIn(entry, {
              resetPosition: true,
              fadeInMs: trackConfig.fadeInMs ?? 2500,
            });
          }
        });
        return;
      }

      await playEntryWithFadeIn(entry, {
        resetPosition: true,
        fadeInMs: trackConfig.fadeInMs ?? 2500,
      });
    },
    [animateTrackVolume, cancelTrackFade, ensureTrackEntry, playEntryWithFadeIn, trackTitle],
  );

  /**
   * Exit a dedicated chapter track cleanly: smoothly fade out, pause playback,
   * reset position to 0:00, and restore idle/default track state so it never
   * continues playing into the next chapter.
   */
  const exitChapterTrack = useCallback(
    (chapterId) => {
      if (!chapterId) return;

      if (pendingAutoplayTrackRef.current?.id === chapterId) {
        pendingAutoplayTrackRef.current = null;
      }

      if (activeTrackIdRef.current === chapterId) {
        activeTrackIdRef.current = DEFAULT_TRACK_ID;
        setActiveTrackId(DEFAULT_TRACK_ID);
        setActiveTrackTitle(trackTitle);
        chapterUserPausedRef.current = false;
      }

      const entry = poolRef.current.get(chapterId);
      if (entry) {
        const audio = entry.audio;
        const fromVol = audio.volume;
        const fadeOutMs = entry.config.fadeOutMs ?? 1400;

        animateTrackVolume(entry, fromVol, 0, fadeOutMs, () => {
          audio.pause();
          try {
            audio.currentTime = 0;
          } catch {
            // Ignore seek errors on unloaded media
          }
        });
      }

      // Restore default track playing state only if default track has audio & should play
      const defaultEntry = poolRef.current.get(DEFAULT_TRACK_ID);
      if (defaultEntry && !defaultEntry.errored && readStoredBool(STORAGE_KEYS.shouldPlay, false)) {
        isPlayingRef.current = true;
        setIsPlaying(true);
        void playEntryWithFadeIn(defaultEntry, { resetPosition: false });
      } else {
        isPlayingRef.current = false;
        setIsPlaying(false);
      }
    },
    [animateTrackVolume, playEntryWithFadeIn, trackTitle],
  );

  const togglePlay = useCallback(async () => {
    hasInteractedRef.current = true;
    setHasInteracted(true);
    if (isPlayingRef.current) {
      fadeOutPause();
    } else {
      await fadeInPlay();
    }
  }, [fadeInPlay, fadeOutPause]);

  const setVolume = useCallback(
    (nextVolume) => {
      const clamped = clamp01(nextVolume);
      volumeRef.current = clamped;
      setVolumeState(clamped);
      writeStorage(STORAGE_KEYS.volume, clamped);

      if (clamped > 0 && isMutedRef.current) {
        isMutedRef.current = false;
        setIsMutedState(false);
        writeStorage(STORAGE_KEYS.muted, false);
      }

      const activeEntry = poolRef.current.get(activeTrackIdRef.current);
      if (activeEntry && isPlayingRef.current) {
        cancelTrackFade(activeEntry);
        activeEntry.audio.volume = getTargetVolume(activeTrackIdRef.current);
      }
    },
    [cancelTrackFade, getTargetVolume],
  );

  const toggleMute = useCallback(() => {
    const nextMuted = !isMutedRef.current;
    isMutedRef.current = nextMuted;
    setIsMutedState(nextMuted);
    writeStorage(STORAGE_KEYS.muted, nextMuted);

    const activeEntry = poolRef.current.get(activeTrackIdRef.current);
    if (activeEntry && isPlayingRef.current) {
      cancelTrackFade(activeEntry);
      activeEntry.audio.volume = getTargetVolume(activeTrackIdRef.current);
    }
  }, [cancelTrackFade, getTargetVolume]);

  const effectiveHasTrack = Boolean(trackReadyMap[activeTrackId]);

  return {
    isPlaying,
    isMuted,
    volume,
    hasTrack: effectiveHasTrack,
    hasInteracted,
    activeTrackId,
    activeTrackTitle,
    startOnInteraction,
    enterChapterTrack,
    exitChapterTrack,
    togglePlay,
    setVolume,
    toggleMute,
  };
}
