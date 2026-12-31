// @ts-check
/**
 * @copyright Copyright (c) 2026, AnBr75. All rights reserved.
 * @author AnBr75
 * @name e_sprites.js
 * @description Отрисовка спрайтов врагов с использованием генератора enemySprites и Z-буфера
 */

/** @typedef {import('../player/player.js').Player} Player */
/** @typedef {import('./enemies.js').Enemy} Enemy */

import { enemySprites } from './enemy_sprites.js';

const spriteRenderer = {
    iniM() {
        // Если генератор ещё не инициализирован — запускаем его
        if (!enemySprites.sprites) {
            enemySprites.iniM();
        }
    },

    /**
     * @param {CanvasRenderingContext2D} ctx
     * @param {Player} player
     * @param {Enemy[]} enemies
     * @param {number[]} zBuffer
     * @param {number} screenWidth
     * @param {number} screenHeight
     * @returns {void}
     */
    renderSprites(ctx, player, enemies, zBuffer, screenWidth, screenHeight) {
        const spriteSet = enemySprites.sprites;
        if (!spriteSet) return;

        // 1. Сортируем ВСЕХ врагов (включая мёртвых) от самых дальних к ближним
        const sorted = [...enemies]
            .map(enemy => ({
                enemy,
                distSq: (player.posX - enemy.x) ** 2 + (player.posY - enemy.y) ** 2
            }))
            .sort((a, b) => b.distSq - a.distSq);

        const TEX_SIZE = 64; // Размер сгенерированного Canvas из enemySprites
        const halfHeight = screenHeight / 2;

        // Обратный детерминант матрицы камеры
        const invDet = 1.0 / (player.planeX * player.dirY - player.dirX * player.planeY);

        ctx.imageSmoothingEnabled = false;

        for (const { enemy } of sorted) {
            // Позиция врага относительно игрока
            const spriteX = enemy.x - player.posX;
            const spriteY = enemy.y - player.posY;

            // Преобразуем в координаты пространства камеры (transformY — глубина)
            const transformX = invDet * (player.dirY * spriteX - player.dirX * spriteY);
            const transformY = invDet * (-player.planeY * spriteX + player.planeX * spriteY);

            // Если враг за спиной или слишком близко к камере — пропускаем
            if (transformY <= 0.1) continue;

            // Центр спрайта по X на экране
            const spriteScreenX = Math.floor((screenWidth / 2) * (1 + transformX / transformY));

            // Размеры спрайта на экране
            const spriteHeight = Math.abs(Math.floor(screenHeight / transformY));
            const spriteWidth = spriteHeight;

            const drawStartY = Math.max(0, Math.floor(-spriteHeight / 2 + halfHeight));
            const drawEndY = Math.min(screenHeight - 1, Math.floor(spriteHeight / 2 + halfHeight));
            const drawHeight = drawEndY - drawStartY;

            if (drawHeight <= 0) continue;

            const drawStartX = Math.max(0, Math.floor(-spriteWidth / 2 + spriteScreenX));
            const drawEndX = Math.min(screenWidth - 1, Math.floor(spriteWidth / 2 + spriteScreenX));

            // Выбираем нужный сгенерированный Canvas в зависимости от состояния врага
            let spriteCanvas = spriteSet.idle;
            if (enemy.isDead) {
                spriteCanvas = spriteSet.dead;
            } else if (enemy.shootFlashTimer > 0) {
                spriteCanvas = spriteSet.shoot;
            }

            // Рисуем спрайт по вертикальным полоскам
            for (let stripe = drawStartX; stripe < drawEndX; stripe++) {
                // Если спрайт ближе стены в этой колонке экрана — рисуем полоску
                if (transformY < zBuffer[stripe]) {
                    const texX = Math.floor(
                        ((stripe - (-spriteWidth / 2 + spriteScreenX)) * TEX_SIZE) / spriteWidth
                    );

                    // Защита от выхода за границы [0..63]
                    if (texX < 0 || texX >= TEX_SIZE) continue;

                    ctx.drawImage(
                        spriteCanvas,
                        texX, 0, 1, TEX_SIZE,
                        stripe, drawStartY, 1, drawHeight
                    );

                    // Красная вспышка при попадании пули игрока по врагу
                    if (!enemy.isDead && enemy.hitFlashTimer > 0) {
                        ctx.fillStyle = 'rgba(255, 0, 0, 0.4)';
                        ctx.fillRect(stripe, drawStartY, 1, drawHeight);
                    }
                }
            }
            
            // Рисуем полоску здоровья над головой живого врага
            if (!enemy.isDead) {
                const maxHealth = 60; // Должно совпадать с начальным health в enemies.js
                const hpRatio = Math.max(0, Math.min(1, enemy.health / maxHealth));

                // Ширина и высота полоски пропорциональны размеру спрайта на экране
                const barWidth = Math.max(12, Math.floor(spriteWidth * 0.45));
                const barHeight = Math.max(3, Math.floor(spriteHeight * 0.05));

                const barStartX = Math.floor(spriteScreenX - barWidth / 2);
                const barStartY = Math.max(4, drawStartY - barHeight - 4);

                // Рисуем по вертикальным полоскам с проверкой zBuffer, чтобы стена перекрывала HP-бар
                for (let bx = barStartX; bx < barStartX + barWidth; bx++) {
                    if (bx < 0 || bx >= screenWidth) continue;

                    if (transformY < zBuffer[bx]) {
                        // Тёмная подложка полоски
                        ctx.fillStyle = '#111111';
                        ctx.fillRect(bx, barStartY, 1, barHeight);

                        // Заполненная часть (зелёная, жёлтая или красная)
                        const fillLimit = barStartX + Math.floor(barWidth * hpRatio);
                        if (bx < fillLimit) {
                            ctx.fillStyle = hpRatio > 0.5 ? '#22cc44' : (hpRatio > 0.25 ? '#ffcc00' : '#ff2222');
                            ctx.fillRect(bx, barStartY + 1, 1, Math.max(1, barHeight - 2));
                        }
                    }
                }
            }

        }
    }
};

export { spriteRenderer };
