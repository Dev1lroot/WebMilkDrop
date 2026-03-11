import { MDEngine } from './core/MDEngine.js';

/**
 * Main Application Controller
 * Handles dynamic module loading, UI interactions, and AudioContext bootstrapping.
 * @author Davy
 * @author Gemini AI
 */

const engine = new MDEngine('canvas');

// Vite magic: find all effect files in the directory
const effectModules = import.meta.glob('./effects/*.js');

/**
 * Dynamically imports and instantiates all effects from the effects folder.
 */
async function initEffects() 
{
    const select = document.getElementById('effectSelect');
    
    for (const path in effectModules) 
    {
        try 
        {
            const module = await effectModules[path]();
            const EffectClass = module.default;

            if (EffectClass) 
            {
                const instance = new EffectClass();
                engine.addEffect(instance);

                const fileName = path.split('/').pop().replace('.js', '');
                const opt = document.createElement('option');
                opt.value = engine.effectPool.length - 1;
                opt.textContent = fileName;
                select.appendChild(opt);
            }
        } 
        catch (err) 
        {
            console.error(`Failed to load effect at ${path}:`, err);
        }
    }
}

// Bootstrapping UI and Events
initEffects().then(() => 
{
    const audioInput   = document.getElementById('audioFile');
    const uiOverlay    = document.getElementById('ui');
    const randomBtn    = document.getElementById('randomBtn');
    const effectSelect = document.getElementById('effectSelect');

    /**
     * TRIGGER FIX: Redirect click from the big UI div to the hidden file input
     */
    uiOverlay.addEventListener('click', () => 
    {
        audioInput.click();
    });

    /**
     * AUDIO START: Handle file selection and resume AudioContext
     */
    audioInput.addEventListener('change', async (e) => 
    {
        if (e.target.files.length > 0) 
        {
            // Resume AudioContext if it was suspended by the browser
            if (engine.audioCtx && engine.audioCtx.state === 'suspended') 
            {
                await engine.audioCtx.resume();
            }

            engine.connectAudio(e.target.files[0]);
            uiOverlay.style.display = 'none';
        }
    });

    /**
     * UI CONTROL: Toggle AutoSwitch mode
     */
    randomBtn.addEventListener('click', (e) => 
    {
        e.stopPropagation(); // Prevent triggering uiOverlay click
        engine.setAutoSwitch(!engine.isAutoSwitch);
        randomBtn.textContent = `AutoSwitch: ${engine.isAutoSwitch ? 'ON' : 'OFF'}`;
    });

    /**
     * UI CONTROL: Manual effect selection
     */
    effectSelect.addEventListener('change', (e) => 
    {
        engine.setAutoSwitch(false);
        engine.setEffect(parseInt(e.target.value, 10));
        randomBtn.textContent = 'AutoSwitch: OFF';
    });

    // Sync UI with engine state if it changes internally
    setInterval(() => {
        if (engine.isAutoSwitch) {
            effectSelect.value = engine.currentEffectIndex;
        }
    }, 500);
});