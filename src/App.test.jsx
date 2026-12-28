import { act, fireEvent, render, renderHook, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import App from './App';
import { siteContent } from './data/content';
import { useBackgroundMusic } from './hooks/useBackgroundMusic';
import { OurCubicMomentSection } from './sections/OurCubicMomentSection';
import { OurStorySection } from './sections/OurStorySection';
import { TheWayISeeYouSection } from './sections/TheWayISeeYouSection';

describe('For Vidharshana — Full Experience & The Way I See You', () => {
  it('verifies Opening, Envelope, Little Vidhu Rewind, Our Story, Love Letter, and Birthday Finale with zero console errors', async () => {
    const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

    render(<App />);

    // 1. Opening – Midnight Luxury
    expect(screen.getByText(siteContent.opening.label)).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: siteContent.opening.heading })).toBeInTheDocument();
    expect(screen.getByText(siteContent.opening.name)).toBeInTheDocument();

    expect(screen.getByRole('button', { name: /Play music/i })).toHaveAttribute('aria-pressed', 'false');

    fireEvent.click(screen.getByRole('button', { name: /Open Your Surprise/i }));
    expect(await screen.findByRole('button', { name: /Pause music/i })).toHaveAttribute(
      'aria-pressed',
      'true',
    );

    const slider = screen.getByLabelText('Music volume');
    fireEvent.change(slider, { target: { value: '0.45' } });
    expect(slider.value).toBe('0.45');

    // Envelope Reveal
    fireEvent.click(screen.getByRole('button', { name: /Open burgundy birthday envelope/i }));
    expect(
      await screen.findByRole('heading', { name: siteContent.envelope.cardHeading }, { timeout: 4000 }),
    ).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Let's Begin/i }));

    // Chapter 01 song activates in single music controller
    expect(screen.getByText('Vaa Vaa En Devathaye')).toBeInTheDocument();
    expect(screen.getByText('Playing')).toBeInTheDocument();

    // 2. Little Vidhu – Warm Vintage
    expect(screen.getByText(siteContent.childhoodRewind.eyebrow)).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: siteContent.childhoodRewind.title }),
    ).toBeInTheDocument();

    const photo1Img = screen.getByAltText(siteContent.childhoodRewind.photos[0].alt);
    expect(photo1Img).toHaveAttribute('src', '/memories/childhood/childhood-01.webp');
    expect(photo1Img).toHaveAttribute('width', '461');
    expect(photo1Img).toHaveAttribute('height', '1024');
    expect(
      await screen.findByText(
        'Hii Vidhu... enna thookama? Seri kanna thodachitu paaru, rewind polam.',
        {},
        { timeout: 14000 },
      ),
    ).toBeInTheDocument();
    fireEvent.click(await screen.findByRole('button', { name: /^CONTINUE$/ }, { timeout: 2500 }));

    const photo2Img = await screen.findByAltText(
      siteContent.childhoodRewind.photos[1].alt,
      {},
      { timeout: 3000 },
    );
    expect(photo2Img).toHaveAttribute('src', '/memories/childhood/childhood-02.webp');
    expect(photo2Img).toHaveAttribute('width', '1024');
    expect(photo2Img).toHaveAttribute('height', '1024');
    expect(
      await screen.findByText('Hmm... athu sonna kekkanum.', {}, { timeout: 12000 }),
    ).toBeInTheDocument();
    expect(
      await screen.findByText('Antha bayam irukattum.', {}, { timeout: 6000 }),
    ).toBeInTheDocument();
    fireEvent.click(await screen.findByRole('button', { name: /^CONTINUE$/ }, { timeout: 4000 }));

    const photo3Img = await screen.findByAltText(
      siteContent.childhoodRewind.photos[2].alt,
      {},
      { timeout: 4000 },
    );
    expect(photo3Img).toHaveAttribute('src', '/memories/childhood/childhood-03.webp');
    expect(photo3Img).toHaveAttribute('width', '616');
    expect(photo3Img).toHaveAttribute('height', '1024');
    expect(
      await screen.findByText('Good girl! Come, lets seeee...', {}, { timeout: 12000 }),
    ).toBeInTheDocument();
    fireEvent.click(await screen.findByRole('button', { name: /^CONTINUE$/ }, { timeout: 4000 }));

    expect(await screen.findByText('Ready, Vidhu?', {}, { timeout: 3000 })).toBeInTheDocument();
    expect(
      await screen.findByText("Let's rewind your story...", {}, { timeout: 3500 }),
    ).toBeInTheDocument();
    expect(screen.getByText('PROLOGUE')).toBeInTheDocument();
    expect(screen.getByText('NEXT · CHAPTER 02')).toBeInTheDocument();

    // Assert strict DOM chapter order: Chapter 01 -> Chapter 02 -> Chapter 03 -> Chapter 04
    const ch1El = document.getElementById('little-vidhu');
    const ch2El = document.getElementById('the-way-i-see-you');
    const ch3El = document.getElementById('our-story');
    const ch4El = document.getElementById('our-cubic-moment');
    expect(Boolean(ch1El && ch2El && ch3El && ch4El)).toBe(true);
    expect(
      Boolean(ch1El.compareDocumentPosition(ch2El) & Node.DOCUMENT_POSITION_FOLLOWING),
    ).toBe(true);
    expect(
      Boolean(ch2El.compareDocumentPosition(ch3El) & Node.DOCUMENT_POSITION_FOLLOWING),
    ).toBe(true);
    expect(
      Boolean(ch3El.compareDocumentPosition(ch4El) & Node.DOCUMENT_POSITION_FOLLOWING),
    ).toBe(true);

    const originalScrollIntoView = ch2El.scrollIntoView;
    const ch2ScrollSpy = vi.fn();
    ch2El.scrollIntoView = ch2ScrollSpy;
    fireEvent.click(screen.getByRole('button', { name: /Enter Chapter 02/i }));
    expect(ch2ScrollSpy).toHaveBeenCalledTimes(1);
    ch2El.scrollIntoView = originalScrollIntoView;
    expect(screen.getByText('Kanimozhiye')).toBeInTheDocument();

    // 3. Chapter 02 – The Way I See You
    expect(screen.getByText('CHAPTER 02')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'THE WAY I SEE YOU' })).toBeInTheDocument();

    // 4. Chapter 03 – Our Story
    expect(screen.getByText('CHAPTER 03')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'OUR STORY' })).toBeInTheDocument();
    expect(screen.getByText(siteContent.ourStory.subtitle)).toBeInTheDocument();
    expect(
      screen.getByAltText(siteContent.ourStory.photos[0].alt),
    ).toBeInTheDocument();

    // 5. Chapter 04 – Our Cubic Moment
    expect(screen.getByText('CHAPTER 04 · OUR CUBIC MOMENT')).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: 'I have one more surprise for you...' }),
    ).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /A Little Surprise for You ❤️/i }));
    const cubicImg = await screen.findByAltText(
      siteContent.ourCubicMoment.photo.alt,
      {},
      { timeout: 6000 },
    );
    expect(cubicImg).toHaveAttribute('src', '/memories/our-cubic-moment/cubic-moment.webp');
    expect(
      await screen.findByRole('heading', { name: 'MY FOREVER PROMISE' }, { timeout: 5000 }),
    ).toBeInTheDocument();
    fireEvent.click(await screen.findByRole('button', { name: /Continue to Finale/i }, { timeout: 3000 }));

    // 6. Birthday Finale – Dreamy Night
    expect(screen.getByText('FINALE · DREAMY NIGHT')).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: 'Happy Birthday, Vidharshana' }),
    ).toBeInTheDocument();
    expect(screen.getByText(siteContent.birthdayFinale.message)).toBeInTheDocument();
    expect(screen.getByText(siteContent.birthdayFinale.signature)).toBeInTheDocument();
    expect(screen.getByText('அன்புடன், JEY ❤️')).toBeInTheDocument();

    // Verify zero return/back-navigation controls exist anywhere in the site
    expect(
      screen.queryByRole('button', {
        name: /Return|Go Back|Previous Chapter|Back to|Replay Rewind/i,
      }),
    ).not.toBeInTheDocument();

    // Replay Childhood Rewind resets back to Photo 01 inside Chapter 01
    fireEvent.click(screen.getByRole('button', { name: /Replay Childhood Rewind/i }));
    expect(
      await screen.findByAltText(
        siteContent.childhoodRewind.photos[0].alt,
        {},
        { timeout: 3000 },
      ),
    ).toBeInTheDocument();

    expect(consoleErrorSpy).not.toHaveBeenCalled();
    consoleErrorSpy.mockRestore();
  }, 45000);

  it('plays through all five solo photos, exact dialogues, final reveal, and replay in THE WAY I SEE YOU', async () => {
    const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const onContinueToFinale = vi.fn();

    render(
      <TheWayISeeYouSection
        content={siteContent.theWayISeeYou}
        onContinueToFinale={onContinueToFinale}
      />,
    );

    expect(
      screen.getByRole('heading', { name: 'THE WAY I SEE YOU' }),
    ).toBeInTheDocument();
    expect(
      screen.getByText('Five little things I adore about you...'),
    ).toBeInTheDocument();

    // Photo 1
    const p1 = screen.getByAltText(siteContent.theWayISeeYou.photos[0].alt);
    expect(p1).toHaveAttribute('src', '/memories/way-i-see-you/way-01.webp');
    expect(p1).toHaveAttribute('width', '540');
    expect(p1).toHaveAttribute('height', '812');
    expect(p1).toHaveClass('solo-memory-image');
    expect(
      await screen.findByText(
        'College la unna paakurapa, unnoda antha jimikki thaan avlo alaga irukkum. Unna maari entha ponnayum avlo rasichathu illa maa.',
        {},
        { timeout: 14000 },
      ),
    ).toBeInTheDocument();
    fireEvent.click(await screen.findByRole('button', { name: /Continue →/i }, { timeout: 3000 }));

    // Photo 2
    const p2 = await screen.findByAltText(
      siteContent.theWayISeeYou.photos[1].alt,
      {},
      { timeout: 3000 },
    );
    expect(p2).toHaveAttribute('src', '/memories/way-i-see-you/way-02.webp');
    expect(p2).toHaveAttribute('width', '575');
    expect(p2).toHaveAttribute('height', '1024');
    expect(
      await screen.findByText(
        'Unnoda antha kurumbu thanam chinna... apram antha konjam thimiru irukkeyyy!!!',
        {},
        { timeout: 8000 },
      ),
    ).toBeInTheDocument();
    fireEvent.click(await screen.findByRole('button', { name: /Continue →/i }, { timeout: 3000 }));

    // Photo 3
    const p3 = await screen.findByAltText(
      siteContent.theWayISeeYou.photos[2].alt,
      {},
      { timeout: 3000 },
    );
    expect(p3).toHaveAttribute('src', '/memories/way-i-see-you/way-03.webp');
    expect(p3).toHaveAttribute('width', '1024');
    expect(p3).toHaveAttribute('height', '1024');
    expect(
      await screen.findByText(
        'Nee avlo alagu maaa... unna maari oru ponna naa paathathu illa ma.',
        {},
        { timeout: 8000 },
      ),
    ).toBeInTheDocument();
    fireEvent.click(await screen.findByRole('button', { name: /Continue →/i }, { timeout: 3000 }));

    // Photo 4
    const p4 = await screen.findByAltText(
      siteContent.theWayISeeYou.photos[3].alt,
      {},
      { timeout: 4000 },
    );
    expect(p4).toHaveAttribute('src', '/memories/way-i-see-you/way-04.webp');
    expect(p4).toHaveAttribute('width', '768');
    expect(p4).toHaveAttribute('height', '1024');
    expect(
      await screen.findByText("Vidhar, I'm seriously addicted to you.", {}, { timeout: 8000 }),
    ).toBeInTheDocument();
    fireEvent.click(await screen.findByRole('button', { name: /Continue →/i }, { timeout: 3000 }));

    // Photo 5
    const p5 = await screen.findByAltText(
      siteContent.theWayISeeYou.photos[4].alt,
      {},
      { timeout: 3000 },
    );
    expect(p5).toHaveAttribute('src', '/memories/way-i-see-you/way-05.webp');
    expect(p5).toHaveAttribute('width', '460');
    expect(p5).toHaveAttribute('height', '1024');
    expect(
      await screen.findByText(
        'Once again, en peralagi ku pirantha naal vaazhthukal.',
        {},
        { timeout: 8000 },
      ),
    ).toBeInTheDocument();
    fireEvent.click(await screen.findByRole('button', { name: /Continue →/i }, { timeout: 3000 }));

    // Final Reveal
    expect(
      await screen.findByText('To the girl who makes my world beautiful...', {}, { timeout: 4000 }),
    ).toBeInTheDocument();
    expect(
      await screen.findByRole('heading', { name: 'Happy Birthday, My Peralagi ❤️' }, { timeout: 4000 }),
    ).toBeInTheDocument();
    expect(screen.getByText('NEXT · CHAPTER 03')).toBeInTheDocument();
    expect(screen.getByText('OUR STORY')).toBeInTheDocument();

    // Golden transition button calls onContinueToFinale (wired to Chapter 03 – Our Story)
    fireEvent.click(screen.getByRole('button', { name: /Enter Our Story/i }));
    expect(onContinueToFinale).toHaveBeenCalledTimes(1);

    // Replay Chapter returns to Photo 1
    fireEvent.click(screen.getByRole('button', { name: /Replay Chapter/i }));
    expect(
      await screen.findByAltText(siteContent.theWayISeeYou.photos[0].alt, {}, { timeout: 3000 }),
    ).toBeInTheDocument();

    expect(consoleErrorSpy).not.toHaveBeenCalled();
    consoleErrorSpy.mockRestore();
  }, 40000);

  it('plays through all five couple photos, exact dialogues, Photo 5 beats, final transition with photo visible, and replay in OUR STORY', async () => {
    const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const onContinueToLetter = vi.fn();

    render(
      <OurStorySection
        content={siteContent.ourStory}
        onContinueToLetter={onContinueToLetter}
      />,
    );

    expect(screen.getByRole('heading', { name: 'OUR STORY' })).toBeInTheDocument();
    expect(screen.getByText('Two hearts, one journey, countless memories...')).toBeInTheDocument();

    // Photo 1 – OUR STORY BEGINS
    const s1 = screen.getByAltText(siteContent.ourStory.photos[0].alt);
    expect(s1).toHaveAttribute('src', '/memories/our-story/story-01.webp');
    expect(s1).toHaveAttribute('width', '575');
    expect(s1).toHaveAttribute('height', '1024');
    expect(
      await screen.findByText(
        'Ellarum nammala pirikka paathanga... but oruthar serthu veika mudivu pannaru, namakku dhairiyatha kudutharu... and our story begins!!',
        {},
        { timeout: 14000 },
      ),
    ).toBeInTheDocument();
    fireEvent.click(await screen.findByRole('button', { name: /Continue →/i }, { timeout: 4000 }));

    // Photo 2 – YOU UNDERSTOOD ME
    const s2 = await screen.findByAltText(
      siteContent.ourStory.photos[1].alt,
      {},
      { timeout: 3000 },
    );
    expect(s2).toHaveAttribute('src', '/memories/our-story/story-02.webp');
    expect(s2).toHaveAttribute('width', '575');
    expect(s2).toHaveAttribute('height', '1024');
    expect(
      await screen.findByText(
        'Kovathula 100 vartha vitruven... aana atha purinjikitu, enna poruthukittu, en kooda en valkayoda arthatha kuduthathu nee maa.',
        {},
        { timeout: 14000 },
      ),
    ).toBeInTheDocument();
    fireEvent.click(await screen.findByRole('button', { name: /Continue →/i }, { timeout: 4000 }));

    // Photo 3 – EVERY FIGHT, EVERY TIME
    const s3 = await screen.findByAltText(
      siteContent.ourStory.photos[2].alt,
      {},
      { timeout: 3000 },
    );
    expect(s3).toHaveAttribute('src', '/memories/our-story/story-03.webp');
    expect(s3).toHaveAttribute('width', '575');
    expect(s3).toHaveAttribute('height', '1024');
    expect(
      await screen.findByText(
        '1000 sanda vanthalum, un kanna paathu, un kaiya pudichu rendu vaartha pesuna... en kovam kaathoda poirum.',
        {},
        { timeout: 14000 },
      ),
    ).toBeInTheDocument();
    fireEvent.click(await screen.findByRole('button', { name: /Continue →/i }, { timeout: 4000 }));

    // Photo 4 – ALL I NEED
    const s4 = await screen.findByAltText(
      siteContent.ourStory.photos[3].alt,
      {},
      { timeout: 3000 },
    );
    expect(s4).toHaveAttribute('src', '/memories/our-story/story-04.webp');
    expect(s4).toHaveAttribute('width', '461');
    expect(s4).toHaveAttribute('height', '1024');
    expect(
      await screen.findByText(
        'At the end of the... enakku nee, unakku naa... enakku ithu pothum maa.',
        {},
        { timeout: 12000 },
      ),
    ).toBeInTheDocument();
    fireEvent.click(await screen.findByRole('button', { name: /Continue →/i }, { timeout: 4000 }));

    // Photo 5 – MY EVERYTHING (landscape + multi-beat dialogue)
    const s5 = await screen.findByAltText(
      siteContent.ourStory.photos[4].alt,
      {},
      { timeout: 3000 },
    );
    expect(s5).toHaveAttribute('src', '/memories/our-story/story-05.webp');
    expect(s5).toHaveAttribute('width', '1024');
    expect(s5).toHaveAttribute('height', '460');
    expect(
      await screen.findByText(
        'Namma rendu perum onna iruppom 1000 varushathuku...',
        {},
        { timeout: 10000 },
      ),
    ).toBeInTheDocument();
    expect(
      await screen.findByText('Everything happens for reason...', {}, { timeout: 4000 }),
    ).toBeInTheDocument();
    expect(
      await screen.findByText("AND I'M YOUR HUSBAND...", {}, { timeout: 4000 }),
    ).toBeInTheDocument();
    expect(
      await screen.findByText('YOU ARE MY EVERYTHING!!!!!', {}, { timeout: 4000 }),
    ).toBeInTheDocument();
    fireEvent.click(await screen.findByRole('button', { name: /Continue →/i }, { timeout: 4000 }));

    // Final Transition keeps Photo 5 visible
    expect(
      await screen.findByText('Every picture has a memory...', {}, { timeout: 3000 }),
    ).toBeInTheDocument();
    expect(
      await screen.findByText(
        'But my favourite part is that I get to call you mine.',
        {},
        { timeout: 4000 },
      ),
    ).toBeInTheDocument();
    expect(screen.getByText('NEXT · CHAPTER 04')).toBeInTheDocument();
    expect(screen.getByText('OUR CUBIC MOMENT')).toBeInTheDocument();
    expect(screen.getByAltText(siteContent.ourStory.photos[4].alt)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /^Continue →$/i }));
    expect(onContinueToLetter).toHaveBeenCalledTimes(1);

    // Replay Our Story returns to Photo 1
    fireEvent.click(screen.getByRole('button', { name: /Replay Our Story/i }));
    expect(
      await screen.findByAltText(siteContent.ourStory.photos[0].alt, {}, { timeout: 3000 }),
    ).toBeInTheDocument();

    expect(consoleErrorSpy).not.toHaveBeenCalled();
    consoleErrorSpy.mockRestore();
  }, 55000);

  it('starts Chapter 01 audio from 0 with smooth fade-in & seamless loop, prevents duplicates, fades out & resets on exit, restarts on return, and handles missing audio gracefully', async () => {
    vi.useFakeTimers();
    const OriginalAudio = window.Audio;
    const createdInstances = [];

    class MockAudioElement {
      constructor(src) {
        this.src = src;
        this.loop = false;
        this.preload = 'auto';
        this.volume = 1;
        this.currentTime = 0;
        this.paused = true;
        this.listeners = new Map();
        this.playCount = 0;
        this.pauseCount = 0;
        createdInstances.push(this);
      }
      addEventListener(evt, fn) {
        if (!this.listeners.has(evt)) this.listeners.set(evt, new Set());
        this.listeners.get(evt).add(fn);
      }
      removeEventListener(evt, fn) {
        this.listeners.get(evt)?.delete(fn);
      }
      emit(evt) {
        this.listeners.get(evt)?.forEach((fn) => fn());
      }
      play() {
        this.paused = false;
        this.playCount += 1;
        return Promise.resolve();
      }
      pause() {
        this.paused = true;
        this.pauseCount += 1;
      }
    }

    window.Audio = MockAudioElement;

    try {
      const ch1Cfg = siteContent.childhoodRewind.music;
      const { result } = renderHook(() =>
        useBackgroundMusic({
          src: '',
          trackTitle: siteContent.music.trackTitle,
          defaultVolume: 0.6,
          fadeDurationMs: 1200,
        }),
      );

      // 1. Entering Chapter 01 creates a single audio instance, enables loop, starts at 0, and fades in smoothly
      await act(async () => {
        await result.current.enterChapterTrack(ch1Cfg);
      });

      expect(createdInstances).toHaveLength(1);
      const audio = createdInstances[0];
      expect(audio.src).toBe('/assets/audio/chapter-01-little-vidhu.mp3');
      expect(audio.loop).toBe(true);
      expect(audio.currentTime).toBe(0);
      expect(audio.playCount).toBe(1);
      expect(result.current.isPlaying).toBe(true);
      expect(result.current.activeTrackTitle).toBe('Vaa Vaa En Devathaye');

      // Advance timers past the 2500ms fade-in -> settles at comfortable background gain (0.6 * 0.45 = 0.27)
      await act(async () => {
        vi.advanceTimersByTime(2700);
      });
      expect(audio.volume).toBeCloseTo(0.27, 2);

      // 2. Calling enterChapterTrack again while already playing does NOT create a duplicate or restart
      audio.currentTime = 42;
      await act(async () => {
        await result.current.enterChapterTrack(ch1Cfg);
      });
      expect(createdInstances).toHaveLength(1);
      expect(audio.playCount).toBe(1);
      expect(audio.currentTime).toBe(42);

      // 3. Seamless replay fallback if 'ended' ever fires
      await act(async () => {
        audio.emit('ended');
      });
      expect(audio.currentTime).toBe(0);
      expect(audio.playCount).toBe(2);

      // 4. Exiting Chapter 01 fades out smoothly, pauses, and resets currentTime to 0
      act(() => {
        result.current.exitChapterTrack(ch1Cfg.id);
      });
      expect(result.current.isPlaying).toBe(false);
      expect(result.current.activeTrackTitle).toBe('Midnight Waltz');

      await act(async () => {
        vi.advanceTimersByTime(1600);
      });
      expect(audio.volume).toBe(0);
      expect(audio.pauseCount).toBe(1);
      expect(audio.paused).toBe(true);
      expect(audio.currentTime).toBe(0);

      // 5. Returning to Chapter 01 restarts from 0 with loop enabled and reuses the single audio instance
      audio.currentTime = 19;
      await act(async () => {
        await result.current.enterChapterTrack(ch1Cfg);
      });
      expect(createdInstances).toHaveLength(1);
      expect(audio.loop).toBe(true);
      expect(audio.currentTime).toBe(0);
      expect(audio.playCount).toBe(3);

      // 6. Missing/broken audio file fails gracefully
      await act(async () => {
        audio.emit('error');
      });
      expect(result.current.hasTrack).toBe(false);
      expect(result.current.isPlaying).toBe(false);
    } finally {
      window.Audio = OriginalAudio;
      vi.useRealTimers();
    }
  });

  it('plays Chapter 02 song smoothly without overlapping Chapter 01, loops seamlessly, fades out & resets to Chapter 03, and restarts on re-entry', async () => {
    vi.useFakeTimers();
    const OriginalAudio = window.Audio;
    const createdInstances = [];

    class MockAudioElement {
      constructor(src) {
        this.src = src;
        this.loop = false;
        this.preload = 'auto';
        this.volume = 1;
        this.currentTime = 0;
        this.readyState = 0;
        this.paused = true;
        this.listeners = new Map();
        this.playCount = 0;
        this.pauseCount = 0;
        createdInstances.push(this);
      }
      addEventListener(evt, fn) {
        if (!this.listeners.has(evt)) this.listeners.set(evt, new Set());
        this.listeners.get(evt).add(fn);
      }
      removeEventListener(evt, fn) {
        this.listeners.get(evt)?.delete(fn);
      }
      emit(evt) {
        this.listeners.get(evt)?.forEach((fn) => fn());
      }
      load() {
        this.readyState = 1;
      }
      play() {
        // Assert no other created audio instance is currently unpaused/playing simultaneously
        const otherPlaying = createdInstances.some(
          (inst) => inst !== this && !inst.paused,
        );
        expect(otherPlaying).toBe(false);
        this.paused = false;
        this.playCount += 1;
        return Promise.resolve();
      }
      pause() {
        this.paused = true;
        this.pauseCount += 1;
      }
    }

    window.Audio = MockAudioElement;

    try {
      const ch1Cfg = siteContent.childhoodRewind.music;
      const ch2Cfg = siteContent.theWayISeeYou.music;
      const { result } = renderHook(() =>
        useBackgroundMusic({
          src: '',
          trackTitle: siteContent.music.trackTitle,
          defaultVolume: 0.6,
          fadeDurationMs: 1200,
        }),
      );

      // Start Chapter 01 and let it fade in cleanly
      await act(async () => {
        await result.current.enterChapterTrack(ch1Cfg);
      });
      await act(async () => {
        vi.advanceTimersByTime(2600);
      });
      const ch1Audio = createdInstances[0];
      expect(ch1Audio.paused).toBe(false);
      expect(ch1Audio.volume).toBeCloseTo(0.27, 2);

      // Transition Chapter 01 -> Chapter 02
      await act(async () => {
        await result.current.enterChapterTrack(ch2Cfg);
      });
      expect(result.current.activeTrackTitle).toBe('Kanimozhiye');
      const ch2Audio = createdInstances.find(
        (a) => a.src === '/assets/audio/chapter-02-the-way-i-see-you.mp3',
      );
      expect(Boolean(ch2Audio)).toBe(true);

      // Outgoing Chapter 01 fades out smoothly (~600ms) -> stops & resets -> THEN Chapter 02 starts
      await act(async () => {
        vi.advanceTimersByTime(700);
      });
      expect(ch1Audio.paused).toBe(true);
      expect(ch1Audio.currentTime).toBe(0);
      expect(ch1Audio.volume).toBe(0);

      expect(ch2Audio.loop).toBe(true);
      expect(ch2Audio.paused).toBe(false);
      expect(ch2Audio.playCount).toBe(1);

      // Chapter 02 finishes 2500ms fade-in cleanly
      await act(async () => {
        vi.advanceTimersByTime(2700);
      });
      expect(ch2Audio.volume).toBeCloseTo(0.27, 2);

      // Duplicate enterChapterTrack while already active in Chapter 02 does NOT restart
      ch2Audio.currentTime = 55;
      await act(async () => {
        await result.current.enterChapterTrack(ch2Cfg);
      });
      expect(ch2Audio.playCount).toBe(1);
      expect(ch2Audio.currentTime).toBe(55);

      // Continuous loop replay fallback on 'ended'
      await act(async () => {
        ch2Audio.emit('ended');
      });
      expect(ch2Audio.currentTime).toBe(0);
      expect(ch2Audio.playCount).toBe(2);

      // Move from Chapter 02 -> Chapter 03: smoothly fade out, pause, and reset position
      act(() => {
        result.current.exitChapterTrack(ch2Cfg.id);
      });
      expect(result.current.isPlaying).toBe(false);
      expect(result.current.activeTrackTitle).toBe('Midnight Waltz');

      await act(async () => {
        vi.advanceTimersByTime(1600);
      });
      expect(ch2Audio.volume).toBe(0);
      expect(ch2Audio.paused).toBe(true);
      expect(ch2Audio.currentTime).toBe(0);

      // Re-entering Chapter 02 starts cleanly from 0 with loop enabled
      ch2Audio.currentTime = 24;
      await act(async () => {
        await result.current.enterChapterTrack(ch2Cfg);
      });
      expect(createdInstances).toHaveLength(2);
      expect(ch2Audio.loop).toBe(true);
      expect(ch2Audio.currentTime).toBe(0);
      expect(ch2Audio.playCount).toBe(3);
    } finally {
      window.Audio = OriginalAudio;
      vi.useRealTimers();
    }
  });

  it('plays Chapter 03 song without overlapping Chapter 02, loops continuously, fades out & resets on leaving to Epilogue, and restarts from 0 on re-entry', async () => {
    vi.useFakeTimers();
    const OriginalAudio = window.Audio;
    const createdInstances = [];

    class MockAudioElement {
      constructor(src) {
        this.src = src;
        this.loop = false;
        this.preload = 'auto';
        this.volume = 1;
        this.currentTime = 0;
        this.readyState = 0;
        this.paused = true;
        this.listeners = new Map();
        this.playCount = 0;
        this.pauseCount = 0;
        createdInstances.push(this);
      }
      addEventListener(evt, fn) {
        if (!this.listeners.has(evt)) this.listeners.set(evt, new Set());
        this.listeners.get(evt).add(fn);
      }
      removeEventListener(evt, fn) {
        this.listeners.get(evt)?.delete(fn);
      }
      emit(evt) {
        this.listeners.get(evt)?.forEach((fn) => fn());
      }
      load() {
        this.readyState = 1;
      }
      play() {
        const otherPlaying = createdInstances.some(
          (inst) => inst !== this && !inst.paused,
        );
        expect(otherPlaying).toBe(false);
        this.paused = false;
        this.playCount += 1;
        return Promise.resolve();
      }
      pause() {
        this.paused = true;
        this.pauseCount += 1;
      }
    }

    window.Audio = MockAudioElement;

    try {
      const ch2Cfg = siteContent.theWayISeeYou.music;
      const ch3Cfg = siteContent.ourStory.music;
      const { result } = renderHook(() =>
        useBackgroundMusic({
          src: '',
          trackTitle: siteContent.music.trackTitle,
          defaultVolume: 0.6,
          fadeDurationMs: 1200,
        }),
      );

      // Start Chapter 02 and let it fade in cleanly
      await act(async () => {
        await result.current.enterChapterTrack(ch2Cfg);
      });
      await act(async () => {
        vi.advanceTimersByTime(2600);
      });
      const ch2Audio = createdInstances[0];
      expect(ch2Audio.paused).toBe(false);
      expect(ch2Audio.volume).toBeCloseTo(0.27, 2);

      // Transition Chapter 02 -> Chapter 03
      await act(async () => {
        await result.current.enterChapterTrack(ch3Cfg);
      });
      expect(result.current.activeTrackTitle).toBe('Oru Paadhi Kadhavu');
      const ch3Audio = createdInstances.find(
        (a) => a.src === '/assets/audio/chapter-03-our-story.mp3',
      );
      expect(Boolean(ch3Audio)).toBe(true);

      // Outgoing Chapter 02 fades out -> stops & resets -> THEN Chapter 03 starts from 0
      await act(async () => {
        vi.advanceTimersByTime(700);
      });
      expect(ch2Audio.paused).toBe(true);
      expect(ch2Audio.currentTime).toBe(0);
      expect(ch2Audio.volume).toBe(0);

      expect(ch3Audio.loop).toBe(true);
      expect(ch3Audio.paused).toBe(false);
      expect(ch3Audio.playCount).toBe(1);

      // Chapter 03 settles at comfortable background gain (0.6 * 0.45 = 0.27) after 2500ms fade-in
      await act(async () => {
        vi.advanceTimersByTime(2700);
      });
      expect(ch3Audio.volume).toBeCloseTo(0.27, 2);

      // Duplicate enterChapterTrack while already active in Chapter 03 does NOT restart
      ch3Audio.currentTime = 48;
      await act(async () => {
        await result.current.enterChapterTrack(ch3Cfg);
      });
      expect(ch3Audio.playCount).toBe(1);
      expect(ch3Audio.currentTime).toBe(48);

      // Continuous loop replay fallback on 'ended'
      await act(async () => {
        ch3Audio.emit('ended');
      });
      expect(ch3Audio.currentTime).toBe(0);
      expect(ch3Audio.playCount).toBe(2);

      // Leave Chapter 03 -> Epilogue: smoothly fade out, pause, and reset currentTime to 0
      act(() => {
        result.current.exitChapterTrack(ch3Cfg.id);
      });
      expect(result.current.isPlaying).toBe(false);
      expect(result.current.activeTrackTitle).toBe('Midnight Waltz');

      await act(async () => {
        vi.advanceTimersByTime(1600);
      });
      expect(ch3Audio.volume).toBe(0);
      expect(ch3Audio.paused).toBe(true);
      expect(ch3Audio.currentTime).toBe(0);

      // Re-opening Chapter 03 starts from 0:00 with loop enabled
      ch3Audio.currentTime = 33;
      await act(async () => {
        await result.current.enterChapterTrack(ch3Cfg);
      });
      expect(createdInstances).toHaveLength(2);
      expect(ch3Audio.loop).toBe(true);
      expect(ch3Audio.currentTime).toBe(0);
      expect(ch3Audio.playCount).toBe(3);

      // Missing/broken audio fails gracefully
      await act(async () => {
        ch3Audio.emit('error');
      });
      expect(result.current.hasTrack).toBe(false);
      expect(result.current.isPlaying).toBe(false);
    } finally {
      window.Audio = OriginalAudio;
      vi.useRealTimers();
    }
  });

  it('triggers OUR CUBIC MOMENT assembly, reveals the untouched couple photograph, waits ~1.5s, and reveals MY FOREVER PROMISE without extra promise text', async () => {
    const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const onContinueToFinale = vi.fn();

    render(
      <OurCubicMomentSection
        content={siteContent.ourCubicMoment}
        onContinueToFinale={onContinueToFinale}
      />,
    );

    expect(
      screen.getByRole('heading', { name: 'I have one more surprise for you...' }),
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /A Little Surprise for You ❤️/i }));

    // Photo reveals after fragmented assembly completes
    const completeImg = await screen.findByAltText(
      siteContent.ourCubicMoment.photo.alt,
      {},
      { timeout: 5000 },
    );
    expect(completeImg).toHaveAttribute('src', '/memories/our-cubic-moment/cubic-moment.webp');
    expect(completeImg).toHaveAttribute('width', '575');
    expect(completeImg).toHaveAttribute('height', '1024');

    // MY FOREVER PROMISE appears ~1.5s after complete photo reveal (not immediately on reveal)
    expect(screen.queryByText('MY FOREVER PROMISE')).not.toBeInTheDocument();
    expect(
      await screen.findByRole('heading', { name: 'MY FOREVER PROMISE' }, { timeout: 3500 }),
    ).toBeInTheDocument();

    fireEvent.click(await screen.findByRole('button', { name: /Continue to Finale/i }, { timeout: 3000 }));
    expect(onContinueToFinale).toHaveBeenCalledTimes(1);

    expect(consoleErrorSpy).not.toHaveBeenCalled();
    consoleErrorSpy.mockRestore();
  }, 15000);

  it('starts Chapter 04 continuous song with 3s fade-in after Chapter 03 without overlap, loops automatically, preserves playback across Finale, and respects global pause/volume controls', async () => {
    vi.useFakeTimers();
    const OriginalAudio = window.Audio;
    const createdInstances = [];

    class MockAudioElement {
      constructor(src) {
        this.src = src;
        this.loop = false;
        this.preload = 'auto';
        this.volume = 1;
        this.currentTime = 0;
        this.readyState = 0;
        this.paused = true;
        this.listeners = new Map();
        this.playCount = 0;
        this.pauseCount = 0;
        createdInstances.push(this);
      }
      addEventListener(evt, fn) {
        if (!this.listeners.has(evt)) this.listeners.set(evt, new Set());
        this.listeners.get(evt).add(fn);
      }
      removeEventListener(evt, fn) {
        this.listeners.get(evt)?.delete(fn);
      }
      emit(evt) {
        this.listeners.get(evt)?.forEach((fn) => fn());
      }
      load() {
        this.readyState = 1;
      }
      play() {
        const otherPlaying = createdInstances.some(
          (inst) => inst !== this && !inst.paused,
        );
        expect(otherPlaying).toBe(false);
        this.paused = false;
        this.playCount += 1;
        return Promise.resolve();
      }
      pause() {
        this.paused = true;
        this.pauseCount += 1;
      }
    }

    window.Audio = MockAudioElement;

    try {
      const ch3Cfg = siteContent.ourStory.music;
      const ch4Cfg = siteContent.ourCubicMoment.music;
      const { result } = renderHook(() =>
        useBackgroundMusic({
          src: '',
          trackTitle: siteContent.music.trackTitle,
          defaultVolume: 0.6,
          fadeDurationMs: 1200,
        }),
      );

      // Start Chapter 03 and let it fade in cleanly
      await act(async () => {
        await result.current.enterChapterTrack(ch3Cfg);
      });
      await act(async () => {
        vi.advanceTimersByTime(2600);
      });
      const ch3Audio = createdInstances[0];
      expect(ch3Audio.paused).toBe(false);
      expect(ch3Audio.volume).toBeCloseTo(0.27, 2);

      // Move Chapter 03 -> Chapter 04: Chapter 03 fades out & stops before Chapter 04 begins
      await act(async () => {
        await result.current.enterChapterTrack(ch4Cfg);
      });
      expect(result.current.activeTrackTitle).toBe('Kanni Kaniye');
      const ch4Audio = createdInstances.find(
        (a) => a.src === '/assets/audio/chapter-04-cubic-moment.mp3',
      );
      expect(Boolean(ch4Audio)).toBe(true);

      await act(async () => {
        vi.advanceTimersByTime(700);
      });
      expect(ch3Audio.paused).toBe(true);
      expect(ch3Audio.currentTime).toBe(0);
      expect(ch3Audio.volume).toBe(0);

      expect(ch4Audio.loop).toBe(true);
      expect(ch4Audio.paused).toBe(false);
      expect(ch4Audio.playCount).toBe(1);

      // Verify 3-second fade-in ramps smoothly to 0.27
      await act(async () => {
        vi.advanceTimersByTime(1500);
      });
      expect(ch4Audio.volume).toBeGreaterThan(0.05);
      expect(ch4Audio.volume).toBeLessThan(0.27);

      await act(async () => {
        vi.advanceTimersByTime(1700);
      });
      expect(ch4Audio.volume).toBeCloseTo(0.27, 2);

      // Navigating to subsequent section / re-triggering Chapter 04 does NOT restart or reset position
      ch4Audio.currentTime = 41;
      await act(async () => {
        await result.current.enterChapterTrack(ch4Cfg);
      });
      expect(ch4Audio.playCount).toBe(1);
      expect(ch4Audio.currentTime).toBe(41);

      // Automatic looping on 'ended'
      await act(async () => {
        ch4Audio.emit('ended');
      });
      expect(ch4Audio.currentTime).toBe(0);
      expect(ch4Audio.playCount).toBe(2);

      // Global pause/play & volume controls operate cleanly on Chapter 04 continuous song
      act(() => {
        result.current.togglePlay();
      });
      await act(async () => {
        vi.advanceTimersByTime(900);
      });
      expect(result.current.isPlaying).toBe(false);
      expect(ch4Audio.paused).toBe(true);

      // Re-entering continuous Chapter 04 section while user-paused stays paused until Play is pressed
      await act(async () => {
        await result.current.enterChapterTrack(ch4Cfg);
      });
      expect(result.current.isPlaying).toBe(false);
      expect(ch4Audio.paused).toBe(true);

      await act(async () => {
        await result.current.togglePlay();
      });
      await act(async () => {
        vi.advanceTimersByTime(1400);
      });
      expect(result.current.isPlaying).toBe(true);
      expect(ch4Audio.paused).toBe(false);

      act(() => {
        result.current.setVolume(0.8);
      });
      expect(ch4Audio.volume).toBeCloseTo(0.36, 2);
    } finally {
      window.Audio = OriginalAudio;
      vi.useRealTimers();
    }
  });
});
