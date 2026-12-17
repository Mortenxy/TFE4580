// birdSpriteController.js — connects the animations with the sprite.

import { createSpriteAnimator } from './spriteAnimator.js';
import { BIRD_ANIMATION_CLIPS } from '../config/birdAnimationConfig.js';

const birdSpriteImage = document.querySelector('#birdSprite img');
const birdSprite      = document.getElementById('birdSprite');

const DEFAULT_BIRD_ANIMATION_KEY     = 'lucasTired';
const defaultAnimationClipDefinition = BIRD_ANIMATION_CLIPS[DEFAULT_BIRD_ANIMATION_KEY];

export const birdSpriteAnimator = birdSpriteImage
    ? createSpriteAnimator(birdSpriteImage, defaultAnimationClipDefinition.framePaths, {
        frameIntervalMs: defaultAnimationClipDefinition.frameIntervalMs,
        shouldLoop:      defaultAnimationClipDefinition.shouldLoop,
    })
    : null;

if (birdSprite) {
    birdSprite.style.setProperty(
        '--bird-sprite-scale-factor',
        String(defaultAnimationClipDefinition.scaleFactor ?? 1),
    );
}

birdSpriteAnimator?.preloadAllAnimationFrames();

export function switchBirdAnimationClip(animationClipKey) {
    if (!birdSpriteAnimator) return;

    const clipDefinition = BIRD_ANIMATION_CLIPS[animationClipKey];
    if (!clipDefinition) return;

    birdSpriteAnimator.stopAnimationPlayback();
    birdSpriteAnimator.loadAnimationFrameSequence(clipDefinition.framePaths);
    birdSpriteAnimator.updatePlaybackOptions({
        frameIntervalMs: clipDefinition.frameIntervalMs,
        shouldLoop:      clipDefinition.shouldLoop,
    });

    if (birdSprite) {
        birdSprite.style.setProperty(
            '--bird-sprite-scale-factor',
            String(clipDefinition.scaleFactor ?? 1),
        );
    }

    birdSpriteAnimator.preloadAllAnimationFrames();
}

export function pointBirdAnimatorAtImageElement(newImageElement) {
    birdSpriteAnimator?.pointAnimatorAtImageElement(newImageElement);
}

function preloadImageElement(imageSourcePath) {
    return new Promise((resolve) => {
        const imageElement = new Image();
        imageElement.onload  = () => resolve(imageElement);
        imageElement.onerror = () => resolve(imageElement);
        imageElement.src = imageSourcePath;
    });
}

export async function replaceBirdImageElement(imageSourcePath) {
    if (!birdSprite) return null;

    const oldImage = birdSprite.querySelector('img');
    if (!oldImage) return null;

    const newImage = await preloadImageElement(imageSourcePath);

    if (typeof newImage.decode === 'function') {
        try { await newImage.decode(); } catch (_) { }
    }

    newImage.className = oldImage.className;
    newImage.alt       = oldImage.alt;
    newImage.draggable = false;

    birdSprite.replaceChild(newImage, oldImage);
    return newImage;
}