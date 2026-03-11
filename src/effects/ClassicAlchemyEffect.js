import { BaseEffect } from '../core/BaseEffect.js';
/**
 * Classic Alchemy Effect
 * A sophisticated visualizer combining orbital physics with volume-reactive scaling.
 * Renders two orbiting circles that create complex 3D-like trails.
 * @version 1.0
 * @author David Eichendorf
 * @author Gemini AI
 */
export default class ClassicAlchemyEffect extends BaseEffect
{
    constructor()
    {
        super();
        this.angle = 0;
    }

    /**
     * Renders the breathing orbital patterns.
     * @param {CanvasRenderingContext2D} ctx - The canvas rendering context.
     * @param {Uint8Array} dataArray - PCM audio data array.
     * @param {Object} p - Global engine parameters (time, cx, cy, hypo).
     */
    render(ctx, dataArray, p)
    {
        // 1. Calculate total audio energy to drive the pulse size
        let totalVolume = 0;
        for (let i = 0; i < dataArray.length; i++)
        {
            totalVolume += Math.abs(dataArray[i] - 128);
        }

        // Base radius of the orbiting circles based on volume
        const circleRadius = totalVolume * 0.004; 
        
        // Distance from the center of the screen to the orbiting objects
        const orbitRadius = p.hypo * 0.16;
        
        // Increment rotation for the orbital movement
        this.rotation += 0.01;

        const hue = (p.time / 40) % 360;
        ctx.strokeStyle = `hsla(${hue}, 100%, 50%, 1)`;
        ctx.lineWidth = 2;

        // Calculate coordinates for two points separated by 180 degrees (PI)
        const x1 = p.cx + Math.cos(this.rotation) * orbitRadius;
        const y1 = p.cy + Math.sin(this.rotation) * orbitRadius;

        const x2 = p.cx + Math.cos(this.rotation + Math.PI) * orbitRadius;
        const y2 = p.cy + Math.sin(this.rotation + Math.PI) * orbitRadius;

        // Draw the primary orbiting circle
        ctx.beginPath();
        ctx.arc(x1, y1, circleRadius, 0, Math.PI * 2);
        ctx.stroke();

        // Draw the secondary orbiting circle on the opposite side
        ctx.beginPath();
        ctx.arc(x2, y2, circleRadius, 0, Math.PI * 2);
        ctx.stroke();

        // Secondary color for the central waveform to distinguish layers
        const hue2 = ((p.time + 3000) / 40) % 360;
        ctx.strokeStyle = `hsla(${hue2}, 100%, 50%, 1)`;

        // Render a core waveform in the center of the orbital system
        ctx.save();
        ctx.translate(p.cx, p.cy);
        ctx.rotate(this.rotation);
        this.drawWave(ctx, dataArray, p.hypo, false);
        ctx.restore();
    }
}