'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { CanteenStore } from '@/lib/storage';
import { SAMPLE_USERS } from '@/lib/mock-data';

export default function StaffRedirectPage() {
  const router = useRouter();

  useEffect(() => {
    const staffUser = SAMPLE_USERS.find((u) => u.role === 'STAFF');
    if (staffUser) {
      CanteenStore.setCurrentUser(staffUser);
    }
    router.replace('/');
  }, [router]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 text-slate-600 text-xs font-semibold">
      Loading Kitchen Staff Portal...
    </div>
  );
}
