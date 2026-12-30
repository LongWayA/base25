// @ts-check
/** 
 * @copyright Copyright (c) 2026, AnBr75. All rights reserved.
 * @author AnBr75
 * @name dda.js
 * @version created 19.12m.2026 
 * Code review: Gemini AI
*/

/**
 * @fileoverview Рейкастинг.
 */

/** @typedef {import('../maps/map.js').LevelMap} LevelMap */
/** @typedef {import('../player/player.js').Player} Player */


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
    function castRay(ctx, levelMap, player, screenWidth, x) {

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

        // Точная координата удара вдоль грани стены
        let wallX;
        if (side === 0) {
            wallX = player.posY + perpWallDist * rayDirY;
        } else {
            wallX = player.posX + perpWallDist * rayDirX;
        }
        wallX -= Math.floor(wallX); // Оставляем только дробную часть (от 0.0 до 0.999...)



        return {
            perpWallDist, // Расстояние для расчёта высоты полоски стены
            material: hit, // Материал стены (1, 2, 3 или 4)
            side,          // Грань (0 или 1) — удобно затемнять side === 1 для объёма
            rayDirX,       // Пригодится для расчёта текстурных координат (wallX)
            rayDirY,
            wallX
        };
    };


export { castRay }