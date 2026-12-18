import { AIRSHIPS, airshipById } from '../data/airships';
import { BOSS_OF, freeFlight, missionById, missionsOfRegion } from '../data/missions';
import { REGIONS, regionById } from '../data/regions';
import { EMBLEMS, LIVERIES, TRAILS, UNLOCKS, UPGRADE_SLOTS } from '../data/upgrades';
import { audio } from '../systems/audio';
import * as eco from '../systems/economy';
import { missionDone, pilotLevel, save, tierOf, xpForLevel } from '../systems/save';
import { computeStats } from '../systems/stats';
import { closeAll, esc, h, on, showScreen } from './dom';
import { startMission, setHubOpener } from './flow';
import { ARCH_ICON, ARCH_NAME, L, bi, medalIcon, shipThumb } from './helpers';
import { portrait } from './portraits';
import { openSettings } from './settingsUI';
import { openHelp } from './help';
import type { Mission } from '../data/types';

setHubOpener(() => openHome());

const statusBar = () => {
  const lv = pilotLevel(); const a = xpForLevel(lv), b = xpForLevel(lv + 1);
  return `<div class="row" style="gap:12px"><span class="stars">⭐ ${save.stars}</span><span class="pill">${L('Niv.', 'Lv.')} ${lv}</span><div class="bar" style="width:70px" title="XP"><i style="width:${Math.min(100, ((save.xp - a) / (b - a)) * 100)}%"></i></div></div>`;
};
const whyText = (w: string) => ({ funds: L('Pas assez d\'étoiles', 'Not enough stars'), max: L('Niveau max', 'Max tier'), level: L('Niveau de pilote insuffisant', 'Pilot level too low'), mission: L('Mission requise non terminée', 'Required mission not completed'), owned: L('Déjà possédé', 'Already owned'), unknown: '?' } as Record<string, string>)[w] ?? w;
const flash = (msg: string) => { const d = h(`<div style="position:fixed;left:50%;top:14px;transform:translateX(-50%);background:#0b2a4a;color:#ffe9a8;padding:8px 14px;border-radius:10px;border:2px solid #ffe9a8;z-index:99;font-weight:700">${esc(msg)}</div>`); document.getElementById('ui')!.appendChild(d); setTimeout(() => d.remove(), 1800); };

// ======================= HOME =======================
export function openHome() {
  audio.playSong('menu');
  const started = save.stats.flights > 0 || Object.keys(save.missions).length > 0;
  const n = showScreen(h(`<div class="screen" style="background:linear-gradient(180deg,rgba(6,22,40,.55),rgba(6,22,40,.1) 45%,rgba(6,22,40,.7)); align-items:stretch; flex-direction:column; justify-content:space-between">
    <div><h1 style="color:#fff3c4;text-shadow:0 3px 0 #7a3b12,0 0 20px #000a;margin-top:2vh">Zeppelin Skies</h1>
    <p class="tc" style="color:#fff;text-shadow:0 1px 4px #000">${L('Aventures en dirigeable au-dessus du monde', 'Airship adventures across the world')} <span style="opacity:.6;font-size:12px">· build ${typeof __BUILD__ === 'string' ? __BUILD__ : 'dev'}</span></p></div>
    <div class="col" style="max-width:360px;width:100%;margin:0 auto 4vh">
      <button class="primary" data-a="play" style="font-size:20px">▶ ${started ? L('Continuer', 'Continue') : L('Jouer', 'Play')}</button>
      <button data-a="workshop">🛠️ ${L('Atelier & hangar', 'Workshop & hangar')}</button>
      <div class="row center"><button data-a="settings" class="small">⚙️ ${L('Réglages', 'Settings')}</button><button data-a="help" class="small">❓ ${L('Aide', 'Help')}</button></div>
      <p class="tc" style="color:#fff;text-shadow:0 1px 3px #000;margin:0">${statusBar().replace(/<[^>]*>/g, ' ').trim() && ''}</p>
    </div></div>`));
  on(n, 'button', (_e, el) => {
    audio.unlock(); audio.sfx('click');
    const a = el.dataset.a;
    if (a === 'play') openCampaign(); else if (a === 'workshop') openWorkshop('upgrades'); else if (a === 'settings') openSettings(openHome); else openHelp(openHome);
  });
}

// ======================= CAMPAIGN =======================
export function regionUnlocked(id: string): boolean {
  const req = regionById(id).requires;
  return !req || missionDone(BOSS_OF[req]);
}
export function missionUnlocked(m: Mission): boolean {
  if (!regionUnlocked(m.region)) return false;
  const list = missionsOfRegion(m.region); const idx = list.findIndex((x) => x.id === m.id);
  return idx <= 0 || missionDone(list[idx - 1].id);
}
import { TOD_ICON } from '../data/timeofday';
const TOD_FR: Record<string, string> = { dawn: 'Aube', sunset: 'Coucher de soleil', dusk: 'Crépuscule', night: 'Nuit', day: 'Jour' };
const TOD_EN: Record<string, string> = { dawn: 'Dawn', sunset: 'Sunset', dusk: 'Dusk', night: 'Night', day: 'Day' };
let selRegion = 'france';
const PIN: Record<string, string> = { france: '🗼', alps: '🏔️', atlantic: '🌊', andes: '🦙', canyon: '🏜️', germany: '🏰', poland: '🌾', russia: '⛪', siberia: '❄️', vladivostok: '⚓', riviera: '🏖️', tulips: '🌷', aegean: '🏝️', p_alps: '🚠', p_andes: '🦙', p_atlantic: '🐋', p_canyon: '🛶' };
export function openCampaign(region = selRegion, scrollToList = false) {
  selRegion = region; const r = regionById(region); const grp = r.group ?? 'world';
  const list = missionsOfRegion(region);
  const doneCount = list.filter((m) => missionDone(m.id)).length;
  const freeOk = regionUnlocked(region) && doneCount >= 3;
  const n = showScreen(h(`<div class="screen solid"><div class="panel wide">
    <div class="topbar"><h2>🗺️ ${L('Campagne', 'Campaign')}</h2>${statusBar()}<button data-a="back" class="small">⬅ ${L('Menu', 'Menu')}</button></div>
    <div class="row" style="margin:4px 0">${(['world', 'expedition', 'peace'] as const).map((gp) => `<button class="small ${grp === gp ? 'primary' : ''}" data-group="${gp}">${gp === 'world' ? '🌍 ' + L('Monde', 'World') : gp === 'peace' ? '🕊️ ' + L('Vols paisibles', 'Peaceful flights') : '🚂 ' + L('Expédition Eurasie → Vladivostok', 'Eurasia Expedition → Vladivostok')}</button>`).join('')}</div>
    <div class="map ${grp}">${REGIONS.filter((rg) => (rg.group ?? 'world') === grp).map((rg) => `<button class="pin ${rg.id === region ? 'sel' : ''} ${regionUnlocked(rg.id) ? '' : 'lock'}" data-region="${rg.id}" style="left:${rg.mapPos.x * 100}%;top:${rg.mapPos.y * 100}%"><span>${PIN[rg.id] ?? '📍'}</span>${esc(bi(rg.name))}</button>`).join('')}</div>
    <h3>${esc(bi(r.name))} <span class="muted">— ${esc(bi(r.tag))}</span></h3>
    ${regionUnlocked(region) ? '' : unlockHint(r.requires!)}
    <div class="col">${list.length ? list.map((m) => missionCard(m)).join('') : `<p class="muted">${L('Bientôt disponible…', 'Coming soon…')}</p>`}
      ${freeCard(region, freeOk)}</div>
  </div></div>`));
  on(n, '[data-region]', (_e, el) => openCampaign(el.dataset.region!, true));
  if (scrollToList) requestAnimationFrame(() => n.querySelector('h3')?.scrollIntoView({ block: 'start' })); // the mission list sits below the map
  on(n, '[data-group]', (_e, el) => openCampaign(({ expedition: 'germany', peace: 'riviera' } as Record<string, string>)[el.dataset.group!] ?? 'france'));
  on(n, '[data-m]', (_e, el) => { audio.unlock(); audio.sfx('click'); openBriefing(el.dataset.m!); });
  on(n, '[data-a=back]', () => openHome());
}
function unlockHint(req: string) {
  const bm = missionById(BOSS_OF[req]); const rr = regionById(req);
  return `<p class="muted">🔒 ${L('Pour débloquer cette région, terminez', 'To unlock this region, finish')} <b>${esc(bi(bm.title))}</b> (${esc(bi(rr.name))}${bm.boss ? L(' — boss', ' — boss') : ''}).</p><p><button class="small primary" data-region="${req}">${L('Aller à', 'Go to')} ${esc(bi(rr.name))}</button></p>`;
}
function missionCard(m: Mission) {
  const ok = missionUnlocked(m); const rec = save.missions[m.id];
  return `<div class="card ${ok ? '' : 'locked'}"><div class="icon">${ARCH_ICON[m.archetype] ?? '✈️'}</div><div class="grow"><b>${m.order}. ${esc(bi(m.title))}</b><div class="muted">${m.peaceful ? '🕊️ ' : ''}${m.tod && m.tod !== 'day' ? TOD_ICON[m.tod] + ' ' + L(TOD_FR[m.tod], TOD_EN[m.tod]) + ' · ' : ''}${esc(bi(ARCH_NAME[m.archetype] ?? ARCH_NAME.patrol))} · ⭐ ${m.rewards.stars}</div></div>
    <div class="medal">${medalIcon(rec?.medal ?? 0)}</div><button class="${ok ? 'primary' : ''}" data-m="${m.id}" ${ok ? '' : 'disabled'}>${ok ? L('Voir', 'View') : '🔒'}</button></div>`;
}
function freeCard(region: string, ok: boolean) {
  const f = freeFlight(region);
  return `<div class="card ${ok ? '' : 'locked'}"><div class="icon">♾️</div><div class="grow"><b>${esc(bi(f.title))}</b><div class="muted">${ok ? L('Score = distance. Rapporte des étoiles.', 'Score = distance. Earns stars.') : L('Terminez 3 missions de la région.', 'Complete 3 missions of the region.')}</div></div><button data-m="${f.id}" ${ok ? '' : 'disabled'} class="${ok ? 'primary' : ''}">${ok ? L('Voler', 'Fly') : '🔒'}</button></div>`;
}

// ======================= BRIEFING =======================
export function openBriefing(id: string) {
  const m = missionById(id); const st = computeStats(); const rec = save.missions[id];
  const who = m.intro?.who ?? 'captain';
  const whoKey = /capit|captain/i.test(who) ? 'captain' : /ing|mech|méc/i.test(who) ? 'engineer' : /maire|mayor/i.test(who) ? 'mayor' : /baron/i.test(who) ? 'baroness' : 'captain';
  const n = showScreen(h(`<div class="screen solid"><div class="panel">
    <div class="topbar"><h2>${ARCH_ICON[m.archetype] ?? ''} ${esc(bi(m.title))}</h2><button data-a="back" class="small">⬅</button></div>
    <div class="row" style="align-items:flex-start;flex-wrap:nowrap">${portrait(whoKey)}<div><p class="brief">${esc(bi(m.brief))}</p>${m.intro ? `<p class="muted">« ${esc(bi(m.intro.text))} » — ${esc(m.intro.who)}</p>` : ''}</div></div>
    ${m.objectives.length ? `<h3>🎯 ${L('Objectifs', 'Objectives')}</h3>${m.objectives.map((o) => `<div>▫ ${esc(bi(o.label))}${o.count && o.type !== 'reach' ? ` (${o.count})` : ''}</div>`).join('')}` : ''}
    ${m.bonus.length ? `<h3>✨ ${L('Bonus (médailles)', 'Bonus (medals)')}</h3>${m.bonus.map((o) => `<div class="muted">▫ ${esc(bi(o.label))}</div>`).join('')}` : ''}
    <p>⭐ ${m.rewards.stars} · XP ${m.rewards.xp} · ${L('Meilleure médaille', 'Best medal')} ${medalIcon(rec?.medal ?? 0)}</p>
    <div class="card"><img src="${shipThumb(save.airship, save.livery)}" style="height:64px"><div class="grow"><b>${esc(bi(airshipById(save.airship).name))}</b><div class="muted">${L('Coque', 'Hull')} ${st.maxHull} · ${L('Carburant', 'Fuel')} ${st.maxFuel} · ${L('Armes', 'Guns')} ${st.hardpoints}${m.payload ? ` · ${m.payload === 'supply' ? '📦' : '💧'}` : ''}</div></div><button class="small" data-a="workshop">🛠️</button></div>
    <div class="col" style="margin-top:10px"><button class="primary" data-a="go" style="font-size:20px">🚀 ${L('Décoller', 'Take off')}</button></div>
  </div></div>`));
  on(n, 'button', (_e, el) => {
    const a = el.dataset.a; audio.unlock(); audio.sfx('click');
    if (a === 'go') startMission(id); else if (a === 'back') openCampaign(m.region); else openWorkshop('upgrades', () => openBriefing(id));
  });
}

// ======================= WORKSHOP / HANGAR =======================
type Tab = 'upgrades' | 'arms' | 'hangar';
export function openWorkshop(tab: Tab = 'upgrades', back: () => void = openHome) {
  const st = computeStats();
  const tabs = `<div class="tabs"><button data-t="upgrades" class="${tab === 'upgrades' ? 'on' : ''}">🔧 ${L('Améliorations', 'Upgrades')}</button><button data-t="arms" class="${tab === 'arms' ? 'on' : ''}">🔫 ${L('Équipement', 'Gear')}</button><button data-t="hangar" class="${tab === 'hangar' ? 'on' : ''}">⚓ ${L('Hangar', 'Hangar')}</button></div>`;
  let body = '';
  if (tab === 'upgrades') {
    body = `<div class="card"><img src="${shipThumb(save.airship, save.livery)}" style="height:72px"><div class="grow"><b>${esc(bi(airshipById(save.airship).name))}</b>${statBars(st)}</div></div><div class="grid" style="margin-top:8px">${UPGRADE_SLOTS.map((s) => {
      const t = tierOf(s.id); const c = eco.upgradeCost(s.id);
      return `<div class="card"><div class="icon">${s.icon}</div><div class="grow"><b>${esc(bi(s.name))}</b><div class="muted">${esc(bi(s.desc))}</div><div>${'●'.repeat(t)}${'○'.repeat(s.max - t)}</div></div><button data-up="${s.id}" ${c === null ? 'disabled' : ''} class="${c !== null && save.stars >= c ? 'primary' : ''}">${c === null ? 'MAX' : '⭐ ' + c}</button></div>`;
    }).join('')}</div>`;
  } else if (tab === 'arms') {
    const sp = ['shield', 'boost', 'smoke'].filter((x) => save.unlocks.includes(x) || (x === 'shield' && airshipById(save.airship).builtinShield));
    body = `<div class="grid">${UNLOCKS.map((u) => {
      const owned = save.unlocks.includes(u.id); const lv = pilotLevel() < u.level;
      const eq = owned && ['shield', 'boost', 'smoke'].includes(u.id);
      return `<div class="card ${lv ? 'locked' : ''} ${eq && save.equipped.special === u.id ? 'sel' : ''}"><div class="icon">${u.icon}</div><div class="grow"><b>${esc(bi(u.name))}</b><div class="muted">${esc(bi(u.desc))}</div>${lv ? `<div class="muted">🔒 ${L('Niveau', 'Level')} ${u.level}</div>` : ''}</div>
      ${owned ? (eq ? `<button class="small" data-eq="${u.id}">${save.equipped.special === u.id ? '✔' : L('Équiper', 'Equip')}</button>` : '<span>✔</span>') : `<button data-unlock="${u.id}" ${lv ? 'disabled' : ''} class="${save.stars >= u.cost && !lv ? 'primary' : ''}">⭐ ${u.cost}</button>`}</div>`;
    }).join('')}</div>${sp.length === 0 ? `<p class="muted">${L('Achetez un bouclier, une surcharge ou un écran de fumée pour la touche spéciale.', 'Buy a shield, boost or smoke for the special key.')}</p>` : ''}`;
  } else {
    body = `<h3>${L('Dirigeables', 'Airships')}</h3><div class="col">${AIRSHIPS.map((a) => {
      const owned = save.ownedShips.includes(a.id); const lock = eco.shipLock(a.id); const sel = save.airship === a.id; const s2 = computeStats(a.id);
      return `<div class="card ${sel ? 'sel' : ''} ${!owned && lock ? 'locked' : ''}"><img src="${shipThumb(a.id, save.livery)}" style="height:84px;width:64px;object-fit:contain"><div class="grow"><b>${L('Gén.', 'Gen')} ${a.gen} · ${esc(bi(a.name))}</b> <span class="pill">${a.size}</span><div class="muted">${esc(bi(a.desc))}</div>${statBars(s2)}${!owned && lock ? `<div class="muted">🔒 ${lock === 'level' ? L('Niveau', 'Level') + ' ' + a.level : L('Terminez : ', 'Complete: ') + esc(bi(missionById(a.requires!).title))}</div>` : ''}</div>
      ${owned ? `<button data-sel="${a.id}" ${sel ? 'disabled' : ''}>${sel ? '✔' : L('Choisir', 'Select')}</button>` : `<button data-buy="${a.id}" ${lock ? 'disabled' : ''} class="${!lock && save.stars >= a.cost ? 'primary' : ''}">⭐ ${a.cost}</button>`}</div>`;
    }).join('')}</div>
    <h3>${L('Peinture', 'Livery')}</h3><div class="row">${LIVERIES.map((l) => `<div class="card ${save.livery === l.id ? 'sel' : ''}" style="flex-direction:column;gap:2px;padding:6px"><img src="${shipThumb(save.airship, l.id)}" style="height:54px"><button class="small" data-cos="livery:${l.id}">${save.ownedLiveries.includes(l.id) ? (save.livery === l.id ? '✔' : esc(bi(l))) : '⭐ ' + l.cost}</button></div>`).join('')}</div>
    <h3>${L('Emblème', 'Emblem')}</h3><div class="row">${EMBLEMS.map((e) => `<button class="small ${save.emblem === e.id ? 'primary' : ''}" data-cos="emblem:${e.id}">${e.icon} ${save.ownedEmblems.includes(e.id) ? '' : '⭐' + e.cost}</button>`).join('')}</div>
    <h3>${L('Traînée', 'Trail')}</h3><div class="row">${TRAILS.map((t) => `<button class="small ${save.trail === t.id ? 'primary' : ''}" data-cos="trail:${t.id}">${t.id === 'none' ? L('Aucune', 'None') : t.id === 'rainbow' ? '🌈' : '✨ ' + t.id} ${save.ownedTrails.includes(t.id) ? '' : '⭐' + t.cost}</button>`).join('')}</div>`;
  }
  const n = showScreen(h(`<div class="screen solid"><div class="panel wide"><div class="topbar"><h2>🛠️ ${L('Atelier', 'Workshop')}</h2>${statusBar()}<button class="small" data-a="back">⬅</button></div>${tabs}${body}</div></div>`));
  const again = (t: Tab = tab) => { const sc = n.scrollTop; const p = n.querySelector('.panel')!.scrollTop; openWorkshop(t, back); const nn = document.querySelector<HTMLElement>('#ui .screen'); if (nn) { nn.scrollTop = sc; nn.querySelector('.panel')!.scrollTop = p; } };
  const res = (r: eco.BuyResult, ok = 'powerup' as const) => { if (r.ok) { audio.sfx(ok); } else { audio.sfx('hit'); flash(whyText(r.why)); } again(); };
  on(n, '[data-t]', (_e, el) => again(el.dataset.t as Tab));
  on(n, '[data-a=back]', () => back());
  on(n, '[data-up]', (_e, el) => res(eco.buyUpgrade(el.dataset.up!)));
  on(n, '[data-unlock]', (_e, el) => res(eco.buyUnlock(el.dataset.unlock!)));
  on(n, '[data-eq]', (_e, el) => { eco.equipSpecial(el.dataset.eq!); audio.sfx('click'); again(); });
  on(n, '[data-buy]', (_e, el) => res(eco.buyShip(el.dataset.buy!)));
  on(n, '[data-sel]', (_e, el) => { eco.selectShip(el.dataset.sel!); audio.sfx('click'); again(); });
  on(n, '[data-cos]', (_e, el) => { const [k, id] = el.dataset.cos!.split(':'); res(eco.buyCosmetic(k as 'livery', id)); });
}
function statBars(s: ReturnType<typeof computeStats>) {
  const row = (label: string, v: number, max: number) => `<div style="display:grid;grid-template-columns:70px 1fr 40px;gap:6px;align-items:center;font-size:11px"><span>${label}</span><div class="bar"><i style="width:${Math.min(100, (v / max) * 100)}%"></i></div><span>${Math.round(v)}</span></div>`;
  return row(L('Coque', 'Hull'), s.maxHull, 700) + row(L('Vitesse', 'Speed'), s.speed, 480) + row(L('Agilité', 'Agility'), s.inertia * 25, 120) + row(L('Carburant', 'Fuel'), s.maxFuel, 400) + row(L('Soute', 'Cargo'), s.cargo, 50) + row(L('Canons', 'Guns'), s.hardpoints, 10) + (s.def.wingmen ? `<div style="font-size:11px">🛩️ ${L('Ailiers', 'Wingmen')}: ${s.def.wingmen}</div>` : '');
}
export { closeAll };
