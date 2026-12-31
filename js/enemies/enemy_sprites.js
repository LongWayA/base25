// @ts-check
/**
 * @copyright Copyright (c) 2026, AnBr75. All rights reserved.
 * @author AnBr75
 * @name enemy_sprites.js
 * @description Процедурная генерация пиксель-арт спрайтов врага (64x64)
 */

/**
 * @typedef {Object} EnemySpriteSet
 * @property {HTMLCanvasElement} idle
 * @property {HTMLCanvasElement} shoot
 * @property {HTMLCanvasElement} dead
 */

const enemySprites = {
    /** @type {EnemySpriteSet | null} */
    sprites: null,

    /**
     * Инициализация и генерация всех кадров врага
     * @returns {EnemySpriteSet}
     */
    iniM() {
        // Палитра цветов для пиксельной сетки
        /** @type {Record<string, string>} */
        const palette = {
            '.': 'rgba(0,0,0,0)', // Прозрачный фон
            'O': '#141414',       // Чёрный контур
            'H': '#2e4a28',       // Тёмно-зелёная каска
            'h': '#4b7342',       // Блик на каске
            'S': '#e0a882',       // Кожа лица/рук
            'E': '#ff1e1e',       // Злые красные глаза
            'B': '#3a4f36',       // Бронежилет (основа)
            'b': '#567350',       // Бронежилет (свет)
            'G': '#2b2b2b',       // Пистолет (металл)
            'g': '#6e6e6e',       // Блик на пистолете
            'P': '#222b38',       // Штаны
            'M': '#ffcc00',       // Вспышка выстрела (центр)
            'm': '#ff5500',       // Вспышка выстрела (края)
            'R': '#990000',       // Кровь / урон
        };

        // 1. Кадр: Стоит / Бежит с пистолетом (сетка 16x16)
        const idleGrid = [
            ".....OOOOOO.....",
            "....OHhhhhHO....",
            "....OHHHHHHO....",
            "....OSSSSSSO....",
            "....OSEOEOEO....",
            ".....OSSSSO.....",
            "...OOBbbbbBOO...",
            "..OOBBbbbbBBOO..",
            "..OOSBbbbbBGOO..",
            "..OOSBbbbbBGgO..",
            "...OOBBBBBBO....",
            "....OOPPPPOO....",
            "....OOPOOOPO....",
            "....OOPOOOPO....",
            "...OOOPOOOPOO...",
            "...OOOO...OOOO.."
        ];

        // 2. Кадр: Стреляет из пистолета (добавлена вспышка справа)
        const shootGrid = [
            ".....OOOOOO.....",
            "....OHhhhhHO....",
            "....OHHHHHHO....",
            "....OSSSSSSO....",
            "....OSEOEOEO....",
            ".....OSSSSO.....",
            "...OOBbbbbBOO...",
            "..OOBBbbbbBBOm..",
            "..OOSBbbbbBGmMm.",
            "..OOSBbbbbBGgMm.",
            "...OOBBBBBBO.m..",
            "....OOPPPPOO....",
            "....OOPOOOPO....",
            "....OOPOOOPO....",
            "...OOOPOOOPOO...",
            "...OOOO...OOOO.."
        ];

        // 3. Кадр: Мёртвый враг (лежит на полу внизу текстуры 64x64)
        const deadGrid = [
            "................",
            "................",
            "................",
            "................",
            "................",
            "................",
            "................",
            "................",
            "................",
            "................",
            "................",
            ".....OOOOOO.....",
            "...OOHhhhBBOO...",
            "..OOSRbbbbBPPOO.",
            ".OORRBBBBBBPPPOO",
            "OOOOOOOOOOOOOOOO"
        ];

        this.sprites = {
            idle: this.createCanvasFromGrid(idleGrid, palette, 64),
            shoot: this.createCanvasFromGrid(shootGrid, palette, 64),
            dead: this.createCanvasFromGrid(deadGrid, palette, 64),
        };

        return this.sprites;
    },

    /**
     * Превращает текстовую 16x16 матрицу в Canvas нужного размера (например, 64x64)
     * @param {string[]} grid
     * @param {Record<string, string>} palette
     * @param {number} targetSize
     * @returns {HTMLCanvasElement}
     */
    createCanvasFromGrid(grid, palette, targetSize) {
        const gridSize = grid.length; // 16
        const scale = targetSize / gridSize; // 4 пикселя на точку

        const canvas = document.createElement('canvas');
        canvas.width = targetSize;
        canvas.height = targetSize;

        const ctx = canvas.getContext('2d');
        if (!ctx) return canvas;

        ctx.imageSmoothingEnabled = false;

        for (let y = 0; y < gridSize; y++) {
            const row = grid[y];
            for (let x = 0; x < gridSize; x++) {
                const char = row[x];
                const color = palette[char];
                if (color && char !== '.') {
                    ctx.fillStyle = color;
                    ctx.fillRect(x * scale, y * scale, scale, scale);
                }
            }
        }

        return canvas;
    }
};

export { enemySprites };
