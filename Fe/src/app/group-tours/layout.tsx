import type { Metadata } from 'next';
import React from 'react';
import { getGroupTourPageMetadata } from '@/lib/seo';

export async function generateMetadata(): Promise<Metadata> {
  return getGroupTourPageMetadata();
}

export default function GroupToursLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
