// Auto-discovers any audio file placed inside src/assets/audio/ (mp3, wav, ogg, m4a)
// without triggering 404 network errors when the directory is empty.
const bundledAudioModules = import.meta.glob('../assets/audio/*.{mp3,wav,ogg,m4a}', {
  eager: true,
  import: 'default',
});
const firstBundledTrack = Object.values(bundledAudioModules)[0] || '';

export const siteContent = {
  recipientName: 'Vidharshana',

  opening: {
    label: 'A LITTLE SOMETHING FOR YOU',
    heading: 'For the girl who makes my world beautiful.',
    name: 'Vidharshana',
    supportingText: 'Some people make ordinary moments feel extraordinary.',
    ctaLabel: 'Open Your Surprise',
  },

  envelope: {
    eyebrow: 'PROLOGUE',
    sectionHeading: 'Sealed With Affection',
    instructionText: 'Tap the seal to open your card',
    sealInitial: 'V',
    cardEyebrow: 'For Vidharshana',
    cardHeading: 'Happy Birthday, My Love.',
    cardBody:
      'Today is all about you. Every little detail here holds a piece of what you mean to me.',
    ctaLabel: "Let's Begin",
  },

  childhoodRewind: {
    eyebrow: 'CHAPTER 01 · BEFORE OUR STORY BEGAN...',
    title: 'LITTLE VIDHU',
    continueLabel: 'CONTINUE',
    replayLabel: 'Replay',
    music: {
      id: 'chapter-01',
      src: '/assets/audio/chapter-01-little-vidhu.mp3',
      trackTitle: 'Vaa Vaa En Devathaye',
      fadeInMs: 2500,
      fadeOutMs: 1400,
      volumeMultiplier: 0.45,
    },
    photos: [
      {
        id: 'childhood-01',
        src: '/memories/childhood/childhood-01.webp',
        alt: 'Little Vidharshana smiling in a red and gold embroidered dress',
        width: 461,
        height: 1024,
        transitionType: 'fade-zoom',
        dialogueMode: 'typewriter',
        dialogue:
          'Hii Vidhu... enna thookama? Seri kanna thodachitu paaru, rewind polam.',
      },
      {
        id: 'childhood-02',
        src: '/memories/childhood/childhood-02.webp',
        alt: 'Little Vidharshana in a purple dress with family members behind her',
        width: 1024,
        height: 1024,
        transitionType: 'film-reel',
        dialogueMode: 'playful-pause',
        dialogueLead: 'Hmm... athu sonna kekkanum.',
        dialogueFollowup: 'Antha bayam irukattum.',
      },
      {
        id: 'childhood-03',
        src: '/memories/childhood/childhood-03.webp',
        alt: 'Close portrait of little Vidharshana in a purple embroidered dress',
        width: 616,
        height: 1024,
        transitionType: 'spotlight-zoom',
        dialogueMode: 'typewriter',
        dialogue: 'Good girl! Come, lets seeee...',
      },
    ],
    finalTransition: {
      promptText: 'Ready, Vidhu?',
      revealText: "Let's rewind your story...",
      nextChapterEyebrow: 'NEXT · CHAPTER 02',
      nextChapterTitle: 'THE WAY I SEE YOU',
      nextChapterCta: 'Enter Chapter 02',
      replayLabel: 'Replay Childhood Rewind',
    },
  },

  ourStory: {
    eyebrow: 'CHAPTER 03',
    heading: 'OUR STORY',
    subtitle: 'Two hearts, one journey, countless memories...',
    continueLabel: 'Continue →',
    replayLabel: 'Replay',
    music: {
      id: 'chapter-03',
      src: '/assets/audio/chapter-03-our-story.mp3',
      trackTitle: 'Oru Paadhi Kadhavu',
      fadeInMs: 2500,
      fadeOutMs: 1400,
      volumeMultiplier: 0.45,
    },
    photos: [
      {
        id: 'story-01',
        src: '/memories/our-story/story-01.webp',
        alt: 'Us smiling together in purple and brown',
        width: 575,
        height: 1024,
        mood: 'story-begins',
        dialogue:
          'Ellarum nammala pirikka paathanga... but oruthar serthu veika mudivu pannaru, namakku dhairiyatha kudutharu... and our story begins!!',
        typingSpeedMs: 36,
        startDelayMs: 750,
      },
      {
        id: 'story-02',
        src: '/memories/our-story/story-02.webp',
        alt: 'Vidharshana resting her head gently beside me',
        width: 575,
        height: 1024,
        mood: 'intimate',
        dialogue:
          'Kovathula 100 vartha vitruven... aana atha purinjikitu, enna poruthukittu, en kooda en valkayoda arthatha kuduthathu nee maa.',
        typingSpeedMs: 36,
        startDelayMs: 560,
      },
      {
        id: 'story-03',
        src: '/memories/our-story/story-03.webp',
        alt: 'Together in yellow and cream',
        width: 575,
        height: 1024,
        mood: 'warm-romantic',
        dialogue:
          '1000 sanda vanthalum, un kanna paathu, un kaiya pudichu rendu vaartha pesuna... en kovam kaathoda poirum.',
        typingSpeedMs: 46,
        startDelayMs: 620,
      },
      {
        id: 'story-04',
        src: '/memories/our-story/story-04.webp',
        alt: 'Standing together in the misty green hills',
        width: 461,
        height: 1024,
        mood: 'minimal-intimate',
        dialogue: 'At the end of the... enakku nee, unakku naa... enakku ithu pothum maa.',
        typingSpeedMs: 40,
        startDelayMs: 580,
      },
      {
        id: 'story-05',
        src: '/memories/our-story/story-05.webp',
        alt: 'Smiling together overlooking the hills and temple rooftops',
        width: 1024,
        height: 460,
        mood: 'grand-everything',
        firstSentence: 'Namma rendu perum onna iruppom 1000 varushathuku...',
        secondSentence: 'Everything happens for reason...',
        husbandLine: "AND I'M YOUR HUSBAND...",
        finalLine: 'YOU ARE MY EVERYTHING!!!!!',
      },
    ],
    finalTransition: {
      leadText: 'Every picture has a memory...',
      revealText: 'But my favourite part is that I get to call you mine.',
      nextChapterEyebrow: 'NEXT · CHAPTER 04',
      nextChapterTitle: 'OUR CUBIC MOMENT',
      ctaLabel: 'Continue →',
      replayLabel: 'Replay Our Story',
    },
  },

  ourCubicMoment: {
    eyebrow: 'CHAPTER 04 · OUR CUBIC MOMENT',
    title: 'OUR CUBIC MOMENT',
    openingPrompt: 'I have one more surprise for you...',
    buttonLabel: 'A Little Surprise for You ❤️',
    promiseHeading: 'MY FOREVER PROMISE',
    finaleCtaLabel: 'Continue to Finale',
    music: {
      id: 'chapter-04',
      src: '/assets/audio/chapter-04-cubic-moment.mp3',
      trackTitle: 'Kanni Kaniye',
      fadeInMs: 3000,
      fadeOutMs: 1400,
      volumeMultiplier: 0.45,
      continuous: true,
    },
    photo: {
      src: '/memories/our-cubic-moment/cubic-moment.webp',
      alt: 'Close portrait of our hands held tightly together',
      width: 575,
      height: 1024,
    },
  },

  theWayISeeYou: {
    eyebrow: 'CHAPTER 02',
    title: 'THE WAY I SEE YOU',
    subtitle: 'Five little things I adore about you...',
    continueLabel: 'Continue →',
    replayLabel: 'Replay',
    music: {
      id: 'chapter-02',
      src: '/assets/audio/chapter-02-the-way-i-see-you.mp3',
      trackTitle: 'Kanimozhiye',
      fadeInMs: 2500,
      fadeOutMs: 1400,
      volumeMultiplier: 0.45,
    },
    photos: [
      {
        id: 'way-01',
        src: '/memories/way-i-see-you/way-01.webp',
        alt: 'Vidharshana in a white and gold saree wearing jimikki earrings at college',
        width: 540,
        height: 812,
        mood: 'nostalgic',
        dialogue:
          'College la unna paakurapa, unnoda antha jimikki thaan avlo alaga irukkum. Unna maari entha ponnayum avlo rasichathu illa maa.',
        typingSpeedMs: 36,
        startDelayMs: 520,
      },
      {
        id: 'way-02',
        src: '/memories/way-i-see-you/way-02.webp',
        alt: 'Vidharshana in pastel green with a playful smile',
        width: 575,
        height: 1024,
        mood: 'playful',
        dialogue:
          'Unnoda antha kurumbu thanam chinna... apram antha konjam thimiru irukkeyyy!!!',
        typingSpeedMs: 34,
        startDelayMs: 420,
      },
      {
        id: 'way-03',
        src: '/memories/way-i-see-you/way-03.webp',
        alt: 'Vidharshana seated gracefully in a pink and green half-saree',
        width: 1024,
        height: 1024,
        mood: 'elegant',
        dialogue:
          'Nee avlo alagu maaa... unna maari oru ponna naa paathathu illa ma.',
        typingSpeedMs: 38,
        startDelayMs: 560,
      },
      {
        id: 'way-04',
        src: '/memories/way-i-see-you/way-04.webp',
        alt: 'Close portrait of Vidharshana in pastel green',
        width: 768,
        height: 1024,
        mood: 'romance',
        dialogue: "Vidhar, I'm seriously addicted to you.",
        typingSpeedMs: 52,
        startDelayMs: 900,
      },
      {
        id: 'way-05',
        src: '/memories/way-i-see-you/way-05.webp',
        alt: 'Vidharshana smiling brightly in a white and gold saree',
        width: 460,
        height: 1024,
        mood: 'celebration',
        dialogue: 'Once again, en peralagi ku pirantha naal vaazhthukal.',
        typingSpeedMs: 36,
        startDelayMs: 550,
      },
    ],
    finalReveal: {
      leadText: 'To the girl who makes my world beautiful...',
      birthdayHeading: 'Happy Birthday, My Peralagi ❤️',
      nextChapterEyebrow: 'NEXT · CHAPTER 03',
      nextChapterTitle: 'OUR STORY',
      nextCtaLabel: 'Enter Our Story',
      replayLabel: 'Replay Chapter',
    },
  },

  birthdayFinale: {
    eyebrow: 'FINALE · DREAMY NIGHT',
    heading: 'Happy Birthday, Vidharshana',
    message:
      'Under every midnight sky, may your path stay bright with peace, laughter, and love that never fades.',
    signature: 'For Vidharshana — Today & Always',
    tamilSignature: 'அன்புடன், JEY ❤️',
  },

  music: {
    trackTitle: 'Midnight Waltz',
    // Drop a soundtrack into src/assets/audio/ (picked up automatically)
    // or place a file in public/assets/audio/soundtrack.mp3 and set src below.
    src: firstBundledTrack,
    defaultVolume: 0.6,
    fadeDurationMs: 1200,
  },
};
