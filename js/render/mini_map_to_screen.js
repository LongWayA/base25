// @ts-check
/** 
 * @copyright Copyright (c) 2026, AnBr75. All rights reserved.
 * @author AnBr75
 * @name mini_map_to_screen.js
 * @version created 20.12m.2026 
 * Code review: Gemini AI
*/

/**
 * @fileoverview Рисуем на экране мини карту
 */

/** @typedef {import('../maps/map.js').LevelMap} LevelMap */
/** @typedef {import('../player/player.js').Player} Player */


import { TILES_COLORS } from '../maps/map_set.js';

import { enemiesManager } from '../enemies/enemies.js';

/**
 * @callback RenderMiniMapFn
 * @param {CanvasRenderingContext2D} ctx
 * @param {LevelMap} levelMap
 * @param {Player} player
 * @param {number} x0_pxl
 * @param {number} y0_pxl
 * @param {number} tiles_pxl
 * @returns {void}
 */

/**
 * @typedef {Object} MiniMap
 * @property {() => void} iniM
 * @property {RenderMiniMapFn} renderMiniMap
 */

const BAG = '#ff00ff';

/** @type {MiniMap} */
const miniMap = {

    iniM() {
    },

    /**
     * 
     * @param {CanvasRenderingContext2D} ctx // экран для отрисовки
     * @param {LevelMap} levelMap // карта уровня которую отрисовываем в 2д
     * @param {Player} player // игрок
     * @param {number} x0_pxl // позиция карты по х
     * @param {number} y0_pxl // позиция карты по у
     * @param {number} tiles_pxl // размер одного тайла в пикселях, если ctx.fillRect рисует в пикселях 
     * 
     * @returns {void}
     */
    renderMiniMap(ctx, levelMap, player, x0_pxl, y0_pxl, tiles_pxl) {

        // вся карта это большой квадрат и на нем нарисовано множество маленьких квадратов
        // а то точнее 64 * 64 = 4 096 - получилось достаточно много!

        let z = 0;

        let map_width_pxl = levelMap.map_width_in_tiles * tiles_pxl; // размер карты по ширине
        let map_height_pxl = levelMap.map_height_in_tiles * tiles_pxl; // размер карты по высоте

        ctx.fillStyle = TILES_COLORS[100]; //задаем цвет которым рисуем квадрат
        ctx.fillRect(x0_pxl, y0_pxl, map_width_pxl, map_height_pxl);// рисуем залитый квадрат карты

        for (let y = 0; y < levelMap.map_height_in_tiles; y++) {// счет с нуля потому 63 < 64 это 64 по колич
            for (let x = 0; x < levelMap.map_width_in_tiles; x++) {
                // y * width + x 
                z = (y << levelMap.map_shift_in_tiles) | x;
                const tile = levelMap.map[z];
                ctx.fillStyle = TILES_COLORS[tile] ?? BAG;// задаем цвет тайла или противный розовый если не нашли
                // тайл рисуем как залитый квадратик
                ctx.fillRect(x0_pxl + x * tiles_pxl, y0_pxl + y * tiles_pxl, tiles_pxl, tiles_pxl);
                // }
            }
        }

        // // Рисуем игрока и вектор его взгляда
        // const px = x0_pxl + player.posX * tiles_pxl;
        // const py = y0_pxl + player.posY * tiles_pxl;
        // ctx.fillStyle = TILES_COLORS[101];
        // ctx.fillRect(px - 2, py - 2, 4, 4);
        // ctx.strokeStyle = TILES_COLORS[101];
        // ctx.beginPath();
        // ctx.moveTo(px, py);
        // ctx.lineTo(px + player.dirX * tiles_pxl * 2, py + player.dirY * tiles_pxl * 2);
        // ctx.stroke();

        ///////////////////////////
        // // Рисуем игрока (треугольник) и вектор его взгляда (хвостик)
        // const px = x0_pxl + player.posX * tiles_pxl;
        // const py = y0_pxl + player.posY * tiles_pxl;

        // // 1. Сначала рисуем длинный "хвостик" взгляда (в мировых координатах, как и было)
        // ctx.strokeStyle = TILES_COLORS[101];
        // ctx.beginPath();
        // ctx.moveTo(px, py);
        // ctx.lineTo(px + player.dirX * tiles_pxl, py + player.dirY * tiles_pxl);
        // ctx.stroke();

        // // 2. Рисуем сам треугольник, поворачивая систему координат Canvas
        // ctx.save(); // Сохраняем текущее состояние холста
        // ctx.translate(px, py); // Переносим точку (0, 0) прямо в центр игрока
        // ctx.rotate(player.rotationAngleRad); // Поворачиваем холст на угол взгляда игрока

        // const size = Math.max(4, tiles_pxl * 0.35); // Размер треугольника подстроится под размер клетки

        // ctx.fillStyle = TILES_COLORS[101];
        // ctx.beginPath();
        // ctx.moveTo(size, 0);                 // Нос треугольника (смотрит вперёд)
        // ctx.lineTo(-size * 0.7, -size * 0.6); // Левый задний угол
        // ctx.lineTo(-size * 0.3, 0);          // Небольшая выемка сзади (чтобы получился красивый "хвост" как у курсора)
        // ctx.lineTo(-size * 0.7, size * 0.6);  // Правый задний угол
        // ctx.closePath();                     // Замыкаем контур
        // ctx.fill();

        // ctx.restore(); // Возвращаем холст в исходное состояние, чтобы остальная карта не повернулась!
        // /////////////////////

////////////////////////////////////////////////

const px = x0_pxl + player.posX * tiles_pxl;
const py = y0_pxl + player.posY * tiles_pxl;

const viewDist = tiles_pxl * 5; // Дальность отрисовки конуса обзора (в пикселях)

// 1. Рисуем полупрозрачный сектор обзора (конус FOV)
// Левый крайний луч = dir - plane, правый крайний луч = dir + plane
const leftRayX = px + (player.dirX - player.planeX) * viewDist;
const leftRayY = py + (player.dirY - player.planeY) * viewDist;
const rightRayX = px + (player.dirX + player.planeX) * viewDist;
const rightRayY = py + (player.dirY + player.planeY) * viewDist;

ctx.strokeStyle = 'rgba(255, 0, 34, 0.15)'; // Полупрозрачный жёлтый свет (можно поменять цвет)
ctx.beginPath();
ctx.moveTo(px, py);
ctx.lineTo(leftRayX, leftRayY);
ctx.stroke();


ctx.strokeStyle = 'rgba(0, 17, 255, 0.15)'; // Полупрозрачный жёлтый свет (можно поменять цвет)
ctx.beginPath();
ctx.moveTo(px, py);
ctx.lineTo(rightRayX, rightRayY);
ctx.stroke();

// 2. Рисуем линию плоскости камеры (основание треугольника обзора) — по желанию
ctx.strokeStyle = 'rgba(174, 0, 255, 0.4)';
ctx.beginPath();
ctx.moveTo(leftRayX, leftRayY);
ctx.lineTo(rightRayX, rightRayY);
ctx.stroke();

// 3. Рисуем центральный "хвостик" взгляда
ctx.strokeStyle = TILES_COLORS[101];
ctx.beginPath();
ctx.moveTo(px, py);
ctx.lineTo(px + player.dirX * tiles_pxl * 2, py + player.dirY * tiles_pxl * 2);
ctx.stroke();

// 4. Рисуем треугольник игрока
ctx.save();
ctx.translate(px, py);
ctx.rotate(player.rotationAngleRad);

const size = Math.max(4, tiles_pxl * 0.35);
ctx.fillStyle = TILES_COLORS[101];
ctx.beginPath();
ctx.moveTo(size, 0);
ctx.lineTo(-size * 0.7, -size * 0.6);
ctx.lineTo(-size * 0.3, 0);
ctx.lineTo(-size * 0.7, size * 0.6);
ctx.closePath();
ctx.fill();

ctx.restore();


////////////////////////////////////////////////

for (const enemy of enemiesManager.list) {
    if (enemy.isDead) continue;
    ctx.fillStyle = '#ff2222';
    ctx.fillRect(
        x0_pxl + enemy.x * tiles_pxl - 2,
        y0_pxl + enemy.y * tiles_pxl - 2,
        4, 4
    );
}

    },

};



export { miniMap }