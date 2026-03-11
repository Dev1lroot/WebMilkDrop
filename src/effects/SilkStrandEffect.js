import { BaseEffect } from '../core/BaseEffect.js';
/**
 * Sonic Wave Silk Effect
 * * A nostalgic tribute to the classic Windows XP "ssbezier.scr" (Beziers) screensaver,
 * reimagined as a reactive audio visualizer. 
 * * The effect transforms smooth mathematical curves into "live" structural waveforms.
 * By combining quadratic Bezier paths with dynamic normal mapping, each strand 
 * physically warps and undulates in sync with specific audio frequency bands.
 * @version 1.1
 * @author David Eichendorf
 * @author Gemini AI
 * @license GNU GPL v3
 */
export default class SonicWaveSilkEffect extends BaseEffect
{
	constructor()
	{
		super();
		this.offset = 0;
	}

	/**
	 * Quadratic Bezier interpolation formula: (1-t)^2 * P0 + 2(1-t)t * P1 + t^2 * P2
	 * @private
	 */
	_getBezierPoint(t, p0, p1, p2)
	{
		const invT = 1 - t;
		return {
			x: invT * invT * p0.x + 2 * invT * t * p1.x + t * t * p2.x,
			y: invT * invT * p0.y + 2 * invT * t * p1.y + t * t * p2.y
		};
	}

	/**
	 * Core render loop for the effect.
	 * @param {CanvasRenderingContext2D} ctx 
	 * @param {Uint8Array} dataArray - Frequency/Waveform data
	 * @param {Object} p - Global engine parameters (cx, cy, time)
	 */
	render(ctx, dataArray, p)
	{
		this.offset += 0.012;

		ctx.save();
		ctx.translate(p.cx, p.cy);
		
		// Use 'lighter' for that vibrant, neon overlapping glow
		ctx.globalCompositeOperation = 'lighter';

		for (let j = 0; j < 3; j++)
		{
			// 1. FREQUENCY BAND ANALYSIS
			// Map different strands to different parts of the spectrum
			const startIdx = j * 128;
			const timeScale = p.time / (1400 + j * 300);
			
			// Define core Bezier nodes (Floating Lissajous-style motion)
			const p0 = {
				x: Math.sin(timeScale + this.offset) * (p.cx * 0.9),
				y: Math.cos(timeScale * 0.6) * (p.cy * 0.6)
			};
			const p2 = {
				x: Math.cos(timeScale * 0.7) * (p.cx * 0.5),
				y: Math.sin(timeScale + this.offset * 1.2) * (p.cy * 0.9)
			};
			const p1 = {
				x: (p0.x + p2.x) / 2 + Math.sin(this.offset) * 100,
				y: (p0.y + p2.y) / 2 + Math.cos(this.offset) * 100
			};

			const hue = (p.time / 40 + j * 60) % 360;
			ctx.strokeStyle = `hsla(${hue}, 90%, 70%, 0.7)`;
			ctx.lineWidth = 2;

			// 2. RENDERING THE SONIC WAVE ALONG THE CURVE
			ctx.beginPath();
			const segments = 128;

			for (let i = 0; i <= segments; i++)
			{
				const t = i / segments;
				
				// Get current point on the smooth Bezier path
				const curr = this._getBezierPoint(t, p0, p1, p2);
				
				// Calculate the Normal Vector (perpendicular) for structural warping
				// We peek slightly ahead to find the tangent direction
				const next = this._getBezierPoint(Math.min(t + 0.01, 1), p0, p1, p2);
				const dx = next.x - curr.x;
				const dy = next.y - curr.y;
				const len = Math.sqrt(dx * dx + dy * dy) || 1; // Prevent division by zero
				const nx = -dy / len;
				const ny = dx / len;

				// Fetch audio data and transform it into spatial displacement
				const waveValue = (dataArray[startIdx + (i % 128)] - 128) * 0.8;
				
				// Apply a quadratic dampening so the wave tapers off at the nodes
				const dampening = 1 - Math.pow(Math.abs(t - 0.5) * 2, 2); 
				
				// Shift the point along the normal based on audio amplitude
				const finalX = curr.x + nx * waveValue * dampening;
				const finalY = curr.y + ny * waveValue * dampening;

				if (i === 0)
				{
					ctx.moveTo(finalX, finalY);
				}
				else
				{
					ctx.lineTo(finalX, finalY);
				}
			}
			ctx.stroke();

			// 3. ADDING TERMINAL NODES (Glowing pulses on heavy hits)
			if (dataArray[startIdx] > 200)
			{
				ctx.fillStyle = `hsla(${hue}, 100%, 90%, 0.8)`;
				ctx.beginPath();
				ctx.arc(p0.x, p0.y, 3, 0, Math.PI * 2);
				ctx.arc(p2.x, p2.y, 3, 0, Math.PI * 2);
				ctx.fill();
			}
		}

		ctx.restore();
	}
}