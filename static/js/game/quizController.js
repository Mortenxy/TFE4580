// quizController.js — the quiz system.

import { setElementHidden } from '../core/utilityHelpers.js';

const postQuestQuizIntroText          = document.getElementById('postQuestQuizIntroText');
const postQuestQuizQuestionText       = document.getElementById('postQuestQuizQuestionText');
const postQuestQuizOptionsContainer   = document.getElementById('postQuestQuizOptionsContainer');
const postQuestQuizAnswerFeedback     = document.getElementById('postQuestQuizAnswerFeedback');
const postQuestQuizReturnToMenuButton = document.getElementById('postQuestQuizReturnToMenuButton');
const postQuestQuizScoreValue         = document.getElementById('postQuestQuizScoreValue');

let hasPlayerAnsweredQuiz      = false;
let shuffledCorrectOptionIndex = -1;

let scoreBonusHandler     = null;
let quizCompletionHandler = null;

function shuffleOptionsWithTrackedCorrectIndex(optionTexts, originalCorrectIndex) {
    const wrappedOptions = optionTexts.map((optionText, originalIndex) => ({
        optionText,
        originalIndex,
    }));

    for (let swapIndex = wrappedOptions.length - 1; swapIndex > 0; swapIndex--) {
        const randomIndex = Math.floor(Math.random() * (swapIndex + 1));
        [wrappedOptions[swapIndex], wrappedOptions[randomIndex]] =
            [wrappedOptions[randomIndex], wrappedOptions[swapIndex]];
    }

    const newCorrectIndex = wrappedOptions.findIndex(
        (wrappedOption) => wrappedOption.originalIndex === originalCorrectIndex,
    );

    return { shuffledOptions: wrappedOptions, newCorrectIndex };
}

function handleQuizOptionClick(clickedOptionIndex) {
    if (hasPlayerAnsweredQuiz) return;
    hasPlayerAnsweredQuiz = true;

    const wasCorrect = (clickedOptionIndex === shuffledCorrectOptionIndex);

    const optionButtons = postQuestQuizOptionsContainer.querySelectorAll('button');
    optionButtons.forEach((button, buttonIndex) => {
        button.disabled = true;
        if (buttonIndex === shuffledCorrectOptionIndex) button.classList.add('isCorrectAnswer');
        else if (buttonIndex === clickedOptionIndex)    button.classList.add('isWrongAnswer');
    });

    if (wasCorrect) {
        const bonusPointsEarned = scoreBonusHandler ? scoreBonusHandler() : 0;
        postQuestQuizAnswerFeedback.textContent =
            `Riktig! Poengsummen dobles: +${bonusPointsEarned} poeng.`;
        postQuestQuizAnswerFeedback.classList.add('isCorrectAnswer');
    } else {
        postQuestQuizAnswerFeedback.textContent =
            'Beklager, feil svar. Ingen dobling denne gangen.';
        postQuestQuizAnswerFeedback.classList.add('isWrongAnswer');
    }

    setElementHidden(postQuestQuizAnswerFeedback, false);
    setElementHidden(postQuestQuizReturnToMenuButton, false);
}

export function updateQuizScoreDisplay(scoreValue) {
    postQuestQuizScoreValue.textContent = scoreValue;
}

export function beginQuizWithData(quizData, currentScore) {
    if (!quizData) return;

    hasPlayerAnsweredQuiz = false;

    postQuestQuizIntroText.textContent    = quizData.intro    ?? '';
    postQuestQuizQuestionText.textContent = quizData.question ?? '';

    const { shuffledOptions, newCorrectIndex } =
        shuffleOptionsWithTrackedCorrectIndex(quizData.options, quizData.correctIndex);
    shuffledCorrectOptionIndex = newCorrectIndex;

    postQuestQuizOptionsContainer.innerHTML = '';
    shuffledOptions.forEach(({ optionText }, optionIndex) => {
        const optionButton = document.createElement('button');
        optionButton.type        = 'button';
        optionButton.textContent = optionText;
        optionButton.addEventListener('click', () => handleQuizOptionClick(optionIndex));
        postQuestQuizOptionsContainer.appendChild(optionButton);
    });

    setElementHidden(postQuestQuizAnswerFeedback, true);
    postQuestQuizAnswerFeedback.classList.remove('isCorrectAnswer', 'isWrongAnswer');
    postQuestQuizAnswerFeedback.textContent = '';
    setElementHidden(postQuestQuizReturnToMenuButton, true);
    postQuestQuizReturnToMenuButton.textContent = 'Til menyen';

    updateQuizScoreDisplay(currentScore);
}

export function initializeQuizController({ onCorrectAnswer, onQuizComplete }) {
    scoreBonusHandler     = onCorrectAnswer;
    quizCompletionHandler = onQuizComplete;

    postQuestQuizReturnToMenuButton.addEventListener('click', () => {
        if (quizCompletionHandler) quizCompletionHandler();
    });
}