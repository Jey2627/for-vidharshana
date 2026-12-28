import { motion } from 'framer-motion';
import { Music, Pause, Play, Volume2, VolumeX } from 'lucide-react';

export function MusicPlayer({ music, trackTitle }) {
  const {
    isPlaying,
    isMuted,
    volume,
    hasTrack,
    activeTrackTitle,
    togglePlay,
    setVolume,
    toggleMute,
  } = music;

  const resolvedTitle = activeTrackTitle || trackTitle;

  const statusLabel = !hasTrack
    ? isPlaying
      ? 'Ready · Add soundtrack to assets/audio'
      : 'Soundtrack slot ready'
    : isPlaying
      ? 'Playing'
      : 'Paused';

  return (
    <motion.aside
      className="music-player"
      aria-label="Background music controller"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7, delay: 0.6, ease: [0.22, 1, 0.36, 1] }}
    >
      <button
        type="button"
        className="music-toggle-btn"
        onClick={() => void togglePlay()}
        aria-label={isPlaying ? 'Pause music' : 'Play music'}
        aria-pressed={isPlaying}
      >
        {isPlaying ? <Pause size={15} aria-hidden="true" /> : <Play size={15} aria-hidden="true" />}
      </button>

      <div className="music-info">
        <div className="music-title-line">
          <Music size={12} className="music-icon" aria-hidden="true" />
          <span className="music-title">{resolvedTitle}</span>
          <span className={`eq-bars ${isPlaying ? '' : 'is-paused'}`} aria-hidden="true">
            <span />
            <span />
            <span />
          </span>
        </div>
        <span className="music-status">{statusLabel}</span>
      </div>

      <div className="music-volume-controls">
        <button
          type="button"
          className="music-mute-btn"
          onClick={toggleMute}
          aria-label={isMuted || volume === 0 ? 'Unmute music' : 'Mute music'}
          aria-pressed={isMuted}
        >
          {isMuted || volume === 0 ? (
            <VolumeX size={15} aria-hidden="true" />
          ) : (
            <Volume2 size={15} aria-hidden="true" />
          )}
        </button>

        <label htmlFor="cinema-volume-slider" className="sr-only">
          Music volume
        </label>
        <input
          id="cinema-volume-slider"
          type="range"
          min="0"
          max="1"
          step="0.02"
          value={isMuted ? 0 : volume}
          onChange={(e) => setVolume(Number(e.target.value))}
          className="music-slider"
          aria-label="Music volume"
        />
      </div>
    </motion.aside>
  );
}
