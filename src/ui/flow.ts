import { bus } from '../core/bus';
import type { MissionResult } from '../game/runner';
import type { MissionScene } from '../game/MissionScene';
import { missionById } from '../data/missions';
import { applyResult } from '../systems/progress';
import { audio } from '../systems/audio';
import { t, tt } from '../i18n';
import { closeAll, esc, h, on, showScreen } from './dom';
import { pilotLevel } from '../systems/save';
import { airshipById } from '../data/airships';
import { settings } from '../systems/settings';

let game: Phaser.Game;
const sceneOf = () => game.scene.getScene('Mission') as MissionScene;
let lastMissionId = '';
let hubOpener: (() => void) | null = null;
export function setHubOpener(fn: () => void) { hubOpener = fn; }
export function initFlow(g: Phaser.Game) {
  game = g;
  bus.on('mission:paused', (p: boolean) => (p ? showPause() : closeAll()));
  bus.on('mission:end', (res: MissionResult) => showResults(res));
  bus.on('mission:shutdown', () => {});
}

export function startMission(id: string, opts: { checkpoint?: unknown; deaths?: number } = {}) {
  closeAll(); lastMissionId = id;
  audio.unlock();
  game.scene.stop('Menu'); game.scene.stop('Mission');
  game.scene.start('Mission', { missionId: id, checkpoint: opts.checkpoint, deaths: opts.deaths ?? 0 });
}
export function gotoHub() {
  closeAll(); game.scene.stop('Mission');
  if (!game.scene.isActive('Menu')) game.scene.start('Menu');
  audio.stopAllLoops(); audio.setIntensity(0); audio.playSong('menu');
  hubOpener?.();
}

function showPause() {
  const m = sceneOf().mission;
  const n = showScreen(h(`<div class="screen"><div class="panel">
    <h2>⏸ ${esc(t('paused'))}</h2><p class="muted">${esc(tt(m.title))}</p>
    <div class="col">
      <button class="primary" data-a="resume">${esc(t('resume'))}</button>
      <button data-a="restart">${esc(t('restart'))}</button>
      <button class="danger" data-a="quit">${esc(t('quit'))}</button>
    </div></div></div>`));
  on(n, 'button', (_e, el) => {
    const a = el.dataset.a;
    if (a === 'resume') sceneOf().setPaused(false);
    else if (a === 'restart') startMission(m.id, { deaths: 0 });
    else { const sc = sceneOf(); applyResult({ missionId: m.id, success: false, reason: 'quit', collectedStars: sc.mstate.stars, rewardStars: 0, xp: Math.round(sc.xpGain * 0.5), medal: 0, bonusDone: [], bonusAll: [], hullPct: 0, time: 0, kills: sc.mstate.killsAny, rescued: sc.mstate.rescued, delivered: sc.mstate.delivered, unloaded: sc.mstate.unloaded, checkpoint: null, deaths: 0 }, m.endless ? 2 : 1); gotoHub(); }
  });
}

function showResults(res: MissionResult) {
  const m = missionById(res.missionId);
  const first = applyResult(res, m.endless ? 2 : 1);
  const medal = ['', '🥉', '🥈', '🥇'][res.medal];
  const bonus = m.bonus.map((b) => `<div>${res.bonusDone.includes(b.id) ? '✅' : '⬜'} ${esc(tt(b.label))}</div>`).join('');
  const nextShip = first.unlockedShips.map((id) => `<p>🎉 ${esc(tt(airshipById(id).name))} !</p>`).join('');
  const sc = sceneOf();
  const canCp = !res.success && res.checkpoint;
  const n = showScreen(h(`<div class="screen"><div class="panel">
    <h2>${res.success ? '🏆 ' + esc(t('victory')) : '💥 ' + esc(t('defeat'))}</h2>
    <p class="muted">${esc(tt(m.title))}${res.success ? '' : ' — ' + esc(t('reason_' + res.reason))}</p>${res.success || !res.detail ? '' : `<p class="muted">💥 ${esc(res.detail)}</p>`}
    ${res.success ? `<div class="big medal">${medal}</div>` : ''}
    <p>⭐ <b class="stars">+${first.stars}</b> · XP +${first.xp}${first.levelUp ? ` · <span class="pill">${esc(t('levelUp'))} ${first.level}</span>` : ''}</p>
    ${nextShip}
    ${res.success && res.missionId === 'vl_boss' ? `<p class="tc" style="font-size:18px">🎉 ${esc(t('expeditionDone'))}</p>` : ''}
    ${res.success && bonus ? `<h3>${esc(t('bonus'))}</h3>${bonus}` : ''}
    <p class="muted">${esc(t('time'))}: ${Math.round(res.time)} s · ${esc(t('kills'))}: ${res.kills}${res.rescued ? ` · 🧍 ${res.rescued}` : ''}</p>
    <div class="col" style="margin-top:10px">
      ${res.success ? `<button class="primary" data-a="next">${esc(t('continue'))}</button><button data-a="retry">${esc(t('retry'))}</button>` : `${canCp ? `<button class="primary" data-a="cp">${esc(t('retryCp'))}</button>` : ''}<button ${canCp ? '' : 'class="primary"'} data-a="retry">${esc(t('retry'))}</button>`}
      <button data-a="menu">${esc(t('menu'))}</button>
    </div></div></div>`));
  const deaths = (sc.deaths ?? 0) + (res.success ? 0 : 1);
  on(n, 'button', (_e, el) => {
    const a = el.dataset.a;
    if (a === 'cp') startMission(m.id, { checkpoint: res.checkpoint, deaths });
    else if (a === 'retry') startMission(m.id, { deaths: res.success ? 0 : deaths });
    else gotoHub();
  });
  void pilotLevel; void settings;
}
