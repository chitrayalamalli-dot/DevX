'use client';

import { useRouter } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';

export default function BackButton({ label = 'Back' }: { label?: string }) {
  const router = useRouter();

  return (
    <button 
      onClick={() => router.back()} 
      className="flex items-center gap-1.5 px-3 py-1.5 -ml-3 mb-4 rounded-xl text-sm font-semibold transition hover:bg-gray-100 dark:hover:bg-gray-800 active:scale-[0.98]"
      style={{ color: 'var(--text-secondary)' }}
    >
      <ArrowLeft className="w-4 h-4" />
      {label}
    </button>
  );
}
