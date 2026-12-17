import Phaser from 'phaser';
import { ACTIONS, getBindings, isDown, keyVector, relativeTarget, steerToTarget, type Action, type Vec } from './bindings';
import { settings } from './settings';

export type Device = 'keyboard' | 'mouse' | 'touch' | 'gamepad';

export interface InputState {
  move: Vec;
  fire: boolean;
  bomb: boolean;
  special: boolean;
  board: boolean;
  /** edge-triggered (true only on the frame the action was pressed) */
  pausePressed: boolean;
  weaponNext: boolean; weaponPrev: boolean; payload: boolean; altUp: boolean; altDown: boolean; specialPressed: boolean; boardPressed: boolean;
  device: Device;
}

/**
 * Single input abstraction. Keyboard (physical key codes → AZERTY default), mouse, touch and gamepad
 * all produce one InputState; the last-used device wins (HUD hints follow it).
 */
export class InputManager {
  private pressed = new Set<string>();
  private prev = new Set<Action>();
  device: Device;
  autoFire: boolean;
  /** held virtual buttons (touch UI) */
  virtual = new Set<Action>();

  private mouseTarget: Vec | null = null;
  private touchTarget: Vec | null = null;
  private touchStart: Vec | null = null;
  private shipAtStart: Vec = { x: 0, y: 0 };
  private steeringPointerId: number | null = null;
  private mouseFire = false;
  private mouseBomb = false;
  private mouseSpecial = false;
  private wheel = 0;
  shipPos: Vec = { x: 0, y: 0 };

  private onKeyDown = (e: KeyboardEvent) => {
    if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
    if (e.code === 'Space' || e.code.startsWith('Arrow') || e.code === 'Tab') e.preventDefault();
    this.pressed.add(e.code);
    this.device = 'keyboard';
  };
  private onKeyUp = (e: KeyboardEvent) => this.pressed.delete(e.code);
  private onBlur = () => { this.pressed.clear(); this.mouseFire = this.mouseBomb = this.mouseSpecial = false; this.virtual.clear(); };
  private onContext = (e: Event) => e.preventDefault();
  private onWheel = (e: WheelEvent) => { this.wheel += Math.sign(e.deltaY); };

  constructor(private scene: Phaser.Scene) {
    const coarse = window.matchMedia?.('(pointer: coarse)').matches ?? false;
    this.device = coarse ? 'touch' : 'mouse';
    this.autoFire = settings.autoFire ?? coarse;
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
    window.addEventListener('blur', this.onBlur);
    window.addEventListener('wheel', this.onWheel, { passive: true });
    scene.game.canvas.addEventListener('contextmenu', this.onContext);
    scene.input.addPointer(2);
    scene.input.on('pointerdown', this.onPointerDown, this);
    scene.input.on('pointermove', this.onPointerMove, this);
    scene.input.on('pointerup', this.onPointerUp, this);
    scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.destroy());
  }

  private isTouch(p: Phaser.Input.Pointer) { return p.wasTouch || (p.event as PointerEvent | undefined)?.pointerType === 'touch'; }

  private onPointerDown(p: Phaser.Input.Pointer, over: unknown[]) {
    if (over && over.length) return; // pressed a UI button
    if (this.isTouch(p)) {
      this.device = 'touch';
      if (this.steeringPointerId === null) {
        this.steeringPointerId = p.id;
        this.touchStart = { x: p.x, y: p.y };
        this.shipAtStart = { ...this.shipPos };
        this.touchTarget = { ...this.shipPos };
      }
    } else {
      this.device = 'mouse';
      this.mouseTarget = { x: p.x, y: p.y };
      this.mouseFire = p.leftButtonDown();
      this.mouseBomb = p.rightButtonDown();
      this.mouseSpecial = p.middleButtonDown();
    }
  }
  private onPointerMove(p: Phaser.Input.Pointer) {
    if (this.isTouch(p)) {
      if (p.id === this.steeringPointerId && this.touchStart) this.touchTarget = relativeTarget(this.shipAtStart, this.touchStart, { x: p.x, y: p.y });
    } else {
      if (this.device !== 'gamepad') this.device = this.device === 'keyboard' && this.pressed.size ? 'keyboard' : 'mouse';
      this.mouseTarget = { x: p.x, y: p.y };
      this.mouseFire = p.leftButtonDown();
      this.mouseBomb = p.rightButtonDown();
      this.mouseSpecial = p.middleButtonDown();
    }
  }
  private onPointerUp(p: Phaser.Input.Pointer) {
    if (this.isTouch(p)) {
      if (p.id === this.steeringPointerId) { this.steeringPointerId = null; this.touchStart = null; this.touchTarget = null; }
    } else {
      this.mouseFire = p.leftButtonDown(); this.mouseBomb = p.rightButtonDown(); this.mouseSpecial = p.middleButtonDown();
    }
  }

  private pad(): { move: Vec; held: Set<Action> } | null {
    const pads = navigator.getGamepads?.() ?? [];
    for (const gp of pads) {
      if (!gp || !gp.connected) continue;
      const b = (i: number) => !!gp.buttons[i]?.pressed;
      const held = new Set<Action>();
      if (b(0) || b(7)) held.add('fire');
      if (b(1) || b(6)) held.add('bomb');
      if (b(2)) held.add('special');
      if (b(3)) held.add('payload');
      if (b(5)) held.add('weaponNext');
      if (b(4)) held.add('weaponPrev');
      if (b(9)) held.add('pause');
      if (b(12)) held.add('altUp');
      if (b(13)) held.add('altDown');
      if (b(8)) held.add('board');
      let x = gp.axes[0] ?? 0, y = gp.axes[1] ?? 0;
      if (b(14)) x = -1; if (b(15)) x = 1;
      const m = Math.hypot(x, y);
      if (m < 0.2) { x = 0; y = 0; } else if (m > 1) { x /= m; y /= m; }
      if (m >= 0.2 || held.size) return { move: { x, y }, held };
      return { move: { x: 0, y: 0 }, held };
    }
    return null;
  }

  read(): InputState {
    const b = getBindings();
    const kv = keyVector(this.pressed, b);
    const pad = this.pad();
    if (pad && (pad.move.x || pad.move.y || pad.held.size)) this.device = 'gamepad';
    let move: Vec = kv;
    if (kv.x === 0 && kv.y === 0) {
      if (this.device === 'gamepad' && pad) move = pad.move;
      else if (this.device === 'touch' && this.touchTarget) move = steerToTarget(this.shipPos, this.touchTarget, 4, 60);
      else if (this.device === 'mouse' && this.mouseTarget) move = steerToTarget(this.shipPos, this.mouseTarget);
    }
    const held = new Set<Action>();
    for (const a of ACTIONS) if (isDown(this.pressed, a, b) || this.virtual.has(a) || pad?.held.has(a)) held.add(a);
    if (this.mouseFire) held.add('fire');
    if (this.mouseBomb) held.add('bomb');
    if (this.mouseSpecial) held.add('special');
    if (this.autoFire && this.steeringPointerId !== null) held.add('fire');
    if (this.wheel) { held.add(this.wheel > 0 ? 'weaponNext' : 'weaponPrev'); this.wheel = 0; }
    const edge = (a: Action) => held.has(a) && !this.prev.has(a);
    const out: InputState = {
      move, fire: held.has('fire'), bomb: held.has('bomb'), special: held.has('special'), board: held.has('board'),
      pausePressed: edge('pause'), weaponNext: edge('weaponNext'), weaponPrev: edge('weaponPrev'), payload: edge('payload'),
      altUp: edge('altUp'), altDown: edge('altDown'), specialPressed: edge('special'), boardPressed: edge('board'), device: this.device,
    };
    this.prev = held;
    return out;
  }

  destroy() {
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
    window.removeEventListener('blur', this.onBlur);
    window.removeEventListener('wheel', this.onWheel);
    this.scene.game.canvas?.removeEventListener('contextmenu', this.onContext);
    this.scene.input.off('pointerdown', this.onPointerDown, this);
    this.scene.input.off('pointermove', this.onPointerMove, this);
    this.scene.input.off('pointerup', this.onPointerUp, this);
  }
}
