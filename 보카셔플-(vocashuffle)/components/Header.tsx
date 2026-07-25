'use client';

import React from 'react';
import { BookOpen, Flame, Shuffle } from 'lucide-react';

interface HeaderProps {
  totalCount: number;
  hardCount: number;
  todayStudiedCount: number;
  isTeacherMode?: boolean;
  onOpenSettings?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  totalCount,
  hardCount,
  todayStudiedCount,
  isTeacherMode = false,
  onOpenSettings,
}) => {
  return (
    <header className="bg-white border-2 border-slate-200 rounded-2xl px-3.5 py-3 flex items-center justify-between gap-2 shadow-xs font-sans">
      {/* Title & App Icon */}
      <div className="flex items-center gap-2 min-w-0">
        <div className="w-9 h-9 rounded-xl bg-[#58CC02] border-b-4 border-[#46A302] text-white flex items-center justify-center shrink-0 shadow-xs">
          <Shuffle className="w-5 h-5 text-white" />
        </div>
        <div className="flex items-center gap-1 whitespace-nowrap min-w-0">
          <h1 className="text-base sm:text-lg font-black text-slate-800 tracking-wide">
            보카셔플
          </h1>
          <span className="text-[10px] sm:text-xs font-bold text-[#58CC02] hidden sm:inline-block">
            VocaShuffle
          </span>
        </div>
      </div>

      {/* Duolingo-style Pill Badges & Profile/Settings Icon */}
      <div className="flex items-center gap-1.5 text-xs font-extrabold whitespace-nowrap">
        {/* Total Words Badge */}
        <div className="h-8 bg-[#E5F6FF] text-[#1CB0F6] border-2 border-[#1CB0F6]/30 px-2 rounded-xl flex items-center justify-center gap-1 leading-none shrink-0">
          <BookOpen className="w-3.5 h-3.5 stroke-[2.5] shrink-0" />
          <span className="hidden xs:inline text-[11px] font-extrabold">단어</span>
          <span className="text-xs font-black">{totalCount}</span>
        </div>

        {/* Hard Words Badge */}
        <div className="h-8 bg-[#FFEEEE] text-[#FF4B4B] border-2 border-[#FF4B4B]/30 px-2 rounded-xl flex items-center justify-center gap-1 leading-none shrink-0">
          <Flame className="w-3.5 h-3.5 text-[#FF4B4B] shrink-0" />
          <span className="hidden xs:inline text-[11px] font-extrabold">어려움</span>
          <span className="text-xs font-black">{hardCount}</span>
        </div>

        {/* Streak Badge */}
        <div className="h-8 bg-[#FFF8E1] text-[#FF9600] border-2 border-[#FFC800]/50 px-2 rounded-xl flex items-center justify-center gap-1 leading-none shrink-0">
          <Flame className="w-3.5 h-3.5 fill-[#FFC800] text-[#FF9600] shrink-0" />
          <span className="hidden xs:inline text-[11px] font-extrabold">오늘</span>
          <span className="text-xs font-black">{todayStudiedCount}</span>
        </div>

        {/* Profile / Settings Modal Trigger */}
        {onOpenSettings && (
          <button
            type="button"
            onClick={onOpenSettings}
            className={`h-8 px-2.5 rounded-xl border-2 font-black text-xs flex items-center gap-1 transition cursor-pointer shadow-2xs ${
              isTeacherMode
                ? 'bg-[#1CB0F6] border-[#1899D6] text-white'
                : 'bg-slate-100 border-slate-200 text-slate-700 hover:bg-slate-200'
            }`}
            title="프로필 및 교사 모드 설정"
          >
            <span>{isTeacherMode ? '👨‍🏫 교사' : '⚙️ 모드'}</span>
          </button>
        )}
      </div>
    </header>
  );
};



