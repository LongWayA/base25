// @ts-check
/** 
 * @copyright Copyright (c) 2026, AnBr75. All rights reserved.
 * @author AnBr75
 * @name textures.js
 * @version created 30.12m.2026 
 * Code review: Gemini AI
*/

/**
 * @fileoverview Текстуры.
 */

const TEX_SIZE = 64;

function generateTextures() {
    const textures = {};
    /**
     * 
     * @param {any} drawFn // 
     * 
     * @returns {HTMLCanvasElement}
     */
    // Вспомогательная функция для создания холста 64x64
    function createTexCanvas(drawFn) {
        const canvas = document.createElement('canvas');
        canvas.width = TEX_SIZE;
        canvas.height = TEX_SIZE;
        const tCtx = canvas.getContext('2d');
        drawFn(tCtx);
        return canvas;
    }

    // 1. Серая каменная стена (с зернистым шумом и швами)
    // @ts-ignore
    textures[1] = createTexCanvas((c) => {
        c.fillStyle = '#7f8c8d';
        c.fillRect(0, 0, TEX_SIZE, TEX_SIZE);

        // Зернистость камня
        for (let y = 0; y < TEX_SIZE; y += 2) {
            for (let x = 0; x < TEX_SIZE; x += 2) {
                const shade = Math.floor(110 + Math.random() * 35);
                c.fillStyle = `rgb(${shade}, ${shade}, ${shade})`;
                c.fillRect(x, y, 2, 2);
            }
        }
        // Тёмные швы между блоками
        c.fillStyle = '#4a5253';
        c.fillRect(0, 31, TEX_SIZE, 2);
        c.fillRect(31, 0, 2, 32);
        c.fillRect(15, 32, 2, 32);
    });

    // 2. Красный кирпич (классическая кладка со смещением)
    // @ts-ignore
    textures[2] = createTexCanvas((c) => {
        // Цвет цементного раствора (фон)
        c.fillStyle = '#bdc3c7';
        c.fillRect(0, 0, TEX_SIZE, TEX_SIZE);

        const brickH = 8;
        const brickW = 16;

        for (let row = 0; row < TEX_SIZE / brickH; row++) {
            const offsetX = (row % 2 === 0) ? 0 : brickW / 2;
            for (let col = -1; col <= TEX_SIZE / brickW; col++) {
                const bx = col * brickW + offsetX;
                const by = row * brickH;

                // Небольшой разброс оттенка каждого кирпича
                const r = 175 + Math.floor(Math.random() * 30);
                const g = 45 + Math.floor(Math.random() * 15);
                const b = 35 + Math.floor(Math.random() * 15);
                c.fillStyle = `rgb(${r}, ${g}, ${b})`;

                // Оставляем зазор 1px под раствор
                c.fillRect(bx + 1, by + 1, brickW - 2, brickH - 2);
            }
        }
    });

    // 3. Синий металл (листы с рамкой и заклёпками)
    // @ts-ignore
    textures[3] = createTexCanvas((c) => {
        c.fillStyle = '#2980b9';
        c.fillRect(0, 0, TEX_SIZE, TEX_SIZE);

        // Внутренняя панель и фаска
        c.strokeStyle = '#1a5276';
        c.lineWidth = 4;
        c.strokeRect(2, 2, TEX_SIZE - 4, TEX_SIZE - 4);

        c.strokeStyle = '#5dade2';
        c.lineWidth = 2;
        c.strokeRect(5, 5, TEX_SIZE - 10, TEX_SIZE - 10);

        // Горизонтальные рёбра жёсткости
        c.fillStyle = '#1f618d';
        c.fillRect(10, 20, TEX_SIZE - 20, 4);
        c.fillRect(10, 40, TEX_SIZE - 20, 4);

        // Заклёпки по углам
        c.fillStyle = '#d6eaf8';
        const rivets = [[8, 8], [52, 8], [8, 52], [52, 52]];
        for (const [rx, ry] of rivets) {
            c.fillRect(rx, ry, 4, 4);
        }
    });

    // 4. Деревянные доски (вертикальные планки с волокнами)
    // @ts-ignore
    textures[4] = createTexCanvas((c) => {
        c.fillStyle = '#b9770e';
        c.fillRect(0, 0, TEX_SIZE, TEX_SIZE);

        // Волокна древесины
        for (let x = 0; x < TEX_SIZE; x++) {
            const shade = Math.floor(Math.random() * 25);
            c.fillStyle = `rgba(60, 30, 0, ${shade / 100})`;
            c.fillRect(x, 0, 1, TEX_SIZE);
        }

        // Тёмные стыки вертикальных досок (каждые 16px)
        c.fillStyle = '#5e3a05';
        for (let x = 0; x < TEX_SIZE; x += 16) {
            c.fillRect(x, 0, 2, TEX_SIZE);
        }

        // Горизонтальная перекладина посередине
        c.fillStyle = '#7e5109';
        c.fillRect(0, 28, TEX_SIZE, 8);
    });

    return textures;
}

// Генерируем один раз перед запуском игрового цикла
const TEXTURES = generateTextures();

export { TEXTURES }