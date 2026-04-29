'use client';

import { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useAuthStore } from '@/store/authStore';

import AdminSidebar from '@/components/admin/AdminSidebar';
import AdminNavbar from '@/components/admin/AdminNavbar';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { user, isAuthenticated } = useAuthStore();
  const router = useRouter();
  const pathname = usePathname();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // /admin/login bypasses auth check — it IS the auth page
  const isLoginPage = pathname === '/admin/login';

  useEffect(() => {
    if (mounted && !isLoginPage) {
      if (!isAuthenticated) {
        router.replace('/admin/login');
      } else if (user?.role === 'user') {
        router.replace('/user/home');
      }
    }
  }, [mounted, isAuthenticated, user, router, isLoginPage]);

  // Render login page without the admin shell
  if (isLoginPage) {
    return <>{children}</>;
  }

  if (!mounted || !isAuthenticated || user?.role === 'user') {
    return (
      <div className="flex items-center justify-center min-h-screen bg-[var(--background)]">
        <div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--background)] relative flex">
      {/* Background image & overlay */}
      <div className="fixed inset-0 z-0">
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: "url('https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?q=80&w=2070&auto=format&fit=crop')" }}
        />
        <div className="absolute inset-0 bg-[var(--background)] opacity-80 backdrop-blur-md" />
      </div>

      <AdminSidebar />

      <div className="flex-1 flex flex-col md:ml-64 relative z-10">
        <AdminNavbar />
        <main className="flex-1 p-4 md:p-8 overflow-x-hidden">
          {children}
        </main>
      </div>
    </div>
  );
}
