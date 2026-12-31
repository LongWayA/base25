// @ts-check
/** 
 * @copyright Copyright (c) 2026, AnBr75. All rights reserved.
 * @author AnBr75
 * @name player.js
 * @version created 20.12m.2026 
 * Code review: Gemini AI
*/

/**
 * @fileoverview игрок
 */

/** @typedef {import('../maps/map.js').LevelMap} LevelMap */
/** @typedef {import('../input/input.js').Input} Input */


/**
 * @typedef {Object} Player
 *
 * @property {number} rotationAngleRad
 * @property {number} posX
 * @property {number} posY 
 * @property {number} dirX 
 * @property {number} dirY  
 * @property {number} planeX 
 * @property {number} planeY
 * @property {number} moveSpeed
 * @property {number} rotateSpeed
 * @property {number} margin
 * @property {number} fovScale
 * 
 * @property {number} health
 * @property {number} hurt
 * 
 * @property {() => void} iniM
 * @property {(levelMap : LevelMap, x : number,  y : number) => boolean} canWalk
 * @property {(levelMap : LevelMap, input : Input, dt : number) => void} movePlayer
 * @property {(levelMap : LevelMap, input : Input, dt : number) => void} strafePlayer
 * @property {(input : Input, dt : number) => void} rotatePlayer 
 * @property {(levelMap : LevelMap, input : Input, dt : number) => void} updatePlayer 
 */

/** @type {Player} */
const player = {

  //////////////////////////////////
  rotationAngleRad: 0,

  // Позиция измеряется в клетках от левого верхнего угла карты (0, 0).
  // Целая часть = индекс клетки, дробная часть = положение внутри клетки.
  posX: 1.5,
  posY: 1.5,

  // Вектор направления взгляда (единичный вектор, длина = 1).
  // Сейчас игрок смотрит строго вправо (по оси X).
  dirX: 1.0,
  dirY: 0.0,

  // Вектор плоскости камеры (всегда перпендикулярен вектору взгляда dir).
  // Длина 0.66 задаёт угол обзора (FOV) примерно 66 градусов (2 * atan(0.66/1)).
  planeX: 0.0,
  planeY: 0.66,

  moveSpeed: 4.0, // Скорость в клетках за секунду
  rotateSpeed: 2.5,   // Скорость поворота в радианах за секунду

  margin: 0.25, // Радиус "тела" игрока, чтобы камера не прилипала вплотную к стене

  fovScale: 0.66, // Коэффициент ширины обзора (FOV ~66°)
  //////////////////////////////////

  health: 100,

  hurt: 2,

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

    let flags = false;

    const fx = Math.floor(x);
    const fy = Math.floor(y);

    const tile = levelMap.map[(fy << levelMap.map_shift_in_tiles) | fx];

    //console.log('tile:', tile);

    if (tile == 0) flags = true;

    return flags;

  },



  /**
  * Обновление позиции игрока
  * 
  * @param {LevelMap} levelMap // карта уровня которую отрисовываем в 2д
  * @param {Input} input //
  * @param {number} dt //
  * @returns {void}
  */
  movePlayer(levelMap, input, dt) {

    let moveX = 0;
    let moveY = 0;

    // движемся вперед
    if (input.keys['KeyW']) {
      moveX = player.posX + player.dirX * player.moveSpeed * dt;
      moveY = player.posY + player.dirY * player.moveSpeed * dt;

      if (player.canWalk(levelMap, moveX + Math.sign(player.dirX) * player.margin, player.posY)) {
        player.posX = moveX;
      }

      if (player.canWalk(levelMap, player.posX, moveY + Math.sign(player.dirY) * player.margin)) {
        player.posY = moveY;
      }

    }

    // движемся назад
    if (input.keys['KeyS']) {
      moveX = player.posX - player.dirX * player.moveSpeed * dt;
      moveY = player.posY - player.dirY * player.moveSpeed * dt;

      if (player.canWalk(levelMap, moveX - Math.sign(player.dirX) * player.margin, player.posY)) {
        player.posX = moveX;
      }

      if (player.canWalk(levelMap, player.posX, moveY - Math.sign(player.dirY) * player.margin)) {
        player.posY = moveY;
      }

    }

  },

  /**
  * Обновление позиции игрока
  * 
  * @param {LevelMap} levelMap // карта уровня которую отрисовываем в 2д
  * @param {Input} input //
  * @param {number} dt //
  * @returns {void}
  */
  strafePlayer(levelMap, input, dt) {

    let moveX = 0;
    let moveY = 0;

    // движемся влево
    if (input.keys['KeyA']) {
      moveX = player.posX + player.dirY * player.moveSpeed * dt;
      moveY = player.posY - player.dirX * player.moveSpeed * dt;

      if (player.canWalk(levelMap, moveX + Math.sign(player.dirY) * player.margin, player.posY)) {
        player.posX = moveX;
      }

      if (player.canWalk(levelMap, player.posX, moveY - Math.sign(player.dirX) * player.margin)) {
        player.posY = moveY;
      }

    }

    // движемся вправо
    if (input.keys['KeyD']) {
      moveX = player.posX - player.dirY * player.moveSpeed * dt;
      moveY = player.posY + player.dirX * player.moveSpeed * dt;

      if (player.canWalk(levelMap, moveX - Math.sign(player.dirY) * player.margin, player.posY)) {
        player.posX = moveX;
      }

      if (player.canWalk(levelMap, player.posX, moveY + Math.sign(player.dirX) * player.margin)) {
        player.posY = moveY;
      }

    }

  },


  /**
  * Обновление направления игрока
  * 
  * @param {Input} input //
  * @param {number} dt //
  * @returns {void}
  */
  rotatePlayer(input, dt) {

    const TWO_PI = 2 * Math.PI;

    if (player.rotationAngleRad >= TWO_PI) player.rotationAngleRad = player.rotationAngleRad - TWO_PI;
    if (player.rotationAngleRad < 0) player.rotationAngleRad = player.rotationAngleRad + TWO_PI;

    // поворачиваемся против часовой стрелки
    if (input.keys['ArrowRight']) {
      player.rotationAngleRad = player.rotationAngleRad + player.rotateSpeed * dt;
    }

    // поворачиваемся по часовой стрелке
    if (input.keys['ArrowLeft']) {
      player.rotationAngleRad = player.rotationAngleRad - player.rotateSpeed * dt;
    }
    // проекции
    player.dirX = Math.cos(player.rotationAngleRad);
    player.dirY = Math.sin(player.rotationAngleRad);

    //Вектор плоскости камеры (перпендикулярен dir и умножен на масштаб FOV)
    player.planeX = -player.dirY * player.fovScale;
    player.planeY = player.dirX * player.fovScale;

    //console.log('rotationAngleRad:', player.rotationAngleRad);

  },


  // Обновление позиции и поворота игрока
  /**
  * 
  * @param {LevelMap} levelMap // карта уровня которую отрисовываем в 2д
  * @param {Input} input //
  * @param {number} dt //
  * @returns {void}
  */
  updatePlayer(levelMap, input, dt) {

    player.movePlayer(levelMap, input, dt);
    player.strafePlayer(levelMap, input, dt);
    player.rotatePlayer(input, dt);

  }

}

export { player }