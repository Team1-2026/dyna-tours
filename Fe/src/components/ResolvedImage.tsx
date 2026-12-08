'use client';
import React, { useState, useEffect } from 'react';
import Image from 'next/image';

import { getImageUrl } from '@/lib/api';

const OPTIMIZABLE_HOSTS = new Set([
  'images.unsplash.com',
  'flagcdn.com',
]);

function isDirectUrl(src?: string): boolean {
  if (!src || !src.trim()) return true;
  const trimmed = src.trim();
  return (
    trimmed.startsWith('data:') ||
    trimmed.startsWith('http://') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('/') ||
    trimmed.startsWith('blob:')
  );
}

function isOptimizableUrl(url: string): boolean {
  if (!url) return false;
  if (url.startsWith('/')) {
    return !url.startsWith('//');
  }
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' && OPTIMIZABLE_HOSTS.has(parsed.hostname);
  } catch {
    return false;
  }
}

export interface ResolvedImageProps {
  src: string;
  alt: string;
  className?: string;
  style?: React.CSSProperties;
  onClick?: () => void;
  fill?: boolean;
  sizes?: string;
  priority?: boolean;
  quality?: number;
}

export default function ResolvedImage({
  src,
  alt,
  className,
  style,
  onClick,
  fill,
  sizes,
  priority = false,
  quality = 75,
}: ResolvedImageProps) {
  const fallback = '/images/default_banner.png';
  const initialDirect = isDirectUrl(src) ? getImageUrl(src?.trim() || '') : '';
  const [resolved, setResolved] = useState<string>(initialDirect);
  const [imgSrc, setImgSrc] = useState<string>(initialDirect);
  const [loading, setLoading] = useState<boolean>(!isDirectUrl(src));
  const [usePlainImg, setUsePlainImg] = useState<boolean>(false);

  useEffect(() => {
    setUsePlainImg(false);
    if (isDirectUrl(src)) {
      const url = getImageUrl(src?.trim() || '');
      setResolved(url);
      setImgSrc(url);
      setLoading(false);
      return;
    }

    setLoading(true);
    if (typeof window !== 'undefined') {
      try {
        const request = indexedDB.open('DynaToursImages', 1);
        request.onsuccess = (ev) => {
          const db = (ev.target as any).result;
          if (!db.objectStoreNames.contains('images')) {
            const url = getImageUrl(src);
            setResolved(url);
            setImgSrc(url);
            setLoading(false);
            return;
          }
          const tx = db.transaction('images', 'readonly');
          const getReq = tx.objectStore('images').get(`uploaded_image_${src}`);
          getReq.onsuccess = () => {
            const url = getReq.result ? getImageUrl(getReq.result) : getImageUrl(src);
            setResolved(url);
            setImgSrc(url);
            setLoading(false);
          };
          getReq.onerror = () => {
            const url = getImageUrl(src);
            setResolved(url);
            setImgSrc(url);
            setLoading(false);
          };
        };
        request.onerror = () => {
          const url = getImageUrl(src);
          setResolved(url);
          setImgSrc(url);
          setLoading(false);
        };
      } catch {
        const url = getImageUrl(src);
        setResolved(url);
        setImgSrc(url);
        setLoading(false);
      }
    } else {
      const url = getImageUrl(src || '');
      setResolved(url);
      setImgSrc(url);
      setLoading(false);
    }
  }, [src]);

  const hasObjectFitClass = Boolean(
    className && /\bobject-(cover|contain|fill|none|scale-down)\b/.test(className)
  );

  const fillStyle: React.CSSProperties = fill
    ? {
        position: 'absolute',
        top: 0,
        right: 0,
        bottom: 0,
        left: 0,
        width: '100%',
        height: '100%',
        ...(hasObjectFitClass ? {} : { objectFit: 'cover' }),
      }
    : {};

  const combinedStyle: React.CSSProperties = {
    ...fillStyle,
    ...style,
    ...(onClick ? { cursor: 'pointer' } : {}),
  };

  if (loading) {
    return (
      <div
        style={{
          ...(fill ? {} : { minHeight: '100px', width: '100%' }),
          backgroundColor: '#f0f0f0',
          ...combinedStyle,
        }}
        className={className}
      />
    );
  }

  const finalSrc = imgSrc || resolved || fallback;

  if (fill && !usePlainImg && isOptimizableUrl(finalSrc)) {
    return (
      <Image
        src={finalSrc}
        alt={alt}
        fill
        sizes={sizes || '(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw'}
        quality={quality}
        priority={priority}
        fetchPriority={priority ? 'high' : undefined}
        loading={priority ? undefined : 'lazy'}
        className={className}
        style={{
          ...(hasObjectFitClass ? {} : { objectFit: 'cover' }),
          ...style,
          ...(onClick ? { cursor: 'pointer' } : {}),
        }}
        onClick={onClick}
        onError={() => {
          // Retry the original image URL directly via <img> before falling back,
          // in case /_next/image optimization fails for the host on the server.
          if (!usePlainImg) {
            setUsePlainImg(true);
          } else if (finalSrc !== fallback) {
            setImgSrc(fallback);
          }
        }}
      />
    );
  }

  return (
    <img
      src={finalSrc}
      alt={alt}
      className={className}
      loading={priority ? 'eager' : 'lazy'}
      decoding={priority ? 'sync' : 'async'}
      fetchPriority={priority ? 'high' : undefined}
      onClick={onClick}
      onError={() => {
        if (finalSrc !== fallback) {
          setImgSrc(fallback);
        }
      }}
      style={combinedStyle}
    />
  );
}
