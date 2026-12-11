import React, { useState, useEffect } from 'react';
import { api, groupToursApi, GroupTourPage, getImageUrl } from '@/lib/api';
import styles from './admin.module.css';
import RichTextEditor from '@/components/RichTextEditor';
import OgSeoFields from '@/components/admin/OgSeoFields';

export default function GroupTourPageAdmin() {
  const [pageData, setPageData] = useState<GroupTourPage | null>(null);
  const [loading, setLoading] = useState(true);
  const [saveStatus, setSaveStatus] = useState<string | null>(null);

  useEffect(() => {
    loadPage();
  }, []);

  const loadPage = async () => {
    try {
      const data = await groupToursApi.getPage();
      setPageData(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pageData) return;
    setSaveStatus('Saving...');
    try {
      await groupToursApi.updatePage(pageData);
      setSaveStatus('Saved successfully!');
      setTimeout(() => setSaveStatus(null), 3000);
    } catch (err) {
      console.error(err);
      setSaveStatus('Error saving page');
      setTimeout(() => setSaveStatus(null), 3000);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    if (pageData) setPageData({ ...pageData, [name]: value });
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>, fieldName: 'banner_image' | 'overview_image') => {
    const file = e.target.files?.[0];
    if (!file || !pageData) return;
    try {
      const res = await api.uploadImage(file);
      setPageData({ ...pageData, [fieldName]: res.url });
    } catch (err: any) {
      console.error('Failed to upload image:', err);
      alert('Failed to upload image: ' + (err.message || 'Unknown error'));
    } finally {
      e.target.value = '';
    }
  };

  if (loading) return <div>Loading...</div>;
  if (!pageData) return <div>Failed to load page data.</div>;

  return (
    <div style={{ padding: '20px', maxWidth: '800px' }}>
      <h2 style={{ margin: '0 0 20px 0', color: 'var(--color-secondary-navy)' }}>Group Tours Page Settings</h2>
      
      {saveStatus && <div style={{ background: '#e6ffe6', padding: '10px', marginBottom: '20px', borderRadius: '4px', color: '#006600' }}>{saveStatus}</div>}

      <form onSubmit={handleSave} style={{ background: '#fff', padding: '20px', borderRadius: '8px', boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}>
        
        <h3 style={{ borderBottom: '1px solid #eee', paddingBottom: '10px' }}>Hero Section</h3>
        <div style={{ marginBottom: '15px' }}>
          <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Page Title</label>
          <input type="text" name="title" value={pageData.title || ''} onChange={handleChange} style={{ width: '100%', padding: '8px', border: '1px solid #ccc', borderRadius: '4px' }} />
        </div>
        <div style={{ marginBottom: '15px' }}>
          <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Tagline</label>
          <input type="text" name="tagline" value={pageData.tagline || ''} onChange={handleChange} style={{ width: '100%', padding: '8px', border: '1px solid #ccc', borderRadius: '4px' }} />
        </div>
        <div style={{ marginBottom: '30px' }}>
          <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>
            Hero Banner Image <span style={{ fontSize: '0.85rem', color: '#64748b', fontWeight: 'normal' }}>(Recommended size: 1920 × 460 px)</span>
          </label>
          <input type="file" accept="image/*" onChange={(e) => handleImageUpload(e, 'banner_image')} style={{ display: 'block', marginBottom: '10px' }} />
          {pageData.banner_image && <img src={getImageUrl(pageData.banner_image)} alt="Banner" style={{ width: '100%', maxHeight: '200px', objectFit: 'cover', borderRadius: '4px' }} />}
        </div>

        <h3 style={{ borderBottom: '1px solid #eee', paddingBottom: '10px' }}>Overview Section</h3>
        <div style={{ marginBottom: '15px' }}>
          <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Overview Heading</label>
          <input type="text" name="overview_heading" value={pageData.overview_heading || ''} onChange={handleChange} style={{ width: '100%', padding: '8px', border: '1px solid #ccc', borderRadius: '4px' }} />
        </div>
        <div style={{ marginBottom: '15px' }}>
          <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Overview Description (Rich Text)</label>
          <RichTextEditor 
            value={pageData.overview_description || ''}
            onChange={(val) => setPageData({ ...pageData, overview_description: val })}
          />
        </div>
        <div style={{ marginBottom: '30px' }}>
          <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Overview Side Image <span style={{ fontSize: '0.85rem', color: '#64748b', fontWeight: 'normal' }}>(Recommended size: 800 × 600 px)</span></label>
          <input type="file" accept="image/*" onChange={(e) => handleImageUpload(e, 'overview_image')} style={{ display: 'block', marginBottom: '10px' }} />
          {pageData.overview_image && <img src={getImageUrl(pageData.overview_image)} alt="Overview" style={{ height: '150px', objectFit: 'cover', borderRadius: '4px' }} />}
        </div>

        <h3 style={{ borderBottom: '1px solid #eee', paddingBottom: '10px', marginTop: '30px', color: 'var(--color-secondary-navy)' }}>🔍 SEO Settings</h3>
        <div style={{ marginBottom: '15px' }}>
          <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Meta Title</label>
          <input type="text" name="meta_title" placeholder="Fixed Departure Group Tours | Dyna Tours India" value={pageData.meta_title || ''} onChange={handleChange} style={{ width: '100%', padding: '8px', border: '1px solid #ccc', borderRadius: '4px' }} />
        </div>
        <div style={{ marginBottom: '15px' }}>
          <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Meta Description</label>
          <textarea name="meta_description" rows={3} placeholder="Join our fully guided domestic & international group tours with experienced tour managers." value={pageData.meta_description || ''} onChange={handleChange} style={{ width: '100%', padding: '8px', border: '1px solid #ccc', borderRadius: '4px' }} />
        </div>
        <div style={{ marginBottom: '15px' }}>
          <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>URL Slug</label>
          <input type="text" name="url_slug" placeholder="group-tours" value={pageData.url_slug || ''} onChange={handleChange} style={{ width: '100%', padding: '8px', border: '1px solid #ccc', borderRadius: '4px' }} />
        </div>
        <div style={{ marginBottom: '20px' }}>
          <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Canonical URL</label>
          <input type="text" name="canonical_url" placeholder="https://dynatours.in/group-tours" value={pageData.canonical_url || ''} onChange={handleChange} style={{ width: '100%', padding: '8px', border: '1px solid #ccc', borderRadius: '4px' }} />
        </div>

        <div style={{ marginBottom: '30px' }}>
          <OgSeoFields
            ogTitle={pageData.og_title}
            ogDescription={pageData.og_description}
            ogImage={pageData.og_image}
            fallbackTitle={pageData.meta_title || 'Fixed Departure Group Tours | Dyna Tours India'}
            fallbackDescription={pageData.meta_description || 'Join our fully guided domestic & international group tours.'}
            fallbackImage={pageData.banner_image || '/images/group_tours_banner.jpg'}
            onChange={(field, val) => setPageData((prev) => (prev ? { ...prev, [field]: val } : prev))}
          />
        </div>

        <button type="submit" className={styles.saveBtn}>Save Page Settings</button>
      </form>
    </div>
  );
}
