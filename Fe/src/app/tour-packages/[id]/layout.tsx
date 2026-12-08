import type { Metadata } from 'next';
import React from 'react';
import { getPackageMetadata } from '@/lib/seo';

type Props = {
  children: React.ReactNode;
  params: Promise<{ id: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const resolvedParams = await params;
  return getPackageMetadata(resolvedParams?.id);
}

export default function TourLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
