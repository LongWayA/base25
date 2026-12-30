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
}
iniM();

function update() {

  let dt = 0.02;

  player.updatePlayer(levelMap, input, dt)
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

}

ctx.fillStyle = '#222222';
ctx.fillRect(0, 0, SCREEN_W, SCREEN_H);

/**
 * Главный игровой цикл.
 * @returns {void}
 */
function gameLoop() {

  update();
  render2d();
  render3d();

  requestAnimationFrame(gameLoop);
}

export { gameLoop }