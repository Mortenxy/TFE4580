// spriteAnimator.js — the animation engine.

const animationFrameImageCache = new Map();

function preloadAnimationFrameImage(frameSourcePath) {
    if (animationFrameImageCache.has(frameSourcePath)) {
        return animationFrameImageCache.get(frameSourcePath);
    }

    const preloadPromise = new Promise((resolve) => {
        const imageElement = new Image();
        imageElement.onload = async () => {
            if (typeof imageElement.decode === 'function') {
                try { await imageElement.decode(); } catch (_) {}
            }
            resolve();
        };
        imageElement.onerror = () => resolve();
        imageElement.src = frameSourcePath;
    });

    animationFrameImageCache.set(frameSourcePath, preloadPromise);
    return preloadPromise;
}

function preloadAnimationFrameImages(frameSourcePaths) {
    return Promise.all(frameSourcePaths.map(preloadAnimationFrameImage));
}

export function createSpriteAnimator(imageElement, initialFramePaths, playbackOptionDefaults = {}) {
    if (!imageElement) {
        throw new Error('createSpriteAnimator: imageElement is required');
    }
    if (!Array.isArray(initialFramePaths) || initialFramePaths.length === 0) {
        throw new Error('createSpriteAnimator: initialFramePaths must be a non-empty array');
    }

    let animationFrameSources      = initialFramePaths;
    let currentFrameIndex          = 0;
    let scheduledFrameTimerId      = null;
    let isPlaying                  = false;
    let isAnimationPaused          = false;
    let playbackGenerationCounter  = 0;
    let isPreloadInProgress        = false;
    let frameTimerStartTimestampMs = 0;
    let currentFrameDelayMs        = 0;

    let playbackOptions = {
        frameIntervalMs: 120,
        shouldLoop: true,
        ...playbackOptionDefaults,
    };

    function getFrameIntervalMilliseconds(frameIndex) {
        const intervalSpec = playbackOptions.frameIntervalMs;
        if (typeof intervalSpec === 'function') return intervalSpec(frameIndex);
        if (Array.isArray(intervalSpec))        return intervalSpec[frameIndex % intervalSpec.length];
        return intervalSpec;
    }

    function scheduleNextAnimationFrameAfterDelay(delayMilliseconds) {
        currentFrameDelayMs        = delayMilliseconds;
        frameTimerStartTimestampMs = performance.now();
        scheduledFrameTimerId      = setTimeout(handleAnimationTick, delayMilliseconds);
    }

    function handleAnimationTick() {
        scheduledFrameTimerId = null;
        if (!isPlaying || isAnimationPaused) return;

        const isAtLastFrame = currentFrameIndex === animationFrameSources.length - 1;
        if (isAtLastFrame && !playbackOptions.shouldLoop) {
            isPlaying = false;
            return;
        }

        advanceToNextAnimationFrame();
        scheduleNextAnimationFrameAfterDelay(getFrameIntervalMilliseconds(currentFrameIndex));
    }

    function showAnimationFrame(frameSourcePath) {
        imageElement.src = frameSourcePath;
    }

    function loadAnimationFrameSequence(frameSourcePaths) {
        if (!Array.isArray(frameSourcePaths) || frameSourcePaths.length === 0) {
            throw new Error('loadAnimationFrameSequence: frameSourcePaths must be a non-empty array');
        }
        animationFrameSources = frameSourcePaths;
        currentFrameIndex     = 0;
        showAnimationFrame(animationFrameSources[0]);
        playbackGenerationCounter++;
    }

    function pointAnimatorAtImageElement(newImageElement) {
        if (!newImageElement) {
            throw new Error('pointAnimatorAtImageElement: newImageElement is required');
        }
        imageElement = newImageElement;
    }

    function updatePlaybackOptions(partialOptionOverrides) {
        playbackOptions = { ...playbackOptions, ...partialOptionOverrides };
    }

    function preloadAllAnimationFrames() {
        return preloadAnimationFrameImages(animationFrameSources);
    }

    function advanceToNextAnimationFrame() {
        currentFrameIndex = (currentFrameIndex + 1) % animationFrameSources.length;
        showAnimationFrame(animationFrameSources[currentFrameIndex]);
        return currentFrameIndex;
    }

    function startAnimationPlayback(playbackOverrides = {}) {
        const { framePaths: replacementFramePaths, ...optionOverrides } = playbackOverrides;
        if (replacementFramePaths) loadAnimationFrameSequence(replacementFramePaths);
        playbackOptions = { ...playbackOptions, ...optionOverrides };

        clearTimeout(scheduledFrameTimerId);
        scheduledFrameTimerId = null;

        isPlaying         = true;
        isAnimationPaused = false;
        currentFrameIndex = 0;

        currentFrameDelayMs        = getFrameIntervalMilliseconds(0);
        frameTimerStartTimestampMs = performance.now();

        const thisGeneration  = ++playbackGenerationCounter;
        const framesToPreload = animationFrameSources;

        showAnimationFrame(animationFrameSources[0]);

        isPreloadInProgress = true;
        preloadAnimationFrameImages(framesToPreload).then(() => {
            if (thisGeneration !== playbackGenerationCounter) return;
            isPreloadInProgress = false;
            if (!isPlaying || isAnimationPaused) return;
            if (scheduledFrameTimerId !== null) return;
            scheduleNextAnimationFrameAfterDelay(getFrameIntervalMilliseconds(0));
        });
    }

    function stopAnimationPlayback() {
        playbackGenerationCounter++;
        isPlaying           = false;
        isAnimationPaused   = false;
        isPreloadInProgress = false;
        clearTimeout(scheduledFrameTimerId);
        scheduledFrameTimerId = null;
    }

    function pauseAnimationPlayback() {
        if (!isPlaying || isAnimationPaused) return;
        isAnimationPaused = true;

        if (scheduledFrameTimerId !== null) {
            clearTimeout(scheduledFrameTimerId);
            scheduledFrameTimerId = null;

            const elapsedMilliseconds   = performance.now() - frameTimerStartTimestampMs;
            const remainingMilliseconds = Math.max(0, currentFrameDelayMs - elapsedMilliseconds);
            currentFrameDelayMs = remainingMilliseconds;
        }
    }

    function resumeAnimationPlayback() {
        if (!isPlaying || !isAnimationPaused) return;
        isAnimationPaused = false;

        if (isPreloadInProgress) return;
        scheduleNextAnimationFrameAfterDelay(currentFrameDelayMs);
    }

    return {
        showAnimationFrame,
        loadAnimationFrameSequence,
        pointAnimatorAtImageElement,
        updatePlaybackOptions,
        preloadAllAnimationFrames,
        advanceToNextAnimationFrame,
        startAnimationPlayback,
        stopAnimationPlayback,
        pauseAnimationPlayback,
        resumeAnimationPlayback,

        get currentFrameIndex()     { return currentFrameIndex; },
        get animationFrameSources() { return animationFrameSources; },
        get isPlaying()             { return isPlaying; },
        get isAnimationPaused()     { return isAnimationPaused; },
    };
}