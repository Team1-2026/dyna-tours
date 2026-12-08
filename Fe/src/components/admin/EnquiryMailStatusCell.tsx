'use client';

import React from 'react';
import { EnquiryMailLog } from '@/lib/api';

const STAGE_LABELS: Record<string, string> = {
  intake: 'Enquiry',
  autoforward: 'Forward',
  autoreply: 'Reply',
};

const STATUS_STYLE: Record<string, { bg: string; fg: string; border: string; icon: string }> = {
  sent: { bg: '#ecfdf5', fg: '#047857', border: '#a7f3d0', icon: '✓' },
  pending: { bg: '#fffbeb', fg: '#b45309', border: '#fde68a', icon: '⏳' },
  failed: { bg: '#fef2f2', fg: '#b91c1c', border: '#fecaca', icon: '✕' },
};

export default function EnquiryMailStatusCell({ logs }: { logs?: EnquiryMailLog[] }) {
  if (!logs || logs.length === 0) {
    return <span style={{ color: '#94a3b8', fontSize: '0.78rem' }}>—</span>;
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', minWidth: '150px' }}>
      {logs.map((log, idx) => {
        const theme = STATUS_STYLE[log.status] || STATUS_STYLE.pending;
        const label = STAGE_LABELS[log.stage] || log.stage;
        const tooltip = log.error_message
          ? `${log.from_email} → ${log.to_email}: ${log.error_message}`
          : `${log.from_email} → ${log.to_email} (${log.status})`;

        return (
          <span
            key={log.id || `${log.stage}-${idx}`}
            title={tooltip}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '6px',
              padding: '2px 8px',
              borderRadius: '999px',
              fontSize: '0.72rem',
              fontWeight: 600,
              backgroundColor: theme.bg,
              color: theme.fg,
              border: `1px solid ${theme.border}`,
              whiteSpace: 'nowrap',
            }}
          >
            <span>{theme.icon} {label}</span>
            <span style={{ opacity: 0.85, fontSize: '0.68rem', maxWidth: '120px', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {log.to_email}
            </span>
          </span>
        );
      })}
    </div>
  );
}
