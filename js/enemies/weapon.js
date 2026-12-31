// @ts-check
/** @typedef {import('../maps/map.js').LevelMap} LevelMap */
/** @typedef {import('../player/player.js').Player} Player */
/** @typedef {import('../input/input.js').Input} Input */
/** @typedef {import('./enemies.js').Enemy} Enemy */

import { enemiesManager } from './enemies.js';

import { sound } from '../sound/sound.js'

const weapon = {
    damage: 25,
    fireRate: 0.35,      // Задержка между выстрелами (сек)
    cooldownTimer: 0,
    muzzleFlashTimer: 0, // Таймер вспышки выстрела на экране

    /**
     * @param {LevelMap} levelMap
     * @param {Player} player
     * @param {Input} input
     * @param {Enemy[]} enemies
     * @param {number} dt
     */
    updateWeapon(levelMap, player, input, enemies, dt) {
        if (this.cooldownTimer > 0) this.cooldownTimer -= dt;
        if (this.muzzleFlashTimer > 0) this.muzzleFlashTimer -= dt;

        // Стрельба на Пробел (Space)
        if (input.keys['Space'] && this.cooldownTimer <= 0) {
            this.shoot(levelMap, player, enemies);
        }
    },

    /**
     * @param {LevelMap} levelMap
     * @param {Player} player
     * @param {Enemy[]} enemies
     */
    shoot(levelMap, player, enemies) {

        sound.playPlayerShoot();

        this.cooldownTimer = this.fireRate;
        this.muzzleFlashTimer = 0.1; // Вспышка длится 0.1 сек

        // Сортируем врагов от ближних к дальним, чтобы попасть в первого на линии огня
        const targets = [...enemies]
            .filter(e => !e.isDead)
            .sort((a, b) => {
                const distA = (player.posX - a.x) ** 2 + (player.posY - a.y) ** 2;
                const distB = (player.posX - b.x) ** 2 + (player.posY - b.y) ** 2;
                return distA - distB;
            });

        for (const enemy of targets) {
            const dx = enemy.x - player.posX;
            const dy = enemy.y - player.posY;
            const dist = Math.hypot(dx, dy);

            // Скалярное произведение: проверяем, что враг перед игроком
            const dot = (dx / dist) * player.dirX + (dy / dist) * player.dirY;
            if (dot <= 0.9) continue; // Враг слишком далеко сбоку

            // Перпендикулярное отклонение врага от центральной линии прицела
            const perpDist = Math.abs((dx * player.dirY - dy * player.dirX));
            const hitRadius = 0.35; // Ширина хитбокса врага в клетках

            if (perpDist < hitRadius && enemiesManager.hasLineOfSight(levelMap, player.posX, player.posY, enemy.x, enemy.y)) {
                enemy.health -= this.damage;
                enemy.hitFlashTimer = 0.15;

                sound.playEnemyHit();

                if (enemy.health <= 0) {
                    enemy.isDead = true;
                }
                break; // Пуля пистолета пробивает только одного врага
            }
        }
    },

    /**
     * Отрисовка пистолета от первого лица и прицела
     * @param {CanvasRenderingContext2D} ctx
     * @param {number} screenWidth
     * @param {number} screenHeight
     */
    renderWeapon(ctx, screenWidth, screenHeight) {
        const cx = screenWidth / 2;
        const cy = screenHeight / 2;

        // 1. Прицел в центре экрана
        ctx.strokeStyle = '#00ff00';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(cx - 8, cy);
        ctx.lineTo(cx + 8, cy);
        ctx.moveTo(cx, cy - 8);
        ctx.lineTo(cx, cy + 8);
        ctx.stroke();

        // 2. Вспышка выстрела (если стреляем прямо сейчас)
        const recoilY = this.muzzleFlashTimer > 0 ? 12 : 0; // Отдача вниз
        if (this.muzzleFlashTimer > 0) {
            ctx.fillStyle = '#ffcc00';
            ctx.beginPath();
            ctx.arc(cx, screenHeight - 130 + recoilY, 28, 0, Math.PI * 2);
            ctx.fill();
        }

        // 3. Пистолет в руках (можно заменить на ctx.drawImage со спрайтом пистолета)
        ctx.fillStyle = '#333333';
        ctx.fillRect(cx - 18, screenHeight - 120 + recoilY, 36, 120); // Ствол
        ctx.fillStyle = '#555555';
        ctx.fillRect(cx - 10, screenHeight - 125 + recoilY, 20, 15);  // Мушка
    }
};

export { weapon };
