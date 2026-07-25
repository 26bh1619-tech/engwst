import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: '보카셔플 (VocaShuffle) - 무제한 셔플 영단어 암기장',
  description: '무제한 셔플 테스트, 한/영 방향 전환, 체감 난이도 관리, 다중 단어 관리 기능을 제공하는 나만의 영단어 암기장',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <head>
        <link
          rel="stylesheet"
          as="style"
          crossOrigin="anonymous"
          href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/static/pretendard.min.css"
        />
      </head>
      <body className="font-sans bg-slate-900 text-slate-800 antialiased min-h-screen selection:bg-indigo-500 selection:text-white" suppressHydrationWarning>
        {children}
      </body>
    </html>
  );
}
