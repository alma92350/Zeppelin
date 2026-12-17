import Phaser from 'phaser';
/** Global event bus between Phaser scenes and DOM screens. */
export const bus = new Phaser.Events.EventEmitter();
