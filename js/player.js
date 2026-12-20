// @ts-check
/** 
 * @copyright Copyright (c) 2026, AnBr75. All rights reserved.
 * @author AnBr75
 * @name player.js
 * @version created 20.12m.2026 
 * Code review: Gemini AI
*/

/** @typedef {import('./maps/map.js').LevelMap} LevelMap */
/** @typedef {import('./input/input.js').Input} Input */

/**
 * @typedef {Object} Player
 *
 * @property {number} posX
 * @property {number} posY 
 * @property {number} dirX 
 * @property {number} dirY  
 * @property {number} planeX 
 * @property {number} planeY
 * @property {number} moveSpeed
 * @property {number} rotSpeed
 * 
 * @property {() => void} iniM
 * @property {(levelMap : LevelMap, x : number,  y : number) => boolean} canWalk
 * @property {(levelMap : LevelMap, input : Input, dt : number) => void} updatePlayer 
 */
 
/**
 * @fileoverview Главный управляющий модуль (точка входа приложения).
 */

/** @type {Player} */
const player = {

  // Позиция измеряется в клетках от левого верхнего угла карты (0, 0).
  // Целая часть = индекс клетки, дробная часть = положение внутри клетки.
  posX: 2.0,
  posY: 2.0,

  // Вектор направления взгляда (единичный вектор, длина = 1).
  // Сейчас игрок смотрит строго вправо (по оси X).
  dirX: 1.0,
  dirY: 0.0,

  // Вектор плоскости камеры (всегда перпендикулярен вектору взгляда dir).
  // Длина 0.66 задаёт угол обзора (FOV) примерно 66 градусов (2 * atan(0.66/1)).
  planeX: 0.0,
  planeY: 0.66,

  moveSpeed: 4.0, // Скорость в клетках за секунду
  rotSpeed: 2.5,   // Скорость поворота в радианах за секунду

  iniM() {
  },

    // Проверка проходимости точки (x, y)
       /**
     * 
     * @param {LevelMap} levelMap // карта уровня которую отрисовываем в 2д
     *
     * @param {number} x //
     * @param {number} y // 
     * 
     * @returns {boolean}
     */ 


  canWalk(levelMap, x, y) {

      let z = 0;
      let flags = false;

      const gx = Math.floor(x);
      const gy = Math.floor(y);
      if (gx < 0 || gx >= levelMap.map_width_in_tiles || gy < 0 || gy >= levelMap.map_height_in_tiles) return false;

      z = (gy << levelMap.map_shift_in_tiles) | gx;
      const tile = levelMap.map[z];
      
      if (tile == 0) flags = true;

      return flags;
    },

  // Обновление позиции и поворота игрока
     /**
     * 
     * @param {LevelMap} levelMap // карта уровня которую отрисовываем в 2д
     * @param {Input} input //
     *
     * @param {number} dt //
     * 
     * @returns {void}
     */
  updatePlayer(levelMap, input, dt) {
      const moveStep = player.moveSpeed * dt;
      const margin = 0.25; // Радиус "тела" игрока, чтобы камера не прилипала вплотную к стене

      let moveX = 0, moveY = 0;
      // Вперёд / назад по вектору взгляда (dirX, dirY)
      if (input.keys['KeyW']) { moveX += player.dirX * moveStep; moveY += player.dirY * moveStep; }
      if (input.keys['KeyS']) { moveX -= player.dirX * moveStep; moveY -= player.dirY * moveStep; }
      // Шаг вбок (стрейф) по перпендикулярному вектору (-dirY, dirX)
      if (input.keys['KeyA']) { moveX += player.dirY * moveStep; moveY -= player.dirX * moveStep; }
      if (input.keys['KeyD']) { moveX -= player.dirY * moveStep; moveY += player.dirX * moveStep; }

      // Раздельная проверка X и Y даёт эффект плавного скольжения вдоль стен
      if (player.canWalk(levelMap, player.posX + moveX + Math.sign(moveX) * margin, player.posY)) player.posX += moveX;
      if (player.canWalk(levelMap, player.posX, player.posY + moveY + Math.sign(moveY) * margin)) player.posY += moveY;

      // Поворот камеры с помощью 2D-матрицы поворота
      let rot = 0;
      if (input.keys['ArrowLeft'])  rot = -player.rotSpeed * dt;
      if (input.keys['ArrowRight']) rot =  player.rotSpeed * dt;

      if (rot !== 0) {
        const cos = Math.cos(rot);
        const sin = Math.sin(rot);

        // Поворачиваем вектор взгляда
        const oldDirX = player.dirX;
        player.dirX = player.dirX * cos - player.dirY * sin;
        player.dirY = oldDirX * sin + player.dirY * cos;

        // Синхронно поворачиваем плоскость камеры, чтобы она оставалась перпендикулярной взгляду
        const oldPlaneX = player.planeX;
        player.planeX = player.planeX * cos - player.planeY * sin;
        player.planeY = oldPlaneX * sin + player.planeY * cos;
      }
    },


}

export { player }