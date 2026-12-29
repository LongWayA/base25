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
 * @callback Render3DViewFn
* @param {CanvasRenderingContext2D} ctx // экран для отрисовки
* @param {LevelMap} levelMap // карта уровня которую отрисовываем в 2д
* @param {Player} player // игрок
* @param {number} x0_pxl // позиция карты по х
* @param {number} y0_pxl // позиция карты по у
* @param {number} screenWidth // 
* @param {number} screenHeight // 
* @returns {void}
*/

/**
 * @callback CastRayFn
* @param {CanvasRenderingContext2D} ctx // экран для отрисовки
* @param {LevelMap} levelMap // карта уровня которую отрисовываем в 2д
* @param {Player} player // игрок
* @param {number} screenWidth // 
* @param {number} x // 
* @returns {any}
*/



/**
 * @typedef {Object} Map3dView
 * @property {() => void} iniM
 * @property {CastRayFn} castRay
 * @property {Render3DViewFn} render3DView
 */

/** @type {Record<number, string>} */
const TILES_COLORS = {
    0: '#ffffff', // Пол
    1: '#888888', // Серая стена
    2: '#c62828', // Кирпич
    3: '#1565c0', // Металл
    4: '#ef6c00', // Дерево
    100: 'rgba(0, 0, 0, 0.6)', // Рамка карты
};

const BAG = '#ff00ff';

// Палитра материалов: [основной цвет (side 0), затемнённый цвет (side 1)]
/** @type {Record<number, string[]>} */
const WALL_COLORS = {
    1: ['#c0392b', '#962d22'], // Кирпич (красный)
    2: ['#27ae60', '#1e8449'], // Зелёный камень
    3: ['#2980b9', '#1f618d'], // Синий металл
    4: ['#f39c12', '#b9770e']  // Жёлтый блок
};


/** @type {Map3dView} */
const map3dView = {

    iniM() {
    },

    /**
     * 
     * @param {CanvasRenderingContext2D} ctx // экран для отрисовки
     * @param {LevelMap} levelMap // карта уровня которую отрисовываем в 2д
     * @param {Player} player // игрок
     * @param {number} screenWidth // 
     * @param {number} x // 
     * 
     * @returns {any}
     */
    castRay(ctx, levelMap, player, screenWidth, x) {

        // 1. Координата луча на плоскости камеры: от -1 (левый край) до +1 (правый край)
        const cameraX = (2 * x) / screenWidth - 1;
        const rayDirX = player.dirX + player.planeX * cameraX;
        const rayDirY = player.dirY + player.planeY * cameraX;

        // 2. Текущая клетка сетки, в которой стоит игрок
        let mapX = Math.floor(player.posX);
        let mapY = Math.floor(player.posY);

        // 3. Длина луча от одной вертикальной/горизонтальной линии сетки до следующей
        // Защита от деления на 0 через Infinity
        // это расстояние вдоль луча от одной вертикальной линии сетки до следующей вертикальной линии (когда координата X изменилась ровно на 1).
        const deltaDistX = rayDirX === 0 ? Infinity : Math.abs(1 / rayDirX);
        // это расстояние вдоль того же луча от одной горизонтальной линии сетки до следующей горизонтальной линии (когда координата Y изменилась ровно на 1).
        const deltaDistY = rayDirY === 0 ? Infinity : Math.abs(1 / rayDirY);

        let stepX = 0;
        let stepY = 0;
        let sideDistX = 0; // Расстояние от игрока до первой вертикальной границы
        let sideDistY = 0; // Расстояние от игрока до первой горизонтальной границы

        // 4. Определяем направление шага и начальные расстояния до ближайших границ клетки
        if (rayDirX < 0) {
            stepX = -1;
            sideDistX = (player.posX - mapX) * deltaDistX;
        } else {
            stepX = 1;
            sideDistX = (mapX + 1.0 - player.posX) * deltaDistX;
        }

        if (rayDirY < 0) {
            stepY = -1;
            sideDistY = (player.posY - mapY) * deltaDistY;
        } else {
            stepY = 1;
            sideDistY = (mapY + 1.0 - player.posY) * deltaDistY;
        }

        // 5. Главный цикл DDA (прыгаем по линиям сетки до удара о стену)
        let hit = 0;      // Номер материала стены (1, 2, 3, 4)
        let side = 0;     // 0 — удар в вертикальную грань (X), 1 — в горизонтальную (Y)

        while (hit === 0) {
            // Шагаем в ту сторону, где ближайшая граница клетки ближе
            if (sideDistX < sideDistY) {
                sideDistX += deltaDistX;
                mapX += stepX;
                side = 0;
            } else {
                sideDistY += deltaDistY;
                mapY += stepY;
                side = 1;
            }

            // Защита от выхода за границы карты 64x64 (от 0 до 63)
            if ((mapX & ~63) !== 0 || (mapY & ~63) !== 0) {
                hit = 1; // Считаем границу мира стеной, чтобы не зациклиться
                break;
            }

            // Мгновенное чтение из Uint32Array: y * 64 + x через сдвиг на 6 бит
            hit = levelMap.map[(mapY << 6) | mapX];
        }

        // 6. Перпендикулярное расстояние до стены (без эффекта "рыбьего глаза")
        const perpWallDist = side === 0 ? sideDistX - deltaDistX : sideDistY - deltaDistY;

        return {
            perpWallDist, // Расстояние для расчёта высоты полоски стены
            material: hit, // Материал стены (1, 2, 3 или 4)
            side,          // Грань (0 или 1) — удобно затемнять side === 1 для объёма
            rayDirX,       // Пригодится для расчёта текстурных координат (wallX)
            rayDirY
        };
    },


    /**
     * 
     * @param {CanvasRenderingContext2D} ctx // экран для отрисовки
     * @param {LevelMap} levelMap // карта уровня которую отрисовываем в 2д
     * @param {Player} player // игрок
     * @param {number} x0_pxl // позиция карты по х
     * @param {number} y0_pxl // позиция карты по у
     * @param {number} screenWidth // 
     * @param {number} screenHeight // 
     * 
     * @returns {void}
     */
    render3DView(ctx, levelMap, player, x0_pxl, y0_pxl, screenWidth, screenHeight) {

        const halfHeight = screenHeight / 2;

        // 1. Заливаем потолок (верхнюю половину) и пол (нижнюю половину)
        ctx.fillStyle = '#2c3e50'; // Цвет потолка
        ctx.fillRect(0, 0, screenWidth, halfHeight);

        ctx.fillStyle = '#7f8c8d'; // Цвет пола
        ctx.fillRect(0, halfHeight, screenWidth, halfHeight);

        // 2. Проходим по каждой вертикальной колонке пикселей экрана
        for (let x = 0; x < screenWidth; x++) {
            // Запускаем луч из предыдущего шага
            const hitInfo = map3dView.castRay(ctx, levelMap, player, screenWidth, x);

            // Защита от деления на ноль, если игрок упёрся вплотную
            const dist = Math.max(hitInfo.perpWallDist, 0.0001);

            // Высота вертикальной полоски стены на экране
            const lineHeight = Math.floor(screenHeight / dist);

            // Верхняя и нижняя координаты полоски (центрируем по вертикали)
            let drawStart = Math.floor(-lineHeight / 2 + halfHeight);
            if (drawStart < 0) drawStart = 0;

            let drawEnd = Math.floor(lineHeight / 2 + halfHeight);
            if (drawEnd >= screenHeight) drawEnd = screenHeight - 1;

            // Выбираем цвет материала и оттенок грани (0 или 1)
            const palette = WALL_COLORS[hitInfo.material] || ['#ffffff', '#cccccc'];
            ctx.fillStyle = palette[hitInfo.side];

            // Рисуем вертикальную полоску шириной в 1 пиксель
            ctx.fillRect(x, drawStart, 1, drawEnd - drawStart + 1);

            ////////////////////
            if (x % 16 === 0) {
                // 1. Находим точную точку удара луча на карте (в единицах клеток)
                const hitX = player.posX + hitInfo.rayDirX * hitInfo.perpWallDist;
                const hitY = player.posY + hitInfo.rayDirY * hitInfo.perpWallDist;

                const tileSize = 5;

                // 2. Рисуем луч на миникарте (умножая координаты на размер одной клетки tileSize)
                ctx.strokeStyle = 'rgba(0, 26, 255, 0.15)'; // 
                ctx.beginPath();
                ctx.moveTo(x0_pxl + player.posX * tileSize, y0_pxl + player.posY * tileSize);
                ctx.lineTo(x0_pxl + hitX * tileSize, y0_pxl + hitY * tileSize);
                ctx.stroke();
            }

            //////////////////
        };
    },
};



export { map3dView }