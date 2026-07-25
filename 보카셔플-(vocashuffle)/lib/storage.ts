import { Word, Difficulty, PresetCategory } from './types';

const STORAGE_KEY = 'VOCASHUFFLE_WORDS_V1';

export const DEFAULT_PRESETS: PresetCategory[] = [
  {
    id: 'essential',
    name: '기초 필수 영단어 20선',
    badge: '기초 어휘',
    description: '자주 쓰이는 핵심 영단어 모음',
    words: [
      { english: 'cognition', korean: '인지, 인식' },
      { english: 'comprehend', korean: '이해하다, 파악하다' },
      { english: 'perceive', korean: '감지하다, 인지하다' },
      { english: 'persistent', korean: '끈질긴, 집요한' },
      { english: 'vulnerable', korean: '취약한, 상처받기 쉬운' },
      { english: 'evaluate', korean: '평가하다, 감정하다' },
      { english: 'elaborate', korean: '정교한, 상세히 설명하다' },
      { english: 'inevitable', korean: '피할 수 없는, 불가피한' },
      { english: 'facilitate', korean: '용이하게 하다, 촉진하다' },
      { english: 'reluctant', korean: '꺼리는, 마지못해 하는' },
      { english: 'consequence', korean: '결과, 중요성' },
      { english: 'anticipate', korean: '예상하다, 기대하다' },
      { english: 'hypothesis', korean: '가설, 추측' },
      { english: 'allocate', korean: '할당하다, 배분하다' },
      { english: 'coherent', korean: '일관성 있는, 논리 정연한' },
      { english: 'diminish', korean: '줄어들다, 약화시키다' },
      { english: 'fundamental', korean: '근본적인, 핵심적인' },
      { english: 'implement', korean: '실행하다, 도구' },
      { english: 'substantial', korean: '상당한, 실질적인' },
    ]
  },
  {
    id: 'business',
    name: '실무 비즈니스 영단어 15선',
    badge: '비즈니스',
    description: '업무 회의, 이메일, 계약에 자주 등장하는 직장인 필수 어휘',
    words: [
      { english: 'accomplish', korean: '성취하다, 완수하다' },
      { english: 'collaborate', korean: '협력하다, 공동으로 작업하다' },
      { english: 'negotiate', korean: '협상하다, 절충하다' },
      { english: 'reimburse', korean: '변제하다, 상환하다' },
      { english: 'agenda', korean: '의안, 안건' },
      { english: 'compliance', korean: '준수, 따름' },
      { english: 'confidential', korean: '기밀의, 비밀의' },
      { english: 'executive', korean: '임원, 경영진' },
      { english: 'revenue', korean: '수익, 세입' },
      { english: 'inconvenience', korean: '불편, 불편을 겪게 하다' },
      { english: 'promptly', korean: '즉시, 지체 없이' },
      { english: 'prospective', korean: '장래의, 유망한' },
      { english: 'authorize', korean: '권한을 부여하다, 승인하다' },
      { english: 'feasibility', korean: '실행 가능성' },
      { english: 'fluctuate', korean: '변동하다, 요동치다' },
    ]
  },
  {
    id: 'daily',
    name: '일상 회화 필수 표현 12선',
    badge: '일상 회화',
    description: '매일 원어민이 많이 사용하는 유용한 일상 표현',
    words: [
      { english: 'awkward', korean: '어색한, 곤란한' },
      { english: 'exhausted', korean: '기진맥진한, 탈진한' },
      { english: 'coincidence', korean: '우연의 일치' },
      { english: 'spontaneous', korean: '자발적인, 즉흥적인' },
      { english: 'empathy', korean: '공감, 감정이입' },
      { english: 'hesitate', korean: '망설이다, 주저하다' },
      { english: 'appreciate', korean: '고마워하다, 가치를 인정하다' },
      { english: 'figure out', korean: '알아내다, 이해하다' },
      { english: 'make up for', korean: '보상하다, 만회하다' },
      { english: 'run out of', korean: '다 떨어지다, 바닥나다' },
      { english: 'keep in touch', korean: '연락하고 지내다' },
      { english: 'take for granted', korean: '당연하게 여기다' },
    ]
  }
];

export const INITIAL_WORDS: Word[] = DEFAULT_PRESETS[0].words.map((w, idx) => ({
  id: `default-${idx + 1}`,
  english: w.english,
  korean: w.korean,
  difficulty: 'normal' as Difficulty,
  correctCount: 0,
  wrongCount: 0,
  createdAt: '2026-01-01T00:00:00.000Z',
  category: '기초 어휘'
}));

export function loadWords(): Word[] {
  if (typeof window === 'undefined') return INITIAL_WORDS;
  
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      saveWords(INITIAL_WORDS);
      return INITIAL_WORDS;
    }
    const parsed: Word[] = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) {
      saveWords(INITIAL_WORDS);
      return INITIAL_WORDS;
    }
    const cleanList = parsed.filter(
      item =>
        item &&
        item.english &&
        item.korean &&
        !item.english.toLowerCase().includes('sub ko') &&
        !item.korean.toLowerCase().includes('sub ko')
    );
    if (cleanList.length === 0) {
      saveWords(INITIAL_WORDS);
      return INITIAL_WORDS;
    }
    return cleanList.map(item => ({
      ...item,
      difficulty: item.difficulty || 'normal',
      correctCount: item.correctCount || 0,
      wrongCount: item.wrongCount || 0,
      createdAt: item.createdAt || new Date().toISOString(),
    }));
  } catch (err) {
    console.error('Failed to load words from storage:', err);
    return INITIAL_WORDS;
  }
}

export function saveWords(words: Word[]): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(words));
  } catch (err) {
    console.error('Failed to save words to storage:', err);
  }
}

export function parseBatchText(text: string): { english: string; korean: string }[] {
  const lines = text.split('\n');
  const results: { english: string; korean: string }[] = [];

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) continue;

    // Split by common delimiters: " - ", " : ", " = ", " / ", "\t", or ","
    let eng = '';
    let kor = '';

    if (trimmed.includes(' - ')) {
      const parts = trimmed.split(' - ');
      eng = parts[0].trim();
      kor = parts.slice(1).join(' - ').trim();
    } else if (trimmed.includes(' : ')) {
      const parts = trimmed.split(' : ');
      eng = parts[0].trim();
      kor = parts.slice(1).join(' : ').trim();
    } else if (trimmed.includes(' = ')) {
      const parts = trimmed.split(' = ');
      eng = parts[0].trim();
      kor = parts.slice(1).join(' = ').trim();
    } else if (trimmed.includes(' / ')) {
      const parts = trimmed.split(' / ');
      eng = parts[0].trim();
      kor = parts.slice(1).join(' / ').trim();
    } else if (trimmed.includes('\t')) {
      const parts = trimmed.split('\t');
      eng = parts[0].trim();
      kor = parts.slice(1).join(' ').trim();
    } else if (trimmed.includes(':')) {
      const parts = trimmed.split(':');
      eng = parts[0].trim();
      kor = parts.slice(1).join(':').trim();
    } else if (trimmed.includes('-')) {
      const parts = trimmed.split('-');
      eng = parts[0].trim();
      kor = parts.slice(1).join('-').trim();
    } else {
      // Space separated if eng is English characters and kor is Korean
      const spaceIdx = trimmed.search(/\s/);
      if (spaceIdx > 0) {
        eng = trimmed.substring(0, spaceIdx).trim();
        kor = trimmed.substring(spaceIdx).trim();
      }
    }

    if (eng && kor) {
      results.push({ english: eng, korean: kor });
    }
  }

  return results;
}
