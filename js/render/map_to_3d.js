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
/** @typedef {import('../player/player.js').Player} Player */

import { TEXTURES } from './textures.js';
import { castRay } from './dda.js';

import { WALL_COLORS } from '../maps/map_set.js';

/**
 * @callback Render3DViewFn
* @param {CanvasRenderingContext2D} ctx // экран для отрисовки
* @param {LevelMap} levelMap // карта уровня которую отрисовываем в 2д
* @param {Player} player // игрок
* @param {number} x0_pxl_2d // позиция карты по х
* @param {number} y0_pxl_2d // позиция карты по у
* @param {number} tiles_pxl_2d //
* @param {number} x0_pxl // позиция карты по х
* @param {number} y0_pxl // позиция карты по у
* @param {number} screenWidth // 
* @param {number} screenHeight // 
* @returns {void}
*/

/**
 * @typedef {Object} Map3dView
 * 
 *  @property {number[]} zBuffer
 * 
 * @property {(screenWidth : number) => void} iniM
 * @property {Render3DViewFn} render3DView
 */

/** @type {Map3dView} */
const map3dView = {


    zBuffer : [],

    iniM(screenWidth) {

        map3dView.zBuffer = new Array(screenWidth);
    },

    /**
     * 
     * @param {CanvasRenderingContext2D} ctx // экран для отрисовки
     * @param {LevelMap} levelMap // карта уровня которую отрисовываем в 2д
     * @param {Player} player // игрок
     * @param {number} x0_pxl_2d // позиция карты по х
     * @param {number} y0_pxl_2d // позиция карты по у
     * @param {number} tiles_pxl_2d // позиция карты по у
     * @param {number} x0_pxl // позиция карты по х
     * @param {number} y0_pxl // позиция карты по у
     * @param {number} screenWidth // 
     * @param {number} screenHeight // 
     * 
     * @returns {void}
     */
    render3DView(ctx, levelMap, player, x0_pxl_2d, y0_pxl_2d, tiles_pxl_2d, x0_pxl, y0_pxl, screenWidth, screenHeight) {


        const halfHeight = screenHeight / 2;

        // 1. Заливаем потолок (верхнюю половину) и пол (нижнюю половину)
        ctx.fillStyle = WALL_COLORS[0][1]; // Цвет потолка
        ctx.fillRect(0, 0, screenWidth, halfHeight);

        ctx.fillStyle = WALL_COLORS[0][0]; // Цвет пола
        ctx.fillRect(0, halfHeight, screenWidth, halfHeight);

        const TEX_SIZE = 64; // Ширина и высота текстуры в пикселях

        // Отключаем размытие при растягивании, чтобы был чёткий пиксель-арт
        ctx.imageSmoothingEnabled = false;


        // 2. Проходим по каждой вертикальной колонке пикселей экрана
        for (let x = 0; x < screenWidth; x++) {
            const hitInfo = castRay(ctx, levelMap, player, screenWidth, x);
            const dist = Math.max(hitInfo.perpWallDist, 0.0001);

            // Сохраняем расстояние до стены для этой колонки экрана
            map3dView.zBuffer[x] = dist;

            const lineHeight = Math.floor(screenHeight / dist);

            const rawDrawStart = Math.floor(-lineHeight / 2 + halfHeight);
            const drawStart = Math.max(0, rawDrawStart);
            const drawEnd = Math.min(screenHeight - 1, Math.floor(lineHeight / 2 + halfHeight));
            const drawHeight = drawEnd - drawStart + 1;

            // Вычисляем X на текстуре
            let texX = Math.floor(hitInfo.wallX * TEX_SIZE);
            if ((hitInfo.side === 0 && hitInfo.rayDirX > 0) || (hitInfo.side === 1 && hitInfo.rayDirY < 0)) {
                texX = TEX_SIZE - texX - 1;
            }

            // Вырезаем только видимую по высоте часть текстуры
            const step = TEX_SIZE / lineHeight;
            const texPos = (drawStart - rawDrawStart) * step;
            const texHeight = drawHeight * step;

            // @ts-ignore
            const texture = TEXTURES[hitInfo.material];
            if (texture && drawHeight > 0) {
                ctx.drawImage(
                    texture,
                    texX, texPos, 1, texHeight,
                    x, drawStart, 1, drawHeight
                );
            }

            // Затемнение горизонтальной грани (side === 1)
            if (hitInfo.side === 1 && drawHeight > 0) {
                ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
                ctx.fillRect(x, drawStart, 1, drawHeight);
            }

            // // Запускаем луч из предыдущего шага
            // const hitInfo = map3dView.castRay(ctx, levelMap, player, screenWidth, x);

            // // Защита от деления на ноль, если игрок упёрся вплотную
            // const dist = Math.max(hitInfo.perpWallDist, 0.0001);

            // // Высота вертикальной полоски стены на экране
            // const lineHeight = Math.floor(screenHeight / dist);

            // // Верхняя и нижняя координаты полоски (центрируем по вертикали)
            // let drawStart = Math.floor(-lineHeight / 2 + halfHeight);
            // if (drawStart < 0) drawStart = 0;

            // let drawEnd = Math.floor(lineHeight / 2 + halfHeight);
            // if (drawEnd >= screenHeight) drawEnd = screenHeight - 1;

            // // Выбираем цвет материала и оттенок грани (0 или 1)
            // const palette = WALL_COLORS[hitInfo.material] || ['#ffffff', '#cccccc'];
            // ctx.fillStyle = palette[hitInfo.side];

            // // Рисуем вертикальную полоску шириной в 1 пиксель
            // ctx.fillRect(x, drawStart, 1, drawEnd - drawStart + 1);


            ////////////////////
            if (x % 16 === 0) {
                // 1. Находим точную точку удара луча на карте (в единицах клеток)
                const hitX = player.posX + hitInfo.rayDirX * hitInfo.perpWallDist;
                const hitY = player.posY + hitInfo.rayDirY * hitInfo.perpWallDist;


                // 2. Рисуем луч на миникарте (умножая координаты на размер одной клетки tileSize)
                ctx.strokeStyle = 'rgba(0, 26, 255, 0.15)'; // 
                ctx.beginPath();
                ctx.moveTo(x0_pxl_2d + player.posX * tiles_pxl_2d, y0_pxl_2d + player.posY * tiles_pxl_2d);
                ctx.lineTo(x0_pxl_2d + hitX * tiles_pxl_2d, y0_pxl_2d + hitY * tiles_pxl_2d);
                ctx.stroke();
            }

            //////////////////
        };
    },
};

export { map3dView }