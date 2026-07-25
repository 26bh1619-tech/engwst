'use client';

import React, { useState } from 'react';
import { TestResultItem, Difficulty } from '@/lib/types';
import { speakEnglish } from '@/lib/audio';
import { motion } from 'motion/react';
import {
  Trophy,
  CheckCircle2,
  XCircle,
  RotateCcw,
  Sparkles,
  Volume2,
  Flame,
  Layers,
  ChevronDown,
  ChevronUp
} from 'lucide-react';

interface TestResultProps {
  results: TestResultItem[];
  onRestartSessionWithFilter: (filterMode: 'all' | 'wrong_only' | 'correct_only' | 'hard' | 'normal' | 'easy') => void;
  onReturnToDashboard: () => void;
  onUpdateDifficulty: (id: string, difficulty: Difficulty) => void;
}

export const TestResult: React.FC<TestResultProps> = ({
  results,
  onRestartSessionWithFilter,
  onReturnToDashboard,
  onUpdateDifficulty,
}) => {
  const [localResults, setLocalResults] = useState<TestResultItem[]>(results);
  const [showDetails, setShowDetails] = useState(false);
  const [resultPage, setResultPage] = useState(1);
  const ITEMS_PER_PAGE = 4;

  const totalQuestions = localResults.length;
  const correctItems = localResults.filter((r) => r.isCorrect);
  const wrongItems = localResults.filter((r) => !r.isCorrect);
  const accuracy = totalQuestions > 0 ? Math.round((correctItems.length / totalQuestions) * 100) : 0;

  const totalPages = Math.ceil(localResults.length / ITEMS_PER_PAGE) || 1;
  const paginatedResults = localResults.slice((resultPage - 1) * ITEMS_PER_PAGE, resultPage * ITEMS_PER_PAGE);

  // Change difficulty on the spot
  const handleDifficultyChange = (wordId: string, diff: Difficulty) => {
    onUpdateDifficulty(wordId, diff);
    setLocalResults((prev) =>
      prev.map((item) =>
        item.wordId === wordId ? { ...item, selectedDifficulty: diff } : item
      )
    );
  };

  return (
    <div className="bg-white rounded-3xl border-2 border-slate-200 shadow-xs p-5 sm:p-7 space-y-6 max-w-2xl mx-auto font-sans">
      {/* Header & Trophy */}
      <div className="text-center space-y-3">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="w-16 h-16 rounded-3xl bg-[#FFF8E1] text-[#FFC800] border-2 border-[#FFC800]/50 mx-auto flex items-center justify-center shadow-xs"
        >
          <Trophy className="w-8 h-8 text-[#FF9600] stroke-[2.5]" />
        </motion.div>

        <h2 className="text-2xl sm:text-3xl font-black text-slate-800 tracking-wide">
          셔플 테스트 완료!
        </h2>
        <p className="text-xs sm:text-sm font-semibold text-slate-500">
          제한 없이 얼마든지 새로 셔플하여 취약한 단어를 반복 학습할 수 있습니다.
        </p>
      </div>

      {/* Accuracy Stats Grid */}
      <div className="grid grid-cols-3 gap-3 bg-slate-50 p-4 rounded-3xl border-2 border-slate-200 text-center">
        <div>
          <div className="text-xs font-black text-slate-400">정답률</div>
          <div className="text-2xl sm:text-3xl font-black text-[#58CC02] mt-0.5">{accuracy}%</div>
        </div>

        <div className="border-x-2 border-slate-200">
          <div className="text-xs font-black text-slate-400">맞힌 단어</div>
          <div className="text-2xl sm:text-3xl font-black text-[#1CB0F6] mt-0.5">{correctItems.length}개</div>
        </div>

        <div>
          <div className="text-xs font-black text-slate-400">틀린 단어</div>
          <div className="text-2xl sm:text-3xl font-black text-[#FF4B4B] mt-0.5">{wrongItems.length}개</div>
        </div>
      </div>

      {/* Re-study Action Buttons (Custom filtered launch) */}
      <div className="space-y-3 bg-[#E5F6FF]/60 p-5 rounded-3xl border-2 border-[#1CB0F6]/30">
        <div className="text-xs font-black text-[#1CB0F6] uppercase tracking-wider flex items-center gap-1.5">
          <Sparkles className="w-4 h-4 stroke-[2.5]" />
          <span>선택 재학습 & 셔플 버튼</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {/* Wrong words only */}
          <button
            type="button"
            disabled={wrongItems.length === 0}
            onClick={() => onRestartSessionWithFilter('wrong_only')}
            className="p-3 bg-[#FF4B4B] border-b-4 border-[#EA2B2B] hover:bg-[#EA2B2B] active:translate-y-0.5 disabled:bg-slate-200 disabled:border-slate-300 disabled:text-slate-400 text-white font-black rounded-2xl transition-all text-xs flex items-center justify-center gap-1.5 shadow-2xs"
          >
            <XCircle className="w-4 h-4 stroke-[2.5]" />
            <span>틀린 단어만 재학습 ({wrongItems.length}개)</span>
          </button>

          {/* Correct words only */}
          <button
            type="button"
            disabled={correctItems.length === 0}
            onClick={() => onRestartSessionWithFilter('correct_only')}
            className="p-3 bg-[#58CC02] border-b-4 border-[#46A302] hover:bg-[#4CAD02] active:translate-y-0.5 disabled:bg-slate-200 disabled:border-slate-300 disabled:text-slate-400 text-white font-black rounded-2xl transition-all text-xs flex items-center justify-center gap-1.5 shadow-2xs"
          >
            <CheckCircle2 className="w-4 h-4 stroke-[2.5]" />
            <span>맞힌 단어만 재학습 ({correctItems.length}개)</span>
          </button>

          {/* Hard words only */}
          <button
            type="button"
            onClick={() => onRestartSessionWithFilter('hard')}
            className="p-3 bg-[#FF9600] border-b-4 border-[#E58700] hover:bg-[#E58700] active:translate-y-0.5 text-white font-black rounded-2xl transition-all text-xs flex items-center justify-center gap-1.5 shadow-2xs"
          >
            <Flame className="w-4 h-4 stroke-[2.5]" />
            <span>🔴 어려움 단어만 셔플 학습</span>
          </button>

          {/* Full shuffle again */}
          <button
            type="button"
            onClick={() => onRestartSessionWithFilter('all')}
            className="p-3 bg-[#1CB0F6] border-b-4 border-[#1899D6] hover:bg-[#15A0E2] active:translate-y-0.5 text-white font-black rounded-2xl transition-all text-xs flex items-center justify-center gap-1.5 shadow-2xs"
          >
            <RotateCcw className="w-4 h-4 stroke-[2.5]" />
            <span>전체 무제한 다시 셔플</span>
          </button>
        </div>
      </div>

      {/* Collapsible Word Review List */}
      <div className="space-y-3 pt-2 border-t-2 border-slate-100">
        <button
          type="button"
          onClick={() => setShowDetails(!showDetails)}
          className="w-full py-3 px-4 bg-slate-100 hover:bg-slate-200 border-2 border-slate-200 text-slate-800 rounded-2xl font-black text-xs sm:text-sm flex items-center justify-between transition cursor-pointer"
        >
          <div className="flex items-center gap-2">
            <Layers className="w-4 h-4 text-[#1CB0F6] stroke-[2.5]" />
            <span>단어별 난이도 평가 보기 ({totalQuestions}개)</span>
          </div>
          {showDetails ? (
            <ChevronUp className="w-4 h-4 text-slate-600 stroke-[2.5]" />
          ) : (
            <ChevronDown className="w-4 h-4 text-slate-600 stroke-[2.5]" />
          )}
        </button>

        {showDetails && (
          <div className="space-y-3 pt-2">
            <div className="space-y-2">
              {paginatedResults.map((item, idx) => {
                return (
                  <div
                    key={idx}
                    className={`p-3.5 rounded-2xl border-2 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs transition ${
                      item.isCorrect
                        ? 'bg-[#E5F9E0]/50 border-[#58CC02]/40'
                        : 'bg-[#FFEEEE]/50 border-[#FF4B4B]/40'
                    }`}
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        {item.isCorrect ? (
                          <CheckCircle2 className="w-4 h-4 text-[#58CC02] stroke-[3] shrink-0" />
                        ) : (
                          <XCircle className="w-4 h-4 text-[#FF4B4B] stroke-[3] shrink-0" />
                        )}
                        <span className="font-black text-slate-900 text-sm tracking-wide">{item.word.english}</span>
                        <button
                          type="button"
                          onClick={() => speakEnglish(item.word.english)}
                          className="p-1 rounded-lg bg-[#E5F6FF] hover:bg-[#1CB0F6] hover:text-white text-[#1CB0F6] transition"
                        >
                          <Volume2 className="w-3.5 h-3.5 stroke-[2.5]" />
                        </button>
                      </div>
                      <div className="text-slate-600 font-bold pl-6 text-xs">뜻: {item.word.korean}</div>
                    </div>

                    {/* Perceived Difficulty selector inside results */}
                    <div className="flex items-center gap-1.5 self-end sm:self-auto">
                      <span className="text-[11px] text-slate-500 font-black">체감:</span>
                      <div className="inline-flex gap-1 bg-white p-1 rounded-xl border-2 border-slate-200">
                        <button
                          type="button"
                          onClick={() => handleDifficultyChange(item.wordId, 'easy')}
                          className={`px-2 py-0.5 rounded-lg text-xs font-black transition ${
                            item.selectedDifficulty === 'easy'
                              ? 'bg-[#58CC02] text-white'
                              : 'text-slate-400 hover:text-slate-700'
                          }`}
                        >
                          🟢 쉬움
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDifficultyChange(item.wordId, 'normal')}
                          className={`px-2 py-0.5 rounded-lg text-xs font-black transition ${
                            item.selectedDifficulty === 'normal'
                              ? 'bg-[#FF9600] text-white'
                              : 'text-slate-400 hover:text-slate-700'
                          }`}
                        >
                          🟡 보통
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDifficultyChange(item.wordId, 'hard')}
                          className={`px-2 py-0.5 rounded-lg text-xs font-black transition ${
                            item.selectedDifficulty === 'hard'
                              ? 'bg-[#FF4B4B] text-white'
                              : 'text-slate-400 hover:text-slate-700'
                          }`}
                        >
                          🔴 어려움
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Results Pagination */}
            {totalPages > 1 && (
              <div className="flex items-center justify-between pt-2 border-t-2 border-slate-100 text-xs font-black">
                <button
                  type="button"
                  disabled={resultPage === 1}
                  onClick={() => setResultPage((p) => Math.max(1, p - 1))}
                  className="px-4 py-1.5 bg-slate-100 hover:bg-slate-200 border-2 border-slate-200/80 disabled:opacity-40 disabled:hover:bg-slate-100 text-slate-700 rounded-xl transition"
                >
                  ◀ 이전
                </button>
                <span className="text-xs text-slate-600 font-black">
                  {resultPage} / {totalPages} 페이지
                </span>
                <button
                  type="button"
                  disabled={resultPage === totalPages}
                  onClick={() => setResultPage((p) => Math.min(totalPages, p + 1))}
                  className="px-4 py-1.5 bg-[#58CC02] border-b-2 border-[#46A302] active:translate-y-0.5 disabled:opacity-40 text-white rounded-xl transition"
                >
                  다음 ▶
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Return to Dashboard */}
      <button
        type="button"
        onClick={onReturnToDashboard}
        className="w-full py-4 bg-[#58CC02] border-b-4 border-[#46A302] hover:bg-[#4CAD02] active:translate-y-0.5 text-white font-black text-base rounded-2xl shadow-xs transition-all"
      >
        메인 대시보드로 돌아가기
      </button>
    </div>
  );
};
