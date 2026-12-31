// @ts-check
/** 
 * @copyright Copyright (c) 2026, AnBr75. All rights reserved.
 * @author AnBr75
 * @name base25.js
 * @version created 19.12m.2026 
 * Code review: Gemini AI
*/

/**
 * @fileoverview Подземелье.
 */

import { miniMap } from './render/mini_map_to_screen.js';
import { map3dView } from './render/map_to_3d.js';


import { levelMap } from './maps/map.js';
import { player } from './player/player.js';

import { input } from './input/input.js';

import { } from './render/dda.js';

// web
import { get_text_requests } from "./web/counter.js";

// 1. Импортируем новые модули
import { enemySprites } from './enemies/enemy_sprites.js';
import { enemiesManager } from './enemies/enemies.js';
import { spriteRenderer } from './enemies/e_sprites.js';
import { weapon } from './enemies/weapon.js';

import { sound } from './sound/sound.js'


/** @type {HTMLCanvasElement | null} */
const canvas = /** @type {HTMLCanvasElement | null} */ (document.getElementById('screen'));
if (!canvas) {
  throw new Error('Не найден элемент <canvas id="screen"> на html странице.');
}

/** @type {CanvasRenderingContext2D | null} */
const ctx0 = canvas.getContext('2d');
if (!ctx0) {
  throw new Error('Не удалось инициализировать 2D-контекст рисования Canvas.');
}

// Фиксируем не-null значение в ctx
const ctx = ctx0;

const SCREEN_W = canvas.width;
const SCREEN_H = canvas.height;


// INI
function iniM() {
  input.iniM();
  map3dView.iniM(SCREEN_W);

  enemySprites.iniM();
  spriteRenderer.iniM();
  enemiesManager.iniM();

window.addEventListener('keydown', (e) => {
  if (e.code === 'Equal' || e.code === 'NumpadAdd') {
    sound.changeVolume(0.1);
  } else if (e.code === 'Minus' || e.code === 'NumpadSubtract') {
    sound.changeVolume(-0.1);
  } else if (e.code === 'KeyM') {
    sound.toggleMute();
  }
});

}
iniM();

function update() {

  let dt = 0.02;

  player.updatePlayer(levelMap, input, dt)

  enemiesManager.updateEnemies(levelMap, player, dt);
  weapon.updateWeapon(levelMap, player, input, enemiesManager.list, dt);

}

function render2d() {

  let x0_pxl = 10;
  let y0_pxl = 370;
  let tiles_pxl = 5;
  // 1 клетка = 3x3 пикселя (вся карта 192x192 px)
  miniMap.renderMiniMap( ctx, levelMap, player, x0_pxl, y0_pxl, tiles_pxl);

}

function render3d() {

  let x0_pxl = 10;
  let y0_pxl = 370;
  let x0_pxl_2d = 10;
  let y0_pxl_2d = 370;
  let tiles_pxl_2d = 5;

  //
  map3dView.render3DView(ctx, levelMap, player, x0_pxl_2d, y0_pxl_2d, tiles_pxl_2d, x0_pxl, y0_pxl, SCREEN_W, SCREEN_H/2);

 // Слой 1: Стены + получаем Z-буфер расстояний
  const zBuffer = map3dView.zBuffer;

  // Слой 2: Спрайты врагов (с перекрытием стенами через zBuffer)
  spriteRenderer.renderSprites(ctx, player, enemiesManager.list, zBuffer, SCREEN_W, SCREEN_H/2);

  // Слой 3: Пистолет в руках и прицел (поверх 3D-окна высотой VIEW_3D_H)
  weapon.renderWeapon(ctx, SCREEN_W, SCREEN_H/2);

// Красная вспышка при попадании врага по игроку
  if (enemiesManager.playerDamageFlash > 0) {
    ctx.fillStyle = 'rgba(255, 0, 0, 0.35)';
    ctx.fillRect(0, 0, SCREEN_W, SCREEN_H/2);
  }

  // Полоска здоровья игрока в левом верхнем углу 3D-окна
  ctx.fillStyle = '#000000';
  ctx.fillRect(10, 10, 104, 16);
  ctx.fillStyle = player.health > 30 ? '#22cc44' : '#ff2222';
  ctx.fillRect(12, 12, Math.max(0, player.health), 12);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 11px monospace';
  ctx.fillText(`HP: ${player.health}`, 18, 22);

const volText = sound.isMuted ? 'VOL: MUTE (M)' : `VOL: ${Math.round(sound.volume * 100)}% (-/+)`;
ctx.fillStyle = 'rgba(0, 0, 0, 0.6)';
ctx.fillRect(SCREEN_W - 145, 10, 135, 18);
ctx.fillStyle = sound.isMuted ? '#ff5555' : '#ffffff';
ctx.font = 'bold 11px monospace';
ctx.fillText(volText, SCREEN_W - 138, 23);



}

ctx.fillStyle = '#222222';
ctx.fillRect(0, 0, SCREEN_W, SCREEN_H);

/**
 * Главный игровой цикл.
 * @returns {void}
 */
function gameLoop() {

  // Очищаем фон каждый кадр, чтобы не оставалось следов
  ctx.fillStyle = '#222222';
  ctx.fillRect(0, 0, SCREEN_W, SCREEN_H);

  update();
  render2d();
  render3d();

  requestAnimationFrame(gameLoop);
}

export { gameLoop }