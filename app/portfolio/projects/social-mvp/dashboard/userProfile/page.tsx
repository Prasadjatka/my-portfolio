// app/dashboard/userProfile.tsx
'use client'

import React, { Suspense } from 'react';
import UserProfileContent from './UserProfileContent';

export default function Page() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <UserProfileContent />
    </Suspense>
  );
}