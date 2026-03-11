import { BaseEffect } from '../core/BaseEffect.js';
/**
 * Oscillating Kinetic Rings Effect
 * A multi-band frequency visualizer that maps different audio ranges to 8 kinetic rings.
 * Features independent rotation, sine-based drifting, and peak-reactive sparks.
 * @version 0.3
 * @author David Eichendorf
 * @author Gemini AI
 */
export default class OscillatingKineticRingsEffect extends BaseEffect
{
    constructor()
    {
        super();
        this.offsets = Array(8).fill(0); // Offset buffers for 8 rings
        this.angles = Array(8).fill(0);  // Independent rotation angles
    }

    /**
     * Renders the frequency-mapped kinetic rings.
     * @param {CanvasRenderingContext2D} ctx - Canvas context.
     * @param {Uint8Array} dataArray - Audio data (waveform or frequency).
     * @param {Object} p - Global engine parameters.
     */
    render(ctx, dataArray, p)
    {
        const numRings = 8;
        const hueBase = (p.time / 70) % 360;

        ctx.save();
        ctx.translate(p.cx, p.cy);
        ctx.lineWidth = 1;
        
        // Disable smoothing for sharp, pixel-perfect rendering of trails
        ctx.imageSmoothingEnabled = false;

        for (let i = 0; i < numRings; i++)
        {
            // 1. FREQUENCY ZONE ANALYSIS
            // Calculate which part of the dataArray this specific ring represents
            const zoneSize = Math.floor(dataArray.length / numRings / 2);
            const zoneStart = i * zoneSize;
            let ampSum = 0;
            
            for (let j = 0; j < zoneSize; j++)
            {
                ampSum += Math.abs(dataArray[zoneStart + j] - 128);
            }
            const amp = ampSum / zoneSize;

            // 2. DRIFT AND ROTATION DYNAMICS
            // Each ring has a unique 'breathing' speed and range
            const driftSpeed = 0.02 + (i * 0.01);
            const driftRange = 20 + i * 15;
            const currentDrift = Math.sin(p.time * driftSpeed) * driftRange + (amp * 0.5);
            
            // Alternate rotation direction for even/odd rings
            this.angles[i] += (i % 2 === 0 ? 0.01 : -0.01) * (1 + amp * 0.05);
            
            const baseRadius = 40 + i * 200 + currentDrift;
            const hue = (hueBase + i * 25) % 360;

            // 3. RING OSCILLOGRAM RENDERING
            ctx.save();
            ctx.rotate(this.angles[i]);
            
            ctx.beginPath();
            // Opacity scales with amplitude to highlight active zones
            ctx.strokeStyle = `hsla(${hue}, 100%, 70%, ${0.1 + amp / 80})`;

            const segments = 180;
            for (let j = 0; j <= segments; j++)
            {
                const angle = (j / segments) * Math.PI * 2;
                
                // Fetch wave data from the assigned frequency zone
                const waveIdx = zoneStart + (j % zoneSize);
                const wave = (dataArray[waveIdx] - 128) * (0.3 + i * 0.1);

                const r = baseRadius + wave;
                const x = Math.cos(angle) * r;
                const y = Math.sin(angle) * r;

                if (j === 0)
                {
                    ctx.moveTo(x, y);
                }
                else
                {
                    ctx.lineTo(x, y);
                }
            }
            ctx.closePath();
            ctx.stroke();

            // 4. QUANTUM SPARKS ON PEAKS
            // Render random 1x1 white pixels during high amplitude events
            if (amp > 50)
            {
                ctx.fillStyle = "#ffffff";
                const sparkAngle = Math.random() * Math.PI * 2;
                const sx = Math.cos(sparkAngle) * (baseRadius + amp);
                const sy = Math.sin(sparkAngle) * (baseRadius + amp);
                
                ctx.fillRect(Math.round(sx), Math.round(sy), 1, 1);
            }
            ctx.restore();
        }

        ctx.restore();
    }
}