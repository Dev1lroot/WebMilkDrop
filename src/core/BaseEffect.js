/**
 * Abstract base class for all visualizer presets.
 * Provides a shared rendering interface and utility methods for waveform drawing.
 * @author David Eichendorf
 */
export class BaseEffect
{
    constructor()
    {
        this.rotation = 0;
        this.title = "Base Effect";
    }

    /**
     * Primary rendering method invoked on every animation frame.
     * This method must be implemented by child classes to define specific visuals.
     * @param {CanvasRenderingContext2D} ctx - The target 2D canvas context.
     * @param {Uint8Array} dataArray - Frequency or time-domain audio data.
     * @param {Object} params - Shared engine parameters such as time and center coordinates.
     */
    render(ctx, dataArray, params)
    {
        // Must be overridden in child classes
    }

    /**
     * Shared utility to draw a waveform path based on audio data.
     * @param {CanvasRenderingContext2D} ctx - The canvas context.
     * @param {Uint8Array} dataArray - The waveform data to visualize.
     * @param {number} size - The total width or height of the drawing area.
     * @param {boolean} isVertical - Determines the orientation of the waveform.
     * @param {number} mod - Sensitivity modifier for the wave amplitude.
     */
    drawWave(ctx, dataArray, size, isVertical, mod = 2000)
    {
        const length = dataArray.length;
        const step = size / length;
        
        ctx.beginPath();
        
        for (let i = 0; i < length; i++)
        {
            // Calculate amplitude offset based on the 8-bit PCM data (centered at 128)
            const amplitude = (dataArray[i] - 128) * (size / mod);
            const pos = (i * step) - (size / 2);
            
            if (i === 0)
            {
                if (isVertical) 
                {
                    ctx.moveTo(amplitude, pos);
                }
                else 
                {
                    ctx.moveTo(pos, amplitude);
                }
            }
            else
            {
                if (isVertical) 
                {
                    ctx.lineTo(amplitude, pos);
                }
                else 
                {
                    ctx.lineTo(pos, amplitude);
                }
            }
        }
        
        ctx.stroke();
    }
}