import { BaseEffect } from '../core/BaseEffect.js';
/**
 * Diamond Pulse Effect
 * Features five orbiting diamond crystals with edges made of live waveforms.
 * Utilizes counter-rotation and glow effects for a high-energy visual experience.
 * @version 0.2
 * @author David Eichendorf
 * @author Gemini AI
 */
export default class DiamondPulseEffect extends BaseEffect
{
    constructor()
    {
        super();
        this.angle = 0;
    }

    /**
     * Draws a single side of the diamond as a reactive wave.
     * @param {CanvasRenderingContext2D} ctx - Canvas context.
     * @param {number} x1 - Start X coordinate.
     * @param {number} y1 - Start Y coordinate.
     * @param {number} x2 - End X coordinate.
     * @param {number} y2 - End Y coordinate.
     * @param {Uint8Array} dataArray - Audio data.
     * @private
     */
    _drawWaveSide(ctx, x1, y1, x2, y2, dataArray)
    {
        const segments = 32;
        const dx = (x2 - x1) / segments;
        const dy = (y2 - y1) / segments;
        
        // Calculate the normal (perpendicular) vector for wave displacement
        const nx = -(y2 - y1) / 10;
        const ny = (x2 - x1) / 10;

        for (let i = 0; i <= segments; i++)
        {
            const t = i / segments;
            const dataIdx = Math.floor(t * (dataArray.length / 4));
            
            // Normalize the wave value to a range of -1 to 1
            const wave = (dataArray[dataIdx] - 128) / 128;
            
            const px = x1 + dx * i + nx * wave;
            const py = y1 + dy * i + ny * wave;

            if (i === 0)
            {
                ctx.moveTo(px, py);
            }
            else
            {
                ctx.lineTo(px, py);
            }
        }
    }

    /**
     * Renders the pulsating diamond system.
     * @param {CanvasRenderingContext2D} ctx - Canvas context.
     * @param {Uint8Array} dataArray - PCM audio data.
     * @param {Object} p - Engine parameters.
     */
    render(ctx, dataArray, p)
    {
        // 1. Calculate average energy for responsive scaling
        let energy = 0;
        for (let i = 0; i < 128; i++)
        {
            energy += Math.abs(dataArray[i] - 128);
        }
        const volume = energy / 128;

        this.angle += 0.02;
        const timeHue = (p.time / 60) % 360;

        // The distance from center expands slightly with volume
        const spreadRadius = 300 + volume * 5;

        ctx.save();
        ctx.translate(p.cx, p.cy);

        for (let i = 0; i < 5; i++)
        {
            // Calculate orbital position for each of the 5 diamonds
            const orbitAngle = this.angle + (i * Math.PI * 2 / 5);
            const x = Math.cos(orbitAngle) * spreadRadius;
            const y = Math.sin(orbitAngle) * spreadRadius;

            ctx.save();
            ctx.translate(x, y);
            
            // Apply counter-rotation for a more dynamic look
            ctx.rotate(-this.angle * 2);

            const hue = (timeHue + i * 40) % 360;
            ctx.strokeStyle = `hsla(${hue}, 100%, 65%, 0.8)`;
            ctx.lineWidth = 1;
            
            // Neon glow effect
            ctx.shadowBlur = 15;
            ctx.shadowColor = `hsla(${hue}, 100%, 50%, 0.5)`;

            // Base size of the diamond pulses with the music
            const size = 40 + volume; 
            
            // Define diamond vertices relative to its local center
            const v = [
                { x: 0, y: -size },        // Top
                { x: size / 1.5, y: 0 },   // Right
                { x: 0, y: size },         // Bottom
                { x: -size / 1.5, y: 0 }    // Left
            ];

            ctx.beginPath();
            // Render each side using the wave-deformed method
            this._drawWaveSide(ctx, v[0].x, v[0].y, v[1].x, v[1].y, dataArray);
            this._drawWaveSide(ctx, v[1].x, v[1].y, v[2].x, v[2].y, dataArray);
            this._drawWaveSide(ctx, v[2].x, v[2].y, v[3].x, v[3].y, dataArray);
            this._drawWaveSide(ctx, v[3].x, v[3].y, v[0].x, v[0].y, dataArray);
            ctx.stroke();

            ctx.restore();
        }

        ctx.restore();
    }
}