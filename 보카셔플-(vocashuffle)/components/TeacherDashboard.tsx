'use client';

import React, { useState } from 'react';
import { Word } from '@/lib/types';
import {
  Users,
  BarChart3,
  Send,
  Copy,
  Check,
  Award,
  CheckCircle2,
  Clock
} from 'lucide-react';

interface TeacherDashboardProps {
  teacherTab: 'class' | 'stats' | 'push';
  setTeacherTab: (tab: 'class' | 'stats' | 'push') => void;
  words: Word[];
  onAddWordsToStudentPool: (newWords: { english: string; korean: string }[], setCategory: string) => void;
}

export const TeacherDashboard: React.FC<TeacherDashboardProps> = ({
  teacherTab,
  setTeacherTab,
  words,
  onAddWordsToStudentPool,
}) => {
  const [copied, setCopied] = useState(false);
  const CLASS_CODE = 'VOCA-2026';

  const [setName, setSetName] = useState('수능 1등급 고난도 어휘 10선');
  const [rawWordInput, setRawWordInput] = useState(
    'scrutiny - 정밀 조사, 철저한 검토\nelusive - 찾기 힘든, 정의하기 어려운\nsubtle - 미묘한, 감지하기 힘든\nmeticulous - 꼼꼼한, 세심한\npragmatic - 실용적인\nambiguous - 애매모호한\nresilient - 회복력 있는\nadvocate - 옹호하다, 지지자\nimplicate - 연루시키다\nredundant - 불필요한, 중복되는'
  );
  const [pushedSuccess, setPushedSuccess] = useState(false);

  const [students] = useState([
    { id: '1', name: '김민수', wordsStudied: 142, accuracy: 92, streak: 5, lastActive: '10분 전', status: 'online' },
    { id: '2', name: '이서연', wordsStudied: 120, accuracy: 88, streak: 4, lastActive: '25분 전', status: 'online' },
    { id: '3', name: '박지훈', wordsStudied: 95, accuracy: 78, streak: 2, lastActive: '2시간 전', status: 'offline' },
    { id: '4', name: '최현우', wordsStudied: 160, accuracy: 95, streak: 7, lastActive: '방금 전', status: 'online' },
    { id: '5', name: '정유진', wordsStudied: 88, accuracy: 82, streak: 1, lastActive: '어제', status: 'offline' },
    { id: '6', name: '한동현', wordsStudied: 64, accuracy: 70, streak: 0, lastActive: '3일 전', status: 'offline' },
  ]);

  const handleCopyCode = () => {
    navigator.clipboard.writeText(CLASS_CODE);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handlePushSet = (e: React.FormEvent) => {
    e.preventDefault();
    const lines = rawWordInput.split('\n').filter((line) => line.trim());
    const parsed: { english: string; korean: string }[] = [];

    lines.forEach((line) => {
      let eng = '';
      let kor = '';
      if (line.includes(' - ')) {
        const parts = line.split(' - ');
        eng = parts[0].trim();
        kor = parts.slice(1).join(' - ').trim();
      } else if (line.includes(' : ')) {
        const parts = line.split(' : ');
        eng = parts[0].trim();
        kor = parts.slice(1).join(' : ').trim();
      } else {
        const parts = line.split('-');
        if (parts.length >= 2) {
          eng = parts[0].trim();
          kor = parts.slice(1).join('-').trim();
        }
      }

      if (eng && kor) {
        parsed.push({ english: eng, korean: kor });
      }
    });

    if (parsed.length > 0) {
      onAddWordsToStudentPool(parsed, setName || '선생님 추천 단어장');
      setPushedSuccess(true);
      setTimeout(() => setPushedSuccess(false), 3500);
    }
  };

  return (
    <div className="space-y-4 font-sans">
      {/* Teacher Navigation Segment Toggles */}
      <div className="grid grid-cols-3 gap-2 p-1.5 bg-slate-200/80 rounded-2xl text-xs font-black">
        <button
          type="button"
          onClick={() => setTeacherTab('class')}
          className={`py-2.5 px-2 rounded-xl transition flex items-center justify-center gap-1.5 cursor-pointer ${
            teacherTab === 'class'
              ? 'bg-white text-[#1CB0F6] border-b-4 border-[#1CB0F6] shadow-xs font-black'
              : 'text-slate-600 hover:text-slate-900 font-bold'
          }`}
        >
          <Users className="w-4 h-4 stroke-[2.5]" />
          <span>클래스 관리</span>
        </button>

        <button
          type="button"
          onClick={() => setTeacherTab('stats')}
          className={`py-2.5 px-2 rounded-xl transition flex items-center justify-center gap-1.5 cursor-pointer ${
            teacherTab === 'stats'
              ? 'bg-white text-[#1CB0F6] border-b-4 border-[#1CB0F6] shadow-xs font-black'
              : 'text-slate-600 hover:text-slate-900 font-bold'
          }`}
        >
          <BarChart3 className="w-4 h-4 stroke-[2.5]" />
          <span>학습 현황</span>
        </button>

        <button
          type="button"
          onClick={() => setTeacherTab('push')}
          className={`py-2.5 px-2 rounded-xl transition flex items-center justify-center gap-1.5 cursor-pointer ${
            teacherTab === 'push'
              ? 'bg-white text-[#1CB0F6] border-b-4 border-[#1CB0F6] shadow-xs font-black'
              : 'text-slate-600 hover:text-slate-900 font-bold'
          }`}
        >
          <Send className="w-4 h-4 stroke-[2.5]" />
          <span>단어장 배포</span>
        </button>
      </div>

      {/* TAB 1: 클래스 관리 */}
      {teacherTab === 'class' && (
        <div className="bg-white rounded-3xl border-2 border-slate-200 p-5 sm:p-6 space-y-5 shadow-xs">
          {/* Class Code Box */}
          <div className="bg-[#E5F6FF] border-2 border-[#1CB0F6]/40 p-4 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="space-y-0.5 text-center sm:text-left">
              <div className="text-xs font-black text-[#1CB0F6] uppercase tracking-wide">
                🏫 우리 학급 초대 코드
              </div>
              <div className="text-2xl font-black text-slate-800 tracking-wider">
                {CLASS_CODE}
              </div>
              <p className="text-xs text-slate-500 font-semibold">
                학생들에게 전달하면 교사 배포 단어장이 자동 동기화됩니다.
              </p>
            </div>
            <button
              type="button"
              onClick={handleCopyCode}
              className="px-4 py-2.5 bg-[#1CB0F6] border-b-4 border-[#1899D6] hover:bg-[#15A0E2] text-white font-black rounded-xl text-xs flex items-center gap-1.5 shadow-2xs shrink-0 cursor-pointer"
            >
              {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              <span>{copied ? '복사 완료!' : '초대 코드 복사'}</span>
            </button>
          </div>

          {/* Student Roster Table */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-black text-slate-800 text-sm sm:text-base flex items-center gap-2">
                <Users className="w-4.5 h-4.5 text-[#1CB0F6]" />
                <span>등록된 수강 학생 목록 ({students.length}명)</span>
              </h3>
              <span className="text-xs font-bold text-[#58CC02] bg-[#E5F9E0] px-2.5 py-1 rounded-xl">
                실시간 접속 3명
              </span>
            </div>

            <div className="border-2 border-slate-200 rounded-2xl overflow-hidden divide-y-2 divide-slate-100">
              {students.map((student) => (
                <div
                  key={student.id}
                  className="p-3.5 flex items-center justify-between gap-2 hover:bg-slate-50 transition"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="relative shrink-0">
                      <div className="w-9 h-9 rounded-xl bg-slate-100 border-2 border-slate-200 font-black text-slate-700 flex items-center justify-center text-sm">
                        {student.name[0]}
                      </div>
                      <span
                        className={`absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full border-2 border-white ${
                          student.status === 'online' ? 'bg-[#58CC02]' : 'bg-slate-300'
                        }`}
                      />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-black text-slate-800 text-sm">{student.name}</span>
                        <span className="text-[11px] font-bold text-amber-600 bg-amber-50 px-2 py-0.5 rounded-lg border border-amber-200">
                          🔥 {student.streak}일 연속
                        </span>
                      </div>
                      <div className="text-xs font-bold text-slate-400 flex items-center gap-2 mt-0.5">
                        <Clock className="w-3 h-3" />
                        <span>{student.lastActive}</span>
                      </div>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <div className="text-sm font-black text-[#1CB0F6]">
                      {student.wordsStudied}개 암기
                    </div>
                    <div className="text-xs font-extrabold text-[#58CC02]">
                      정답률 {student.accuracy}%
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: 학습 현황 리포트 */}
      {teacherTab === 'stats' && (
        <div className="bg-white rounded-3xl border-2 border-slate-200 p-5 sm:p-6 space-y-5 shadow-xs">
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-center">
            <div className="p-4 bg-[#E5F6FF] border-2 border-[#1CB0F6]/30 rounded-2xl">
              <div className="text-xs font-black text-[#1CB0F6]">학급 평균 정답률</div>
              <div className="text-2xl sm:text-3xl font-black text-[#1CB0F6] mt-1">87.5%</div>
            </div>

            <div className="p-4 bg-[#E5F9E0] border-2 border-[#58CC02]/30 rounded-2xl">
              <div className="text-xs font-black text-[#58CC02]">누적 완료 셔플 테스트</div>
              <div className="text-2xl sm:text-3xl font-black text-[#58CC02] mt-1">128회</div>
            </div>

            <div className="col-span-2 sm:col-span-1 p-4 bg-[#FFF8E1] border-2 border-[#FFC800]/50 rounded-2xl">
              <div className="text-xs font-black text-[#FF9600]">현재 보유 어휘 풀</div>
              <div className="text-2xl sm:text-3xl font-black text-[#FF9600] mt-1">{words.length}개</div>
            </div>
          </div>

          {/* Hard Words Analysis */}
          <div className="space-y-3">
            <h3 className="font-black text-slate-800 text-sm flex items-center gap-2">
              <Award className="w-4.5 h-4.5 text-[#FF4B4B]" />
              <span>학생 취약 단어 TOP 3 (어려움 빈도 최다)</span>
            </h3>

            <div className="space-y-2 text-xs font-extrabold">
              <div className="p-3 bg-[#FFEEEE] border-2 border-[#FF4B4B]/30 rounded-xl flex items-center justify-between">
                <div>
                  <span className="text-sm font-black text-slate-900">vulnerable</span>
                  <span className="text-slate-600 ml-2">취약한, 상처받기 쉬운</span>
                </div>
                <span className="text-[#FF4B4B] bg-white px-2.5 py-1 rounded-lg border border-[#FF4B4B]/30 font-black">
                  오답률 64%
                </span>
              </div>

              <div className="p-3 bg-[#FFEEEE] border-2 border-[#FF4B4B]/30 rounded-xl flex items-center justify-between">
                <div>
                  <span className="text-sm font-black text-slate-900">reluctant</span>
                  <span className="text-slate-600 ml-2">꺼리는, 마지못해 하는</span>
                </div>
                <span className="text-[#FF4B4B] bg-white px-2.5 py-1 rounded-lg border border-[#FF4B4B]/30 font-black">
                  오답률 52%
                </span>
              </div>

              <div className="p-3 bg-[#FFEEEE] border-2 border-[#FF4B4B]/30 rounded-xl flex items-center justify-between">
                <div>
                  <span className="text-sm font-black text-slate-900">coherent</span>
                  <span className="text-slate-600 ml-2">일관성 있는, 논리 정연한</span>
                </div>
                <span className="text-[#FF4B4B] bg-white px-2.5 py-1 rounded-lg border border-[#FF4B4B]/30 font-black">
                  오답률 48%
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: 단어장 배포 */}
      {teacherTab === 'push' && (
        <form onSubmit={handlePushSet} className="bg-white rounded-3xl border-2 border-slate-200 p-5 sm:p-6 space-y-4 shadow-xs">
          <div className="space-y-1">
            <h3 className="font-black text-slate-800 text-sm sm:text-base flex items-center gap-2">
              <Send className="w-4.5 h-4.5 text-[#1CB0F6]" />
              <span>학생 단어장에 신규 세트 즉시 배포</span>
            </h3>
            <p className="text-xs text-slate-500 font-semibold">
              영단어와 한글 뜻을 한 줄씩 입력하여 클래스에 바로 푸시 전송합니다.
            </p>
          </div>

          <div className="space-y-3">
            <div>
              <label className="block text-xs font-black text-slate-700 mb-1">단어장 세트 제목</label>
              <input
                type="text"
                value={setName}
                onChange={(e) => setSetName(e.target.value)}
                className="w-full p-3 text-sm font-bold bg-slate-50 border-2 border-slate-200 rounded-xl focus:border-[#1CB0F6] focus:bg-white outline-none"
                placeholder="예: 2학기 중간고사 대비 어휘 20선"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-black text-slate-700 mb-1">
                단어 목록 입력 (형식: 영단어 - 뜻)
              </label>
              <textarea
                value={rawWordInput}
                onChange={(e) => setRawWordInput(e.target.value)}
                rows={7}
                className="w-full p-3 text-xs sm:text-sm font-mono font-medium bg-slate-50 border-2 border-slate-200 rounded-xl focus:border-[#1CB0F6] focus:bg-white outline-none"
                placeholder="scrutiny - 정밀 조사&#10;elusive - 찾기 힘든"
                required
              />
            </div>
          </div>

          {pushedSuccess && (
            <div className="p-3.5 bg-[#E5F9E0] border-2 border-[#58CC02] text-[#58CC02] rounded-2xl font-black text-xs flex items-center justify-center gap-2">
              <CheckCircle2 className="w-5 h-5 stroke-[2.5]" />
              <span>선생님의 단어장이 학생 단어장에 성공적으로 배포되었습니다! 🎉</span>
            </div>
          )}

          <button
            type="submit"
            className="w-full py-4 bg-[#1CB0F6] border-b-4 border-[#1899D6] hover:bg-[#15A0E2] active:translate-y-1 active:border-b-0 text-white font-black text-base rounded-2xl shadow-xs transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <Send className="w-5 h-5" />
            <span>클래스에 배포하기</span>
          </button>
        </form>
      )}
    </div>
  );
};
