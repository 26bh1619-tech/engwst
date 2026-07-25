'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { Word, Question, SessionConfig, TestResultItem, Difficulty } from '@/lib/types';
import { speakEnglish } from '@/lib/audio';
import { DEFAULT_PRESETS } from '@/lib/storage';
import { motion, AnimatePresence } from 'motion/react';
import {
  Volume2,
  XCircle,
  CheckCircle2,
  ArrowLeft,
  RotateCw,
  Sparkles,
  HelpCircle,
  Flame,
  ThumbsUp,
  Smile,
  Frown
} from 'lucide-react';

interface TestSessionProps {
  words: Word[];
  config: SessionConfig;
  onCompleteSession: (results: TestResultItem[]) => void;
  onExitSession: () => void;
  onUpdateDifficulty: (id: string, difficulty: Difficulty) => void;
}

function generateQuestions(words: Word[], config: SessionConfig): Question[] {
  // Sanitize words pool
  const sanitizedWords = words.filter(
    (w) =>
      w &&
      w.english &&
      w.korean &&
      !w.english.toLowerCase().includes('sub ko') &&
      !w.korean.toLowerCase().includes('sub ko')
  );

  // 1. Filter words
  let pool = sanitizedWords.filter((w) => {
    if (config.filterMode === 'wrong_only') return w.wrongCount > 0;
    if (config.filterMode === 'correct_only') return w.correctCount > 0;
    if (config.filterMode === 'hard') return w.difficulty === 'hard';
    if (config.filterMode === 'normal') return w.difficulty === 'normal';
    if (config.filterMode === 'easy') return w.difficulty === 'easy';
    return true;
  });

  if (pool.length === 0) pool = [...sanitizedWords];

  // Shuffle pool using pseudo random or standard sort
  const shuffledPool = [...pool].sort(() => Math.random() - 0.5);

  // Limit count
  const selected = shuffledPool.slice(0, Math.min(config.questionCount, shuffledPool.length));

  // Fallback preset pairs for distractors if pool is small
  const allPresetPairs = DEFAULT_PRESETS.flatMap((p) => p.words);

  // Construct Question objects with direction & options
  return selected.map((word) => {
    let actualDirection: 'kor_to_eng' | 'eng_to_kor' = 'kor_to_eng';
    if (config.direction === 'eng_to_kor') {
      actualDirection = 'eng_to_kor';
    } else if (config.direction === 'mixed') {
      actualDirection = Math.random() < 0.5 ? 'kor_to_eng' : 'eng_to_kor';
    } else {
      actualDirection = 'kor_to_eng';
    }

    const prompt = actualDirection === 'kor_to_eng' ? word.korean : word.english;
    const answer = actualDirection === 'kor_to_eng' ? word.english : word.korean;

    let options: string[] | undefined = undefined;
    if (config.testType === 'objective') {
      // Gather distractor candidates from sanitizedWords
      const otherWords = sanitizedWords.filter((w) => w.id !== word.id);
      let distractorCandidates = otherWords.map((w) =>
        actualDirection === 'kor_to_eng' ? w.english : w.korean
      );

      // If candidates are fewer than 3, complement with presets
      if (distractorCandidates.length < 3) {
        const presetCandidates = allPresetPairs.map((p) =>
          actualDirection === 'kor_to_eng' ? p.english : p.korean
        );
        distractorCandidates = [...distractorCandidates, ...presetCandidates];
      }

      // Filter out answer, duplicates, and dummy keys
      const cleanDistractors = Array.from(
        new Set(
          distractorCandidates.filter(
            (opt) =>
              opt &&
              opt.trim() !== answer.trim() &&
              !opt.toLowerCase().includes('sub ko')
          )
        )
      ).sort(() => Math.random() - 0.5);

      const selectedDistractors = cleanDistractors.slice(0, 3);
      options = [answer, ...selectedDistractors].sort(() => Math.random() - 0.5);
    }

    return {
      word,
      direction: actualDirection,
      prompt,
      answer,
      options,
    };
  });
}

export const TestSession: React.FC<TestSessionProps> = ({
  words,
  config,
  onCompleteSession,
  onExitSession,
  onUpdateDifficulty,
}) => {
  // Questions queue state (allows appending wrong questions to the end)
  const [questionsQueue, setQuestionsQueue] = useState<Question[]>(() => generateQuestions(words, config));

  // Session State
  const [currentIndex, setCurrentIndex] = useState(0);
  const [userAnswerInput, setUserAnswerInput] = useState('');
  const [results, setResults] = useState<TestResultItem[]>([]);
  const [requeuedCount, setRequeuedCount] = useState(0);
  
  // Interaction states
  const [isFlipped, setIsFlipped] = useState(false);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [isCurrentCorrect, setIsCurrentCorrect] = useState<boolean | null>(null);

  const currentQuestion = questionsQueue[currentIndex];
  const [currentDifficulty, setCurrentDifficulty] = useState<Difficulty>(
    currentQuestion ? currentQuestion.word.difficulty : 'normal'
  );

  useEffect(() => {
    if (currentQuestion) {
      if (currentQuestion.direction === 'eng_to_kor') {
        speakEnglish(currentQuestion.word.english);
      }
    }
  }, [currentIndex, currentQuestion]);

  if (!currentQuestion) {
    return (
      <div className="bg-white rounded-3xl p-8 text-center text-slate-500">
        문제를 불러올 수 없습니다.
        <button onClick={onExitSession} className="mt-4 px-4 py-2 bg-indigo-600 text-white rounded-xl">
          돌아가기
        </button>
      </div>
    );
  }

  // Answer Evaluation
  const submitAnswer = (userAns: string) => {
    if (isAnswered) return;

    const targetAnswer = currentQuestion.answer.trim().toLowerCase();
    const inputClean = userAns.trim().toLowerCase();

    // Check correctness
    let correct = false;
    if (currentQuestion.direction === 'kor_to_eng') {
      correct = inputClean === targetAnswer;
    } else {
      correct =
        inputClean === targetAnswer ||
        targetAnswer.includes(inputClean) ||
        inputClean.split(',').some((part) => targetAnswer.includes(part.trim()));
    }

    setIsAnswered(true);
    setIsCurrentCorrect(correct);

    // Speak english word
    speakEnglish(currentQuestion.word.english);

    // Save result
    const newResultItem: TestResultItem = {
      wordId: currentQuestion.word.id,
      word: currentQuestion.word,
      direction: currentQuestion.direction,
      prompt: currentQuestion.prompt,
      correctAnswer: currentQuestion.answer,
      userAnswer: userAns,
      isCorrect: correct,
      selectedDifficulty: currentDifficulty,
    };

    setResults((prev) => [...prev, newResultItem]);

    // Mandatory: Re-queue wrong question to the end of questionsQueue
    if (!correct) {
      setQuestionsQueue((prev) => [...prev, currentQuestion]);
      setRequeuedCount((prev) => prev + 1);
    }
  };

  // Flashcard Self Rating & Answer
  const handleFlashcardRating = (correct: boolean, diff: Difficulty) => {
    onUpdateDifficulty(currentQuestion.word.id, diff);
    setCurrentDifficulty(diff);

    setIsAnswered(true);
    setIsCurrentCorrect(correct);

    const newResultItem: TestResultItem = {
      wordId: currentQuestion.word.id,
      word: currentQuestion.word,
      direction: currentQuestion.direction,
      prompt: currentQuestion.prompt,
      correctAnswer: currentQuestion.answer,
      isCorrect: correct,
      selectedDifficulty: diff,
    };

    setResults((prev) => [...prev, newResultItem]);

    if (!correct) {
      setQuestionsQueue((prev) => [...prev, currentQuestion]);
      setRequeuedCount((prev) => prev + 1);
    }

    setTimeout(() => {
      goToNextQuestion();
    }, 450);
  };

  // Next Question or Complete
  const goToNextQuestion = () => {
    if (currentIndex + 1 < questionsQueue.length) {
      const nextIdx = currentIndex + 1;
      const nextQuestion = questionsQueue[nextIdx];
      setCurrentIndex(nextIdx);
      setIsFlipped(false);
      setSelectedOption(null);
      setIsAnswered(false);
      setIsCurrentCorrect(null);
      setUserAnswerInput('');
      if (nextQuestion) {
        setCurrentDifficulty(nextQuestion.word.difficulty);
      }
    } else {
      onCompleteSession(results);
    }
  };

  const handleDifficultyChangeDuringTest = (diff: Difficulty) => {
    setCurrentDifficulty(diff);
    onUpdateDifficulty(currentQuestion.word.id, diff);
  };

  const remainingQuestions = questionsQueue.length - currentIndex;
  const progressPercent = Math.min(100, Math.round(((currentIndex + 1) / questionsQueue.length) * 100));

  return (
    <div className="bg-white rounded-3xl border-2 border-slate-200 shadow-xs p-5 sm:p-7 space-y-5 max-w-xl mx-auto font-sans">
      {/* Top Session Bar */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between text-xs font-black text-slate-500">
          <button
            onClick={onExitSession}
            className="flex items-center gap-1 text-slate-400 hover:text-slate-800 transition py-1 px-2.5 bg-slate-100 rounded-xl border border-slate-200"
          >
            <ArrowLeft className="w-4 h-4 stroke-[2.5]" />
            <span>중단</span>
          </button>

          <div className="flex items-center gap-1.5">
            <span className="px-2.5 py-0.5 rounded-xl bg-[#E5F6FF] text-[#1CB0F6] border border-[#1CB0F6]/30 font-black text-[11px]">
              {currentQuestion.direction === 'kor_to_eng' ? '한글 ➔ 영어' : '영어 ➔ 한글'}
            </span>
            <span className="px-2.5 py-0.5 rounded-xl bg-slate-100 text-slate-700 font-black text-[11px] border border-slate-200">
              {config.testType === 'subjective'
                ? '주관식'
                : config.testType === 'objective'
                ? '객관식'
                : '플래시카드'}
            </span>
            {requeuedCount > 0 && (
              <span className="px-2.5 py-0.5 rounded-xl bg-[#FFEEEE] text-[#FF4B4B] border border-[#FF4B4B]/30 font-black text-[11px]">
                오답재출제 +{requeuedCount}
              </span>
            )}
          </div>

          <span className="text-[#58CC02] font-black text-xs">
            {currentIndex + 1} / {questionsQueue.length} (남은: {remainingQuestions}개)
          </span>
        </div>

        {/* Duolingo Style Top Green Progress Bar */}
        <div className="w-full h-3.5 bg-slate-200 rounded-full overflow-hidden p-0.5 border border-slate-300/80">
          <div
            className="h-full bg-[#58CC02] border-b-2 border-[#46A302] transition-all duration-300 rounded-full"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      {/* Main Card Container */}
      <div className="relative">
        {config.testType === 'flashcard' ? (
          /* FLASHCARD MODE */
          <div
            onClick={() => setIsFlipped(!isFlipped)}
            className="cursor-pointer bg-[#F7F9FA] rounded-3xl border-2 border-slate-200 p-6 sm:p-10 text-center shadow-2xs min-h-[190px] flex flex-col items-center justify-center gap-3 relative transition hover:border-[#1CB0F6]"
          >
            <div className="text-xs font-black text-[#1CB0F6] flex items-center gap-1.5 bg-[#E5F6FF] px-3 py-1 rounded-xl border border-[#1CB0F6]/30">
              <RotateCw className="w-3.5 h-3.5 stroke-[2.5]" />
              <span>터치하여 뒤집기</span>
            </div>

            <AnimatePresence mode="wait">
              {!isFlipped ? (
                <motion.div
                  key="front"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="space-y-3"
                >
                  <div className="text-2xl sm:text-3xl font-black text-slate-900 tracking-wide">
                    {currentQuestion.prompt}
                  </div>
                  {currentQuestion.direction === 'eng_to_kor' && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        speakEnglish(currentQuestion.word.english);
                      }}
                      className="p-2 bg-[#E5F6FF] border border-[#1CB0F6]/30 rounded-xl text-[#1CB0F6] inline-flex items-center gap-1 text-xs font-extrabold"
                    >
                      <Volume2 className="w-4 h-4 stroke-[2.5]" />
                      <span>발음 듣기</span>
                    </button>
                  )}
                </motion.div>
              ) : (
                <motion.div
                  key="back"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="space-y-3"
                >
                  <div className="text-xs font-black text-slate-400">정답:</div>
                  <div className="text-2xl sm:text-3xl font-black text-[#58CC02]">
                    {currentQuestion.answer}
                  </div>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      speakEnglish(currentQuestion.word.english);
                    }}
                    className="p-2 bg-[#58CC02] text-white rounded-xl shadow-xs inline-flex items-center gap-1 text-xs font-black"
                  >
                    <Volume2 className="w-4 h-4 stroke-[2.5]" />
                    <span>발음 듣기</span>
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        ) : (
          /* SUBJECTIVE / OBJECTIVE CARD */
          <div className="bg-[#F7F9FA] rounded-3xl border-2 border-slate-200 p-6 sm:p-9 text-center space-y-2 shadow-2xs relative">
            <div className="text-2xl sm:text-3xl font-black text-slate-900 tracking-wide flex items-center justify-center gap-2.5">
              <span>{currentQuestion.prompt}</span>
              <button
                type="button"
                onClick={() => speakEnglish(currentQuestion.word.english)}
                className="p-2 rounded-xl bg-[#E5F6FF] border border-[#1CB0F6]/30 text-[#1CB0F6] hover:bg-[#1CB0F6] hover:text-white transition shrink-0"
                title="발음 듣기"
              >
                <Volume2 className="w-5 h-5 stroke-[2.5]" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Subjective Input Form */}
      {config.testType === 'subjective' && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!isAnswered && userAnswerInput.trim()) {
              submitAnswer(userAnswerInput);
            } else if (isAnswered) {
              goToNextQuestion();
            }
          }}
          className="space-y-3"
        >
          <input
            type="text"
            placeholder={
              currentQuestion.direction === 'kor_to_eng'
                ? '영단어 타이핑...'
                : '한글 뜻 타이핑...'
            }
            value={userAnswerInput}
            disabled={isAnswered}
            onChange={(e) => setUserAnswerInput(e.target.value)}
            className="w-full p-4 text-center text-lg font-black bg-slate-50 border-2 border-slate-200 focus:border-[#58CC02] focus:bg-white rounded-2xl outline-none transition disabled:bg-slate-100 disabled:cursor-not-allowed"
            autoFocus
          />

          {!isAnswered ? (
            <button
              type="submit"
              disabled={!userAnswerInput.trim()}
              className="w-full py-3.5 bg-[#58CC02] border-b-4 border-[#46A302] hover:bg-[#4CAD02] active:translate-y-0.5 active:border-b-2 disabled:bg-slate-200 disabled:border-slate-300 disabled:text-slate-400 text-white font-black text-base rounded-2xl transition-all shadow-xs"
            >
              정답 제출 (Enter)
            </button>
          ) : (
            <button
              type="button"
              onClick={goToNextQuestion}
              className="w-full py-3.5 bg-[#1CB0F6] border-b-4 border-[#1899D6] hover:bg-[#15A0E2] active:translate-y-0.5 text-white font-black text-base rounded-2xl transition-all shadow-xs flex items-center justify-center gap-2"
            >
              <span>다음 문제로 이동</span>
              <Sparkles className="w-5 h-5 text-amber-300" />
            </button>
          )}
        </form>
      )}

      {/* Objective Mode Options */}
      {config.testType === 'objective' && currentQuestion.options && (
        <div className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {currentQuestion.options.map((opt, idx) => {
              const isSelected = selectedOption === opt;
              const isCorrectOption = opt === currentQuestion.answer;

              let btnStyle =
                'bg-white border-2 border-slate-200 border-b-4 border-slate-300 hover:border-slate-300 hover:bg-slate-50 text-slate-800 font-extrabold';
              if (isAnswered) {
                if (isCorrectOption) {
                  btnStyle =
                    'bg-[#E5F9E0] border-2 border-[#58CC02] border-b-4 border-[#46A302] text-[#58CC02] font-black';
                } else if (isSelected && !isCorrectOption) {
                  btnStyle =
                    'bg-[#FFEEEE] border-2 border-[#FF4B4B] border-b-4 border-[#EA2B2B] text-[#FF4B4B] font-black';
                } else {
                  btnStyle = 'bg-slate-100 border-2 border-slate-200 text-slate-400 opacity-60';
                }
              }

              return (
                <button
                  key={idx}
                  type="button"
                  disabled={isAnswered}
                  onClick={() => {
                    setSelectedOption(opt);
                    submitAnswer(opt);
                  }}
                  className={`p-3.5 rounded-2xl text-xs sm:text-sm text-center transition-all ${btnStyle}`}
                >
                  {opt}
                </button>
              );
            })}
          </div>

          {isAnswered && (
            <button
              type="button"
              onClick={goToNextQuestion}
              className="w-full py-3.5 bg-[#1CB0F6] border-b-4 border-[#1899D6] hover:bg-[#15A0E2] active:translate-y-0.5 text-white font-black text-base rounded-2xl transition-all shadow-xs flex items-center justify-center gap-2"
            >
              <span>다음 문제로 이동</span>
              <Sparkles className="w-5 h-5 text-amber-300" />
            </button>
          )}
        </div>
      )}

      {/* Flashcard Rating */}
      {config.testType === 'flashcard' && isFlipped && !isAnswered && (
        <div className="bg-slate-50 p-4 rounded-2xl border-2 border-slate-200 space-y-2.5 text-center">
          <div className="text-xs font-black text-slate-700">
            체감 난이도를 선택하세요:
          </div>
          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => handleFlashcardRating(true, 'easy')}
              className="p-3 bg-[#58CC02] border-b-4 border-[#46A302] hover:bg-[#4CAD02] active:translate-y-0.5 text-white font-black rounded-2xl text-xs flex flex-col items-center justify-center gap-1 shadow-2xs"
            >
              <Smile className="w-4 h-4" />
              <span>🟢 쉬움</span>
            </button>

            <button
              type="button"
              onClick={() => handleFlashcardRating(true, 'normal')}
              className="p-3 bg-[#FF9600] border-b-4 border-[#E58700] hover:bg-[#E58700] active:translate-y-0.5 text-white font-black rounded-2xl text-xs flex flex-col items-center justify-center gap-1 shadow-2xs"
            >
              <ThumbsUp className="w-4 h-4" />
              <span>🟡 보통</span>
            </button>

            <button
              type="button"
              onClick={() => handleFlashcardRating(false, 'hard')}
              className="p-3 bg-[#FF4B4B] border-b-4 border-[#EA2B2B] hover:bg-[#EA2B2B] active:translate-y-0.5 text-white font-black rounded-2xl text-xs flex flex-col items-center justify-center gap-1 shadow-2xs"
            >
              <Frown className="w-4 h-4" />
              <span>🔴 어려움 (재출제)</span>
            </button>
          </div>
        </div>
      )}

      {/* Difficulty Rating bar */}
      <div className="pt-3 border-t-2 border-slate-100 flex items-center justify-between text-xs">
        <span className="font-extrabold text-slate-600 flex items-center gap-1 text-xs">
          <Flame className="w-4 h-4 text-[#FF9600]" />
          <span>체감 난이도:</span>
        </span>

        <div className="inline-flex gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200">
          <button
            type="button"
            onClick={() => handleDifficultyChangeDuringTest('easy')}
            className={`px-2.5 py-1 rounded-lg font-black text-xs transition ${
              currentDifficulty === 'easy' ? 'bg-[#58CC02] text-white' : 'text-slate-500'
            }`}
          >
            🟢 쉬움
          </button>
          <button
            type="button"
            onClick={() => handleDifficultyChangeDuringTest('normal')}
            className={`px-2.5 py-1 rounded-lg font-black text-xs transition ${
              currentDifficulty === 'normal' ? 'bg-[#FF9600] text-white' : 'text-slate-500'
            }`}
          >
            🟡 보통
          </button>
          <button
            type="button"
            onClick={() => handleDifficultyChangeDuringTest('hard')}
            className={`px-2.5 py-1 rounded-lg font-black text-xs transition ${
              currentDifficulty === 'hard' ? 'bg-[#FF4B4B] text-white' : 'text-slate-500'
            }`}
          >
            🔴 어려움
          </button>
        </div>
      </div>

      {/* Feedback Banner */}
      {isAnswered && isCurrentCorrect !== null && config.testType !== 'flashcard' && (
        <motion.div
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          className={`p-4 rounded-2xl border-2 text-center font-black text-xs sm:text-sm flex flex-col items-center justify-center gap-1.5 ${
            isCurrentCorrect
              ? 'bg-[#E5F9E0] border-[#58CC02] text-[#58CC02]'
              : 'bg-[#FFEEEE] border-[#FF4B4B] text-[#FF4B4B]'
          }`}
        >
          {isCurrentCorrect ? (
            <div className="flex items-center gap-2 text-base">
              <CheckCircle2 className="w-5 h-5 text-[#58CC02] stroke-[3]" />
              <span>정답입니다! 🎉</span>
            </div>
          ) : (
            <>
              <div className="flex items-center gap-2 text-sm sm:text-base">
                <XCircle className="w-5 h-5 text-[#FF4B4B] stroke-[3]" />
                <span>
                  오답입니다! 정답: <strong className="underline underline-offset-2 ml-1">{currentQuestion.answer}</strong>
                </span>
              </div>
              <span className="text-xs font-bold text-[#FF4B4B] bg-[#FF4B4B]/10 px-2.5 py-0.5 rounded-xl">
                🔁 이 문제는 세션 마지막에 다시 출제됩니다.
              </span>
            </>
          )}
        </motion.div>
      )}
    </div>
  );
};
