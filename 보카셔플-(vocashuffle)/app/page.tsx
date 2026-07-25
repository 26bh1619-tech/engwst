'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { Zap, BookOpen, Users, BarChart3, Send, Settings, AlertTriangle, ShieldCheck, X } from 'lucide-react';
import { Word, Difficulty, SessionConfig, TestResultItem } from '@/lib/types';
import { INITIAL_WORDS, loadWords, saveWords } from '@/lib/storage';
import { Header } from '@/components/Header';
import { SessionConfigPanel } from '@/components/SessionConfigModal';
import { WordManagement } from '@/components/WordManagement';
import { TestSession } from '@/components/TestSession';
import { TestResult } from '@/components/TestResult';
import { TeacherDashboard } from '@/components/TeacherDashboard';

export default function HomePage() {
  const [words, setWords] = useState<Word[]>(INITIAL_WORDS);

  useEffect(() => {
    try {
      const loaded = loadWords();
      if (loaded && loaded.length > 0) {
        setTimeout(() => setWords(loaded), 0);
      }
    } catch (err) {
      console.error('Failed to load words on mount:', err);
    }
  }, []);

  // View state: 'dashboard' | 'test' | 'result'
  const [view, setView] = useState<'dashboard' | 'test' | 'result'>('dashboard');
  // Dashboard tab for students: 'config' | 'words'
  const [dashboardTab, setDashboardTab] = useState<'config' | 'words'>('config');

  // Teacher Mode State
  const [isTeacherMode, setIsTeacherMode] = useState(false);
  const [teacherTab, setTeacherTab] = useState<'class' | 'stats' | 'push'>('class');
  const [showPinModal, setShowPinModal] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState('');

  // Settings / Profile Modal
  const [showSettingsModal, setShowSettingsModal] = useState(false);

  // Navigation Exit Confirm Modal
  const [showExitModal, setShowExitModal] = useState(false);
  const [pendingTarget, setPendingTarget] = useState<{ view: 'dashboard' | 'test' | 'result'; tab?: 'config' | 'words' } | null>(null);

  // Today stats & Session stats
  const [todayStudiedCount, setTodayStudiedCount] = useState(0);

  // Test session configuration
  const [sessionConfig, setSessionConfig] = useState<SessionConfig>({
    direction: 'mixed',
    testType: 'subjective',
    filterMode: 'all',
    questionCount: 20,
    shuffle: true,
  });

  // Test Results
  const [sessionResults, setSessionResults] = useState<TestResultItem[]>([]);

  // Update words wrapper
  const updateWordsAndSave = (newWords: Word[]) => {
    setWords(newWords);
    saveWords(newWords);
  };

  // Add single word
  const handleAddSingleWord = (english: string, korean: string, difficulty: Difficulty) => {
    const newWord: Word = {
      id: `word-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
      english,
      korean,
      difficulty,
      correctCount: 0,
      wrongCount: 0,
      createdAt: new Date().toISOString(),
    };
    updateWordsAndSave([newWord, ...words]);
  };

  // Add batch words
  const handleAddBatchWords = (newBatch: Array<{ english: string; korean: string }>) => {
    const existingEngSet = new Set(words.map((w) => w.english.toLowerCase()));

    const addedWords: Word[] = [];
    newBatch.forEach((item) => {
      if (!existingEngSet.has(item.english.toLowerCase())) {
        existingEngSet.add(item.english.toLowerCase());
        addedWords.push({
          id: `word-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
          english: item.english,
          korean: item.korean,
          difficulty: 'normal',
          correctCount: 0,
          wrongCount: 0,
          createdAt: new Date().toISOString(),
        });
      }
    });

    if (addedWords.length > 0) {
      updateWordsAndSave([...addedWords, ...words]);
      alert(`${addedWords.length}개 신규 단어가 단어장에 성공적으로 등록되었습니다!`);
    } else {
      alert('모든 단어가 이미 단어장에 존재하여 중복 추가되지 않았습니다.');
    }
  };

  // Teacher Push batch words to student pool
  const handleAddWordsFromTeacher = (newBatch: Array<{ english: string; korean: string }>, setCategory: string) => {
    const existingEngSet = new Set(words.map((w) => w.english.toLowerCase()));

    const addedWords: Word[] = [];
    newBatch.forEach((item) => {
      if (!existingEngSet.has(item.english.toLowerCase())) {
        existingEngSet.add(item.english.toLowerCase());
        addedWords.push({
          id: `teacher-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
          english: item.english,
          korean: item.korean,
          difficulty: 'normal',
          correctCount: 0,
          wrongCount: 0,
          createdAt: new Date().toISOString(),
          category: setCategory,
        });
      }
    });

    if (addedWords.length > 0) {
      updateWordsAndSave([...addedWords, ...words]);
    }
  };

  // Delete single word
  const handleDeleteWord = (id: string) => {
    const updated = words.filter((w) => w.id !== id);
    updateWordsAndSave(updated);
  };

  // Delete multiple selected words
  const handleDeleteMultipleWords = (ids: string[]) => {
    const idSet = new Set(ids);
    const updated = words.filter((w) => !idSet.has(w.id));
    updateWordsAndSave(updated);
  };

  // Delete all words
  const handleDeleteAllWords = () => {
    updateWordsAndSave([]);
  };

  // Update difficulty for a word
  const handleUpdateWordDifficulty = (id: string, difficulty: Difficulty) => {
    const updated = words.map((w) => (w.id === id ? { ...w, difficulty } : w));
    updateWordsAndSave(updated);
  };

  // Edit word content
  const handleUpdateWordContent = (id: string, english: string, korean: string) => {
    const updated = words.map((w) => (w.id === id ? { ...w, english, korean } : w));
    updateWordsAndSave(updated);
  };

  // Start Session
  const handleStartSession = () => {
    if (words.length === 0) {
      alert('단어장에 단어가 없습니다. 먼저 단어를 추가해 주세요!');
      return;
    }
    setView('test');
  };

  // Custom launch (e.g. restart with custom filter)
  const handleStartCustomSession = (
    filterMode: 'all' | 'wrong_only' | 'correct_only' | 'hard' | 'normal' | 'easy'
  ) => {
    setSessionConfig((prev) => ({
      ...prev,
      filterMode,
    }));
    setView('test');
  };

  // Complete Session
  const handleCompleteSession = (results: TestResultItem[]) => {
    setSessionResults(results);

    // Update correct & wrong counts in persistent storage
    const resultMap = new Map<string, boolean>();
    results.forEach((r) => resultMap.set(r.wordId, r.isCorrect));

    const updatedWords = words.map((w) => {
      if (resultMap.has(w.id)) {
        const isCorrect = resultMap.get(w.id);
        return {
          ...w,
          correctCount: isCorrect ? w.correctCount + 1 : w.correctCount,
          wrongCount: isCorrect ? w.wrongCount : w.wrongCount + 1,
          lastStudiedAt: new Date().toISOString(),
        };
      }
      return w;
    });

    updateWordsAndSave(updatedWords);
    setTodayStudiedCount((prev) => prev + 1);
    setView('result');
  };

  // Navigation safeguard handler
  const requestNavigation = (targetView: 'dashboard' | 'test' | 'result', targetTab?: 'config' | 'words') => {
    if (view === 'test' || view === 'result') {
      setPendingTarget({ view: targetView, tab: targetTab });
      setShowExitModal(true);
    } else {
      setView(targetView);
      if (targetTab) setDashboardTab(targetTab);
    }
  };

  const confirmNavigationExit = () => {
    if (pendingTarget) {
      setView(pendingTarget.view);
      if (pendingTarget.tab) setDashboardTab(pendingTarget.tab);
    }
    setShowExitModal(false);
    setPendingTarget(null);
  };

  // PIN Unlock Verification
  const handleVerifyPin = (e: React.FormEvent) => {
    e.preventDefault();
    if (pinInput.trim() === '2525') {
      setIsTeacherMode(true);
      setShowPinModal(false);
      setShowSettingsModal(false);
      setPinInput('');
      setPinError('');
      setView('dashboard');
    } else {
      setPinError('비밀번호가 올바르지 않습니다. (기본 PIN: 2525)');
    }
  };

  const hardCount = useMemo(() => words.filter((w) => w.difficulty === 'hard').length, [words]);

  return (
    <main className="min-h-screen bg-[#F7F9FA] text-slate-800 p-3 sm:p-5 lg:p-8 pb-28 flex flex-col items-center select-none font-sans">
      <div className="w-full max-w-2xl space-y-4">
        {/* Header Component */}
        <Header
          totalCount={words.length}
          hardCount={hardCount}
          todayStudiedCount={todayStudiedCount}
          isTeacherMode={isTeacherMode}
          onOpenSettings={() => setShowSettingsModal(true)}
        />

        {/* Active Teacher Mode Top Banner */}
        {isTeacherMode && (
          <div className="w-full bg-[#1CB0F6] text-white p-3.5 rounded-2xl flex items-center justify-between shadow-xs border-2 border-[#1899D6] transition-all">
            <div className="flex items-center gap-2 font-black text-xs sm:text-sm">
              <ShieldCheck className="w-5 h-5 text-amber-300 stroke-[2.5]" />
              <span>👨‍🏫 선생님 관리 모드 중</span>
              <span className="hidden sm:inline-block bg-white/20 text-white px-2.5 py-0.5 rounded-lg text-xs font-bold">
                클래스: VOCA-2026
              </span>
            </div>
            <button
              type="button"
              onClick={() => setIsTeacherMode(false)}
              className="px-3 py-1.5 bg-white text-[#1CB0F6] font-black text-xs rounded-xl shadow-2xs hover:bg-slate-100 transition cursor-pointer"
            >
              학생 모드로 돌아가기
            </button>
          </div>
        )}

        {/* Main Content Area */}
        {isTeacherMode ? (
          /* TEACHER MODE VIEW */
          <TeacherDashboard
            teacherTab={teacherTab}
            setTeacherTab={setTeacherTab}
            words={words}
            onAddWordsToStudentPool={handleAddWordsFromTeacher}
          />
        ) : (
          /* STUDENT MODE VIEW */
          <>
            {view === 'dashboard' && (
              <div className="space-y-3">
                {/* Quick Test Config Panel */}
                {dashboardTab === 'config' && (
                  <SessionConfigPanel
                    words={words}
                    config={sessionConfig}
                    onChangeConfig={setSessionConfig}
                    onStartSession={handleStartSession}
                  />
                )}

                {/* Vocabulary Management Panel */}
                {dashboardTab === 'words' && (
                  <WordManagement
                    words={words}
                    onAddSingleWord={handleAddSingleWord}
                    onAddBatchWords={handleAddBatchWords}
                    onDeleteWord={handleDeleteWord}
                    onDeleteMultipleWords={handleDeleteMultipleWords}
                    onDeleteAllWords={handleDeleteAllWords}
                    onUpdateWordDifficulty={handleUpdateWordDifficulty}
                    onUpdateWordContent={handleUpdateWordContent}
                    onStartCustomSession={handleStartCustomSession}
                  />
                )}
              </div>
            )}

            {view === 'test' && (
              <TestSession
                words={words}
                config={sessionConfig}
                onCompleteSession={handleCompleteSession}
                onExitSession={() => requestNavigation('dashboard')}
                onUpdateDifficulty={handleUpdateWordDifficulty}
              />
            )}

            {view === 'result' && (
              <TestResult
                results={sessionResults}
                onRestartSessionWithFilter={handleStartCustomSession}
                onReturnToDashboard={() => requestNavigation('dashboard')}
                onUpdateDifficulty={handleUpdateWordDifficulty}
              />
            )}
          </>
        )}
      </div>

      {/* Fixed Duolingo-style Bottom Navigation Bar */}
      <nav className="fixed bottom-0 left-0 right-0 z-50 bg-white border-t-2 border-slate-200 py-2.5 px-4 shadow-[0_-4px_20px_rgba(0,0,0,0.06)] font-sans">
        <div className="max-w-md mx-auto grid grid-cols-3 gap-2">
          {isTeacherMode ? (
            /* TEACHER BOTTOM NAV TABS */
            <>
              <button
                type="button"
                onClick={() => setTeacherTab('class')}
                className={`py-2 px-2 rounded-2xl transition-all flex items-center justify-center gap-1.5 border-2 cursor-pointer ${
                  teacherTab === 'class'
                    ? 'bg-[#E5F6FF] text-[#1CB0F6] border-[#1CB0F6] border-b-4 font-black shadow-2xs'
                    : 'bg-slate-50 text-slate-500 border-slate-200 hover:bg-slate-100 font-bold hover:text-slate-800'
                }`}
              >
                <Users className="w-4 h-4 stroke-[2.5]" />
                <span className="text-xs tracking-tight">클래스</span>
              </button>

              <button
                type="button"
                onClick={() => setTeacherTab('stats')}
                className={`py-2 px-2 rounded-2xl transition-all flex items-center justify-center gap-1.5 border-2 cursor-pointer ${
                  teacherTab === 'stats'
                    ? 'bg-[#E5F6FF] text-[#1CB0F6] border-[#1CB0F6] border-b-4 font-black shadow-2xs'
                    : 'bg-slate-50 text-slate-500 border-slate-200 hover:bg-slate-100 font-bold hover:text-slate-800'
                }`}
              >
                <BarChart3 className="w-4 h-4 stroke-[2.5]" />
                <span className="text-xs tracking-tight">현황</span>
              </button>

              <button
                type="button"
                onClick={() => setTeacherTab('push')}
                className={`py-2 px-2 rounded-2xl transition-all flex items-center justify-center gap-1.5 border-2 cursor-pointer ${
                  teacherTab === 'push'
                    ? 'bg-[#E5F6FF] text-[#1CB0F6] border-[#1CB0F6] border-b-4 font-black shadow-2xs'
                    : 'bg-slate-50 text-slate-500 border-slate-200 hover:bg-slate-100 font-bold hover:text-slate-800'
                }`}
              >
                <Send className="w-4 h-4 stroke-[2.5]" />
                <span className="text-xs tracking-tight">단어배포</span>
              </button>
            </>
          ) : (
            /* STUDENT BOTTOM NAV TABS */
            <>
              <button
                type="button"
                onClick={() => requestNavigation('dashboard', 'config')}
                className={`py-2.5 px-2 rounded-2xl transition-all flex items-center justify-center gap-1.5 border-2 cursor-pointer ${
                  view === 'dashboard' && dashboardTab === 'config'
                    ? 'bg-[#E5F6FF] text-[#1CB0F6] border-[#1CB0F6] border-b-4 font-black shadow-2xs'
                    : 'bg-slate-50 text-slate-500 border-slate-200 hover:bg-slate-100 font-bold hover:text-slate-800'
                }`}
              >
                <Zap className={`w-4 h-4 ${view === 'dashboard' && dashboardTab === 'config' ? 'fill-current stroke-[2.5]' : 'stroke-[2.5]'}`} />
                <span className="text-xs font-extrabold tracking-wide">⚡ 테스트</span>
              </button>

              <button
                type="button"
                onClick={() => requestNavigation('dashboard', 'words')}
                className={`py-2.5 px-2 rounded-2xl transition-all flex items-center justify-center gap-1.5 border-2 cursor-pointer ${
                  view === 'dashboard' && dashboardTab === 'words'
                    ? 'bg-[#E5F6FF] text-[#1CB0F6] border-[#1CB0F6] border-b-4 font-black shadow-2xs'
                    : 'bg-slate-50 text-slate-500 border-slate-200 hover:bg-slate-100 font-bold hover:text-slate-800'
                }`}
              >
                <BookOpen className="w-4 h-4 stroke-[2.5]" />
                <span className="text-xs font-extrabold tracking-wide">📚 단어장</span>
              </button>

              <button
                type="button"
                onClick={() => setShowSettingsModal(true)}
                className="py-2.5 px-2 rounded-2xl bg-slate-50 text-slate-500 border-slate-200 hover:bg-slate-100 border-2 font-extrabold transition-all flex items-center justify-center gap-1.5 cursor-pointer hover:text-slate-800"
              >
                <Settings className="w-4 h-4 stroke-[2.5]" />
                <span className="text-xs font-extrabold tracking-wide">⚙️ 설정</span>
              </button>
            </>
          )}
        </div>
      </nav>

      {/* Profile & Settings Modal */}
      {showSettingsModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl border-2 border-slate-200 p-6 w-full max-w-sm space-y-5 shadow-2xl relative font-sans">
            <button
              type="button"
              onClick={() => setShowSettingsModal(false)}
              className="absolute top-4 right-4 p-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-500 transition cursor-pointer"
            >
              <X className="w-5 h-5 stroke-[2.5]" />
            </button>

            <div className="text-center space-y-1">
              <div className="w-14 h-14 bg-[#E5F6FF] text-[#1CB0F6] border-2 border-[#1CB0F6]/30 rounded-2xl mx-auto flex items-center justify-center font-black text-2xl">
                👨‍🎓
              </div>
              <h3 className="text-lg font-black text-slate-800">사용자 및 앱 설정</h3>
              <p className="text-xs text-slate-500 font-semibold">모드 변경 및 선생님 관리 기능</p>
            </div>

            <div className="space-y-3 pt-2">
              <div className="p-3 bg-slate-50 rounded-2xl border-2 border-slate-200 flex items-center justify-between">
                <span className="text-xs font-black text-slate-600">현재 적용 상태:</span>
                <span className={`text-xs font-black px-2.5 py-1 rounded-xl ${isTeacherMode ? 'bg-[#E5F6FF] text-[#1CB0F6]' : 'bg-[#E5F9E0] text-[#58CC02]'}`}>
                  {isTeacherMode ? '👨‍🏫 교사 모드' : '👨‍🎓 학생 모드'}
                </span>
              </div>

              {!isTeacherMode ? (
                <button
                  type="button"
                  onClick={() => {
                    setShowSettingsModal(false);
                    setShowPinModal(true);
                  }}
                  className="w-full py-3.5 bg-[#1CB0F6] border-b-4 border-[#1899D6] hover:bg-[#15A0E2] active:translate-y-0.5 text-white font-black text-sm rounded-2xl transition cursor-pointer flex items-center justify-center gap-2"
                >
                  <span>👨‍🏫 교사 모드로 전환 (PIN 필요)</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setIsTeacherMode(false);
                    setShowSettingsModal(false);
                  }}
                  className="w-full py-3.5 bg-[#58CC02] border-b-4 border-[#46A302] hover:bg-[#4CAD02] active:translate-y-0.5 text-white font-black text-sm rounded-2xl transition cursor-pointer flex items-center justify-center gap-2"
                >
                  <span>👨‍🎓 학생 모드로 전환</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Teacher Unlock PIN Modal */}
      {showPinModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleVerifyPin}
            className="bg-white rounded-3xl border-2 border-slate-200 p-6 w-full max-w-sm space-y-4 shadow-2xl relative font-sans text-center"
          >
            <button
              type="button"
              onClick={() => {
                setShowPinModal(false);
                setPinError('');
                setPinInput('');
              }}
              className="absolute top-4 right-4 p-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-500 transition cursor-pointer"
            >
              <X className="w-5 h-5 stroke-[2.5]" />
            </button>

            <div className="w-14 h-14 bg-amber-50 text-amber-500 border-2 border-amber-300 rounded-2xl mx-auto flex items-center justify-center font-black text-2xl">
              🔑
            </div>

            <div className="space-y-1">
              <h3 className="text-lg font-black text-slate-800">교사 인증 PIN 입력</h3>
              <p className="text-xs text-slate-500 font-semibold">
                선생님 전용 관리 모드로 진입하기 위해 PIN을 입력하세요.
              </p>
            </div>

            <div className="space-y-2">
              <input
                type="password"
                maxLength={4}
                value={pinInput}
                onChange={(e) => {
                  setPinInput(e.target.value);
                  setPinError('');
                }}
                placeholder="4자리 PIN (예: 2525)"
                className="w-full p-3.5 text-center text-xl tracking-widest font-black bg-slate-50 border-2 border-slate-200 focus:border-[#1CB0F6] focus:bg-white rounded-2xl outline-none"
                autoFocus
              />
              <p className="text-[11px] font-bold text-slate-400">
                💡 초기 교사 접근 암호는 <strong className="text-[#1CB0F6]">2525</strong> 입니다.
              </p>
            </div>

            {pinError && (
              <p className="text-xs font-black text-[#FF4B4B] bg-[#FFEEEE] p-2.5 rounded-xl border border-[#FF4B4B]/30">
                {pinError}
              </p>
            )}

            <button
              type="submit"
              className="w-full py-3.5 bg-[#1CB0F6] border-b-4 border-[#1899D6] hover:bg-[#15A0E2] active:translate-y-0.5 text-white font-black text-sm rounded-2xl transition cursor-pointer"
            >
              인증하고 잠금 해제
            </button>
          </form>
        </div>
      )}

      {/* Navigation Exit Safeguard Modal */}
      {showExitModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl border-2 border-slate-200 p-6 w-full max-w-sm space-y-4 shadow-2xl relative font-sans text-center">
            <div className="w-14 h-14 bg-[#FFEEEE] text-[#FF4B4B] border-2 border-[#FF4B4B]/30 rounded-2xl mx-auto flex items-center justify-center">
              <AlertTriangle className="w-7 h-7 stroke-[2.5]" />
            </div>

            <div className="space-y-1">
              <h3 className="text-lg font-black text-slate-800">테스트 중단 확인</h3>
              <p className="text-xs text-slate-600 font-bold">
                테스트 진행 중 페이지를 이동하면 현재 학습 기록이 저장되지 않습니다. 정말 중단하고 이동하시겠습니까?
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2 pt-2">
              <button
                type="button"
                onClick={() => {
                  setShowExitModal(false);
                  setPendingTarget(null);
                }}
                className="py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-black text-xs rounded-xl border-2 border-slate-200 transition cursor-pointer"
              >
                계속 테스트하기
              </button>
              <button
                type="button"
                onClick={confirmNavigationExit}
                className="py-3 bg-[#FF4B4B] border-b-4 border-[#EA2B2B] hover:bg-[#EA2B2B] text-white font-black text-xs rounded-xl transition cursor-pointer"
              >
                중단하고 이동
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
