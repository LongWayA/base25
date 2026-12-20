// @ts-check
/** 
 * @copyright Copyright (c) 2026, AnBr75. All rights reserved.
 * @author AnBr75
 * @name mini_map_to_screen.js
 * @version created 20.12m.2026 
 * Code review: Gemini AI
*/

/**
 * @fileoverview 
 */

/** @typedef {import('../maps/map.js').LevelMap} LevelMap */
/** @typedef {import('../player.js').Player} Player */


/**
 * @callback RenderMiniMapFn
 * @param {LevelMap} levelMap
 * @param {Player} player
 * @param {CanvasRenderingContext2D} ctx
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

/** @type {Record<number, string>} */
const TILES_COLORS = {
  0: '#ffffff', // Пол
  1: '#888888', // Серая стена
  2: '#c62828', // Кирпич
  3: '#1565c0', // Металл
  4: '#ef6c00', // Дерево
  100: 'rgba(0, 0, 0, 0.6)', // Рамка карты
  101: '#00e676' // Игрок
};

const BAG = '#ff00ff';

/** @type {MiniMap} */
const miniMap = {

    iniM() {
    },
    /**
     * 
     * @param {LevelMap} levelMap // карта уровня которую отрисовываем в 2д
     * @param {Player} player //
     * @param {CanvasRenderingContext2D} ctx // экран для отрисовки
     * @param {number} x0_pxl // позиция карты по х
     * @param {number} y0_pxl // позиция карты по у
     * @param {number} tiles_pxl // размер одного тайла в пикселях, если ctx.fillRect рисует в пикселях 
     * 
     * @returns {void}
     */
    renderMiniMap(levelMap, player, ctx, x0_pxl, y0_pxl, tiles_pxl) {

        let z = 0;

        let map_width_pxl = levelMap.map_width_in_tiles * tiles_pxl;
        let map_height_pxl = levelMap.map_height_in_tiles * tiles_pxl;

        // рисуем рамку карты
        ctx.fillStyle = TILES_COLORS[100];
        ctx.fillRect(x0_pxl, y0_pxl, map_width_pxl, map_height_pxl);

        for (let y = 0; y < levelMap.map_height_in_tiles; y++) {
            for (let x = 0; x < levelMap.map_width_in_tiles; x++) {
                // y * width + x 
                z = (y << levelMap.map_shift_in_tiles) | x;
                const tile = levelMap.map[z];
                ctx.fillStyle = TILES_COLORS[tile] ?? BAG;
                ctx.fillRect(x0_pxl + x * tiles_pxl, y0_pxl + y * tiles_pxl, tiles_pxl, tiles_pxl);
                // }
            }
        }

        // Рисуем игрока и вектор его взгляда
        const px = x0_pxl + player.posX * tiles_pxl;
        const py = y0_pxl + player.posY * tiles_pxl;
        ctx.fillStyle = TILES_COLORS[101];
        ctx.fillRect(px - 2, py - 2, 4, 4);
        ctx.strokeStyle = TILES_COLORS[101];
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(px + player.dirX * tiles_pxl, py + player.dirY * tiles_pxl);
        ctx.stroke();
    },

};



export { miniMap }