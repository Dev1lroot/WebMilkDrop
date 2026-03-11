import { BaseEffect } from '../core/BaseEffect.js';
/**
 * Fraunhofer Hyperstream Effect
 * A high-complexity visualizer simulating light diffraction patterns
 * combined with a 3D starfield warp effect.
 * @version 1.0
 * @author David Eichendorf
 * @author Gemini AI
 */
export default class FraunhoferHyperstreamEffect extends BaseEffect
{
    constructor()
    {
        super();
        this.angle = 0;
        this.rays = [];
    }

    /**
     * Normalized Sinc function: sinc(x) = sin(x) / x.
     * Used to calculate the intensity of diffraction orders.
     * @param {number} x - The input value (phase/angle offset).
     * @returns {number} The amplitude at point x.
     * @private
     */
    _sinc(x)
    {
        if (Math.abs(x) < 0.01) return 1;
        return Math.sin(x) / x;
    }

    /**
     * Renders the diffraction hyperstream.
     * @param {CanvasRenderingContext2D} ctx - Canvas context.
     * @param {Uint8Array} dataArray - PCM audio data.
     * @param {Object} p - Engine parameters.
     */
    render(ctx, dataArray, p)
    {
        // 1. HARMONIC ANALYSIS
        // Extract energy from low and high frequency ranges
        let bassEnergy = 0;
        for (let i = 0; i < 10; i++) 
        {
            bassEnergy += Math.abs(dataArray[i] - 128);
        }
        const bassVolume = bassEnergy / 10;

        let trebleEnergy = 0;
        for (let i = 200; i < 300; i++) 
        {
            trebleEnergy += Math.abs(dataArray[i] - 128);
        }
        const trebleVolume = trebleEnergy / 100;

        // 2. RAY GENERATION
        // Adjust spawn rate based on bass intensity
        const spawnRate = Math.floor(1 + bassVolume / 20);
        for (let i = 0; i < spawnRate; i++)
        {
            if (this.rays.length < 400)
            {
                this.rays.push({
                    angle: Math.random() * Math.PI * 2,
                    z: 2.0, // Initial distance in Z-space
                    speed: 0.005 + Math.random() * 0.015,
                    seed: Math.random() * 100
                });
            }
        }

        const hueBase = (p.time / 60) % 360;

        ctx.save();
        ctx.translate(p.cx, p.cy);
        
        // Use additive blending for glowing light effects
        ctx.globalCompositeOperation = 'lighter';

        for (let i = this.rays.length - 1; i >= 0; i--)
        {
            const r = this.rays[i];
            
            // Accelerate movement based on bass volume
            r.z -= r.speed * (1 + bassVolume * 0.01);

            // Remove rays that have passed the camera
            if (r.z <= 0.05)
            {
                this.rays.splice(i, 1);
                continue;
            }

            // Diffraction parameters
            const splitIntensity = bassVolume * 0.1;
            const k = 600 / r.z; // Perspective scaling factor

            // RENDER MAIN RAY AND ITS DIFFRACTION ORDERS
            // m represents the order of diffraction (-5 to 5)
            const orders = 5; 
            for (let m = -orders; m <= orders; m++)
            {
                // Physics: beam deflection depends on order m and sound intensity
                const diffractionOffset = m * (splitIntensity * 0.005);
                const currentAngle = r.angle + diffractionOffset;
                
                // Intensity follows the sinc^2 function (Fraunhofer diffraction)
                const beta = m * (splitIntensity * 0.5);
                const s = this._sinc(beta);
                const intensity = s * s;

                if (intensity < 0.1) continue;

                const x = Math.cos(currentAngle) * k;
                const y = Math.sin(currentAngle) * k;

                // Color calculation with frequency-based shifting
                const rayHue = (hueBase + m * 15 + trebleVolume) % 360;
                const alpha = intensity * (0.1 + r.z / 2);

                ctx.fillStyle = `hsla(${rayHue}, 100%, 70%, ${alpha})`;
                
                // Render diffraction point
                const size = 1 + intensity * (bassVolume / 50);
                ctx.fillRect(Math.round(x), Math.round(y), Math.round(size), Math.round(size));
            }
        }

        // 3. STELLAR DUST (BASS HITS)
        // Add random white sparks during heavy bass drops
        if (bassVolume > 60)
        {
            ctx.fillStyle = "#ffffff";
            for (let j = 0; j < 20; j++)
            {
                const rx = (Math.random() - 0.5) * ctx.canvas.width;
                const ry = (Math.random() - 0.5) * ctx.canvas.height;
                ctx.fillRect(Math.round(rx), Math.round(ry), 1, 1);
            }
        }

        ctx.restore();
    }
}