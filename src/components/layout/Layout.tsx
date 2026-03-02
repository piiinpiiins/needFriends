import type { ReactNode } from 'react';
import { Header } from './Header';

interface LayoutProps {
  children: ReactNode;
  onSearch: (query: string) => void;
  searchQuery: string;
  onUploadClick: () => void;
}

export function Layout({ children, onSearch, searchQuery, onUploadClick }: LayoutProps) {
  return (
    <div className="min-h-screen bg-[var(--bg)]">
      <Header
        onSearch={onSearch}
        searchQuery={searchQuery}
        onUploadClick={onUploadClick}
      />
      <main className="max-w-5xl mx-auto px-5 py-10">
        {children}
      </main>
    </div>
  );
}
