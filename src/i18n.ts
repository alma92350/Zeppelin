const dict = {
  fr: {
    title: 'Zeppelin Skies',
    start: 'Cliquez ou touchez pour décoller',
    hintKeyboard: 'Z Q S D / flèches : voler · Espace : tirer · B : bombe · Échap : pause',
    hintMouse: 'Souris : diriger · Clic gauche : tirer · Clic droit : bombe',
    hintTouch: 'Glissez pour diriger · Boutons : tir / bombe',
    fire: 'TIR',
    bomb: 'BOMBE',
    paused: 'PAUSE',
    resume: 'Échap ou touchez pour reprendre',
    autofire: 'Tir auto',
    on: 'oui',
    off: 'non',
  },
  en: {
    title: 'Zeppelin Skies',
    start: 'Click or tap to take off',
    hintKeyboard: 'W A S D / arrows: fly · Space: fire · B: bomb · Esc: pause',
    hintMouse: 'Mouse: steer · Left click: fire · Right click: bomb',
    hintTouch: 'Drag to steer · Buttons: fire / bomb',
    fire: 'FIRE',
    bomb: 'BOMB',
    paused: 'PAUSED',
    resume: 'Press Esc or tap to resume',
    autofire: 'Auto-fire',
    on: 'on',
    off: 'off',
  },
} as const;

export type Key = keyof typeof dict.fr;
const lang: 'fr' | 'en' = (() => {
  const q = new URLSearchParams(location.search).get('lang');
  if (q === 'en' || q === 'fr') return q;
  return navigator.language?.toLowerCase().startsWith('en') ? 'en' : 'fr'; // French by default
})();

export const t = (k: Key): string => dict[lang][k];
