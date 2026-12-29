// @ts-check
/** 
 * @copyright Copyright (c) 2026, AnBr75. All rights reserved.
 * @author AnBr75
 * @name map.js
 * @version created 19.12m.2026 
 * Code review: Gemini AI
*/

import { MAP_DATA_64x64_1 } from './map_set.js';

/**
 * @fileoverview Карта уровня
 */

const MAP_WIDTH_IN_TILES = 64; // количество тайлов по ширине
const MAP_HEIGHT_IN_TILES = 64; // количество тайлов по высоте
const MAP_LENGTH_IN_TILES = MAP_WIDTH_IN_TILES * MAP_HEIGHT_IN_TILES; // полное число тайлов

// Размер карты 64x64 (степень двойки для быстрых битовых сдвигов)
// z = y * width + x
// z = (y << levelMap.map_shift_in_tiles) | x;
// 1. Получаем Y: сдвигаем биты вправо, отбрасывая младшие биты (где лежал X)
// y = z >>> levelMap.map_shift_in_tiles;
// 2. Получаем X: накладываем битовую маску из единиц шириной в shift бит
// x = z & ((1 << shift) - 1);

const MAP_SHIFT_IN_TILES = 6; // 2^6 = 64

/**
 * @typedef {Object} LevelMap
 
 * @property {number} map_width_in_tiles // количество тайлов по ширине
 * @property {number} map_height_in_tiles // количество тайлов по высоте 
 * @property {number} map_length_in_tiles // полное число тайлов
 * @property {number} map_shift_in_tiles // быстрый битовый сдвиг. для 64 это 6
 *  
 * @property {Uint32Array} map // массив карты
 * 
 * @property {() => void} iniM
 * 
 * 
 */

/** @type {LevelMap} */
const levelMap = {

  map_width_in_tiles: MAP_WIDTH_IN_TILES,
  map_height_in_tiles: MAP_HEIGHT_IN_TILES,
  map_length_in_tiles: MAP_LENGTH_IN_TILES,
  map_shift_in_tiles: MAP_SHIFT_IN_TILES,

  map : new Uint32Array(MAP_DATA_64x64_1),// В этой матрице ровно 64 строки по 64 числа (итого 4096 элементов)

  iniM() {
  },

};

export { levelMap }

// // Упаковка 4 свойств (каждое от 0 до 255) в одно 32-битное число
// /**
//  * @param {number} wallTex
//  * @param {number} floorTex
//  * @param {number} ceilingTex
//  * @param {number} flags
//  * 
//  * @returns {number}
//  */
// function packCell(wallTex, floorTex, ceilingTex, flags) {
//   return (flags << 24) | (ceilingTex << 16) | (floorTex << 8) | wallTex;
// }

// Распаковка в горячем цикле DDA
// const cell = map[(y << 6) | x];

// if (cell !== 0) {
//   const wallTex    = cell & 0xFF;         // Байт 0: текстура стены (0-255)
//   const floorTex   = (cell >> 8) & 0xFF;  // Байт 1: текстура пола (0-255)
//   const ceilingTex = (cell >> 16) & 0xFF; // Байт 2: текстура потолка (0-255)
//   const flags      = (cell >>> 24);       // Байт 3: тип (дверь, прозрачность, свет)
// }

//////////////////////////////////////