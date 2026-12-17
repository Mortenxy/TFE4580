// gameState.js — the shared state object.

export const gameState = {
    isWebSocketConnected: false,
    isSensorTransmitting: false,
    
    rawIntensityCounts:      [],
    animatedIntensityCounts: null,

    mostRecentRgbValues: [0, 0, 0],
    mostRecentColorName: '',

    lastPacketTimestampSeconds:    0,
    smoothedPacketIntervalSeconds: null,

    isPaused:      false,
    isPauseLocked: false,

    isIntroDialogueActive: false,

    hasReceivedActiveSensorReading: false,

    springTemperatureSetting: 'warm',

    totalAccumulatedScore:  0,
    currentQuestTimedScore: 0,
};