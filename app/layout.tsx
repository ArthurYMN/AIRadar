import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import './globals.css';

export const metadata: Metadata = {
  title: 'AIRadar · 内部 AI 资讯站',
  description: '面向研发与产品团队的 AI 资讯、模型排行榜、Agent 动态与开源生态雷达。',
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
