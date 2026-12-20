// @ts-check
/** 
 * @copyright Copyright (c) 2026, AnBr75. All rights reserved.
 * @author AnBr75
 * @name dda.js
 * @version created 19.12m.2026 
 * Code review: Gemini AI
*/

/**
 * @fileoverview Главный управляющий модуль (точка входа приложения).
 */

// Быстрое чтение в цикле бросания луча (DDA)
/**
 * @param {number} x
 * @param {number} y
 * @returns {Uint8Array<ArrayBuffer> | number}
 */
function getWall(x, y) {
  // Проверка выхода за границы карты
  if (x < 0 || x >= MAP_WIDTH_IN_TILES || y < 0 || y >= MAP_HEIGHT_IN_TILES) return 1;
  
  // Эквивалент: wallMap[y * 64 + x]
  return wallMap[(y << MAP_SHIFT) | x];
}


export {  }