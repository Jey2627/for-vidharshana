import { useCallback, useEffect, useMemo, useRef } from 'react';
import { MotionConfig } from 'framer-motion';
import { MusicPlayer } from './components/MusicPlayer';
import { siteContent } from './data/content';
import { useBackgroundMusic } from './hooks/useBackgroundMusic';
import { BirthdayFinaleSection } from './sections/BirthdayFinaleSection';
import { ChildhoodRewindSection } from './sections/ChildhoodRewindSection';
import { OpeningSection } from './sections/OpeningSection';
import { OurCubicMomentSection } from './sections/OurCubicMomentSection';
import { OurStorySection } from './sections/OurStorySection';
import { SurpriseSection } from './sections/SurpriseSection';
import { TheWayISeeYouSection } from './sections/TheWayISeeYouSection';

export function App() {
  const music = useBackgroundMusic({
    src: siteContent.music.src,
    trackTitle: siteContent.music.trackTitle,
    defaultVolume: siteContent.music.defaultVolume,
    fadeDurationMs: siteContent.music.fadeDurationMs,
  });

  const visibleChaptersRef = useRef(new Set());
  const enteringUntilMapRef = useRef(new Map());
  const { enterChapterTrack, exitChapterTrack, startOnInteraction } = music;

  const chapterMusicMap = useMemo(
    () =>
      new Map([
        ['little-vidhu', siteContent.childhoodRewind.music],
        ['the-way-i-see-you', siteContent.theWayISeeYou.music],
        ['our-story', siteContent.ourStory.music],
        ['our-cubic-moment', siteContent.ourCubicMoment.music],
        ['birthday-finale', siteContent.ourCubicMoment.music],
      ]),
    [],
  );

  const leaveChapter = useCallback(
    (trackId) => {
      enteringUntilMapRef.current.delete(trackId);
      if (visibleChaptersRef.current.has(trackId)) {
        visibleChaptersRef.current.delete(trackId);
        exitChapterTrack(trackId);
      }
    },
    [exitChapterTrack],
  );

  const activateChapter = useCallback(
    (sectionId) => {
      const cfg = chapterMusicMap.get(sectionId);
      if (!cfg) return;

      Array.from(visibleChaptersRef.current).forEach((otherId) => {
        if (otherId !== cfg.id) {
          leaveChapter(otherId);
        }
      });

      enteringUntilMapRef.current.set(cfg.id, performance.now() + 1400);
      visibleChaptersRef.current.add(cfg.id);
      void enterChapterTrack(cfg);
    },
    [chapterMusicMap, enterChapterTrack, leaveChapter],
  );

  useEffect(() => {
    if (typeof window.IntersectionObserver !== 'function') {
      return undefined;
    }

    const elementToConfig = new Map();
    chapterMusicMap.forEach((cfg, sectionId) => {
      const el = document.getElementById(sectionId);
      if (el) {
        elementToConfig.set(el, cfg);
      }
    });

    if (elementToConfig.size === 0) {
      return undefined;
    }

    const observer = new window.IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const cfg = elementToConfig.get(entry.target);
          if (!cfg) return;

          if (entry.isIntersecting && entry.intersectionRatio >= 0.2) {
            enteringUntilMapRef.current.delete(cfg.id);
            if (!visibleChaptersRef.current.has(cfg.id)) {
              Array.from(visibleChaptersRef.current).forEach((otherId) => {
                if (otherId !== cfg.id) {
                  visibleChaptersRef.current.delete(otherId);
                }
              });
              visibleChaptersRef.current.add(cfg.id);
              void enterChapterTrack(cfg);
            }
          } else if (
            !cfg.continuous &&
            !entry.isIntersecting &&
            visibleChaptersRef.current.has(cfg.id) &&
            performance.now() >= (enteringUntilMapRef.current.get(cfg.id) ?? 0)
          ) {
            visibleChaptersRef.current.delete(cfg.id);
            exitChapterTrack(cfg.id);
          }
        });
      },
      { threshold: [0, 0.2] },
    );

    elementToConfig.forEach((_cfg, el) => observer.observe(el));
    return () => observer.disconnect();
  }, [chapterMusicMap, enterChapterTrack, exitChapterTrack]);

  const scrollToSection = (sectionId) => {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleOpenSurprise = () => {
    void startOnInteraction();
    scrollToSection('envelope-reveal');
  };

  const handleLetsBegin = () => {
    activateChapter('little-vidhu');
    scrollToSection('little-vidhu');
  };

  const handleContinueToStory = () => {
    activateChapter('our-story');
    scrollToSection('our-story');
  };

  const handleContinueToCubicMoment = () => {
    activateChapter('our-cubic-moment');
    scrollToSection('our-cubic-moment');
  };

  const handleContinueToWay = () => {
    activateChapter('the-way-i-see-you');
    scrollToSection('the-way-i-see-you');
  };

  const handleContinueToFinale = () => {
    scrollToSection('birthday-finale');
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="cinema-shell">
        <div className="film-grain" aria-hidden="true" />

        <main>
          {/* 1. OPENING – MIDNIGHT LUXURY */}
          <OpeningSection
            content={siteContent.opening}
            onOpenSurprise={handleOpenSurprise}
          />

          <SurpriseSection
            envelopeContent={siteContent.envelope}
            onLetsBegin={handleLetsBegin}
          />

          {/* CHAPTER 01 – LITTLE VIDHU */}
          <ChildhoodRewindSection
            content={siteContent.childhoodRewind}
            onContinueToStory={handleContinueToWay}
          />

          {/* CHAPTER 02 – THE WAY I SEE YOU */}
          <TheWayISeeYouSection
            content={siteContent.theWayISeeYou}
            onContinueToFinale={handleContinueToStory}
          />

          {/* CHAPTER 03 – OUR STORY */}
          <OurStorySection
            content={siteContent.ourStory}
            onContinueToLetter={handleContinueToCubicMoment}
          />

          {/* OUR CUBIC MOMENT */}
          <OurCubicMomentSection
            content={siteContent.ourCubicMoment}
            onContinueToFinale={handleContinueToFinale}
          />

          {/* 6. BIRTHDAY FINALE – DREAMY NIGHT */}
          <BirthdayFinaleSection content={siteContent.birthdayFinale} />
        </main>

        <MusicPlayer music={music} trackTitle={siteContent.music.trackTitle} />
      </div>
    </MotionConfig>
  );
}

export default App;
