'use client';

import React, { useState, useEffect } from 'react';
import styles from './admin.module.css';
import { api } from '@/lib/api';

export default function ChangePasswordAdmin() {
  const [adminUser, setAdminUser] = useState<{ name: string; email: string } | null>(null);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPasswords, setShowPasswords] = useState(false);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  useEffect(() => {
    let active = true;
    api
      .getCurrentUser()
      .then((user) => {
        if (active && user) {
          setAdminUser({ name: user.name, email: user.email });
        }
      })
      .catch(() => {
        // Ignore if user details fail to load; change password form still works via token.
      });
    return () => {
      active = false;
    };
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (!currentPassword) {
      setErrorMsg('Please enter your current password.');
      return;
    }
    if (newPassword.length < 8) {
      setErrorMsg('New password must be at least 8 characters long.');
      return;
    }
    if (newPassword === currentPassword) {
      setErrorMsg('New password must be different from your current password.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setErrorMsg('New password and confirmation do not match.');
      return;
    }

    setSaving(true);
    try {
      const res = await api.changePassword({
        current_password: currentPassword,
        new_password: newPassword,
        new_password_confirmation: confirmPassword,
      });
      setSuccessMsg(res.message || 'Password changed successfully.');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err: any) {
      setErrorMsg(err?.message || 'Failed to update password. Please check your current password.');
    } finally {
      setSaving(false);
    }
  };

  const inputType = showPasswords ? 'text' : 'password';

  return (
    <div style={{ width: '100%', maxWidth: '640px', margin: '0.5rem auto' }}>
      <div className={styles.formCard}>
        <h4 className={styles.formCardTitle}>Account Security &amp; Change Password</h4>

        {adminUser && (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '0.5rem',
              padding: '0.85rem 1rem',
              marginBottom: '1.5rem',
              borderRadius: '8px',
              background: '#f8fafc',
              border: '1px solid var(--color-border)',
              fontSize: '0.9rem',
            }}
          >
            <div>
              <strong style={{ color: 'var(--color-secondary-navy)' }}>{adminUser.name}</strong>
              <span style={{ color: 'var(--color-text-secondary)', marginLeft: '0.5rem' }}>
                ({adminUser.email})
              </span>
            </div>
            <span
              style={{
                fontSize: '0.75rem',
                fontWeight: 700,
                color: '#0369a1',
                background: '#e0f2fe',
                padding: '0.2rem 0.6rem',
                borderRadius: '999px',
              }}
            >
              Signed In
            </span>
          </div>
        )}

        {errorMsg && (
          <div
            style={{
              padding: '0.85rem 1rem',
              marginBottom: '1.25rem',
              borderRadius: '8px',
              background: '#fef2f2',
              border: '1px solid #fecaca',
              color: '#b91c1c',
              fontSize: '0.9rem',
              fontWeight: 600,
            }}
          >
            {errorMsg}
          </div>
        )}

        {successMsg && (
          <div
            style={{
              padding: '0.85rem 1rem',
              marginBottom: '1.25rem',
              borderRadius: '8px',
              background: '#f0fdf4',
              border: '1px solid #bbf7d0',
              color: '#15803d',
              fontSize: '0.9rem',
              fontWeight: 600,
            }}
          >
            {successMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.15rem' }}>
          <div className="formGroup">
            <label htmlFor="current_password">
              Current Password <span className="required-star">*</span>
            </label>
            <input
              id="current_password"
              type={inputType}
              required
              autoComplete="current-password"
              className={styles.input}
              placeholder="Enter current password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
            />
          </div>

          <div className="formGroup">
            <label htmlFor="new_password">
              New Password <span className="required-star">*</span>
            </label>
            <input
              id="new_password"
              type={inputType}
              required
              minLength={8}
              autoComplete="new-password"
              className={styles.input}
              placeholder="Minimum 8 characters"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
            />
          </div>

          <div className="formGroup">
            <label htmlFor="confirm_password">
              Confirm New Password <span className="required-star">*</span>
            </label>
            <input
              id="confirm_password"
              type={inputType}
              required
              minLength={8}
              autoComplete="new-password"
              className={styles.input}
              placeholder="Re-enter new password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
            />
          </div>

          <label
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.5rem',
              fontSize: '0.85rem',
              color: 'var(--color-text-secondary)',
              cursor: 'pointer',
              userSelect: 'none',
            }}
          >
            <input
              type="checkbox"
              checked={showPasswords}
              onChange={(e) => setShowPasswords(e.target.checked)}
            />
            Show passwords
          </label>

          <div className={styles.formActions} style={{ marginTop: '0.5rem' }}>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Updating Password...' : 'Update Password'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
