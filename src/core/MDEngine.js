/**
 * Core engine for the WebMilkDrop visualizer.
 * Handles audio analysis, effect management, and the main rendering loop.
 * @author David Eichendorf
 */
export class MDEngine
{
    /**
     * @param {string} canvasId - The ID of the HTML5 canvas element.
     */
    constructor(canvasId)
    {
        this.canvas = document.getElementById(canvasId);
        this.ctx = this.canvas.getContext('2d');
        this.audioCtx = null;
        this.analyser = null;
        this.dataArray = null;
        this.isSourcePlaying = false;

        // Used for the feedback buffer effect to create persistent trails
        this.offscreenCanvas = document.createElement('canvas');
        this.offContext = this.offscreenCanvas.getContext('2d');

        this.effectPool = [];
        this.currentEffect = null;
        
        // Configuration for automatic cycling through visualizers
        this.isAutoSwitch = false; 
        this.switchInterval = null;
        this.switchIntervalTimeout = 3000;

        this._initEvents();
        this.resize();
    }

    /**
     * Registers a new effect instance into the engine.
     * @param {Object} effectInstance - An object with a render() method.
     */
    addEffect(effectInstance)
    {
        this.effectPool.push(effectInstance);
        if (!this.currentEffect) this.currentEffect = effectInstance;
    }

    /**
     * Manually switches the active visualizer by index.
     * @param {number} index - Index in the effectPool array.
     */
    setEffect(index)
    {
        if (this.effectPool[index]) {
            this.currentEffect = this.effectPool[index];
            console.log("Effect manually set to:", this.currentEffect.constructor.name);
        }
    }

    /**
     * Toggles the automatic rotation of effects.
     * @param {boolean} state - Whether auto-switch is enabled.
     */
    setAutoSwitch(state)
    {
        this.isAutoSwitch = state;
        if (state) {
            this._startAutoSwitch();
        } else {
            clearInterval(this.switchInterval);
        }
    }

    /**
     * Internal logic for picking a random new effect.
     * @private
     */
    _startAutoSwitch()
    {
        clearInterval(this.switchInterval);
        this.switchInterval = setInterval(() => {
            if (this.isAutoSwitch && this.effectPool.length > 1) {
                const available = this.effectPool.filter(e => e !== this.currentEffect);
                this.currentEffect = available[Math.floor(Math.random() * available.length)];
                console.log("Auto-switch: ", this.currentEffect.constructor.name);
            }
        }, this.switchIntervalTimeout);
    }

    /**
     * Initializes the Web Audio API and begins playback of a local file.
     * @param {File} file - The audio file object from a file input.
     */
    async connectAudio(file)
    {
        if (this.audioCtx) await this.audioCtx.close();
        const url = URL.createObjectURL(file);
        const audio = new Audio(url);
        this.audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        this.analyser = this.audioCtx.createAnalyser();
        this.analyser.fftSize = 2048;
        this.dataArray = new Uint8Array(this.analyser.frequencyBinCount);
        const source = this.audioCtx.createMediaElementSource(audio);
        source.connect(this.analyser);
        this.analyser.connect(this.audioCtx.destination);

        audio.play();
        this.isSourcePlaying = true;
        
        if (this.isAutoSwitch) this._startAutoSwitch();
        this.mainLoop();
    }

    /**
     * The primary animation loop. Handles canvas clearing, feedback buffers,
     * and calling the render method of the active effect.
     */
    mainLoop()
    {
        if (!this.isSourcePlaying || !this.currentEffect) return;
        requestAnimationFrame(() => this.mainLoop());
        
        // Retrieve time domain waveform data from the audio analyzer
        this.analyser.getByteTimeDomainData(this.dataArray);
        const time = Date.now();
        
        // Sync offscreen buffer size with the main canvas
        if (this.offscreenCanvas.width !== this.canvas.width) {
            this.offscreenCanvas.width = this.canvas.width;
            this.offscreenCanvas.height = this.canvas.height;
        }

        // Calculation of common parameters passed to individual effect instances
        const params = {
            time: time,
            cx: this.canvas.width / 2,
            cy: this.canvas.height / 2,
            hypo: Math.sqrt(this.canvas.width**2 + this.canvas.height**2)
        };

        // Capture the current frame for the feedback loop
        this.offContext.clearRect(0, 0, this.canvas.width, this.canvas.height);
        this.offContext.drawImage(this.canvas, 0, 0);

        // Apply a semi transparent background to fade previous frames
        this.ctx.fillStyle = '#00000040';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

        // Calculate a circular drift for the feedback motion
        const radians = ((time / 100000) * 360 * Math.PI) / 180;
        
        const moveX = Math.round(Math.cos(radians) * 2);
        const moveY = Math.round(Math.sin(radians) * 2);

        // Draw the previous frame back onto the main canvas with slight displacement
        this.ctx.save();
        this.ctx.globalAlpha = 0.97;
        this.ctx.drawImage(this.offscreenCanvas, moveX, moveY);
        this.ctx.restore();

        // Delegate specific rendering tasks to the active effect plugin
        this.currentEffect.render(this.ctx, this.dataArray, params);
    }

    /**
     * Sets up global window listeners.
     * @private
     */
    _initEvents()
    {
        window.addEventListener('resize', () => this.resize());
    }

    /**
     * Updates canvas dimensions to match the viewport.
     */
    resize()
    {
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
    }
}