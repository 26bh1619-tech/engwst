'use client';

import React, { useState, useMemo } from 'react';
import { Word, Difficulty } from '@/lib/types';
import { parseBatchText, DEFAULT_PRESETS } from '@/lib/storage';
import { speakEnglish } from '@/lib/audio';
import {
  Plus,
  Trash2,
  Search,
  Volume2,
  CheckSquare,
  Square,
  Sparkles,
  Layers,
  Edit2,
  AlertTriangle,
  X,
  BookPlus,
  Check,
  ChevronDown,
  ChevronUp
} from 'lucide-react';

interface WordManagementProps {
  words: Word[];
  onAddSingleWord: (english: string, korean: string, difficulty: Difficulty) => void;
  onAddBatchWords: (newWords: { english: string; korean: string }[]) => void;
  onDeleteWord: (id: string) => void;
  onDeleteMultipleWords: (ids: string[]) => void;
  onDeleteAllWords: () => void;
  onUpdateWordDifficulty: (id: string, difficulty: Difficulty) => void;
  onUpdateWordContent: (id: string, english: string, korean: string) => void;
  onStartCustomSession: (filterMode: 'all' | 'wrong_only' | 'correct_only' | 'hard' | 'normal' | 'easy') => void;
}

export const WordManagement: React.FC<WordManagementProps> = ({
  words,
  onAddSingleWord,
  onAddBatchWords,
  onDeleteWord,
  onDeleteMultipleWords,
  onDeleteAllWords,
  onUpdateWordDifficulty,
  onUpdateWordContent,
  onStartCustomSession,
}) => {
  // Tabs & Controls State: 'list' | 'add' | 'batch' | 'presets'
  const [activeTab, setActiveTab] = useState<'list' | 'add' | 'batch' | 'presets'>('list');
  const [searchQuery, setSearchQuery] = useState('');
  const [difficultyFilter, setDifficultyFilter] = useState<'all' | 'hard' | 'normal' | 'easy'>('all');

  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const ITEMS_PER_PAGE = 5;

  // Bulk Selection State
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  // Expandable Card state (Set of expanded word IDs for mobile view)
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set());

  // Input states for single add
  const [singleEng, setSingleEng] = useState('');
  const [singleKor, setSingleKor] = useState('');
  const [singleDiff, setSingleDiff] = useState<Difficulty>('normal');

  // Input state for batch add
  const [batchText, setBatchText] = useState('');

  // Editing modal state
  const [editingWord, setEditingWord] = useState<Word | null>(null);
  const [editEng, setEditEng] = useState('');
  const [editKor, setEditKor] = useState('');

  // Delete All Confirmation modal
  const [showDeleteAllModal, setShowDeleteAllModal] = useState(false);

  // Filtered Words
  const filteredWords = useMemo(() => {
    return words.filter((w) => {
      const matchSearch =
        w.english.toLowerCase().includes(searchQuery.toLowerCase()) ||
        w.korean.toLowerCase().includes(searchQuery.toLowerCase());
      const matchDiff = difficultyFilter === 'all' || w.difficulty === difficultyFilter;
      return matchSearch && matchDiff;
    });
  }, [words, searchQuery, difficultyFilter]);

  const totalPages = Math.ceil(filteredWords.length / ITEMS_PER_PAGE) || 1;
  const safePage = Math.min(currentPage, totalPages);
  const paginatedWords = useMemo(() => {
    const start = Math.max(0, (safePage - 1) * ITEMS_PER_PAGE);
    return filteredWords.slice(start, start + ITEMS_PER_PAGE);
  }, [filteredWords, safePage]);

  // Handle select all toggle
  const isAllSelected = useMemo(() => {
    if (filteredWords.length === 0) return false;
    return filteredWords.every((w) => selectedIds.has(w.id));
  }, [filteredWords, selectedIds]);

  const toggleSelectAll = () => {
    if (isAllSelected) {
      const newSet = new Set(selectedIds);
      filteredWords.forEach((w) => newSet.delete(w.id));
      setSelectedIds(newSet);
    } else {
      const newSet = new Set(selectedIds);
      filteredWords.forEach((w) => newSet.add(w.id));
      setSelectedIds(newSet);
    }
  };

  const toggleSelectOne = (id: string) => {
    const newSet = new Set(selectedIds);
    if (newSet.has(id)) {
      newSet.delete(id);
    } else {
      newSet.add(id);
    }
    setSelectedIds(newSet);
  };

  const toggleExpandOne = (id: string) => {
    const newSet = new Set(expandedIds);
    if (newSet.has(id)) {
      newSet.delete(id);
    } else {
      newSet.add(id);
    }
    setExpandedIds(newSet);
  };

  // Bulk delete action
  const handleBulkDelete = () => {
    if (selectedIds.size === 0) return;
    if (confirm(`선택한 ${selectedIds.size}개 단어를 삭제하시겠습니까?`)) {
      onDeleteMultipleWords(Array.from(selectedIds));
      setSelectedIds(new Set());
    }
  };

  // Single add submit
  const handleSingleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!singleEng.trim() || !singleKor.trim()) return;
    onAddSingleWord(singleEng.trim(), singleKor.trim(), singleDiff);
    setSingleEng('');
    setSingleKor('');
    setSingleDiff('normal');
    setActiveTab('list');
  };

  // Batch add submit
  const handleBatchAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = parseBatchText(batchText);
    if (parsed.length === 0) {
      alert('유효한 단어 형식을 찾을 수 없습니다. (예: apple - 사과)');
      return;
    }
    onAddBatchWords(parsed);
    setBatchText('');
    setActiveTab('list');
  };

  // Add preset words
  const handleAddPreset = (presetWords: Array<{ english: string; korean: string }>) => {
    onAddBatchWords(presetWords);
    setActiveTab('list');
  };

  // Open Edit Modal
  const openEdit = (word: Word) => {
    setEditingWord(word);
    setEditEng(word.english);
    setEditKor(word.korean);
  };

  // Save Edit
  const saveEdit = () => {
    if (!editingWord || !editEng.trim() || !editKor.trim()) return;
    onUpdateWordContent(editingWord.id, editEng.trim(), editKor.trim());
    setEditingWord(null);
  };

  return (
    <div className="bg-white rounded-2xl border-2 border-slate-200 shadow-xs p-4 sm:p-5 space-y-4 font-sans">
      {/* Top Header */}
      <div className="space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b-2 border-slate-100">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-[#E5F6FF] text-[#1CB0F6]">
              <Layers className="w-4 h-4 stroke-[2.5]" />
            </div>
            <h2 className="text-base sm:text-lg font-black text-slate-800 tracking-wide">단어 보관소</h2>
            <span className="text-xs font-black px-2.5 py-0.5 rounded-xl bg-[#E5F6FF] text-[#1CB0F6] border-2 border-[#1CB0F6]/30">
              {words.length}개
            </span>
          </div>

          {/* Sub Navigation */}
          <div className="flex bg-slate-100 p-1 rounded-2xl text-xs font-extrabold flex-wrap gap-1 border-2 border-slate-200/60">
            <button
              type="button"
              onClick={() => setActiveTab('list')}
              className={`px-3 py-1.5 rounded-xl transition-all ${
                activeTab === 'list'
                  ? 'bg-white text-[#58CC02] shadow-xs font-black'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              목록 ({filteredWords.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('add')}
              className={`px-3 py-1.5 rounded-xl transition-all ${
                activeTab === 'add'
                  ? 'bg-white text-[#58CC02] shadow-xs font-black'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              ➕ 등록
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('batch')}
              className={`px-3 py-1.5 rounded-xl transition-all ${
                activeTab === 'batch'
                  ? 'bg-white text-[#58CC02] shadow-xs font-black'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              일괄 추가
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('presets')}
              className={`px-3 py-1.5 rounded-xl transition-all ${
                activeTab === 'presets'
                  ? 'bg-white text-[#58CC02] shadow-xs font-black'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              추천 세트
            </button>
          </div>
        </div>
      </div>

      {/* TAB 1: 단어 목록 */}
      {activeTab === 'list' && (
        <div className="space-y-3">
          {/* Controls Bar: Search & Difficulty Filter */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="relative flex-1">
              <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400 stroke-[2.5]" />
              <input
                type="text"
                placeholder="영단어 또는 한글 뜻 검색..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-8 py-2 text-xs font-bold bg-slate-50 border-2 border-slate-200 rounded-2xl outline-none focus:ring-2 focus:ring-[#58CC02] focus:bg-white"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2.5 top-2.5 text-slate-400"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Difficulty Filter */}
            <div className="flex items-center gap-1 text-[11px] font-extrabold bg-slate-100 p-1 rounded-xl border-2 border-slate-200/60 shrink-0">
              <button
                onClick={() => setDifficultyFilter('all')}
                className={`px-2.5 py-1 rounded-lg transition ${
                  difficultyFilter === 'all' ? 'bg-white text-slate-800 shadow-xs font-black' : 'text-slate-500'
                }`}
              >
                전체
              </button>
              <button
                onClick={() => setDifficultyFilter('hard')}
                className={`px-2.5 py-1 rounded-lg transition ${
                  difficultyFilter === 'hard' ? 'bg-[#FF4B4B] text-white font-black' : 'text-slate-500'
                }`}
              >
                🔴 어려움
              </button>
              <button
                onClick={() => setDifficultyFilter('normal')}
                className={`px-2.5 py-1 rounded-lg transition ${
                  difficultyFilter === 'normal' ? 'bg-[#FF9600] text-white font-black' : 'text-slate-500'
                }`}
              >
                🟡 보통
              </button>
              <button
                onClick={() => setDifficultyFilter('easy')}
                className={`px-2.5 py-1 rounded-lg transition ${
                  difficultyFilter === 'easy' ? 'bg-[#58CC02] text-white font-black' : 'text-slate-500'
                }`}
              >
                🟢 쉬움
              </button>
            </div>
          </div>

          {/* Bulk Selection Bar */}
          <div className="flex items-center justify-between gap-2 p-3 bg-slate-50 rounded-2xl border-2 border-slate-200 text-xs font-bold">
            <button
              type="button"
              onClick={toggleSelectAll}
              className="flex items-center gap-2 text-slate-700 font-extrabold"
            >
              {isAllSelected ? (
                <CheckSquare className="w-4 h-4 text-[#58CC02]" />
              ) : (
                <Square className="w-4 h-4 text-slate-400" />
              )}
              <span>전체 선택 ({filteredWords.length})</span>
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={selectedIds.size === 0}
                onClick={handleBulkDelete}
                className="px-3 py-1.5 bg-[#FF4B4B] border-b-2 border-[#EA2B2B] active:translate-y-0.5 disabled:bg-slate-200 disabled:border-slate-300 disabled:text-slate-400 text-white font-black rounded-xl transition text-xs flex items-center gap-1"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>선택 삭제 ({selectedIds.size})</span>
              </button>

              <button
                type="button"
                onClick={() => setShowDeleteAllModal(true)}
                className="px-3 py-1.5 bg-slate-200 hover:bg-rose-100 hover:text-rose-700 text-slate-700 font-bold rounded-xl transition text-xs"
              >
                전체 삭제
              </button>
            </div>
          </div>

          {/* Custom Launcher for filtered words */}
          {difficultyFilter !== 'all' && (
            <div className="p-3 bg-[#E5F6FF] border-2 border-[#1CB0F6]/30 rounded-2xl flex items-center justify-between text-xs">
              <span className="font-extrabold text-[#1CB0F6] text-xs">
                필터링된 {filteredWords.length}개 단어만 학습
              </span>
              <button
                onClick={() => onStartCustomSession(difficultyFilter)}
                className="px-3 py-1.5 bg-[#1CB0F6] border-b-2 border-[#1899D6] active:translate-y-0.5 text-white text-xs font-black rounded-xl shadow-xs"
              >
                셔플 시작 🚀
              </button>
            </div>
          )}

          {/* Cards List */}
          {filteredWords.length === 0 ? (
            <div className="p-8 text-center text-slate-400 bg-slate-50 rounded-2xl border-2 border-dashed border-slate-200 space-y-1">
              <BookPlus className="w-8 h-8 mx-auto text-slate-300" />
              <p className="font-extrabold text-xs">등록된 단어가 없습니다.</p>
            </div>
          ) : (
            <div className="space-y-2">
              {paginatedWords.map((word) => {
                const isSelected = selectedIds.has(word.id);
                const isExpanded = expandedIds.has(word.id);
                const totalAttempts = word.correctCount + word.wrongCount;
                const accuracy =
                  totalAttempts > 0 ? Math.round((word.correctCount / totalAttempts) * 100) : 0;

                return (
                  <div
                    key={word.id}
                    className={`rounded-2xl border-2 transition-all ${
                      isSelected
                        ? 'bg-[#E5F6FF]/60 border-[#1CB0F6]'
                        : 'bg-white border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    {/* Compact Item Bar */}
                    <div className="p-3 flex items-center justify-between gap-2 text-xs">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <button type="button" onClick={() => toggleSelectOne(word.id)} className="shrink-0">
                          {isSelected ? (
                            <CheckSquare className="w-4 h-4 text-[#1CB0F6]" />
                          ) : (
                            <Square className="w-4 h-4 text-slate-300" />
                          )}
                        </button>

                        <div className="truncate flex items-center gap-2">
                          <span className="font-black text-slate-900 text-sm tracking-wide">{word.english}</span>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              speakEnglish(word.english);
                            }}
                            className="p-1 text-[#1CB0F6] bg-[#E5F6FF] hover:bg-[#1CB0F6] hover:text-white rounded-lg transition shrink-0"
                            title="음성 듣기"
                          >
                            <Volume2 className="w-3.5 h-3.5 stroke-[2.5]" />
                          </button>
                          <span className="text-slate-500 font-bold truncate ml-1 text-xs">
                            - {word.korean}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        {/* Difficulty badge */}
                        <span
                          className={`px-2 py-0.5 rounded-xl text-[11px] font-black border ${
                            word.difficulty === 'hard'
                              ? 'bg-[#FFEEEE] text-[#FF4B4B] border-[#FF4B4B]/30'
                              : word.difficulty === 'normal'
                              ? 'bg-[#FFF8E1] text-[#FF9600] border-[#FFC800]/40'
                              : 'bg-[#E5F9E0] text-[#58CC02] border-[#58CC02]/30'
                          }`}
                        >
                          {word.difficulty === 'hard'
                            ? '어려움'
                            : word.difficulty === 'normal'
                            ? '보통'
                            : '쉬움'}
                        </span>

                        {/* Expand Toggle Button */}
                        <button
                          type="button"
                          onClick={() => toggleExpandOne(word.id)}
                          className="p-1 px-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center gap-0.5 text-xs font-black"
                        >
                          <span>상세</span>
                          {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                        </button>
                      </div>
                    </div>

                    {/* Downward Expanded Panel */}
                    {isExpanded && (
                      <div className="p-3 bg-slate-50 border-t-2 border-slate-100 rounded-b-2xl space-y-2 text-xs">
                        <div className="flex items-center justify-between flex-wrap gap-2">
                          <div className="flex items-center gap-1.5">
                            <span className="text-slate-500 text-xs font-extrabold">체감 난이도:</span>
                            <div className="inline-flex gap-1 bg-white p-1 rounded-xl border-2 border-slate-200">
                              <button
                                onClick={() => onUpdateWordDifficulty(word.id, 'easy')}
                                className={`px-2 py-0.5 rounded-lg text-xs font-black ${
                                  word.difficulty === 'easy' ? 'bg-[#58CC02] text-white' : 'text-slate-500'
                                }`}
                              >
                                쉬움
                              </button>
                              <button
                                onClick={() => onUpdateWordDifficulty(word.id, 'normal')}
                                className={`px-2 py-0.5 rounded-lg text-xs font-black ${
                                  word.difficulty === 'normal' ? 'bg-[#FF9600] text-white' : 'text-slate-500'
                                }`}
                              >
                                보통
                              </button>
                              <button
                                onClick={() => onUpdateWordDifficulty(word.id, 'hard')}
                                className={`px-2 py-0.5 rounded-lg text-xs font-black ${
                                  word.difficulty === 'hard' ? 'bg-[#FF4B4B] text-white' : 'text-slate-500'
                                }`}
                              >
                                어려움
                              </button>
                            </div>
                          </div>

                          <div className="text-xs text-slate-600 font-extrabold">
                            정답률: {totalAttempts > 0 ? `${accuracy}% (${word.correctCount}맞춤/${word.wrongCount}틀림)` : '미시도'}
                          </div>
                        </div>

                        <div className="flex justify-end gap-2 pt-1">
                          <button
                            onClick={() => openEdit(word)}
                            className="px-3 py-1.5 bg-white border-2 border-slate-200 hover:border-slate-300 text-slate-700 font-extrabold rounded-xl text-xs flex items-center gap-1"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                            <span>수정</span>
                          </button>
                          <button
                            onClick={() => {
                              if (confirm(`'${word.english}' 단어를 삭제할까요?`)) {
                                onDeleteWord(word.id);
                              }
                            }}
                            className="px-3 py-1.5 bg-[#FFEEEE] text-[#FF4B4B] font-extrabold rounded-xl text-xs flex items-center gap-1"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>삭제</span>
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {/* Button-based Pagination Controls */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between pt-3 border-t-2 border-slate-100 text-xs font-extrabold">
              <button
                type="button"
                disabled={safePage === 1}
                onClick={() => setCurrentPage(Math.max(1, safePage - 1))}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 border-2 border-slate-200/80 disabled:opacity-40 disabled:hover:bg-slate-100 text-slate-700 rounded-xl transition"
              >
                ◀ 이전
              </button>
              <span className="text-xs text-slate-600 font-black">
                {safePage} / {totalPages} 페이지
              </span>
              <button
                type="button"
                disabled={safePage === totalPages}
                onClick={() => setCurrentPage(Math.min(totalPages, safePage + 1))}
                className="px-4 py-2 bg-[#58CC02] border-b-2 border-[#46A302] active:translate-y-0.5 disabled:opacity-40 text-white font-black rounded-xl transition"
              >
                다음 ▶
              </button>
            </div>
          )}
        </div>
      )}

      {/* TAB: 단어 등록 */}
      {activeTab === 'add' && (
        <form onSubmit={handleSingleAddSubmit} className="bg-slate-50 p-4 rounded-2xl border-2 border-slate-200 space-y-3">
          <div className="text-sm font-black text-slate-800 flex items-center gap-2">
            <Plus className="w-4 h-4 text-[#58CC02] stroke-[3]" />
            <span>새 단어 등록</span>
          </div>
          <div className="space-y-3 text-xs">
            <div>
              <label className="block text-xs font-extrabold text-slate-600 mb-1">영단어</label>
              <input
                type="text"
                placeholder="예: apple"
                value={singleEng}
                onChange={(e) => setSingleEng(e.target.value)}
                className="w-full px-3 py-2 text-xs font-bold bg-white border-2 border-slate-200 rounded-xl focus:ring-2 focus:ring-[#58CC02] outline-none"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-extrabold text-slate-600 mb-1">한글 뜻</label>
              <input
                type="text"
                placeholder="예: 사과"
                value={singleKor}
                onChange={(e) => setSingleKor(e.target.value)}
                className="w-full px-3 py-2 text-xs font-bold bg-white border-2 border-slate-200 rounded-xl focus:ring-2 focus:ring-[#58CC02] outline-none"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-extrabold text-slate-600 mb-1">초기 난이도</label>
              <select
                value={singleDiff}
                onChange={(e) => setSingleDiff(e.target.value as Difficulty)}
                className="w-full px-3 py-2 text-xs font-black bg-white border-2 border-slate-200 rounded-xl outline-none"
              >
                <option value="easy">🟢 쉬움</option>
                <option value="normal">🟡 보통</option>
                <option value="hard">🔴 어려움</option>
              </select>
            </div>
            <button
              type="submit"
              className="w-full py-3 bg-[#58CC02] border-b-4 border-[#46A302] hover:bg-[#4CAD02] active:translate-y-0.5 text-white font-black text-sm rounded-2xl shadow-xs transition-all flex items-center justify-center gap-2 mt-2"
            >
              <Plus className="w-4 h-4 stroke-[3]" />
              <span>단어 저장 및 목록으로 이동</span>
            </button>
          </div>
        </form>
      )}

      {/* TAB 2: 텍스트 일괄 추가 */}
      {activeTab === 'batch' && (
        <form onSubmit={handleBatchAddSubmit} className="space-y-3">
          <div className="bg-slate-50 p-3.5 rounded-2xl border-2 border-slate-200 text-xs space-y-1">
            <h3 className="font-black text-slate-800 flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-[#1CB0F6]" />
              <span>텍스트 붙여넣기 일괄 등록</span>
            </h3>
            <p className="text-slate-500 font-semibold text-xs">
              구분자 예시: <code className="bg-white px-1.5 py-0.5 rounded-md border border-slate-200 text-[#1CB0F6] font-extrabold">apple - 사과</code>
            </p>
          </div>

          <textarea
            rows={5}
            placeholder={`apple - 사과\ncomprehend - 이해하다`}
            value={batchText}
            onChange={(e) => setBatchText(e.target.value)}
            className="w-full p-3 text-xs font-mono font-bold bg-slate-50 border-2 border-slate-200 rounded-2xl outline-none focus:bg-white focus:ring-2 focus:ring-[#1CB0F6]"
            required
          />

          <div className="flex justify-end gap-2">
            <button
              type="submit"
              className="px-5 py-2.5 bg-[#1CB0F6] border-b-4 border-[#1899D6] active:translate-y-0.5 text-white text-xs font-black rounded-2xl shadow-xs flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4 stroke-[3]" />
              <span>일괄 추가하기</span>
            </button>
          </div>
        </form>
      )}

      {/* TAB 3: 추천 단어 세트 */}
      {activeTab === 'presets' && (
        <div className="space-y-3 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {DEFAULT_PRESETS.map((preset) => (
              <div
                key={preset.id}
                className="bg-slate-50 border-2 border-slate-200 rounded-2xl p-4 space-y-2.5 flex flex-col justify-between"
              >
                <div>
                  <span className="inline-block px-2.5 py-0.5 rounded-xl bg-[#E5F6FF] text-[#1CB0F6] border border-[#1CB0F6]/30 text-[11px] font-black mb-1.5">
                    {preset.badge}
                  </span>
                  <h4 className="font-black text-slate-800 text-sm">{preset.name}</h4>
                  <p className="text-xs font-semibold text-slate-500 mt-0.5">{preset.description}</p>
                </div>

                <button
                  onClick={() => handleAddPreset(preset.words)}
                  className="w-full mt-2 py-2.5 bg-[#58CC02] border-b-2 border-[#46A302] active:translate-y-0.5 text-white font-black text-xs rounded-xl transition flex items-center justify-center gap-1 shadow-2xs"
                >
                  <Check className="w-4 h-4 stroke-[3]" />
                  <span>단어장에 담기 ({preset.words.length}개)</span>
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Edit Word Modal */}
      {editingWord && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-5 max-w-xs w-full space-y-3 shadow-2xl border border-slate-100">
            <div className="flex justify-between items-center">
              <h3 className="font-bold text-slate-800 text-sm">단어 정보 수정</h3>
              <button onClick={() => setEditingWord(null)} className="text-slate-400">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-0.5">영단어</label>
                <input
                  type="text"
                  value={editEng}
                  onChange={(e) => setEditEng(e.target.value)}
                  className="w-full p-2 bg-slate-50 border rounded-lg font-bold text-slate-900 outline-none"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-0.5">한글 뜻</label>
                <input
                  type="text"
                  value={editKor}
                  onChange={(e) => setEditKor(e.target.value)}
                  className="w-full p-2 bg-slate-50 border rounded-lg font-medium text-slate-900 outline-none"
                />
              </div>
            </div>

            <div className="flex gap-2 pt-1">
              <button
                onClick={() => setEditingWord(null)}
                className="flex-1 py-2 bg-slate-100 text-slate-600 text-xs font-bold rounded-lg"
              >
                취소
              </button>
              <button
                onClick={saveEdit}
                className="flex-1 py-2 bg-indigo-600 text-white text-xs font-bold rounded-lg shadow-sm"
              >
                저장
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete All Confirmation Modal */}
      {showDeleteAllModal && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-5 max-w-xs w-full space-y-3 shadow-2xl border border-slate-100 text-center">
            <div className="w-10 h-10 rounded-xl bg-rose-100 text-rose-600 mx-auto flex items-center justify-center">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-slate-800 text-sm">전체 단어 삭제</h3>
              <p className="text-xs text-slate-500 mt-0.5">
                단어장의 모든 단어({words.length}개)가 삭제됩니다.
              </p>
            </div>

            <div className="flex gap-2 pt-1">
              <button
                onClick={() => setShowDeleteAllModal(false)}
                className="flex-1 py-2 bg-slate-100 text-slate-600 text-xs font-bold rounded-lg"
              >
                취소
              </button>
              <button
                onClick={() => {
                  onDeleteAllWords();
                  setShowDeleteAllModal(false);
                  setSelectedIds(new Set());
                }}
                className="flex-1 py-2 bg-rose-600 text-white text-xs font-bold rounded-lg shadow-sm"
              >
                전체 삭제
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
