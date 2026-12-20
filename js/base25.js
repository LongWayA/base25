// @ts-check
/** 
 * @copyright Copyright (c) 2026, AnBr75. All rights reserved.
 * @author AnBr75
 * @name base25.js
 * @version created 19.12m.2026 
 * Code review: Gemini AI
*/

/**
 * @fileoverview Главный управляющий модуль (точка входа приложения).
 */

import { miniMap } from './render/mini_map_to_screen.js';
import { map3dView } from './render/map_to_3d.js';


import { levelMap } from './maps/map.js';
import { player } from './player.js';

import { input } from './input/input.js';

import { } from './render/dda.js';




/////////////////////////////
/*
Для рейкастинга (алгоритм DDA — Digital Differential Analyzer), где на каждый кадр выпускаются сотни лучей, 
пошагово проверяющих клетки сетки, одномерный Uint8Array или Uint16Array — это золотой стандарт. 

• Младшие 8 бит (0..255): ID текстуры стены (tile & 0xFF).
• Следующие 4 бита (0..15): Тип объекта (глухая стена, раздвижная дверь, секретный блок, полупрозрачная решетка) ((tile >> 8) & 0x0F).
• Старшие 4 бита (0..15): Уровень освещенности или флаг проходимости ((tile >> 12) & 0x0F).

• Битовый сдвиг вместо умножения (если ширина карты — степень двойки: 32, 64, 128). 
Вместо медленного y * width + x пишется (y << 6) | x (для карты 64×64). Это выполняется 
за один такт процессора и идеально подходит для горячего цикла DDA.
• Разделяемый буфер (ArrayBuffer) для работы со строками. Если очень хочется обращаться 
к строкам, можно создать один общий ArrayBuffer и нарезать его на «вьюшки» (views) 
через .subarray(), но для рейкастинга это обычно медленнее, чем плоский массив.
*/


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

input.iniM();


function update() {

  let dt = 0.02;

  player.updatePlayer(levelMap, input, dt)
}

function render2d() {

  let x0_pxl = 10;
  let y0_pxl = 370;
  let tiles_pxl = 5;
  // 1 клетка = 3x3 пикселя (вся карта 192x192 px)
  miniMap.renderMiniMap(levelMap, player, ctx, x0_pxl, y0_pxl, tiles_pxl);

}

function render3d() {

  let x0_pxl = 10;
  let y0_pxl = 10;
  let tiles_pxl = 5;

  //
  map3dView.render3DView(levelMap, ctx, x0_pxl, y0_pxl, tiles_pxl);

}

ctx.fillStyle = '#222222';
ctx.fillRect(0, 0, SCREEN_W, SCREEN_H);

/**
 * Главный игровой цикл.
 * @returns {void}
 */
function gameLoop() {

  let width = 100;
  let height = 100;

  // 1. Потолок и пол
  ctx.fillStyle = '#222222';
  ctx.fillRect(0, 0, width, height / 2);
  ctx.fillStyle = '#3d3d3d';
  ctx.fillRect(0, height / 2, width, height / 2);

  update();
  render2d();
  render3d();

  requestAnimationFrame(gameLoop);
}

export { gameLoop }