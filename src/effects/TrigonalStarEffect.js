import { BaseEffect } from '../core/BaseEffect.js';
/**
 * Trigonal Star Effect
 * Renders a three-pointed star pattern using wave oscillation.
 * Uses 120-degree rotations to create perfect geometric symmetry.
 * @version 1.0
 * @author David Eichendorf
 * @author Gemini AI
 */
export default class TrigonalStarEffect extends BaseEffect
{
    /**
     * Renders the rotating star pattern.
     * @param {CanvasRenderingContext2D} ctx - The target 2D canvas context.
     * @param {Uint8Array} dataArray - Audio waveform data (PCM).
     * @param {Object} p - Engine parameters including center coordinates and time.
     */
    render(ctx, dataArray, p)
    {
        // Dynamic hue rotation based on the engine clock
        const hue = (p.time / 40) % 360;
        ctx.strokeStyle = `hsla(${hue}, 100%, 50%, 1)`;
        
        // Counter-clockwise slow rotation for the whole star system
        this.rotation -= 0.01;
        
        ctx.save();
        
        // Position the origin at the center of the viewport
        ctx.translate(p.cx, p.cy);
        ctx.rotate(this.rotation);
        
        // Draw three distinct wave lines spaced equally around the center
        for (let i = 0; i < 3; i++)
        {
            // Rotate the context by 120 degrees for each branch
            ctx.rotate((120 * Math.PI) / 180);
            
            // Render the waveform as one of the star's points
            this.drawWave(ctx, dataArray, p.hypo * 0.8, false, 1500);
        }
        
        ctx.restore();
    }
}