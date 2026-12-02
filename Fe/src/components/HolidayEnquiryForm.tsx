'use client';

import React, { useState } from 'react';
import { api } from '@/lib/api';
import CountryCodeSelect from '@/components/CountryCodeSelect';
import { isValidPhone, validatePhoneByCountry } from '@/lib/phoneValidation';
import { getTodayDateString } from '@/lib/dateUtils';
import DatePicker from '@/components/DatePicker';
import styles from './HolidayEnquiryForm.module.css';

export default function HolidayEnquiryForm({ categoryName }: { categoryName: string }) {
  const [countryCode, setCountryCode] = useState('+91');
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    num_people: '2',
    travel_date: '',
    num_children: '',
    children_ages: '',
    message: ''
  });
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement> | { target: { name: string; value: string } }) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const phoneCheck = validatePhoneByCountry(formData.phone, countryCode);
    if (!phoneCheck.isValid) {
      setError(phoneCheck.message || 'Please enter a valid phone number.');
      return;
    }
    setSubmitting(true);
    setError('');
    
    try {
      await api.submitEnquiry({
        type: 'package',
        target_id: categoryName,
        name: formData.name,
        phone: `${countryCode} ${formData.phone}`,
        email: formData.email,
        num_people: formData.num_people ? parseInt(formData.num_people) : 2,
        travel_date: formData.travel_date,
        num_children: formData.num_children ? parseInt(formData.num_children) : 0,
        children_ages: formData.children_ages,
        message: formData.message,
      });
      setSuccess(true);
      setFormData({
        name: '',
        phone: '',
        email: '',
        num_people: '2',
        travel_date: '',
        num_children: '',
        children_ages: '',
        message: ''
      });
    } catch (err: any) {
      setError(err.message || 'Failed to submit enquiry');
    } finally {
      setSubmitting(false);
    }
  };

  if (success) {
    return (
      <div className={styles.successBox}>
        <div className={styles.successIconBadge}>✓</div>
        <h4 className={styles.successTitle}>Enquiry Submitted Successfully!</h4>
        <p className={styles.successText}>
          Thank you for reaching out to Dyna Tours. Our travel specialists will review your preferences and get in touch with a customized itinerary and pricing.
        </p>
        <button 
          type="button" 
          className={styles.resetBtn} 
          onClick={() => setSuccess(false)}
        >
          Submit Another Enquiry
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className={styles.form}>
      {error && (
        <div className={styles.errorMessage}>
          ⚠️ {error}
        </div>
      )}

      {/* Full Name */}
      <div className={styles.inputGroup}>
        <label className={styles.label}>
          Full Name <span className={styles.requiredStar}>*</span>
        </label>
        <input 
          required 
          type="text" 
          name="name" 
          value={formData.name} 
          onChange={handleChange} 
          placeholder="e.g. Rahul Sharma" 
          className={styles.input} 
        />
      </div>

      {/* Phone Number */}
      <div className={styles.inputGroup}>
        <label className={styles.label}>
          Phone Number <span className={styles.requiredStar}>*</span>
        </label>
        <div className={styles.phoneRow}>
          <CountryCodeSelect 
            value={countryCode} 
            onChange={setCountryCode} 
            className={styles.countrySelect} 
          />
          <input 
            required 
            type="tel" 
            name="phone" 
            value={formData.phone} 
            onChange={handleChange} 
            placeholder="Mobile number" 
            className={`${styles.input} ${styles.phoneInput}`} 
          />
        </div>
      </div>

      {/* Email Address */}
      <div className={styles.inputGroup}>
        <label className={styles.label}>
          Email Address <span className={styles.requiredStar}>*</span>
        </label>
        <input 
          required 
          type="email" 
          name="email" 
          value={formData.email} 
          onChange={handleChange} 
          placeholder="name@example.com" 
          className={styles.input} 
        />
      </div>
      
      {/* Travel Date & Guests */}
      <div className={styles.inputRow}>
        <div className={styles.inputGroup}>
          <label className={styles.label}>
            Travel Date <span className={styles.requiredStar}>*</span>
          </label>
          <DatePicker 
            required 
            name="travel_date" 
            value={formData.travel_date} 
            onChange={handleChange}
            triggerStyle={{
              height: '48px',
              border: '1.5px solid #cbd5e1',
              borderRadius: '8px',
              padding: '0 0.95rem',
              fontSize: '0.95rem',
              fontFamily: 'var(--font-manrope), sans-serif',
              color: '#0f172a',
              backgroundColor: '#f8fafc',
              fontWeight: 500
            }}
          />
        </div>
        <div className={styles.inputGroup}>
          <label className={styles.label}>
            No: of Guests <span className={styles.requiredStar}>*</span>
          </label>
          <input 
            required 
            type="number" 
            name="num_people" 
            min="1" 
            value={formData.num_people} 
            onChange={handleChange} 
            placeholder="2" 
            className={styles.input} 
          />
        </div>
      </div>

      {/* Children & Ages */}
      <div className={styles.inputRow}>
        <div className={styles.inputGroup}>
          <label className={styles.label}>
            Children <span style={{ color: '#94a3b8', fontWeight: 500 }}>(Optional)</span>
          </label>
          <input 
            type="number" 
            name="num_children" 
            value={formData.num_children} 
            onChange={handleChange} 
            min="0" 
            placeholder="0" 
            className={styles.input} 
          />
        </div>
        <div className={styles.inputGroup}>
          <label className={styles.label}>
            Children Ages <span style={{ color: '#94a3b8', fontWeight: 500 }}>(Optional)</span>
          </label>
          <input 
            type="text" 
            name="children_ages" 
            value={formData.children_ages} 
            onChange={handleChange} 
            placeholder="e.g. 5, 8" 
            className={styles.input} 
          />
        </div>
      </div>

      {/* Message */}
      <div className={styles.inputGroup}>
        <label className={styles.label}>
          Travel Plans &amp; Preferences <span className={styles.requiredStar}>*</span>
        </label>
        <textarea 
          required 
          name="message" 
          value={formData.message} 
          onChange={handleChange} 
          placeholder="Tell us about destinations, budget, duration, or any special requests..." 
          rows={3} 
          className={styles.textarea}
        />
      </div>
      
      <button 
        type="submit" 
        disabled={submitting} 
        className={styles.submitBtn}
      >
        {submitting ? 'Submitting Enquiry...' : 'Submit Holiday Enquiry'}
      </button>
    </form>
  );
}
