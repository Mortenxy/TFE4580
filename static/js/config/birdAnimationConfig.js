// birdAnimationConfig.js — the animation clip definitions for every bird.

function buildFramePaths(folder, frameCount) {
    return Array.from({ length: frameCount }, (_, index) =>
        `/static/animation/${folder}/${index + 1}.webp`,
    );
}

export const BIRD_ANIMATION_CLIPS = {
    lucasTired:    { framePaths: buildFramePaths('Lucas/Tired',     8), frameIntervalMs: 10000, shouldLoop: false, scaleFactor: 1   },
    lucasSleep:    { framePaths: buildFramePaths('Lucas/Sleep',     5), frameIntervalMs: 400,   shouldLoop: false, scaleFactor: 1   },

    emmaRoost:     { framePaths: buildFramePaths('Emma/Roost',      3), frameIntervalMs: 400,   shouldLoop: false, scaleFactor: 1.2 },
    emmaFrustrated:{ framePaths: buildFramePaths('Emma/Frustrated', 8), frameIntervalMs: 10000, shouldLoop: false, scaleFactor: 1   },
    emmaLayingEgg: { framePaths: buildFramePaths('Emma/Egg',        8), frameIntervalMs: 1000,  shouldLoop: false, scaleFactor: 1   },

    emilRestless:  { framePaths: buildFramePaths('Emil/Restless',   8), frameIntervalMs: 10000, shouldLoop: false, scaleFactor: 1   },
    emilHappy:     { framePaths: buildFramePaths('Emil/Happy',      8), frameIntervalMs: 400,   shouldLoop: false, scaleFactor: 1   },

    lucasFlyIn:    { framePaths: buildFramePaths('Lucas/Fly',       8), frameIntervalMs: 250,   shouldLoop: false, scaleFactor: 1.2 },
    emmaFlyIn:     { framePaths: buildFramePaths('Emma/Fly',        8), frameIntervalMs: 250,   shouldLoop: false, scaleFactor: 1   },
    emilFlyIn:     { framePaths: buildFramePaths('Emil/Fly',        8), frameIntervalMs: 250,   shouldLoop: false, scaleFactor: 1.2 },
};