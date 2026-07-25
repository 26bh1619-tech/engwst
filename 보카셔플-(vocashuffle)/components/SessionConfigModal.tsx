'use client';

import React, { useState, useMemo } from 'react';
import { SessionConfig, Word } from '@/lib/types';
import {
  Play,
  ArrowLeftRight,
  HelpCircle,
  Filter,
  Check,
  ChevronRight,
  ChevronDown,
  XCircle,
  CheckCircle2,
  Flame,
  SlidersHorizontal
} from 'lucide-react';

interface SessionConfigProps {
  words: Word[];
  config: SessionConfig;
  onChangeConfig: (newConfig: SessionConfig) => void;
  onStartSession: () => void;
}

export const SessionConfigPanel: React.FC<SessionConfigProps> = ({
  words,
  config,
  onChangeConfig,
  onStartSession,
}) => {
  // Accordion open state: 'direction' | 'testType' | 'filter' | null
  const [openSection, setOpenSection] = useState<'direction' | 'testType' | 'filter' | null>(null);

  const toggleSection = (section: 'direction' | 'testType' | 'filter') => {
    setOpenSection((prev) => (prev === section ? null : section));
  };

  // Count words matching filter
  const targetWordsCount = useMemo(() => {
    return words.filter((w) => {
      if (config.filterMode === 'wrong_only') return w.wrongCount > 0;
      if (config.filterMode === 'correct_only') return w.correctCount > 0;
      if (config.filterMode === 'hard') return w.difficulty === 'hard';
      if (config.filterMode === 'normal') return w.difficulty === 'normal';
      if (config.filterMode === 'easy') return w.difficulty === 'easy';
      return true;
    }).length;
  }, [words, config.filterMode]);

  const updateConfig = <K extends keyof SessionConfig>(key: K, value: SessionConfig[K]) => {
    onChangeConfig({
      ...config,
      [key]: value,
    });
  };

  // Summary labels for collapsed state
  const directionSummary = useMemo(() => {
    if (config.direction === 'kor_to_eng') return '한글 ➔ 영단어';
    if (config.direction === 'eng_to_kor') return '영단어 ➔ 한글';
    return '무작위 혼합';
  }, [config.direction]);

  const testTypeSummary = useMemo(() => {
    if (config.testType === 'subjective') return '주관식 (직접 입력)';
    if (config.testType === 'objective') return '객관식 (4지선다)';
    return '플래시카드';
  }, [config.testType]);

  const filterSummary = useMemo(() => {
    let modeText = '전체 단어';
    if (config.filterMode === 'wrong_only') modeText = '틀린 단어';
    if (config.filterMode === 'correct_only') modeText = '맞힌 단어';
    if (config.filterMode === 'hard') modeText = '어려움 단어';

    const countText = config.questionCount >= 999 ? '전체' : `${config.questionCount}개`;
    return `${modeText} (${countText})`;
  }, [config.filterMode, config.questionCount]);

  return (
    <div className="bg-white rounded-2xl border-2 border-slate-200 shadow-xs p-4 sm:p-5 space-y-4 font-sans">
      {/* Title Bar */}
      <div className="flex items-center justify-between pb-3 border-b-2 border-slate-100">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-xl bg-[#E5F6FF] text-[#1CB0F6]">
            <SlidersHorizontal className="w-4 h-4 stroke-[2.5]" />
          </div>
          <h2 className="text-base sm:text-lg font-black text-slate-800 tracking-wide">셔플 테스트 설정</h2>
        </div>
        <span className="text-xs font-black px-3 py-1 rounded-xl bg-[#E5F6FF] text-[#1CB0F6] border-2 border-[#1CB0F6]/30">
          출제 대상 {targetWordsCount}개
        </span>
      </div>

      {/* Accordion List (Duolingo Style Toggles) */}
      <div className="space-y-3 text-xs sm:text-sm">
        {/* Toggle 1: 출제 방향 */}
        <div className="border-2 border-slate-200 rounded-2xl overflow-hidden bg-white shadow-2xs">
          <button
            type="button"
            onClick={() => toggleSection('direction')}
            className="w-full px-3.5 py-3 flex items-center justify-between gap-2 hover:bg-slate-50 transition text-left"
          >
            <div className="flex items-center gap-2 text-slate-800 font-extrabold whitespace-nowrap min-w-0">
              {openSection === 'direction' ? (
                <ChevronDown className="w-4 h-4 text-slate-500 shrink-0 stroke-[2.5]" />
              ) : (
                <ChevronRight className="w-4 h-4 text-slate-400 shrink-0 stroke-[2.5]" />
              )}
              <ArrowLeftRight className="w-4 h-4 text-[#1CB0F6] shrink-0 stroke-[2.5]" />
              <span className="truncate">1. 출제 방향</span>
            </div>
            <span className="text-xs font-bold text-slate-600 bg-slate-100 px-2.5 py-1 rounded-xl ml-auto whitespace-nowrap shrink-0">
              {directionSummary}
            </span>
          </button>

          {openSection === 'direction' && (
            <div className="px-3.5 pb-3.5 pt-1 border-t-2 border-slate-100 bg-slate-50/50 space-y-2">
              <button
                type="button"
                onClick={() => updateConfig('direction', 'kor_to_eng')}
                className={`w-full p-2.5 rounded-xl border-2 text-left font-bold transition flex items-center justify-between ${
                  config.direction === 'kor_to_eng'
                    ? 'bg-[#E5F6FF] text-[#1CB0F6] border-[#1CB0F6] font-extrabold'
                    : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
                }`}
              >
                <span>한글 뜻 ➔ 영단어</span>
                {config.direction === 'kor_to_eng' && <Check className="w-4 h-4 text-[#1CB0F6] stroke-[3]" />}
              </button>

              <button
                type="button"
                onClick={() => updateConfig('direction', 'eng_to_kor')}
                className={`w-full p-2.5 rounded-xl border-2 text-left font-bold transition flex items-center justify-between ${
                  config.direction === 'eng_to_kor'
                    ? 'bg-[#E5F6FF] text-[#1CB0F6] border-[#1CB0F6] font-extrabold'
                    : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
                }`}
              >
                <span>영단어 ➔ 한글 뜻</span>
                {config.direction === 'eng_to_kor' && <Check className="w-4 h-4 text-[#1CB0F6] stroke-[3]" />}
              </button>

              <button
                type="button"
                onClick={() => updateConfig('direction', 'mixed')}
                className={`w-full p-2.5 rounded-xl border-2 text-left font-bold transition flex items-center justify-between ${
                  config.direction === 'mixed'
                    ? 'bg-[#E5F6FF] text-[#1CB0F6] border-[#1CB0F6] font-extrabold'
                    : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
                }`}
              >
                <span>🔀 무작위 혼합</span>
                {config.direction === 'mixed' && <Check className="w-4 h-4 text-[#1CB0F6] stroke-[3]" />}
              </button>
            </div>
          )}
        </div>

        {/* Toggle 2: 문제 방식 */}
        <div className="border-2 border-slate-200 rounded-2xl overflow-hidden bg-white shadow-2xs">
          <button
            type="button"
            onClick={() => toggleSection('testType')}
            className="w-full px-3.5 py-3 flex items-center justify-between gap-2 hover:bg-slate-50 transition text-left"
          >
            <div className="flex items-center gap-2 text-slate-800 font-extrabold whitespace-nowrap min-w-0">
              {openSection === 'testType' ? (
                <ChevronDown className="w-4 h-4 text-slate-500 shrink-0 stroke-[2.5]" />
              ) : (
                <ChevronRight className="w-4 h-4 text-slate-400 shrink-0 stroke-[2.5]" />
              )}
              <HelpCircle className="w-4 h-4 text-[#1CB0F6] shrink-0 stroke-[2.5]" />
              <span className="truncate">2. 문제 방식</span>
            </div>
            <span className="text-xs font-bold text-slate-600 bg-slate-100 px-2.5 py-1 rounded-xl ml-auto whitespace-nowrap shrink-0">
              {testTypeSummary}
            </span>
          </button>

          {openSection === 'testType' && (
            <div className="px-3.5 pb-3.5 pt-1 border-t-2 border-slate-100 bg-slate-50/50 space-y-2">
              <button
                type="button"
                onClick={() => updateConfig('testType', 'subjective')}
                className={`w-full p-2.5 rounded-xl border-2 text-left font-bold transition flex items-center justify-between ${
                  config.testType === 'subjective'
                    ? 'bg-[#E5F6FF] text-[#1CB0F6] border-[#1CB0F6] font-extrabold'
                    : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
                }`}
              >
                <span>⌨️ 주관식 (직접 입력)</span>
                {config.testType === 'subjective' && <Check className="w-4 h-4 text-[#1CB0F6] stroke-[3]" />}
              </button>

              <button
                type="button"
                onClick={() => updateConfig('testType', 'objective')}
                className={`w-full p-2.5 rounded-xl border-2 text-left font-bold transition flex items-center justify-between ${
                  config.testType === 'objective'
                    ? 'bg-[#E5F6FF] text-[#1CB0F6] border-[#1CB0F6] font-extrabold'
                    : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
                }`}
              >
                <span>🔘 객관식 (4지선다)</span>
                {config.testType === 'objective' && <Check className="w-4 h-4 text-[#1CB0F6] stroke-[3]" />}
              </button>

              <button
                type="button"
                onClick={() => updateConfig('testType', 'flashcard')}
                className={`w-full p-2.5 rounded-xl border-2 text-left font-bold transition flex items-center justify-between ${
                  config.testType === 'flashcard'
                    ? 'bg-[#E5F6FF] text-[#1CB0F6] border-[#1CB0F6] font-extrabold'
                    : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
                }`}
              >
                <span>🃏 플래시카드</span>
                {config.testType === 'flashcard' && <Check className="w-4 h-4 text-[#1CB0F6] stroke-[3]" />}
              </button>
            </div>
          )}
        </div>

        {/* Toggle 3: 출제 범위 및 개수 */}
        <div className="border-2 border-slate-200 rounded-2xl overflow-hidden bg-white shadow-2xs">
          <button
            type="button"
            onClick={() => toggleSection('filter')}
            className="w-full px-3.5 py-3 flex items-center justify-between gap-2 hover:bg-slate-50 transition text-left"
          >
            <div className="flex items-center gap-2 text-slate-800 font-extrabold whitespace-nowrap min-w-0">
              {openSection === 'filter' ? (
                <ChevronDown className="w-4 h-4 text-slate-500 shrink-0 stroke-[2.5]" />
              ) : (
                <ChevronRight className="w-4 h-4 text-slate-400 shrink-0 stroke-[2.5]" />
              )}
              <Filter className="w-4 h-4 text-[#1CB0F6] shrink-0 stroke-[2.5]" />
              <span className="truncate">3. 출제 범위 및 개수</span>
            </div>
            <span className="text-xs font-bold text-slate-600 bg-slate-100 px-2.5 py-1 rounded-xl ml-auto whitespace-nowrap shrink-0">
              {filterSummary}
            </span>
          </button>

          {openSection === 'filter' && (
            <div className="px-3.5 pb-3.5 pt-2 border-t-2 border-slate-100 bg-slate-50/50 space-y-3">
              <div>
                <label className="block text-xs font-extrabold text-slate-600 mb-2">출제 대상 단어</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => updateConfig('filterMode', 'all')}
                    className={`py-2 px-3 rounded-xl border-2 font-extrabold transition text-center ${
                      config.filterMode === 'all'
                        ? 'bg-[#E5F6FF] text-[#1CB0F6] border-[#1CB0F6]'
                        : 'bg-white text-slate-700 border-slate-200'
                    }`}
                  >
                    전체 단어
                  </button>

                  <button
                    type="button"
                    onClick={() => updateConfig('filterMode', 'wrong_only')}
                    className={`py-2 px-3 rounded-xl border-2 font-extrabold transition text-center flex items-center justify-center gap-1.5 ${
                      config.filterMode === 'wrong_only'
                        ? 'bg-[#FFEEEE] text-[#FF4B4B] border-[#FF4B4B]'
                        : 'bg-white text-slate-700 border-slate-200'
                    }`}
                  >
                    <XCircle className="w-4 h-4 text-[#FF4B4B]" />
                    <span>틀린 단어</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => updateConfig('filterMode', 'correct_only')}
                    className={`py-2 px-3 rounded-xl border-2 font-extrabold transition text-center flex items-center justify-center gap-1.5 ${
                      config.filterMode === 'correct_only'
                        ? 'bg-[#E5F9E0] text-[#58CC02] border-[#58CC02]'
                        : 'bg-white text-slate-700 border-slate-200'
                    }`}
                  >
                    <CheckCircle2 className="w-4 h-4 text-[#58CC02]" />
                    <span>맞힌 단어</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => updateConfig('filterMode', 'hard')}
                    className={`py-2 px-3 rounded-xl border-2 font-extrabold transition text-center flex items-center justify-center gap-1.5 ${
                      config.filterMode === 'hard'
                        ? 'bg-[#FFF8E1] text-[#FF9600] border-[#FFC800]'
                        : 'bg-white text-slate-700 border-slate-200'
                    }`}
                  >
                    <Flame className="w-4 h-4 text-[#FF9600]" />
                    <span>어려움</span>
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-extrabold text-slate-600 mb-2">세션당 문제 수</label>
                <div className="flex gap-2">
                  {[10, 20, 999].map((cnt) => (
                    <button
                      key={cnt}
                      type="button"
                      onClick={() => updateConfig('questionCount', cnt)}
                      className={`flex-1 py-2 rounded-xl font-extrabold border-2 transition ${
                        (cnt === 999 && config.questionCount >= 999) || config.questionCount === cnt
                          ? 'bg-[#58CC02] text-white border-[#58CC02]'
                          : 'bg-white text-slate-700 border-slate-200'
                      }`}
                    >
                      {cnt === 999 ? '전체' : `${cnt}개`}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Signature Duolingo 3D Green Start Button */}
      <button
        type="button"
        disabled={targetWordsCount === 0}
        onClick={onStartSession}
        className="w-full py-4 bg-[#58CC02] border-b-[5px] border-[#46A302] hover:bg-[#4CAD02] active:border-b-0 active:translate-y-1 disabled:bg-slate-200 disabled:border-slate-300 disabled:text-slate-400 disabled:cursor-not-allowed text-white font-black rounded-2xl shadow-xs transition-all text-base sm:text-lg flex items-center justify-center gap-2 mt-3 cursor-pointer"
      >
        <Play className="w-5.5 h-5.5 fill-current" />
        <span>테스트 시작</span>
      </button>
    </div>
  );
};


