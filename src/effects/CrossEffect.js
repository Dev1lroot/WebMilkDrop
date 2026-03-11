import { BaseEffect } from '../core/BaseEffect.js';
/**
 * Classic Cross Effect
 * A symetrical visualizer that renders two intersecting waveforms
 * rotating around the center of the canvas.
 * @version 1.0
 * @author David Eichendorf
 */
export default class CrossEffect extends BaseEffect
{
    /**
     * Renders the rotating cross patterns.
     * @param {CanvasRenderingContext2D} ctx - Canvas context.
     * @param {Uint8Array} dataArray - Audio waveform data.
     * @param {Object} p - Engine parameters (time, center x/y, hypotenuse).
     */
    render(ctx, dataArray, p)
    {
        // Cycle hue over time to create a rainbow transition
        const hue = (p.time / 40) % 360;
        ctx.strokeStyle = `hsla(${hue}, 100%, 50%, 1)`;
        
        // Increment global rotation for the spinning motion
        this.rotation += 0.006;
        
        ctx.save();
        
        // Move the coordinate system to the center of the screen
        ctx.translate(p.cx, p.cy);
        ctx.rotate(this.rotation);
        
        // Draw the horizontal component of the cross
        this.drawWave(ctx, dataArray, p.hypo, false);
        
        // Draw the vertical component of the cross
        this.drawWave(ctx, dataArray, p.hypo, true);
        
        ctx.restore();
    }
}