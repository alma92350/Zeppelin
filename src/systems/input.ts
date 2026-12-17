import Phaser from 'phaser';
import { DEFAULT_BINDINGS, isDown, keyVector, relativeTarget, steerToTarget, type Vec } from './bindings';

export type Device = 'keyboard' | 'mouse' | 'touch';

export interface InputState {
  move: Vec;
  fire: boolean;
  bomb: boolean;
  special: boolean;
  board: boolean;
  /** true only on the frame pause was pressed */
  pausePressed: boolean;
  device: Device;
}

/**
 * Single input abstraction. Keyboard, mouse and touch all produce one InputState;
 * the last-used device wins (HUD hints follow it).
 */
export class InputManager {
  private pressed = new Set<string>();
  private pauseWas = false;
  device: Device;
  autoFire: boolean;

  // pointer steering state
  private mouseTarget: Vec | null = null;
  private touchTarget: Vec | null = null;
  private touchStart: Vec | null = null;
  private shipAtStart: Vec = { x: 0, y: 0 };
  private steeringPointerId: number | null = null;

  // virtual buttons (touch), set by the UI
  btnFire = false;
  btnBomb = false;
  private mouseFire = false;
  private mouseBomb = false;

  private onKeyDown = (e: KeyboardEvent) => {
    if (e.code === 'Space' || e.code.startsWith('Arrow')) e.preventDefault();
    this.pressed.add(e.code);
    this.device = 'keyboard';
  };
  private onKeyUp = (e: KeyboardEvent) => this.pressed.delete(e.code);
  private onBlur = () => { this.pressed.clear(); this.mouseFire = this.mouseBomb = false; };
  private onContext = (e: Event) => e.preventDefault();

  constructor(private scene: Phaser.Scene) {
    const coarse = window.matchMedia?.('(pointer: coarse)').matches ?? false;
    this.device = coarse ? 'touch' : 'mouse';
    this.autoFire = coarse; // default ON on touch
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
    window.addEventListener('blur', this.onBlur);
    scene.game.canvas.addEventListener('contextmenu', this.onContext);
    scene.input.addPointer(2); // multi-touch: steering finger + button fingers
    scene.input.on('pointerdown', this.onPointerDown, this);
    scene.input.on('pointermove', this.onPointerMove, this);
    scene.input.on('pointerup', this.onPointerUp, this);
    scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.destroy());
  }

  /** Pointers over UI buttons must not steer. */
  uiPointerIds = new Set<number>();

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
      if (p.leftButtonDown()) this.mouseFire = true;
      if (p.rightButtonDown()) this.mouseBomb = true;
    }
  }
  private onPointerMove(p: Phaser.Input.Pointer) {
    if (this.isTouch(p)) {
      if (p.id === this.steeringPointerId && this.touchStart) {
        this.touchTarget = relativeTarget(this.shipAtStart, this.touchStart, { x: p.x, y: p.y });
      }
    } else {
      this.device = 'mouse';
      this.mouseTarget = { x: p.x, y: p.y };
      this.mouseFire = p.leftButtonDown();
      this.mouseBomb = p.rightButtonDown();
    }
  }
  private onPointerUp(p: Phaser.Input.Pointer) {
    if (this.isTouch(p)) {
      if (p.id === this.steeringPointerId) {
        this.steeringPointerId = null; this.touchStart = null; this.touchTarget = null;
      }
    } else {
      this.mouseFire = p.leftButtonDown();
      this.mouseBomb = p.rightButtonDown();
    }
  }

  /** Updated each frame by the scene so relative steering knows where the ship is. */
  shipPos: Vec = { x: 0, y: 0 };

  read(): InputState {
    const kv = keyVector(this.pressed);
    let move: Vec = kv;
    if (kv.x === 0 && kv.y === 0) {
      if (this.device === 'touch' && this.touchTarget) move = steerToTarget(this.shipPos, this.touchTarget, 4, 60);
      else if (this.device === 'mouse' && this.mouseTarget) move = steerToTarget(this.shipPos, this.mouseTarget);
    }
    const pause = isDown(this.pressed, 'pause', DEFAULT_BINDINGS);
    const pausePressed = pause && !this.pauseWas;
    this.pauseWas = pause;
    const touchFire = this.btnFire || (this.autoFire && this.steeringPointerId !== null);
    return {
      move,
      fire: isDown(this.pressed, 'fire') || this.mouseFire || touchFire,
      bomb: isDown(this.pressed, 'bomb') || this.mouseBomb || this.btnBomb,
      special: isDown(this.pressed, 'special'),
      board: isDown(this.pressed, 'board'),
      pausePressed,
      device: this.device,
    };
  }

  destroy() {
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
    window.removeEventListener('blur', this.onBlur);
    this.scene.game.canvas?.removeEventListener('contextmenu', this.onContext);
    this.scene.input.off('pointerdown', this.onPointerDown, this);
    this.scene.input.off('pointermove', this.onPointerMove, this);
    this.scene.input.off('pointerup', this.onPointerUp, this);
  }
}
