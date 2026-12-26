/* =====================================================================
   SAYTIN BÜTÜN MƏTNLƏRİ, QİYMƏTLƏRİ VƏ LİNKLƏRİ BURADADIR.
   Sözün içində *ulduz* arasına yazılan hissə sarı olur.
   ===================================================================== */

/* 1) SİFARİŞ. Boş qalan kanal saytda görünmür; ikisi də boşdursa yalnız
      "Copy message" düyməsi qalır. */
export const CONTACT = {
  whatsapp: '', // məs. '994501234567' (+ və boşluqsuz)
  instagram: 'fitbmedia', // istifadəçi adın. Sifarişlər bu hesabın DM-inə gəlir
}

/* 2) KURSLAR. Qiymətlər sənindir, tərkib (items) QARALAMADIR. */
export const CURRENCY = '$'
export const PACKAGES = [
  {
    id: 'start',
    name: 'START',
    price: 30,
    line: 'Get your first video out.',
    items: [
      'Hook and script structure',
      'Stick figure and visual style',
      'Voiceover with ElevenLabs',
      'The exact prompt I use',
    ],
  },
  {
    id: 'all-in',
    name: 'ALL IN',
    price: 200,
    line: 'Build a page with a style of its own.',
    items: [
      'Everything in START',
      'Finding metaphors and planning scenes',
      'Motion and transitions',
      'Music, sound effects and the final mix',
      'Prompt library sorted by topic',
      'Your own character and color palette',
      'My personal feedback on 3 of your videos',
    ],
  },
]

/* 3) 3D SƏHNƏDƏKİ YAZILAR (bankalar, torba, blok). Hamısı BÖYÜK hərflə. */
export const LABELS = {
  jar: 'TOMORROW', // açılışdakı banka
  shelf: ['MONDAY', 'LATER', 'SOMEDAY', 'NOT READY'], // arxa rəflər
  bag: 'EXCUSES',
  bagDown: 'DONE',
  block: 'TOMORROW', // yoxuşa itələnən blok
  today: 'TODAY', // sondakı bankanın yeni möhürü
  script: [
    ['HOOK', 'TOMORROW AGAIN?'],
    ['EXCUSE', 'YOU SAID MONDAY.'],
    ['TRUTH', 'IT WON’T MOVE ITSELF.'],
    ['TURNING POINT', 'YOU’RE STRONG ENOUGH.'],
    ['ONE STEP', 'PUSH.'],
  ],
  // [ağ sətir, sarı sətir]
  captions: [
    ['TOMORROW', 'AGAIN?'],
    ['IT WON’T', 'MOVE ITSELF'],
    [null, 'PUSH.'],
  ],
}

export const HOOK = {
  title: ['STARTING', '*TOMORROW*', 'AGAIN?'],
  lead: 'You watch motivational videos. I teach you how I make them, from a blank page to a finished video.',
  cta: 'See the courses',
  alt: 'Hear my excuse first',
}

/* Hər bankanın möhürü və ona iki subtitr */
export const JARS = [
  { stamp: 'NO TIME', lines: ['NO *TIME?*', 'HOW LONG DID YOU *SCROLL* TODAY?'] },
  { stamp: 'I CAN’T', lines: ['YOU *CAN’T?*', 'YOU NEVER EVEN *TRIED.*'] },
  { stamp: 'WHO’D WATCH?', lines: ['*NOBODY.*', 'YOU HAVEN’T *POSTED* ANYTHING.'] },
  { stamp: 'TOO LATE', lines: ['YOU SAID THAT *LAST YEAR.*', 'NOW IT’S EVEN *LATER.*'] },
]

export const BAG = {
  title: ['HIT YOUR', '*EXCUSE.*'],
  lead: 'Five excuses. One punch each.',
  punch: 'HIT IT',
  done: 'NO EXCUSES *LEFT.*',
  again: 'Go again',
  excuses: [
    ['I can’t draw.', 'You don’t need to. The character is a circle and a few lines. It doesn’t even have a face.'],
    ['I hate my voice.', 'Nobody has to hear it. ElevenLabs reads the script, you direct the intonation.'],
    ['I’m camera-shy.', 'There is no camera. The stick figure is on screen, not you.'],
    ['I don’t know what to say.', '20–25 short lines, always in the same order. I teach you that order.'],
    ['I don’t have time.', 'You had enough to scroll this far.'],
  ],
}

export const TRUTH = ['HOW MANY VIDEOS *THIS MONTH?*', '*ZERO.*', 'ZERO IS ALSO A *DOOR.*', 'WALK *THROUGH.*']

export const REVEAL = {
  title: ['YOU’VE BEEN', 'INSIDE A VIDEO', 'THIS WHOLE TIME.'],
  lead: 'This page follows the same structure as my videos. You scrolled, it worked.',
  beats: ['Hook', 'Excuse', 'Truth', 'Turning point', 'One step'],
}

export const STUDIO = {
  title: 'ONE VIDEO. SIX LAYERS.',
  steps: [
    {
      name: 'SCRIPT',
      text: 'The first 2 seconds are a question, an accusation or the viewer’s own excuse. The rest is short lines, written the way people talk.',
      fact: '20–25',
      unit: 'lines',
    },
    {
      name: 'CHARACTER',
      text: 'Fear and pride both come from the body, never the face. You learn to make a stick figure speak.',
      fact: '0',
      unit: 'facial expressions',
    },
    {
      name: 'SCENE',
      text: 'You don’t illustrate the line, you turn it into a metaphor. “Tomorrow” becomes a block pushed uphill.',
      fact: '2–4',
      unit: 'seconds per shot',
    },
    {
      name: 'MOTION',
      text: 'It winds up, pushes, overshoots and settles. Nothing on screen sits frozen.',
      fact: '60',
      unit: 'fps',
    },
    {
      name: 'TEXT',
      text: 'A few words at a time, synced to the voice. The key word lights up yellow.',
      fact: '2–4',
      unit: 'words',
    },
    {
      name: 'SOUND',
      text: 'Heavy phonk sits under the voice. Near silence before the key line, then the drop.',
      fact: '−14',
      unit: 'LUFS',
    },
  ],
  done: 'NOW *WATCH.*',
  spec: ['9:16', '2160 × 3840', '60 fps', '65–75 seconds'],
}

export const PRICING = {
  title: ['WHERE', 'DO YOU', '*START?*'],
  lead: 'Two courses. The second includes everything in the first.',
  cta: 'Get this course',
}

export const TODAY = {
  title: ['WRITE ONE', 'LINE *TODAY.*'],
  lead: 'The first line of your first video. Make it a question, an accusation or your own excuse.',
  label: 'Your first line',
  placeholder: 'How many times have you said “Monday”?',
  cta: 'Start with this line',
}

export const END = {
  question: ['WHO WOULD YOU', '*SEND THIS TO?*'],
  cta: 'Choose my course',
}
