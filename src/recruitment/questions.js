import { TOTAL_QUESTIONS } from './config';
import { recruitmentQuestionsHard as recruitmentQuestions } from './questionBankL1Hard.js';

export { recruitmentQuestions };

/** Single paper pool: 45 hard questions; order is randomized per attempt. */
export const QUESTION_BANK_SIZE = 45;

function shuffleArray(items) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/** Shuffle option order so correct letter position is not predictable. */
function shuffleQuestionOptions(question) {
  const order = [0, 1, 2, 3];
  for (let i = order.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  const options = order.map((idx) => question.options[idx]);
  const correctAnswer = order.indexOf(question.correctAnswer);
  return { ...question, options, correctAnswer };
}

/** All 45 questions, shuffled order and shuffled options (new order each exam start). */
export function getRecruitmentExamQuestions() {
  const paper = shuffleArray(recruitmentQuestions.slice(0, TOTAL_QUESTIONS));
  return paper.map(shuffleQuestionOptions);
}