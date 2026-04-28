import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'LeeLens',
  description: 'An AI-powered platform that reads any GitHub repository into structured documentation.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return children;
}
