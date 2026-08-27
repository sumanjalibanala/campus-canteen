'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { CanteenStore } from '@/lib/storage';
import { SAMPLE_USERS } from '@/lib/mock-data';

export default function AdminRedirectPage() {
  const router = useRouter();

  useEffect(() => {
    const adminUser = SAMPLE_USERS.find((u) => u.role === 'ADMIN');
    if (adminUser) {
      CanteenStore.setCurrentUser(adminUser);
    }
    router.replace('/');
  }, [router]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 text-slate-600 text-xs font-semibold">
      Loading Canteen Administration & Flow Analytics...
    </div>
  );
}
