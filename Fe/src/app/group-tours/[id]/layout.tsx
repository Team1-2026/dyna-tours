import type { Metadata } from 'next';
import React from 'react';
import { getGroupTourDetailMetadata } from '@/lib/seo';

type Props = {
  children: React.ReactNode;
  params: Promise<{ id: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const resolvedParams = await params;
  return getGroupTourDetailMetadata(resolvedParams?.id);
}

export default function GroupTourDetailsLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
