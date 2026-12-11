'use client';

import React, { useState } from 'react';
import { getImageUrl, uploadImage } from '@/lib/api';

interface OgSeoFieldsProps {
  ogTitle?: string | null;
  ogDescription?: string | null;
  ogImage?: string | null;
  fallbackTitle?: string;
  fallbackDescription?: string;
  fallbackImage?: string;
  onChange: (field: 'og_title' | 'og_description' | 'og_image', value: string) => void;
  showPreview?: boolean;
}

export default function OgSeoFields({
  ogTitle,
  ogDescription,
  ogImage,
  fallbackTitle = 'Dyna Tours India',
  fallbackDescription = 'Explore curated tour packages, luxury stays, cruises, and visa assistance.',
  fallbackImage = '/images/default_banner.png',
  onChange,
  showPreview = false,
}: OgSeoFieldsProps) {
  const [uploading, setUploading] = useState(false);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const res = await uploadImage(file);
      onChange('og_image', res.url);
    } catch (err) {
      console.error('Failed to upload OG image:', err);
      alert('Failed to upload OG image');
    } finally {
      setUploading(false);
    }
  };

  const previewTitle = (ogTitle || '').trim() || fallbackTitle;
  const previewDesc = (ogDescription || '').trim() || fallbackDescription;
  const previewImg = (ogImage || '').trim() || fallbackImage;

  return (
    <div style={{ marginTop: '1.25rem', paddingTop: '1.25rem', borderTop: '1px dashed #cbd5e1' }}>
      <h5 style={{ margin: '0 0 0.85rem 0', fontSize: '0.92rem', fontWeight: 700, color: '#0f172a' }}>
        Social Sharing / Open Graph (OG) Settings
      </h5>

      <div style={{ marginBottom: '0.9rem' }}>
        <label style={{ display: 'block', marginBottom: '0.35rem', fontWeight: 600, fontSize: '0.88rem' }}>
          OG Title
        </label>
        <input
          type="text"
          value={ogTitle || ''}
          onChange={(e) => onChange('og_title', e.target.value)}
          placeholder={fallbackTitle || 'Title shown on WhatsApp, Facebook & LinkedIn'}
          style={{ width: '100%', padding: '0.65rem 0.75rem', border: '1px solid #cbd5e1', borderRadius: '6px', fontSize: '0.9rem' }}
        />
      </div>

      <div style={{ marginBottom: '0.9rem' }}>
        <label style={{ display: 'block', marginBottom: '0.35rem', fontWeight: 600, fontSize: '0.88rem' }}>
          OG Description
        </label>
        <textarea
          rows={2}
          value={ogDescription || ''}
          onChange={(e) => onChange('og_description', e.target.value)}
          placeholder={fallbackDescription || 'Description shown when link is shared'}
          style={{ width: '100%', padding: '0.65rem 0.75rem', border: '1px solid #cbd5e1', borderRadius: '6px', fontSize: '0.88rem', lineHeight: 1.45 }}
        />
      </div>

      <div style={{ marginBottom: showPreview ? '1rem' : '0' }}>
        <label style={{ display: 'block', marginBottom: '0.35rem', fontWeight: 600, fontSize: '0.88rem' }}>
          OG Image <span style={{ fontSize: '0.78rem', fontWeight: 400, color: '#64748b' }}>(Recommended 1200 × 630 px)</span>
        </label>
        <div style={{ display: 'flex', gap: '0.6rem', alignItems: 'center', flexWrap: 'wrap' }}>
          <input
            type="text"
            value={ogImage || ''}
            onChange={(e) => onChange('og_image', e.target.value)}
            placeholder="/storage/uploads/... or https://..."
            style={{ flex: 1, minWidth: '220px', padding: '0.65rem 0.75rem', border: '1px solid #cbd5e1', borderRadius: '6px', fontSize: '0.88rem' }}
          />
          <label
            style={{
              padding: '0.6rem 1rem',
              background: '#0C2745',
              color: '#ffffff',
              borderRadius: '6px',
              fontSize: '0.82rem',
              fontWeight: 600,
              cursor: uploading ? 'wait' : 'pointer',
              opacity: uploading ? 0.7 : 1,
            }}
          >
            {uploading ? 'Uploading...' : 'Upload OG Image'}
            <input type="file" accept="image/*" onChange={handleImageUpload} style={{ display: 'none' }} disabled={uploading} />
          </label>
        </div>
        {ogImage && (
          <div style={{ marginTop: '0.6rem' }}>
            <img
              src={getImageUrl(ogImage)}
              alt="OG Preview"
              style={{ width: '200px', height: '105px', objectFit: 'cover', borderRadius: '6px', border: '1px solid #cbd5e1' }}
            />
          </div>
        )}
      </div>

      {showPreview && (
        <div style={{ marginTop: '1rem', border: '1px solid #dadce0', borderRadius: '8px', overflow: 'hidden', background: '#ffffff' }}>
          <div style={{ background: '#f1f5f9', aspectRatio: '1200 / 630', maxHeight: '180px', width: '100%', overflow: 'hidden' }}>
            <img
              src={getImageUrl(previewImg)}
              alt="Social share preview"
              style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
            />
          </div>
          <div style={{ padding: '10px 12px' }}>
            <div style={{ fontSize: '11px', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.04em' }}>dynatours.com</div>
            <div style={{ fontSize: '14px', fontWeight: 700, color: '#0f172a', marginTop: '2px', lineHeight: 1.3 }}>{previewTitle}</div>
            <div style={{ fontSize: '12px', color: '#475569', marginTop: '3px', lineHeight: 1.4 }}>{previewDesc}</div>
          </div>
        </div>
      )}
    </div>
  );
}
