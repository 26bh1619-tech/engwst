export type Difficulty = 'easy' | 'normal' | 'hard';

export interface Word {
  id: string;
  english: string;
  korean: string;
  difficulty: Difficulty;
  correctCount: number;
  wrongCount: number;
  lastStudiedAt?: string;
  createdAt: string;
  category?: string;
}

export type TestDirection = 'kor_to_eng' | 'eng_to_kor' | 'mixed';
export type TestType = 'subjective' | 'objective' | 'flashcard';

export type WordFilterMode = 'all' | 'wrong_only' | 'correct_only' | 'hard' | 'normal' | 'easy';

export interface SessionConfig {
  direction: TestDirection;
  testType: TestType;
  filterMode: WordFilterMode;
  questionCount: number;
  shuffle: boolean;
}

export interface Question {
  word: Word;
  direction: 'kor_to_eng' | 'eng_to_kor'; // Actual direction for this question
  prompt: string; // The text shown on card (e.g. Korean meaning or English word)
  answer: string; // The expected answer
  options?: string[]; // 4 options for objective mode
}

export interface TestResultItem {
  wordId: string;
  word: Word;
  direction: 'kor_to_eng' | 'eng_to_kor';
  prompt: string;
  correctAnswer: string;
  userAnswer?: string;
  isCorrect: boolean;
  selectedDifficulty?: Difficulty;
}

export interface PresetCategory {
  id: string;
  name: string;
  badge: string;
  description: string;
  words: Array<{ english: string; korean: string }>;
}
