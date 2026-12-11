'use client';

import React, { useState, useEffect, useRef, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { api, groupToursApi, Destination, Hotel, Enquiry, GroupTourEnquiry, Room, GalleryImage, Facility, getImageUrl, getPackages, isPackageDeleted, isHotelDeleted } from '@/lib/api';
import { toursData } from '@/data/toursData';
import { AmenityIcon } from '@/components/AmenityIcon';
import styles from './admin.module.css';
import RichTextEditor from '@/components/RichTextEditor';
import ImageTabularManager from '@/components/ImageTabularManager';
import PackagesAdmin from './PackagesAdmin';
import VisasAdmin from './VisasAdmin';
import CrmAdmin from './CrmAdmin';
import FlightsAdmin from './FlightsAdmin';
import GroupToursAdmin from './GroupToursAdmin';
import GroupTourPageAdmin from './GroupTourPageAdmin';
import GroupTourEnquiriesAdmin from './GroupTourEnquiriesAdmin';
import AboutAdmin from './AboutAdmin';
import ContactAdmin from './ContactAdmin';
import StaffAdmin from './StaffAdmin';
import CruiseAdmin from './CruiseAdmin';
import HomePageAdmin from './HomePageAdmin';
import SeoAdmin from './SeoAdmin';
import ChangePasswordAdmin from './ChangePasswordAdmin';
import EnquiryMailStatusCell from '@/components/admin/EnquiryMailStatusCell';
import SectionVisibilityToggle from '@/components/admin/SectionVisibilityToggle';
import OgSeoFields from '@/components/admin/OgSeoFields';

type TabType = 'dashboard' | 'homePage' | 'seo' | 'enquiries' | 'crm' | 'destinations' | 'hotels' | 'bookings' | 'offers' | 'settings' | 'facilities' | 'packages' | 'visas' | 'flights' | 'groupTours' | 'groupTourPage' | 'groupTourEnquiries' | 'aboutPage' | 'contactPage' | 'staff' | 'cruise';

// Default hierarchical location data
const DEFAULT_COUNTRIES_DATA: Record<string, { states: string[]; cities: Record<string, string[]> }> = {
  India: {
    states: ['Kerala', 'Tamil Nadu', 'Karnataka', 'Goa', 'Delhi', 'Maharashtra', 'Rajasthan'],
    cities: {
      Kerala: ['Munnar', 'Kochi', 'Alleppey', 'Wayanad', 'Thekkady', 'Kovalam', 'Trivandrum'],
      'Tamil Nadu': ['Chennai', 'Ooty', 'Kodaikanal', 'Madurai'],
      Karnataka: ['Bengaluru', 'Mysuru', 'Hampi', 'Coorg'],
      Goa: ['Panaji', 'Calangute', 'Margao'],
      Delhi: ['New Delhi', 'Old Delhi'],
    }
  },
  Thailand: {
    states: ['Bangkok', 'Phuket', 'Krabi', 'Pattaya', 'Chiang Mai'],
    cities: {
      Bangkok: ['Bangkok City'],
      Phuket: ['Phuket Town', 'Patong'],
      Krabi: ['Ao Nang', 'Krabi Town'],
      Pattaya: ['Pattaya Beach'],
      'Chiang Mai': ['Chiang Mai City'],
    }
  },
  Singapore: {
    states: ['Central Region', 'East Region'],
    cities: {}
  },
  Malaysia: {
    states: ['Selangor', 'Penang', 'Sabah'],
    cities: {
      Selangor: ['Kuala Lumpur', 'Petaling Jaya'],
      Penang: ['George Town'],
    }
  },
  UAE: {
    states: ['Dubai', 'Abu Dhabi', 'Sharjah'],
    cities: {
      Dubai: ['Dubai Marina', 'Deira'],
      'Abu Dhabi': ['Yas Island'],
    }
  }
};

const ROOM_AMENITIES_LIST = [
  'Wifi', 'AC', 'TV', 'Mini Bar', 'Balcony', 'Jacuzzi', 'Safe', 
  'Room Service', 'Coffee Maker', 'Dining Area', 'Kitchenette'
];

export default function AdminDashboard() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<TabType>('hotels');
  const mainContentRef = useRef<HTMLDivElement | null>(null);

  // Core data states
  const [enquiries, setEnquiries] = useState<Enquiry[]>([]);
  const [enquiryFromDate, setEnquiryFromDate] = useState('');
  const [enquiryToDate, setEnquiryToDate] = useState('');
  const [groupTourEnquiries, setGroupTourEnquiries] = useState<GroupTourEnquiry[]>([]);

  // Filtered customer enquiries based on selected date range
  const filteredEnquiries = useMemo(() => {
    return enquiries.filter((enq) => {
      if (!enquiryFromDate && !enquiryToDate) return true;
      if (!enq.created_at) return false;
      const d = new Date(enq.created_at);
      if (isNaN(d.getTime())) return false;
      const year = d.getFullYear();
      const month = String(d.getMonth() + 1).padStart(2, '0');
      const day = String(d.getDate()).padStart(2, '0');
      const enqDateStr = `${year}-${month}-${day}`;

      if (enquiryFromDate && enqDateStr < enquiryFromDate) {
        return false;
      }
      if (enquiryToDate && enqDateStr > enquiryToDate) {
        return false;
      }
      return true;
    });
  }, [enquiries, enquiryFromDate, enquiryToDate]);
  const [destinations, setDestinations] = useState<Destination[]>([]);
  const [hotels, setHotels] = useState<Hotel[]>([]);
  const [facilities, setFacilities] = useState<Facility[]>([]);
  const [packagesList, setPackagesList] = useState<any[]>([]);

  // Facilities admin states
  const [isCreatingFacility, setIsCreatingFacility] = useState(false);
  const [editingFacilityId, setEditingFacilityId] = useState<number | null>(null);
  const [facilityForm, setFacilityForm] = useState<Partial<Facility>>({
    name: '',
    icon: 'wifi',
    description: ''
  });

  // Selection states
  const [selectedDestId, setSelectedDestId] = useState('');
  const [selectedDest, setSelectedDest] = useState<Destination | null>(null);

  const [selectedHotelId, setSelectedHotelId] = useState('');
  const [selectedHotel, setSelectedHotel] = useState<Hotel | null>(null);

  // Packages admin states
  const [isCreatingPackage, setIsCreatingPackage] = useState(false);
  const [selectedPackageId, setSelectedPackageId] = useState('');
  const [selectedPackage, setSelectedPackage] = useState<any>(null);
  const [packageSearchQuery, setPackageSearchQuery] = useState('');

  // Creation modes
  const [isCreatingDest, setIsCreatingDest] = useState(false);
  const [isCreatingHotel, setIsCreatingHotel] = useState(false);

  // Dynamic hierarchical location state (Country > State > City)
  const [countriesData, setCountriesData] = useState<Record<string, { states: string[]; cities: Record<string, string[]> }>>(DEFAULT_COUNTRIES_DATA);

  // Location Modal State
  const [locationModal, setLocationModal] = useState<{
    type: 'country' | 'state' | 'city';
    target: 'hotel' | 'dest';
    parentCountry: string;
    parentState: string;
  } | null>(null);
  const [newLocationInput, setNewLocationInput] = useState('');
  const [locationError, setLocationError] = useState('');

  // Restore editor view state and custom locations from storage on mount (client-side only)
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const savedTab = sessionStorage.getItem('admin_active_tab');
      const savedDestId = sessionStorage.getItem('admin_selected_dest_id');
      const savedHotelId = sessionStorage.getItem('admin_selected_hotel_id');
      const savedCreatingDest = sessionStorage.getItem('admin_is_creating_dest');
      const savedCreatingHotel = sessionStorage.getItem('admin_is_creating_hotel');

      if (savedTab) setActiveTab(savedTab as TabType);
      if (savedDestId) setSelectedDestId(savedDestId);
      if (savedHotelId) setSelectedHotelId(savedHotelId);
      if (savedCreatingDest) setIsCreatingDest(savedCreatingDest === 'true');
      if (savedCreatingHotel) setIsCreatingHotel(savedCreatingHotel === 'true');

      try {
        const savedLocs = localStorage.getItem('dyna_admin_locations');
        if (savedLocs) {
          const parsed = JSON.parse(savedLocs);
          if (parsed && typeof parsed === 'object') {
            setCountriesData(prev => {
              const merged = { ...prev };
              Object.keys(parsed).forEach(country => {
                if (!merged[country]) {
                  merged[country] = parsed[country];
                } else {
                  const stateSet = new Set([...(merged[country].states || []), ...(parsed[country].states || [])]);
                  merged[country].states = Array.from(stateSet);
                  merged[country].cities = {
                    ...(merged[country].cities || {}),
                    ...(parsed[country].cities || {})
                  };
                  if (parsed[country].cities) {
                    Object.keys(parsed[country].cities).forEach(st => {
                      const citySet = new Set([
                        ...(merged[country].cities[st] || []),
                        ...(parsed[country].cities[st] || [])
                      ]);
                      merged[country].cities[st] = Array.from(citySet);
                    });
                  }
                }
              });
              return merged;
            });
          }
        }
      } catch (e) {
        console.warn('Error reading saved locations:', e);
      }
    }
  }, []);

  // Sync editor view state to sessionStorage whenever it changes
  useEffect(() => {
    if (typeof window !== 'undefined') {
      sessionStorage.setItem('admin_active_tab', activeTab);
      sessionStorage.setItem('admin_selected_dest_id', selectedDestId);
      sessionStorage.setItem('admin_selected_hotel_id', selectedHotelId);
      sessionStorage.setItem('admin_is_creating_dest', String(isCreatingDest));
      sessionStorage.setItem('admin_is_creating_hotel', String(isCreatingHotel));
    }
  }, [activeTab, selectedDestId, selectedHotelId, isCreatingDest, isCreatingHotel]);

  useEffect(() => {
    mainContentRef.current?.scrollTo({ top: 0, behavior: 'auto' });
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, [activeTab]);

  // Creation form states
  const [newDest, setNewDest] = useState<Partial<Destination>>({
    id: '', name: '', type: 'domestic', parent_id: null, overview: '',
    show_packages: true, show_hotels: true, country: '', state: '', city: '',
    meta_title: '', meta_description: '', url_slug: '', canonical_url: '',
    og_title: '', og_description: '', og_image: '',
    gallery: [], top_attractions: [], related_tours: []
  });

  const [newHotel, setNewHotel] = useState<Partial<Hotel>>({
    id: '', name: '', destination_id: '', short_description: '', about: '',
    location: '', distance_from_attractions: '', category: '5-Star', price: 0,
    offer_label: '', featured: false, show_rooms: true, show_offer_label: true,
    show_price: true, order_no: null, status: 'Active', country: '', state: '',
    city: '', inclusions: '', exclusions: '', terms_conditions: '',
    meta_title: '', meta_description: '', url_slug: '', canonical_url: '',
    og_title: '', og_description: '', og_image: '',
    gallery: [], facilities: [], related_hotels: [], rooms: [], video_url: ''
  });

  // Room Builder state
  const [isRoomModalOpen, setIsRoomModalOpen] = useState(false);
  const [editingRoomIndex, setEditingRoomIndex] = useState<number | null>(null); // null means adding a new room
  const [roomForm, setRoomForm] = useState<Partial<Room>>({
    type: '', size: '', view: '', bed_type: '', breakfast: 'Included',
    occupancy: '2 Adults', image: '', description: '', images: [], amenities: [], price: 0, show_price: true, video_url: ''
  });

  // Temporary Image URLs inputs
  const [tempRoomImageUrl, setTempRoomImageUrl] = useState('');

  // Related items search queries
  const [tourSearchQuery, setTourSearchQuery] = useState('');
  const [hotelSearchQuery, setHotelSearchQuery] = useState('');

  // Status states
  const [loading, setLoading] = useState(true);
  const [saveStatus, setSaveStatus] = useState<string | null>(null);

  // Sidebar Layout States
  const [isHotelsMenuOpen, setIsHotelsMenuOpen] = useState(true);
  const [isDestinationsMenuOpen, setIsDestinationsMenuOpen] = useState(true);
  const [isPackagesMenuOpen, setIsPackagesMenuOpen] = useState(true);
  const [isGroupToursMenuOpen, setIsGroupToursMenuOpen] = useState(true);
  const [isCruiseMenuOpen, setIsCruiseMenuOpen] = useState(true);
  const [isVisasMenuOpen, setIsVisasMenuOpen] = useState(true);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // Hotels List Management Table Filters
  const [hotelSearch, setHotelSearch] = useState('');
  const [hotelLocationFilter, setHotelLocationFilter] = useState('');
  const [hotelCategoryFilter, setHotelCategoryFilter] = useState('');
  const [hotelStatusFilter, setHotelStatusFilter] = useState('');

  // Destinations List Management Table Filters
  const [destSearch, setDestSearch] = useState('');
  const [destTypeFilter, setDestTypeFilter] = useState('');

  // Direct delete handlers for tables
  const handleDeleteHotelDirect = async (hotelId: string, hotelName: string) => {
    if (!confirm(`Are you absolutely sure you want to delete the hotel "${hotelName}"?`)) return;
    setSaveStatus('Deleting hotel...');
    try {
      const hotelObj = hotels.find(h => h.id === hotelId);
      await api.deleteHotel(hotelId, hotelObj?.url_slug, hotelName);
      setSaveStatus('✓ Hotel deleted successfully!');
      if (selectedHotelId === hotelId) {
        setSelectedHotelId('');
        setSelectedHotel(null);
      }
      refreshData();
      setTimeout(() => setSaveStatus(null), 3000);
    } catch (err) {
      console.error(err);
      setSaveStatus('❌ Failed to delete hotel.');
      setTimeout(() => setSaveStatus(null), 4000);
    }
  };

  const handleDeleteDestDirect = async (destId: string, destName: string, destSlug?: string | null) => {
    if (!confirm(`Are you absolutely sure you want to delete the destination "${destName}"? All associated hotels will be deleted.`)) return;
    setSaveStatus('Deleting destination...');

    // Optimistic removal from UI immediately
    setDestinations(prev => prev.filter(d => d.id !== destId && d.url_slug !== destId && (!destSlug || d.id !== destSlug)));
    if (selectedDestId === destId || selectedDestId === destSlug) {
      setSelectedDestId('');
      setSelectedDest(null);
    }

    try {
      await api.deleteDestination(destId, destSlug);
      setSaveStatus('✓ Destination deleted successfully!');
      refreshData();
      setTimeout(() => setSaveStatus(null), 3000);
    } catch (err: any) {
      console.error(err);
      setSaveStatus(`❌ ${err?.message || 'Failed to delete destination.'}`);
      refreshData();
      setTimeout(() => setSaveStatus(null), 4000);
    }
  };

  // Image helpers for Featured/Banner/Gallery layouts
  const getBannerImage = (galleryList: (string | GalleryImage)[] | null | undefined) => {
    if (!galleryList) return '';
    const banner = galleryList.find(img => typeof img !== 'string' && img.section === 'banner');
    if (banner && typeof banner !== 'string') return getImageUrl(banner.url);
    return '';
  };

  const getFeaturedImage = (galleryList: (string | GalleryImage)[] | null | undefined) => {
    if (!galleryList) return '';
    const feat = galleryList.find(img => typeof img !== 'string' && img.section === 'featured');
    if (feat && typeof feat !== 'string') return getImageUrl(feat.url);
    return '';
  };

  const getGalleryImagesOnly = (galleryList: (string | GalleryImage)[] | null | undefined) => {
    if (!galleryList) return [];
    return galleryList.filter(img => {
      if (typeof img === 'string') return true;
      return img.section !== 'banner' && img.section !== 'featured';
    });
  };

  const updateImageInSection = (
    galleryList: (string | GalleryImage)[] | null | undefined, 
    newUrl: string, 
    section: 'banner' | 'featured' | 'gallery' | 'other'
  ) => {
    const currentList: GalleryImage[] = (galleryList || []).map(img => {
      if (typeof img === 'string') return { url: img, section: 'gallery' };
      return { url: img.url || '', section: img.section || 'gallery' };
    });

    if (section === 'banner' || section === 'featured') {
      const idx = currentList.findIndex(img => img.section === section);
      if (idx !== -1) {
        if (newUrl) {
          currentList[idx].url = newUrl;
        } else {
          currentList.splice(idx, 1);
        }
      } else if (newUrl) {
        currentList.push({ url: newUrl, section });
      }
    }
    return currentList;
  };

  const handleFeaturedImageUpdate = (url: string) => {
    const currentGallery = isCreatingHotel ? newHotel.gallery : selectedHotel?.gallery;
    const updated = updateImageInSection(currentGallery, url, 'featured');
    if (isCreatingHotel) {
      setNewHotel(prev => ({ ...prev, gallery: updated }));
    } else {
      setSelectedHotel(prev => prev ? { ...prev, gallery: updated } : null);
    }
  };

  const handleBannerImageUpdate = (url: string) => {
    if (activeTab === 'destinations') {
      if (isCreatingDest) {
        setNewDest(prev => ({ ...prev, banner_image: url }));
      } else {
        setSelectedDest(prev => prev ? { ...prev, banner_image: url } : null);
      }
      return;
    }
    const currentGallery = isCreatingHotel ? newHotel.gallery : selectedHotel?.gallery;
    const updated = updateImageInSection(currentGallery, url, 'banner');
    if (isCreatingHotel) {
      setNewHotel(prev => ({ ...prev, gallery: updated, banner_image: url }));
    } else {
      setSelectedHotel(prev => prev ? { ...prev, gallery: updated, banner_image: url } : null);
    }
  };

  const handleAddGalleryImage = (url: string) => {
    if (activeTab === 'destinations') {
      const currentGallery = isCreatingDest ? newDest.gallery : selectedDest?.gallery;
      const currentList: GalleryImage[] = (currentGallery || []).map(img => {
        if (typeof img === 'string') return { url: img, section: 'gallery' };
        return { url: img.url || '', section: img.section || 'gallery' };
      });
      if (url) {
        currentList.push({ url, section: 'gallery' });
      }
      if (isCreatingDest) {
        setNewDest(prev => ({ ...prev, gallery: currentList }));
      } else {
        setSelectedDest(prev => prev ? { ...prev, gallery: currentList } : null);
      }
      return;
    }
    const currentGallery = isCreatingHotel ? newHotel.gallery : selectedHotel?.gallery;
    const currentList: GalleryImage[] = (currentGallery || []).map(img => {
      if (typeof img === 'string') return { url: img, section: 'gallery' };
      return { url: img.url || '', section: img.section || 'gallery' };
    });
    if (url) {
      currentList.push({ url, section: 'gallery' });
    }
    if (isCreatingHotel) {
      setNewHotel(prev => ({ ...prev, gallery: currentList }));
    } else {
      setSelectedHotel(prev => prev ? { ...prev, gallery: currentList } : null);
    }
  };

  const handleRemoveGalleryImage = (url: string) => {
    if (activeTab === 'destinations') {
      const currentGallery = isCreatingDest ? newDest.gallery : selectedDest?.gallery;
      const updated = (currentGallery || []).filter(img => {
        const imgUrl = typeof img === 'string' ? img : img.url;
        return imgUrl !== url;
      }).map(img => {
        if (typeof img === 'string') return { url: img, section: 'gallery' as const };
        return img;
      });
      if (isCreatingDest) {
        setNewDest(prev => ({ ...prev, gallery: updated }));
      } else {
        setSelectedDest(prev => prev ? { ...prev, gallery: updated } : null);
      }
      return;
    }
    const currentGallery = isCreatingHotel ? newHotel.gallery : selectedHotel?.gallery;
    const updated = (currentGallery || []).filter(img => {
      const imgUrl = typeof img === 'string' ? img : img.url;
      return imgUrl !== url;
    }).map(img => {
      if (typeof img === 'string') return { url: img, section: 'gallery' as const };
      return img;
    });
    if (isCreatingHotel) {
      setNewHotel(prev => ({ ...prev, gallery: updated }));
    } else {
      setSelectedHotel(prev => prev ? { ...prev, gallery: updated } : null);
    }
  };

  const handleLocalImageUploadForSection = async (e: React.ChangeEvent<HTMLInputElement>, section: 'banner' | 'featured' | 'gallery') => {
    const file = e.target.files?.[0];
    if (!file) return;

    const allowedTypes = ['image/png', 'image/jpeg', 'image/jpg', 'image/webp', 'image/svg+xml'];
    if (!allowedTypes.includes(file.type.toLowerCase())) {
      alert(`Invalid image format! Supported formats: PNG, JPG, WEBP, SVG.`);
      e.target.value = '';
      return;
    }
    const maxSizeMB = 1;
    if (file.size > maxSizeMB * 1024 * 1024) {
      const fileSizeMB = (file.size / (1024 * 1024)).toFixed(2);
      alert(`Image file size (${fileSizeMB} MB) exceeds maximum limit of ${maxSizeMB} MB.`);
      e.target.value = '';
      return;
    }

    try {
      setSaveStatus('Uploading image file...');
      const uploaded = await api.uploadImage(file);
      const imageUrl = uploaded.url;
      if (section === 'banner') handleBannerImageUpdate(imageUrl);
      else if (section === 'featured') handleFeaturedImageUpdate(imageUrl);
      else handleAddGalleryImage(imageUrl);
      setSaveStatus('✓ Image uploaded successfully!');
      setTimeout(() => setSaveStatus(null), 3000);
    } catch (err: any) {
      console.error(err);
      alert(err?.message || 'Failed to upload image file.');
      setSaveStatus(null);
    } finally {
      e.target.value = '';
    }
  };

  // Load all initial admin data
  useEffect(() => {
    if (!api.isAuthenticated()) {
      router.push('/admin/login');
      return;
    }

    setLoading(true);
    refreshData();
  }, [router]);

  useEffect(() => {
    const handlePackageChange = () => refreshData();
    const handleHotelChange = () => refreshData();
    window.addEventListener('dyna:packages-changed', handlePackageChange);
    window.addEventListener('dyna:hotels-changed', handleHotelChange);
    return () => {
      window.removeEventListener('dyna:packages-changed', handlePackageChange);
      window.removeEventListener('dyna:hotels-changed', handleHotelChange);
    };
  }, []);

  const refreshData = () => {
    Promise.all([
      api.getEnquiries(),
      api.getDestinations({ status: 'all' }),
      api.getHotels({ status: 'all' }),
      api.getFacilities(),
      groupToursApi.getEnquiries().catch(() => []),
      getPackages({ status: 'all' }).catch(() => [])
    ]).then(([enqData, destData, hotelData, facData, gtEnqData, pkgData]) => {
      setEnquiries(enqData);
      setDestinations(destData);
      setHotels(hotelData);
      setFacilities(facData);
      setGroupTourEnquiries(gtEnqData || []);
      setPackagesList(Array.isArray(pkgData) && pkgData.length > 0 ? pkgData : toursData);

      // Dynamically sync any custom countries/states/cities from database into countriesData
      setCountriesData(prev => {
        const next = { ...prev };
        let hasChanges = false;
        const mergeItem = (country?: string | null, state?: string | null, city?: string | null) => {
          if (!country || !country.trim()) return;
          const c = country.trim();
          if (!next[c]) {
            next[c] = { states: [], cities: {} };
            hasChanges = true;
          }
          if (state && state.trim()) {
            const s = state.trim();
            if (!next[c].states.includes(s)) {
              next[c].states.push(s);
              hasChanges = true;
            }
            if (!next[c].cities) next[c].cities = {};
            if (!next[c].cities[s]) {
              next[c].cities[s] = [];
              hasChanges = true;
            }
            if (city && city.trim()) {
              const ct = city.trim();
              if (!next[c].cities[s].includes(ct)) {
                next[c].cities[s].push(ct);
                hasChanges = true;
              }
            }
          }
        };

        (destData || []).forEach(d => mergeItem(d.country, d.state, d.city));
        (hotelData || []).forEach(h => mergeItem(h.country, h.state, h.city));

        if (hasChanges && typeof window !== 'undefined') {
          try {
            localStorage.setItem('dyna_admin_locations', JSON.stringify(next));
          } catch (_) {}
        }

        return next;
      });

      const nextHotelOrder = (hotelData && hotelData.length > 0)
        ? Math.max(0, ...hotelData.map(h => Number(h.order_no) || 0)) + 1
        : 1;
      setNewHotel(prev => ({
        ...prev,
        order_no: (prev.order_no && prev.order_no > 1) ? prev.order_no : nextHotelOrder
      }));

      const nextDestOrder = (destData && destData.length > 0)
        ? Math.max(0, ...destData.map(d => Number(d.order_no) || 0)) + 1
        : 1;
      setNewDest(prev => ({
        ...prev,
        order_no: (prev.order_no && prev.order_no > 1) ? prev.order_no : nextDestOrder
      }));

      // Restore selections if valid, otherwise keep empty
      if (selectedDestId) {
        const found = destData.find(d => d.id === selectedDestId);
        if (!found) {
          setSelectedDestId('');
          setSelectedDest(null);
        }
      }
      if (selectedHotelId) {
        const found = hotelData.find(h => h.id === selectedHotelId);
        if (!found) {
          setSelectedHotelId('');
          setSelectedHotel(null);
        }
      }
    }).catch(err => {
      console.error('Failed to load admin dashboard data', err);
    }).finally(() => {
      setLoading(false);
    });
  };

  // Helper to compute next sequential order_no
  const getNextHotelOrder = (list = hotels) => {
    if (!list || list.length === 0) return 1;
    return Math.max(0, ...list.map(h => Number(h.order_no) || 0)) + 1;
  };

  const getNextDestOrder = (list = destinations) => {
    if (!list || list.length === 0) return 1;
    return Math.max(0, ...list.map(d => Number(d.order_no) || 0)) + 1;
  };

  const getEnquiryPageUrl = (enq: Enquiry) => {
    if (enq.page_url && enq.page_url.trim()) {
      return enq.page_url;
    }
    const type = (enq.type || '').toLowerCase();
    const target = (enq.target_id || '').trim();

    if (type === 'package') {
      if (target && target !== 'package_service') {
        const slug = target.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
        return `/tour-packages/${slug}`;
      }
      return '/holidays';
    }
    if (type === 'hotel') {
      if (target && target !== 'hotel_service') {
        const found = hotels.find(h => String(h.id) === target || h.name?.toLowerCase() === target.toLowerCase());
        if (found) return `/hotels/${found.id}`;
        return `/hotels/${target}`;
      }
      return '/hotels';
    }
    if (type === 'destination') {
      if (target && target !== 'destination_service') {
        const found = destinations.find(d => String(d.id) === target || d.url_slug === target || d.name?.toLowerCase() === target.toLowerCase());
        if (found) return `/destinations/${found.url_slug || found.id}`;
        return `/destinations/${target}`;
      }
      return '/destinations';
    }
    if (type === 'cruise') {
      if (target && target !== 'general-cruise-enquiry' && target !== 'cruise_service') {
        return `/cruise/${target}`;
      }
      return '/cruise';
    }
    if (type === 'visa') {
      if (target && target !== 'visa_service') {
        return `/visa/${target.toLowerCase()}`;
      }
      return '/visa';
    }
    if (type === 'flight') {
      return '/flights';
    }
    if (type === 'group' || type === 'group_tour') {
      if (target && target !== 'group_service') {
        return `/group-tours/${target}`;
      }
      return '/group-tours';
    }
    return target ? `/${target}` : '/';
  };

  const downloadCustomerEnquiriesCSV = () => {
    if (!filteredEnquiries || filteredEnquiries.length === 0) return;

    const headers = [
      'ID',
      'Date & Time',
      'Type',
      'Page URL',
      'Customer Name',
      'Email',
      'Phone',
      'Travel Date / Check-In',
      'Check-Out / Return Date',
      'Adults / People',
      'Children',
      'Children Ages',
      'Specific Details',
      'Message'
    ];

    const escapeCSV = (val: any) => {
      if (val === null || val === undefined) return '""';
      const str = String(val).replace(/"/g, '""');
      return `"${str}"`;
    };

    const rows = filteredEnquiries.map((enq) => {
      const pageUrl = getEnquiryPageUrl(enq);
      const dateTime = enq.created_at
        ? `${new Date(enq.created_at).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })} ${new Date(enq.created_at).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true })}`
        : '';

      let specificDetails = '';
      if (enq.type === 'flight') {
        specificDetails = `Route: ${enq.from || ''} -> ${enq.to || ''} | Trip: ${enq.trip_type || ''} | Class: ${enq.cabin_class || ''} | Airline: ${enq.preferred_airline || ''}`;
      } else if (enq.type === 'hotel') {
        specificDetails = `In: ${enq.check_in || ''} | Out: ${enq.check_out || ''}`;
      }

      return [
        escapeCSV(enq.id),
        escapeCSV(dateTime),
        escapeCSV(enq.type?.toUpperCase() || ''),
        escapeCSV(pageUrl),
        escapeCSV(enq.name),
        escapeCSV(enq.email),
        escapeCSV(enq.phone),
        escapeCSV(enq.travel_date || enq.check_in || enq.departure_date || ''),
        escapeCSV(enq.check_out || enq.return_date || ''),
        escapeCSV(enq.num_people || enq.num_adults || ''),
        escapeCSV(enq.num_children || ''),
        escapeCSV(enq.children_ages || ''),
        escapeCSV(specificDetails),
        escapeCSV(enq.message || ''),
      ].join(',');
    });

    const csvContent = '\uFEFF' + [headers.map(escapeCSV).join(','), ...rows].join('\r\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    const dateStr = new Date().toISOString().split('T')[0];
    let downloadFileName = `customer_enquiries_${dateStr}.csv`;
    if (enquiryFromDate && enquiryToDate) {
      downloadFileName = `customer_enquiries_${enquiryFromDate}_to_${enquiryToDate}.csv`;
    } else if (enquiryFromDate) {
      downloadFileName = `customer_enquiries_from_${enquiryFromDate}.csv`;
    } else if (enquiryToDate) {
      downloadFileName = `customer_enquiries_to_${enquiryToDate}.csv`;
    }
    link.setAttribute('download', downloadFileName);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  // Auto-populate default order_no for new hotel if empty or upon data load
  useEffect(() => {
    if (isCreatingHotel && hotels.length > 0) {
      const nextOrder = getNextHotelOrder(hotels);
      setNewHotel(prev => {
        if (prev.order_no === null || prev.order_no === undefined || (prev.order_no === 1 && nextOrder > 1 && !prev.id && !prev.name)) {
          return { ...prev, order_no: nextOrder };
        }
        return prev;
      });
    }
  }, [isCreatingHotel, hotels]);

  // Auto-populate default order_no for new destination if empty or upon data load
  useEffect(() => {
    if (isCreatingDest && destinations.length > 0) {
      const nextOrder = getNextDestOrder(destinations);
      setNewDest(prev => {
        if (prev.order_no === null || prev.order_no === undefined || (prev.order_no === 1 && nextOrder > 1 && !prev.id && !prev.name)) {
          return { ...prev, order_no: nextOrder };
        }
        return prev;
      });
    }
  }, [isCreatingDest, destinations]);

  // Fetch full single destination details when ID changes
  useEffect(() => {
    if (!selectedDestId || isCreatingDest || !api.isAuthenticated()) return;
    api.getDestination(selectedDestId)
      .then(data => {
        setSelectedDest(data);
      })
      .catch(err => console.error(err));
  }, [selectedDestId, isCreatingDest]);

  // Fetch full single hotel details when ID changes
  useEffect(() => {
    if (!selectedHotelId || isCreatingHotel || !api.isAuthenticated()) return;
    api.getHotel(selectedHotelId, { status: 'all' })
      .then(data => {
        setSelectedHotel(data);
      })
      .catch(err => console.error(err));
  }, [selectedHotelId, isCreatingHotel]);

  // Logout Handler
  const handleLogout = async () => {
    setLoading(true);
    await api.logout();
    router.push('/admin/login');
  };

  // ----------------------------------------------------
  // LOCATION MANAGEMENT (Country > State > City)
  // ----------------------------------------------------
  const openLocationModal = (type: 'country' | 'state' | 'city', target: 'hotel' | 'dest') => {
    setLocationError('');
    setNewLocationInput('');

    const activeObj = target === 'hotel' 
      ? (isCreatingHotel ? newHotel : selectedHotel) 
      : (isCreatingDest ? newDest : selectedDest);
    
    const currentCountry = activeObj?.country || '';
    const currentState = activeObj?.state || '';

    if (type === 'state' && !currentCountry) {
      alert('Please select or add a Country first before adding a State.');
      return;
    }
    if (type === 'city' && !currentCountry) {
      alert('Please select or add a Country and State first before adding a City.');
      return;
    }

    setLocationModal({
      type,
      target,
      parentCountry: currentCountry,
      parentState: currentState,
    });
  };

  const handleSaveNewLocation = () => {
    if (!locationModal) return;
    const value = newLocationInput.trim();
    if (!value) {
      setLocationError(`Please enter a valid ${locationModal.type} name.`);
      return;
    }

    const { type, target, parentCountry, parentState } = locationModal;

    setCountriesData(prev => {
      const next: Record<string, { states: string[]; cities: Record<string, string[]> }> = { ...prev };

      if (type === 'country') {
        if (!next[value]) {
          next[value] = { states: [], cities: {} };
        }
      } else if (type === 'state') {
        if (!next[parentCountry]) {
          next[parentCountry] = { states: [], cities: {} };
        }
        if (!next[parentCountry].states) {
          next[parentCountry].states = [];
        }
        if (!next[parentCountry].states.includes(value)) {
          next[parentCountry].states = [...next[parentCountry].states, value];
        }
        if (!next[parentCountry].cities) {
          next[parentCountry].cities = {};
        }
        if (!next[parentCountry].cities[value]) {
          next[parentCountry].cities[value] = [];
        }
      } else if (type === 'city') {
        if (!next[parentCountry]) {
          next[parentCountry] = { states: [], cities: {} };
        }
        const stateKey = parentState || (next[parentCountry].states && next[parentCountry].states[0]) || 'General';
        if (!next[parentCountry].states.includes(stateKey)) {
          next[parentCountry].states = [...next[parentCountry].states, stateKey];
        }
        if (!next[parentCountry].cities) {
          next[parentCountry].cities = {};
        }
        if (!next[parentCountry].cities[stateKey]) {
          next[parentCountry].cities[stateKey] = [];
        }
        if (!next[parentCountry].cities[stateKey].includes(value)) {
          next[parentCountry].cities[stateKey] = [...next[parentCountry].cities[stateKey], value];
        }
      }

      try {
        localStorage.setItem('dyna_admin_locations', JSON.stringify(next));
      } catch (err) {
        console.warn('Failed to save locations to localStorage:', err);
      }

      return next;
    });

    // Automatically set and select the newly created item in the active form
    if (target === 'hotel') {
      if (isCreatingHotel) {
        setNewHotel(prev => ({
          ...prev,
          ...(type === 'country' ? { country: value, state: '', city: '' } : {}),
          ...(type === 'state' ? { state: value, city: '' } : {}),
          ...(type === 'city' ? { city: value } : {}),
        }));
      } else if (selectedHotel) {
        setSelectedHotel(prev => prev ? ({
          ...prev,
          ...(type === 'country' ? { country: value, state: '', city: '' } : {}),
          ...(type === 'state' ? { state: value, city: '' } : {}),
          ...(type === 'city' ? { city: value } : {}),
        }) : null);
      }
    } else if (target === 'dest') {
      if (isCreatingDest) {
        setNewDest(prev => ({
          ...prev,
          ...(type === 'country' ? { country: value, state: '', city: '' } : {}),
          ...(type === 'state' ? { state: value, city: '' } : {}),
          ...(type === 'city' ? { city: value } : {}),
        }));
      } else if (selectedDest) {
        setSelectedDest(prev => prev ? ({
          ...prev,
          ...(type === 'country' ? { country: value, state: '', city: '' } : {}),
          ...(type === 'state' ? { state: value, city: '' } : {}),
          ...(type === 'city' ? { city: value } : {}),
        }) : null);
      }
    }

    setLocationModal(null);
    setNewLocationInput('');
    setLocationError('');
  };

  // ----------------------------------------------------
  // DESTINATIONS MANAGEMENT
  // ----------------------------------------------------
  const handleDestTextChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;

    // Check for Add New triggers from select options
    if (name === 'country' && value === '__ADD_NEW_COUNTRY__') {
      openLocationModal('country', 'dest');
      return;
    }
    if (name === 'state' && value === '__ADD_NEW_STATE__') {
      openLocationModal('state', 'dest');
      return;
    }
    if (name === 'city' && value === '__ADD_NEW_CITY__') {
      openLocationModal('city', 'dest');
      return;
    }

    const parsedValue = name === 'order_no' ? (value === '' ? null : Math.max(0, Number(value))) : value;

    if (isCreatingDest) {
      setNewDest(prev => {
        const updated: any = { ...prev, [name]: parsedValue };
        if (name === 'country') {
          updated.state = '';
          updated.city = '';
        }
        if (name === 'state') {
          updated.city = '';
        }
        if (name === 'name') {
          const slug = value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
          const prevAutoSlug = (prev.name || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
          if (!prev.id || prev.id === prevAutoSlug) {
            updated.id = slug;
          }
          if (!prev.url_slug || prev.url_slug === prevAutoSlug) {
            updated.url_slug = slug;
          }
        }
        if (name === 'id') {
          if (!prev.url_slug || prev.url_slug === prev.id) {
            updated.url_slug = value;
          }
        }
        if (name === 'url_slug') {
          if (!prev.id || prev.id === prev.url_slug) {
            updated.id = value;
          }
        }
        return updated;
      });
    } else if (selectedDest) {
      setSelectedDest(prev => {
        if (!prev) return null;
        const updated: any = { ...prev, [name]: parsedValue };
        if (name === 'country') {
          updated.state = '';
          updated.city = '';
        }
        if (name === 'state') {
          updated.city = '';
        }
        return updated;
      });
    }
  };

  const handleDestToggle = (field: 'show_packages' | 'show_hotels' | 'show_on_home') => {
    if (isCreatingDest) {
      setNewDest(prev => ({ ...prev, [field]: !prev[field] }));
    } else if (selectedDest) {
      const currentVal = selectedDest[field] !== false && (selectedDest[field] as any) !== 0 && (selectedDest[field] as any) !== '0';
      setSelectedDest(prev => prev ? { ...prev, [field]: !currentVal } : null);
    }
  };

  const handleDestRelatedTourToggle = (tourId: string) => {
    if (isCreatingDest) {
      const current = newDest.related_tours || [];
      const updated = current.includes(tourId) 
        ? current.filter(id => id !== tourId) 
        : [...current, tourId];
      setNewDest(prev => ({ ...prev, related_tours: updated }));
    } else if (selectedDest) {
      const current = selectedDest.related_tours || [];
      const updated = current.includes(tourId) 
        ? current.filter(id => id !== tourId) 
        : [...current, tourId];
      setSelectedDest(prev => prev ? { ...prev, related_tours: updated } : null);
    }
  };

  const handleDestRelatedHotelToggle = (hotelId: string) => {
    if (isCreatingDest) {
      const current = newDest.related_hotels || [];
      const updated = current.includes(hotelId) 
        ? current.filter(id => id !== hotelId) 
        : [...current, hotelId];
      setNewDest(prev => ({ ...prev, related_hotels: updated }));
    } else if (selectedDest) {
      const current = selectedDest.related_hotels || [];
      const updated = current.includes(hotelId) 
        ? current.filter(id => id !== hotelId) 
        : [...current, hotelId];
      setSelectedDest(prev => prev ? { ...prev, related_hotels: updated } : null);
    }
  };

  const handleAddAttraction = () => {
    const newAtt = { name: '', fee: '', timings: '', highlights: '', note: '' };
    if (isCreatingDest) {
      setNewDest(prev => ({
        ...prev,
        top_attractions: [...(prev.top_attractions || []), newAtt]
      }));
    } else if (selectedDest) {
      setSelectedDest(prev => prev ? ({
        ...prev,
        top_attractions: [...(prev.top_attractions || []), newAtt]
      }) : null);
    }
  };

  const handleUpdateAttraction = (index: number, field: string, value: string) => {
    if (isCreatingDest) {
      setNewDest(prev => {
        const list = [...(prev.top_attractions || [])];
        list[index] = { ...list[index], [field]: value };
        return { ...prev, top_attractions: list };
      });
    } else if (selectedDest) {
      setSelectedDest(prev => {
        if (!prev) return null;
        const list = [...(prev.top_attractions || [])];
        list[index] = { ...list[index], [field]: value };
        return { ...prev, top_attractions: list };
      });
    }
  };

  const handleDeleteAttraction = (index: number) => {
    if (isCreatingDest) {
      setNewDest(prev => {
        const list = (prev.top_attractions || []).filter((_, i) => i !== index);
        return { ...prev, top_attractions: list };
      });
    } else if (selectedDest) {
      setSelectedDest(prev => {
        if (!prev) return null;
        const list = (prev.top_attractions || []).filter((_, i) => i !== index);
        return { ...prev, top_attractions: list };
      });
    }
  };

  const saveDestinationSettings = async () => {
    const dataToSave = isCreatingDest ? newDest : selectedDest;
    if (!dataToSave || (!isCreatingDest && !selectedDestId)) return;

    setSaveStatus('Saving destination details...');
    try {
      if (isCreatingDest) {
        const destName = (dataToSave.name || '').trim();
        const destId = (dataToSave.id || dataToSave.url_slug || destName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')).trim();
        const destSlug = (dataToSave.url_slug || dataToSave.id || destName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')).trim();

        if (!destName) {
          alert('Destination Name is required!');
          setSaveStatus(null);
          return;
        }
        if (!destId) {
          alert('Destination ID / Slug is required!');
          setSaveStatus(null);
          return;
        }

        const payloadToCreate = {
          ...dataToSave,
          id: destId,
          url_slug: destSlug,
          name: destName,
          parent_id: dataToSave.parent_id ? dataToSave.parent_id : null,
          overview: dataToSave.overview || '',
          type: dataToSave.type || 'domestic',
        };
        const response = await api.createDestination(payloadToCreate);
        setSaveStatus('✓ Destination created successfully!');
        setIsCreatingDest(false);
        setSelectedDestId(response.destination.id);
        refreshData();
      } else {
        const response = await api.updateDestination(selectedDestId, {
          name: dataToSave.name,
          overview: dataToSave.overview,
          how_to_reach: dataToSave.how_to_reach,
          best_time_to_visit: dataToSave.best_time_to_visit,
          show_packages: dataToSave.show_packages,
          show_hotels: dataToSave.show_hotels,
          banner_image: dataToSave.banner_image,
          banner_heading: dataToSave.banner_heading,
          banner_tagline: dataToSave.banner_tagline,
          gallery: dataToSave.gallery,
          top_attractions: dataToSave.top_attractions,
          meta_title: dataToSave.meta_title,
          meta_description: dataToSave.meta_description,
          url_slug: dataToSave.url_slug,
          canonical_url: dataToSave.canonical_url,
          og_title: dataToSave.og_title,
          og_description: dataToSave.og_description,
          og_image: dataToSave.og_image,
          country: dataToSave.country,
          state: dataToSave.state,
          city: dataToSave.city,
          parent_id: dataToSave.parent_id ? dataToSave.parent_id : null,
          related_tours: dataToSave.related_tours,
          related_hotels: dataToSave.related_hotels,
          order_no: dataToSave.order_no,
          status: dataToSave.status,
        });
        setSaveStatus('✓ Destination updated successfully!');
        setDestinations(prev => prev.map(d => d.id === selectedDestId ? response.destination : d));
      }
      setTimeout(() => setSaveStatus(null), 3000);
    } catch (err: any) {
      console.error(err);
      const errMsg = err?.message || 'Failed to save destination.';
      setSaveStatus(`❌ ${errMsg}`);
      setTimeout(() => setSaveStatus(null), 4000);
    }
  };

  const deleteDestination = async () => {
    if (!selectedDestId) return;
    const destName = selectedDest?.name || 'this destination';
    const destSlug = selectedDest?.url_slug || null;
    const idToDelete = selectedDestId;

    if (!confirm(`Are you absolutely sure you want to delete the destination "${destName}"? All associated hotels will be deleted.`)) return;

    setSaveStatus('Deleting destination...');

    // Optimistic removal from UI immediately
    setDestinations(prev => prev.filter(d => d.id !== idToDelete && d.url_slug !== idToDelete && (!destSlug || d.id !== destSlug)));
    setSelectedDestId('');
    setSelectedDest(null);

    try {
      await api.deleteDestination(idToDelete, destSlug);
      setSaveStatus('✓ Destination deleted successfully!');
      refreshData();
      setTimeout(() => setSaveStatus(null), 3000);
    } catch (err: any) {
      console.error(err);
      setSaveStatus(`❌ ${err?.message || 'Failed to delete destination.'}`);
      refreshData();
      setTimeout(() => setSaveStatus(null), 4000);
    }
  };

  // ----------------------------------------------------
  // HOTELS MANAGEMENT
  // ----------------------------------------------------
  const handleHotelTextChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;

    // Check for Add New triggers from select options
    if (name === 'country' && value === '__ADD_NEW_COUNTRY__') {
      openLocationModal('country', 'hotel');
      return;
    }
    if (name === 'state' && value === '__ADD_NEW_STATE__') {
      openLocationModal('state', 'hotel');
      return;
    }
    if (name === 'city' && value === '__ADD_NEW_CITY__') {
      openLocationModal('city', 'hotel');
      return;
    }

    const isNum = name === 'price' || name === 'order_no';
    const parsedVal = isNum ? (value !== '' ? Math.max(0, Number(value)) : null) : value;

    if (isCreatingHotel) {
      setNewHotel(prev => {
        const updated: any = { ...prev, [name]: parsedVal };
        if (name === 'country') {
          updated.state = '';
          updated.city = '';
        }
        if (name === 'state') {
          updated.city = '';
        }
        if (name === 'name') {
          const slug = value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
          const prevAutoSlug = (prev.name || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
          if (!prev.id || prev.id === prevAutoSlug) {
            updated.id = slug;
          }
          if (!prev.url_slug || prev.url_slug === prevAutoSlug) {
            updated.url_slug = slug;
          }
        }
        if (name === 'id') {
          if (!prev.url_slug || prev.url_slug === prev.id) {
            updated.url_slug = value;
          }
        }
        if (name === 'url_slug') {
          if (!prev.id || prev.id === prev.url_slug) {
            updated.id = value;
          }
        }
        return updated;
      });
    } else if (selectedHotel) {
      setSelectedHotel(prev => {
        if (!prev) return null;
        const updated: any = { ...prev, [name]: parsedVal };
        if (name === 'country') {
          updated.state = '';
          updated.city = '';
        }
        if (name === 'state') {
          updated.city = '';
        }
        return updated;
      });
    }
  };

  const handleHotelToggle = (field: 'featured' | 'show_rooms' | 'show_offer_label' | 'show_price') => {
    if (isCreatingHotel) {
      setNewHotel(prev => ({ ...prev, [field]: prev[field] === undefined ? false : !prev[field] }));
    } else if (selectedHotel) {
      setSelectedHotel(prev => prev ? { ...prev, [field]: prev[field] === undefined ? false : !prev[field] } : null);
    }
  };

  const handleHotelRelatedToggle = (hotelId: string) => {
    if (isCreatingHotel) {
      const current = newHotel.related_hotels || [];
      const updated = current.includes(hotelId) 
        ? current.filter(id => id !== hotelId) 
        : [...current, hotelId];
      setNewHotel(prev => ({ ...prev, related_hotels: updated }));
    } else if (selectedHotel) {
      const current = selectedHotel.related_hotels || [];
      const updated = current.includes(hotelId) 
        ? current.filter(id => id !== hotelId) 
        : [...current, hotelId];
      setSelectedHotel(prev => prev ? { ...prev, related_hotels: updated } : null);
    }
  };

  // Tabular Gallery state handlers
  const handleHotelGalleryChange = (updated: GalleryImage[]) => {
    if (isCreatingHotel) {
      setNewHotel(prev => ({ ...prev, gallery: updated }));
    } else {
      setSelectedHotel(prev => prev ? { ...prev, gallery: updated } : null);
    }
  };

  const handleDestGalleryChange = (updated: GalleryImage[]) => {
    if (isCreatingDest) {
      setNewDest(prev => ({
        ...prev,
        gallery: updated,
      }));
    } else {
      setSelectedDest(prev => prev ? {
        ...prev,
        gallery: updated,
      } : null);
    }
  };

  // Room Builder Modal handlers
  const openAddRoomModal = () => {
    setEditingRoomIndex(null);
    setRoomForm({
      type: '', size: '', view: '', bed_type: '', breakfast: 'Included',
      occupancy: '2 Guests', image: '', description: '', images: [], amenities: [], price: 100, show_price: true, remaining_rooms: 5, video_url: ''
    });
    setTempRoomImageUrl('');
    setIsRoomModalOpen(true);
  };

  const openEditRoomModal = (roomIdx: number) => {
    setEditingRoomIndex(roomIdx);
    const roomsList = isCreatingHotel ? (newHotel.rooms || []) : (selectedHotel?.rooms || []);
    const room = roomsList[roomIdx];
    setRoomForm({
      ...room,
      show_price: room.show_price !== undefined ? Boolean(room.show_price) : true,
      images: room.images || [],
      amenities: room.amenities || []
    });
    setTempRoomImageUrl('');
    setIsRoomModalOpen(true);
  };

  const saveRoomCategory = () => {
    if (!roomForm.type) {
      alert('Room Category Name is required!');
      return;
    }

    const currentRooms = isCreatingHotel 
      ? [...(newHotel.rooms || [])] 
      : [...(selectedHotel?.rooms || [])];

    // Fallback room thumbnail to first image in gallery
    const roomPayload: Room = {
      ...roomForm,
      type: roomForm.type,
      show_price: roomForm.show_price !== undefined ? Boolean(roomForm.show_price) : true,
      image: roomForm.images && roomForm.images.length > 0 ? roomForm.images[0] : roomForm.image
    } as Room;

    if (editingRoomIndex === null) {
      // Create new
      currentRooms.push(roomPayload);
    } else {
      // Edit
      currentRooms[editingRoomIndex] = roomPayload;
    }

    if (isCreatingHotel) {
      setNewHotel(prev => ({ ...prev, rooms: currentRooms }));
    } else {
      setSelectedHotel(prev => prev ? { ...prev, rooms: currentRooms } : null);
      saveHotelSettings(currentRooms);
    }

    setIsRoomModalOpen(false);
  };

  const deleteRoomCategory = (idx: number) => {
    if (!confirm('Are you sure you want to delete this room category?')) return;
    const currentRooms = isCreatingHotel 
      ? [...(newHotel.rooms || [])] 
      : [...(selectedHotel?.rooms || [])];
    
    const updated = currentRooms.filter((_, i) => i !== idx);

    if (isCreatingHotel) {
      setNewHotel(prev => ({ ...prev, rooms: updated }));
    } else {
      setSelectedHotel(prev => prev ? { ...prev, rooms: updated } : null);
      saveHotelSettings(updated);
    }
  };

  const handleRoomLocalImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const allowedTypes = ['image/png', 'image/jpeg', 'image/jpg', 'image/webp', 'image/svg+xml'];
    if (!allowedTypes.includes(file.type.toLowerCase())) {
      alert(`Invalid image format! Supported formats: PNG, JPG, WEBP, SVG.`);
      e.target.value = '';
      return;
    }
    const maxSizeMB = 1;
    if (file.size > maxSizeMB * 1024 * 1024) {
      const fileSizeMB = (file.size / (1024 * 1024)).toFixed(2);
      alert(`Image file size (${fileSizeMB} MB) exceeds maximum limit of ${maxSizeMB} MB.`);
      e.target.value = '';
      return;
    }

    try {
      setSaveStatus('Uploading room image...');
      const uploaded = await api.uploadImage(file);
      setRoomForm(prev => ({
        ...prev,
        images: [...(prev.images || []), uploaded.url]
      }));
      setSaveStatus('✓ Room image uploaded!');
      setTimeout(() => setSaveStatus(null), 3000);
    } catch (err: any) {
      console.error(err);
      alert(err?.message || 'Failed to upload room image.');
      setSaveStatus(null);
    } finally {
      e.target.value = '';
    }
  };

  const addRoomImageUrl = (url: string) => {
    if (!url) return;
    setRoomForm(prev => ({
      ...prev,
      images: [...(prev.images || []), url]
    }));
    setTempRoomImageUrl('');
  };

  const removeRoomGalleryImage = (idx: number) => {
    setRoomForm(prev => ({
      ...prev,
      images: (prev.images || []).filter((_, i) => i !== idx)
    }));
  };

  const handleRoomAmenityToggle = (amenity: string) => {
    const current = roomForm.amenities || [];
    const updated = current.includes(amenity)
      ? current.filter(item => item !== amenity)
      : [...current, amenity];
    setRoomForm(prev => ({ ...prev, amenities: updated }));
  };

  const handleFacilitySave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!facilityForm.name || !facilityForm.icon) {
      alert('Amenity Name and Icon are required!');
      return;
    }

    try {
      if (editingFacilityId === null) {
        const response = await api.createFacility(facilityForm);
        setFacilities(prev => [...prev, response.facility].sort((a, b) => a.name.localeCompare(b.name)));
        alert('Amenity created successfully!');
      } else {
        const response = await api.updateFacility(editingFacilityId, facilityForm);
        setFacilities(prev => prev.map(f => f.id === editingFacilityId ? response.facility : f).sort((a, b) => a.name.localeCompare(b.name)));
        alert('Amenity updated successfully!');
      }
      setIsCreatingFacility(false);
      setEditingFacilityId(null);
      setFacilityForm({ name: '', icon: 'wifi' });
    } catch (err) {
      console.error(err);
      alert('Failed to save amenity details.');
    }
  };

  const handleFacilityEdit = (facility: Facility) => {
    setEditingFacilityId(facility.id);
    setFacilityForm({
      name: facility.name,
      icon: facility.icon
    });
    setIsCreatingFacility(true);
  };

  const handleFacilityDelete = async (id: number) => {
    const target = facilities.find(f => f.id === id);
    if (!target) return;
    if (!confirm(`Are you absolutely sure you want to delete the amenity "${target.name}"? This will remove it from all hotels.`)) return;

    try {
      await api.deleteFacility(id);
      setFacilities(prev => prev.filter(f => f.id !== id));
      alert('Facility deleted successfully!');
    } catch (err) {
      console.error(err);
      alert('Failed to delete facility.');
    }
  };

  const saveHotelSettings = async (overrideRooms?: Room[] | React.MouseEvent) => {
    const dataToSave = isCreatingHotel ? newHotel : selectedHotel;
    if (!dataToSave || (!isCreatingHotel && !selectedHotelId)) return;

    const roomsToSave = (Array.isArray(overrideRooms) ? overrideRooms : undefined) ?? dataToSave.rooms ?? [];

    setSaveStatus('Saving hotel details...');
    try {
      const currentFacilities = dataToSave.facilities || [];
      const facilityIds = currentFacilities.map(f => typeof f === 'object' && f !== null ? f.id : f) as number[];

      if (isCreatingHotel) {
        const hotelName = (dataToSave.name || '').trim();
        const hotelId = (dataToSave.id || dataToSave.url_slug || hotelName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')).trim();
        const hotelSlug = (dataToSave.url_slug || dataToSave.id || hotelName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')).trim();
        const destId = (dataToSave.destination_id || destinations[0]?.id || '').trim();

        if (!hotelName) {
          alert('Hotel Name is required!');
          setSaveStatus(null);
          return;
        }
        if (!destId) {
          alert('Please select which Destination/Place this hotel belongs to!');
          setSaveStatus(null);
          return;
        }
        if (!hotelId) {
          alert('Hotel ID / Slug is required!');
          setSaveStatus(null);
          return;
        }

        const isExisting = hotels.some(h => h.id === hotelId);
        const showPriceVal = dataToSave.show_price !== false && (dataToSave.show_price as any) !== 0 && (dataToSave.show_price as any) !== '0';
        const priceVal = dataToSave.price !== null && dataToSave.price !== undefined && (dataToSave.price as any) !== '' ? Number(dataToSave.price) : null;
        
        const response = isExisting
          ? await api.updateHotel(hotelId, {
              ...dataToSave,
              id: hotelId,
              url_slug: hotelSlug,
              name: hotelName,
              destination_id: destId,
              facilities: facilityIds as any,
              rooms: roomsToSave,
              show_price: showPriceVal,
              price: priceVal,
            })
          : await api.createHotel({
              ...dataToSave,
              id: hotelId,
              url_slug: hotelSlug,
              name: hotelName,
              destination_id: destId,
              facilities: facilityIds as any,
              rooms: roomsToSave,
              show_price: showPriceVal,
              price: priceVal,
            });
        setSaveStatus('✓ Hotel saved successfully!');
        setIsCreatingHotel(false);
        setSelectedHotelId(response.hotel.id);
        refreshData();
      } else {
        const showPriceVal = dataToSave.show_price !== false && (dataToSave.show_price as any) !== 0 && (dataToSave.show_price as any) !== '0';
        const priceVal = dataToSave.price !== null && dataToSave.price !== undefined && (dataToSave.price as any) !== '' ? Number(dataToSave.price) : null;

        const response = await api.updateHotel(selectedHotelId, {
          name: dataToSave.name,
          destination_id: dataToSave.destination_id,
          short_description: dataToSave.short_description,
          about: dataToSave.about,
          location: dataToSave.location,
          distance_from_attractions: dataToSave.distance_from_attractions,
          category: dataToSave.category,
          featured: dataToSave.featured,
          show_rooms: dataToSave.show_rooms,
          show_offer_label: dataToSave.show_offer_label,
          show_price: showPriceVal,
          price: priceVal,
          offer_label: dataToSave.offer_label,
          gallery: dataToSave.gallery,
          facilities: facilityIds as any,
          order_no: dataToSave.order_no,
          status: dataToSave.status,
          meta_title: dataToSave.meta_title,
          meta_description: dataToSave.meta_description,
          url_slug: dataToSave.url_slug,
          canonical_url: dataToSave.canonical_url,
          og_title: dataToSave.og_title,
          og_description: dataToSave.og_description,
          og_image: dataToSave.og_image,
          country: dataToSave.country,
          state: dataToSave.state,
          city: dataToSave.city,
          inclusions: dataToSave.inclusions,
          exclusions: dataToSave.exclusions,
          terms_conditions: dataToSave.terms_conditions,
          related_hotels: dataToSave.related_hotels,
          rooms: roomsToSave,
          video_url: dataToSave.video_url,
          is_visible: dataToSave.is_visible,
          show_details: dataToSave.show_details,
          banner_heading: dataToSave.banner_heading,
          banner_tagline: dataToSave.banner_tagline,
        });
        setSaveStatus('✓ Hotel updated successfully!');
        refreshData();
      }
      setTimeout(() => setSaveStatus(null), 3000);
    } catch (err: any) {
      console.error(err);
      const errMsg = err?.message || 'Failed to save hotel details.';
      setSaveStatus(`❌ ${errMsg}`);
      setTimeout(() => setSaveStatus(null), 5000);
    }
  };

  const deleteHotel = async () => {
    if (!selectedHotelId) return;
    if (!confirm(`Are you absolutely sure you want to delete the hotel "${selectedHotel?.name}"?`)) return;

    setSaveStatus('Deleting hotel...');
    try {
      await api.deleteHotel(selectedHotelId, selectedHotel?.url_slug, selectedHotel?.name);
      setSaveStatus('✓ Hotel deleted successfully!');
      setSelectedHotelId('');
      setSelectedHotel(null);
      refreshData();
      setTimeout(() => setSaveStatus(null), 3000);
    } catch (err) {
      console.error(err);
      setSaveStatus('❌ Failed to delete hotel.');
      setTimeout(() => setSaveStatus(null), 4000);
    }
  };

  if (loading) {
    return (
      <div className="container" style={{ padding: '6rem 0', textAlign: 'center' }}>
        <h2 style={{ color: 'var(--color-secondary-navy)' }}>Loading Dashboard...</h2>
      </div>
    );
  }

  // Location helpers for dependent selectors
  const activeDestObj = isCreatingDest ? newDest : selectedDest;
  const activeHotelObj = isCreatingHotel ? newHotel : selectedHotel;

  // Retrieve current active country state data
  const destCountry = activeDestObj?.country || '';
  const hotelCountry = activeHotelObj?.country || '';

  const availableCountries = Array.from(new Set([
    ...Object.keys(countriesData),
    ...(hotelCountry ? [hotelCountry] : []),
    ...(destCountry ? [destCountry] : []),
  ])).filter(Boolean).sort();

  const destState = activeDestObj?.state || '';
  const hotelState = activeHotelObj?.state || '';

  const destStates = Array.from(new Set([
    ...(countriesData[destCountry]?.states || []),
    ...(destState ? [destState] : [])
  ])).filter(Boolean);

  const hotelStates = Array.from(new Set([
    ...(countriesData[hotelCountry]?.states || []),
    ...(hotelState ? [hotelState] : [])
  ])).filter(Boolean);

  const destCities = Array.from(new Set([
    ...(countriesData[destCountry]?.cities?.[destState] || []),
    ...(activeDestObj?.city ? [activeDestObj.city] : [])
  ])).filter(Boolean);

  const hotelCities = Array.from(new Set([
    ...(countriesData[hotelCountry]?.cities?.[hotelState] || []),
    ...(activeHotelObj?.city ? [activeHotelObj.city] : [])
  ])).filter(Boolean);

  // Filter lists for checkboxes
  const availableTours = (packagesList && packagesList.length > 0) ? packagesList : toursData;
  const filteredTours = availableTours.filter(tour => 
    !isPackageDeleted(tour.id) && !isPackageDeleted(tour.slug) && !isPackageDeleted(tour.title) &&
    ((tour.title || '').toLowerCase().includes(tourSearchQuery.toLowerCase()) ||
     (tour.destination || '').toLowerCase().includes(tourSearchQuery.toLowerCase()))
  );

  const filteredHotels = hotels.filter(h => 
    !isHotelDeleted(h.id) && !isHotelDeleted(h.url_slug) && !isHotelDeleted(h.name) &&
    h.id !== (isCreatingHotel ? '' : selectedHotelId) &&
    (h.name.toLowerCase().includes(hotelSearchQuery.toLowerCase()) ||
     h.location.toLowerCase().includes(hotelSearchQuery.toLowerCase()))
  );

  return (
    <div className={styles.adminLayout}>
      
      {/* Left Sidebar Menu (CMS Model) */}
      <div 
        className={`${styles.sidebarOverlay} ${isSidebarOpen ? styles.isOpen : ''}`} 
        onClick={() => setIsSidebarOpen(false)}
      />
      <aside className={`${styles.adminSidebar} ${isSidebarOpen ? styles.sidebarMobileOpen : ''}`}>
        <div className={styles.sidebarHeader}>
          <span className={styles.sidebarIcon}>🏢</span>
          <span>Dyna Tours</span>
        </div>
        
        <div className={styles.sidebarMenu}>
          <div className={styles.menuSectionHeader}>Main</div>
          
          <div 
            className={`${styles.menuItem} ${activeTab === 'dashboard' ? styles.menuItemActive : ''}`}
            onClick={() => { setActiveTab('dashboard'); setIsCreatingDest(false); setIsCreatingHotel(false); setSelectedDestId(''); setSelectedHotelId(''); }}
          >
            <div className={styles.menuItemLabel}>
              <span>📊</span>
              <span>Dashboard</span>
            </div>
          </div>

          <div 
            className={`${styles.menuItem} ${activeTab === 'homePage' ? styles.menuItemActive : ''}`}
            onClick={() => { setActiveTab('homePage'); setIsCreatingDest(false); setIsCreatingHotel(false); setSelectedDestId(''); setSelectedHotelId(''); }}
          >
            <div className={styles.menuItemLabel}>
              <span>🏠</span>
              <span>Home Page</span>
            </div>
          </div>

          <div 
            className={`${styles.menuItem} ${activeTab === 'seo' ? styles.menuItemActive : ''}`}
            onClick={() => { setActiveTab('seo'); setIsCreatingDest(false); setIsCreatingHotel(false); setSelectedDestId(''); setSelectedHotelId(''); }}
          >
            <div className={styles.menuItemLabel}>
              <span>🔍</span>
              <span>SEO Manager</span>
            </div>
          </div>

          <div className={styles.menuSectionHeader}>Hotels</div>
          
          <div 
            className={`${styles.menuItem}`}
            onClick={() => setIsHotelsMenuOpen(!isHotelsMenuOpen)}
            style={{ cursor: 'pointer' }}
          >
            <div className={styles.menuItemLabel}>
              <span>🏨</span>
              <span>Hotels</span>
            </div>
            <span style={{ fontSize: '0.75rem' }}>{isHotelsMenuOpen ? '▼' : '▶'}</span>
          </div>

          {isHotelsMenuOpen && (
            <div className={styles.subMenuContainer}>
              <div 
                className={`${styles.subMenuItem} ${activeTab === 'hotels' && !isCreatingHotel && !selectedHotelId ? styles.subMenuItemActive : ''}`}
                onClick={() => { setActiveTab('hotels'); setIsCreatingHotel(false); setSelectedHotelId(''); setSelectedHotel(null); }}
              >
                All Hotels
              </div>
              <div 
                className={`${styles.subMenuItem} ${activeTab === 'hotels' && isCreatingHotel ? styles.subMenuItemActive : ''}`}
                onClick={() => {
                  const nextHotelOrder = hotels.length > 0 ? Math.max(...hotels.map(h => Number(h.order_no) || 0)) + 1 : 1;
                  setActiveTab('hotels');
                  setIsCreatingHotel(true);
                  setSelectedHotelId('');
                  setSelectedHotel(null);
                  setNewHotel({
                    id: '', name: '', destination_id: destinations[0]?.id || '', short_description: '', about: '',
                    location: '', distance_from_attractions: '', category: '5-Star', price: 0,
                    offer_label: '', featured: false, show_rooms: true, show_offer_label: true,
                    show_price: true, order_no: nextHotelOrder, status: 'Active', country: 'India', state: 'Kerala',
                    city: 'Munnar', inclusions: '', exclusions: '', terms_conditions: '',
                    gallery: [], facilities: [], related_hotels: [], rooms: [], video_url: ''
                  });
                }}
              >
                Add New Hotel
              </div>
            </div>
          )}

          <div className={styles.menuSectionHeader}>Destinations</div>
          
          <div 
            className={`${styles.menuItem}`}
            onClick={() => setIsDestinationsMenuOpen(!isDestinationsMenuOpen)}
            style={{ cursor: 'pointer' }}
          >
            <div className={styles.menuItemLabel}>
              <span>🗺️</span>
              <span>Destinations</span>
            </div>
            <span style={{ fontSize: '0.75rem' }}>{isDestinationsMenuOpen ? '▼' : '▶'}</span>
          </div>

          {isDestinationsMenuOpen && (
            <div className={styles.subMenuContainer}>
              <div 
                className={`${styles.subMenuItem} ${activeTab === 'destinations' && !isCreatingDest && !selectedDestId ? styles.subMenuItemActive : ''}`}
                onClick={() => { setActiveTab('destinations'); setIsCreatingDest(false); setSelectedDestId(''); setSelectedDest(null); }}
              >
                All Destinations
              </div>
              <div 
                className={`${styles.subMenuItem} ${activeTab === 'destinations' && isCreatingDest ? styles.subMenuItemActive : ''}`}
                onClick={() => {
                  const nextDestOrder = destinations.length > 0 ? Math.max(...destinations.map(d => Number(d.order_no) || 0)) + 1 : 1;
                  setActiveTab('destinations');
                  setIsCreatingDest(true);
                  setSelectedDestId('');
                  setSelectedDest(null);
                  setNewDest({
                    id: '', name: '', type: 'domestic', parent_id: null, overview: '',
                    show_packages: true, show_hotels: true, country: 'India', state: 'Kerala', city: '',
                    meta_title: '', meta_description: '', url_slug: '', canonical_url: '',
                    gallery: [], top_attractions: [], related_tours: [], order_no: nextDestOrder, status: 'Active'
                  });
                }}
              >
                Add Destination
              </div>
            </div>
          )}

          <div className={styles.menuSectionHeader}>Holidays</div>
          
          <div 
            className={`${styles.menuItem}`}
            onClick={() => setIsPackagesMenuOpen(!isPackagesMenuOpen)}
            style={{ cursor: 'pointer' }}
          >
            <div className={styles.menuItemLabel}>
              <span>🏖️</span>
              <span>Packages</span>
            </div>
            <span style={{ fontSize: '0.75rem' }}>{isPackagesMenuOpen ? '▼' : '▶'}</span>
          </div>

          {isPackagesMenuOpen && (
            <div className={styles.subMenuContainer}>
              <div 
                className={`${styles.subMenuItem} ${activeTab === 'packages' ? styles.subMenuItemActive : ''}`}
                onClick={() => { setActiveTab('packages'); window.dispatchEvent(new Event('admin:view-packages')); }}
              >
                All Packages
              </div>
              <div 
                className={`${styles.subMenuItem}`}
                onClick={() => { setActiveTab('packages'); setTimeout(() => window.dispatchEvent(new Event('admin:add-new-package')), 50); }}
              >
                Add New Package
              </div>
            </div>
          )}

          <div className={styles.menuSectionHeader}>Group Tours</div>
          
          <div 
            className={`${styles.menuItem}`}
            onClick={() => setIsGroupToursMenuOpen(!isGroupToursMenuOpen)}
            style={{ cursor: 'pointer' }}
          >
            <div className={styles.menuItemLabel}>
              <span>🚌</span>
              <span>Group Tours</span>
            </div>
            <span style={{ fontSize: '0.75rem' }}>{isGroupToursMenuOpen ? '▼' : '▶'}</span>
          </div>

          {isGroupToursMenuOpen && (
            <div className={styles.subMenuContainer}>
              <div 
                className={`${styles.subMenuItem} ${activeTab === 'groupTours' ? styles.subMenuItemActive : ''}`}
                onClick={() => { setActiveTab('groupTours'); window.dispatchEvent(new Event('admin:view-group-tours')); }}
              >
                All Group Tour Packages
              </div>
              <div 
                className={`${styles.subMenuItem}`}
                onClick={() => { setActiveTab('groupTours'); setTimeout(() => window.dispatchEvent(new Event('admin:add-new-group-tour')), 50); }}
              >
                Add Group Tour
              </div>
              <div 
                className={`${styles.subMenuItem} ${activeTab === 'groupTourPage' ? styles.subMenuItemActive : ''}`}
                onClick={() => { setActiveTab('groupTourPage'); }}
              >
                Page Settings
              </div>
              <div 
                className={`${styles.subMenuItem} ${activeTab === 'groupTourEnquiries' ? styles.subMenuItemActive : ''}`}
                onClick={() => { setActiveTab('groupTourEnquiries'); }}
                style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}
              >
                <span>Enquiries</span>
                {groupTourEnquiries.length > 0 && (
                  <span className={styles.menuBadge}>{groupTourEnquiries.length}</span>
                )}
              </div>
            </div>
          )}

          <div className={styles.menuSectionHeader}>Enquiries</div>
          
          <div 
            className={`${styles.menuItem} ${activeTab === 'enquiries' ? styles.menuItemActive : ''}`}
            onClick={() => { setActiveTab('enquiries'); setIsCreatingDest(false); setIsCreatingHotel(false); setSelectedDestId(''); setSelectedHotelId(''); }}
          >
            <div className={styles.menuItemLabel}>
              <span>✉️</span>
              <span>Enquiries</span>
            </div>
            <span className={styles.menuBadge}>{enquiries.length}</span>
          </div>

          <div 
            className={`${styles.menuItem} ${activeTab === 'crm' ? styles.menuItemActive : ''}`}
            onClick={() => { setActiveTab('crm'); setIsCreatingDest(false); setIsCreatingHotel(false); setSelectedDestId(''); setSelectedHotelId(''); }}
          >
            <div className={styles.menuItemLabel}>
              <span>💬</span>
              <span>Chat CRM</span>
            </div>
          </div>

          <div className={styles.menuSectionHeader}>Operations</div>
          


          <div 
            className={`${styles.menuItem} ${activeTab === 'facilities' ? styles.menuItemActive : ''}`}
            onClick={() => { setActiveTab('facilities'); }}
          >
            <div className={styles.menuItemLabel}>
              <span>🏨</span>
              <span>Amenities</span>
            </div>
            <span className={styles.menuBadge}>{facilities.length}</span>
          </div>

          <div 
            className={`${styles.menuItem}`}
            onClick={() => setIsVisasMenuOpen(!isVisasMenuOpen)}
            style={{ cursor: 'pointer' }}
          >
            <div className={styles.menuItemLabel}>
              <span>🛂</span>
              <span>Visa</span>
            </div>
            <span style={{ fontSize: '0.75rem' }}>{isVisasMenuOpen ? '▼' : '▶'}</span>
          </div>

          {isVisasMenuOpen && (
            <div className={styles.subMenuContainer}>
              <div 
                className={`${styles.subMenuItem} ${activeTab === 'visas' ? styles.subMenuItemActive : ''}`}
                onClick={() => { setActiveTab('visas'); window.dispatchEvent(new Event('admin:view-visas')); }}
              >
                All Visas
              </div>
              <div 
                className={`${styles.subMenuItem}`}
                onClick={() => { setActiveTab('visas'); setTimeout(() => window.dispatchEvent(new Event('admin:add-new-visa')), 50); }}
              >
                Add New Visa
              </div>
            </div>
          )}

          <div 
            className={`${styles.menuItem} ${activeTab === 'staff' ? styles.menuItemActive : ''}`}
            onClick={() => { setActiveTab('staff'); }}
          >
            <div className={styles.menuItemLabel}>
              <span>👥</span>
              <span>Staff Details</span>
            </div>
          </div>

          <div 
            className={`${styles.menuItem}`}
            onClick={() => setIsCruiseMenuOpen(!isCruiseMenuOpen)}
            style={{ cursor: 'pointer' }}
          >
            <div className={styles.menuItemLabel}>
              <span>🚢</span>
              <span>Cruise Holidays</span>
            </div>
            <span style={{ fontSize: '0.75rem' }}>{isCruiseMenuOpen ? '▼' : '▶'}</span>
          </div>

          {isCruiseMenuOpen && (
            <div className={styles.subMenuContainer}>
              <div 
                className={`${styles.subMenuItem} ${activeTab === 'cruise' ? styles.subMenuItemActive : ''}`}
                onClick={() => { setActiveTab('cruise'); window.dispatchEvent(new Event('admin:view-cruises')); }}
              >
                All Cruise Packages
              </div>
              <div 
                className={`${styles.subMenuItem}`}
                onClick={() => { setActiveTab('cruise'); setTimeout(() => window.dispatchEvent(new Event('admin:add-new-cruise')), 50); }}
              >
                Add New Cruise
              </div>
            </div>
          )}

          <div className={styles.menuSectionHeader}>Settings</div>
          
          <div 
            className={`${styles.menuItem} ${activeTab === 'settings' ? styles.menuItemActive : ''}`}
            onClick={() => { setActiveTab('settings'); setIsSidebarOpen(false); }}
          >
            <div className={styles.menuItemLabel}>
              <span>🔒</span>
              <span>Change Password</span>
            </div>
          </div>

          <div 
            className={styles.menuItem}
            onClick={handleLogout}
            style={{ marginTop: 'auto', color: 'var(--color-primary-red)' }}
          >
            <div className={styles.menuItemLabel}>
              <span>🚪</span>
              <span>Logout</span>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Panel Content Area */}
      <div className={styles.adminMainContent} ref={mainContentRef}>
        
        {/* Top Header Bar */}
        <header className={styles.mainHeader}>
          <div className={styles.headerLeft}>
            <button className={styles.hamburgerBtn} onClick={() => setIsSidebarOpen(prev => !prev)}>☰</button>
            <span className={styles.headerTitle}>
              {activeTab === 'dashboard' && 'Dashboard Overview'}
              {activeTab === 'packages' && 'Packages Management'}
              {activeTab === 'flights' && 'Flight Page Settings'}
              {activeTab === 'aboutPage' && 'About Us Page Settings'}
              {activeTab === 'contactPage' && 'Contact Us Page Settings'}
              {activeTab === 'staff' && 'Staff Details'}
              {activeTab === 'cruise' && 'Cruise Holidays Management'}
              {activeTab === 'enquiries' && 'Enquiries Management'}
              {activeTab === 'crm' && 'Chat CRM'}
              {activeTab === 'staff' && 'Staff Details'}
              {activeTab === 'groupTours' && 'Group Tours Management'}
              {activeTab === 'groupTourPage' && 'Group Tours Page Settings'}
              {activeTab === 'groupTourEnquiries' && 'Group Tour Enquiries'}
              {activeTab === 'hotels' && (
                isCreatingHotel 
                  ? 'Add New Hotel' 
                  : selectedHotelId 
                    ? `Edit Hotel: ${selectedHotel?.name || ''}` 
                    : 'Hotels Management'
              )}
              {activeTab === 'destinations' && (
                isCreatingDest 
                  ? 'Add New Destination' 
                  : selectedDestId 
                    ? `Edit Destination: ${selectedDest?.name || ''}` 
                    : 'Destinations Management'
              )}
              {activeTab === 'bookings' && 'Bookings Management'}
              {activeTab === 'offers' && 'Offers Management'}
              {activeTab === 'settings' && 'Account Settings & Change Password'}
              {activeTab === 'facilities' && 'Amenities'}
            </span>
          </div>
          
          <div className={styles.headerRight}>
            {saveStatus && (
              <div style={{ padding: '0.4rem 0.8rem', borderRadius: 'var(--radius-sm)', background: 'var(--color-secondary-navy)', color: '#ffffff', fontWeight: 600, fontSize: '0.85rem' }}>
                {saveStatus}
              </div>
            )}
            
            <button className={styles.bellBtn} type="button">
              🔔
              <span className={styles.bellBadge}>5</span>
            </button>
            
            <div className={styles.userProfile}>
              <div className={styles.avatar}>A</div>
              <span>Admin ▼</span>
            </div>
          </div>
        </header>

        {/* Content Body Container */}
        <main className={styles.contentWrapper}>
          
          {/* ==========================================
             DASHBOARD TAB OVERVIEW
             ========================================== */}
          {activeTab === 'dashboard' && (
            <div>
              <div className={styles.formCard}>
                <h3 className={styles.formCardTitle}>Welcome to Dyna Tours Admin Panel</h3>
                <p style={{ color: 'var(--color-text-secondary)', marginBottom: '1.5rem' }}>
                  Use the left sidebar navigation to manage enquiries, hotels, and destinations modules.
                </p>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1.5rem' }}>
                  <div style={{ background: 'var(--color-secondary-navy-light)', padding: '1.5rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)' }}>
                    <div style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--color-text-secondary)', textTransform: 'uppercase' }}>Enquiries</div>
                    <div style={{ fontSize: '2rem', fontWeight: 850, color: 'var(--color-secondary-navy)' }}>{enquiries.length}</div>
                  </div>
                  <div style={{ background: 'var(--color-secondary-navy-light)', padding: '1.5rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)' }}>
                    <div style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--color-text-secondary)', textTransform: 'uppercase' }}>Destinations</div>
                    <div style={{ fontSize: '2rem', fontWeight: 850, color: 'var(--color-secondary-navy)' }}>{destinations.length}</div>
                  </div>
                  <div style={{ background: 'var(--color-secondary-navy-light)', padding: '1.5rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)' }}>
                    <div style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--color-text-secondary)', textTransform: 'uppercase' }}>Hotels</div>
                    <div style={{ fontSize: '2rem', fontWeight: 850, color: 'var(--color-secondary-navy)' }}>{hotels.length}</div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ==========================================
             HOME PAGE CMS TAB
             ========================================== */}
          {activeTab === 'homePage' && <HomePageAdmin />}

          {/* ==========================================
             SEO MANAGER TAB
             ========================================== */}
          {activeTab === 'seo' && <SeoAdmin />}

          {/* ==========================================
             ENQUIRIES TAB (TABLE VIEW)
             ========================================== */}
          {activeTab === 'enquiries' && (
            <div className={styles.panelCard}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem', flexWrap: 'wrap', gap: '1rem' }}>
                <div>
                  <h2 className={styles.panelTitle} style={{ margin: 0 }}>Customer Enquiry Submissions</h2>
                  <p style={{ margin: '0.25rem 0 0 0', fontSize: '0.85rem', color: '#64748b' }}>
                    {enquiryFromDate || enquiryToDate ? (
                      <>
                        Showing <strong>{filteredEnquiries.length}</strong> of {enquiries.length} {enquiries.length === 1 ? 'submission' : 'submissions'}
                      </>
                    ) : (
                      <>
                        Total: {enquiries.length} {enquiries.length === 1 ? 'submission' : 'submissions'}
                      </>
                    )}
                  </p>
                </div>
                <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', flexWrap: 'wrap' }}>
                  {/* Date range filter for downloading/viewing enquiries */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: '#f8fafc', padding: '0.35rem 0.65rem', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                      <label htmlFor="enquiryFromDate" style={{ fontSize: '0.75rem', fontWeight: 600, color: '#475569', textTransform: 'uppercase' }}>From:</label>
                      <input 
                        id="enquiryFromDate"
                        type="date"
                        value={enquiryFromDate}
                        onChange={(e) => setEnquiryFromDate(e.target.value)}
                        style={{
                          fontSize: '0.825rem',
                          padding: '0.3rem 0.5rem',
                          border: '1px solid #cbd5e1',
                          borderRadius: '6px',
                          color: 'var(--color-secondary-navy)',
                          backgroundColor: '#ffffff',
                          outline: 'none'
                        }}
                      />
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                      <label htmlFor="enquiryToDate" style={{ fontSize: '0.75rem', fontWeight: 600, color: '#475569', textTransform: 'uppercase' }}>To:</label>
                      <input 
                        id="enquiryToDate"
                        type="date"
                        value={enquiryToDate}
                        onChange={(e) => setEnquiryToDate(e.target.value)}
                        style={{
                          fontSize: '0.825rem',
                          padding: '0.3rem 0.5rem',
                          border: '1px solid #cbd5e1',
                          borderRadius: '6px',
                          color: 'var(--color-secondary-navy)',
                          backgroundColor: '#ffffff',
                          outline: 'none'
                        }}
                      />
                    </div>
                    {(enquiryFromDate || enquiryToDate) && (
                      <button
                        type="button"
                        onClick={() => {
                          setEnquiryFromDate('');
                          setEnquiryToDate('');
                        }}
                        style={{
                          background: 'none',
                          border: 'none',
                          color: '#dc2626',
                          fontSize: '0.8rem',
                          fontWeight: 600,
                          cursor: 'pointer',
                          padding: '0.2rem 0.4rem',
                          borderRadius: '4px'
                        }}
                        title="Clear date filter"
                      >
                        ✕ Clear
                      </button>
                    )}
                  </div>

                  <button 
                    onClick={downloadCustomerEnquiriesCSV} 
                    className={styles.saveBtn} 
                    disabled={filteredEnquiries.length === 0}
                    style={{ 
                      marginTop: 0, 
                      backgroundColor: '#059669', 
                      display: 'inline-flex', 
                      alignItems: 'center', 
                      gap: '0.5rem',
                      opacity: filteredEnquiries.length === 0 ? 0.6 : 1,
                      cursor: filteredEnquiries.length === 0 ? 'not-allowed' : 'pointer',
                      fontWeight: 600,
                      color: '#ffffff'
                    }}
                    title={filteredEnquiries.length === 0 ? 'No enquiries to download' : 'Download customer enquiries'}
                  >
                    <span>📥 Download</span>
                  </button>
                  <button 
                    onClick={refreshData} 
                    className={styles.saveBtn} 
                    style={{ marginTop: 0, backgroundColor: 'var(--color-secondary-navy)', color: '#ffffff' }}
                    title="Refresh enquiries list"
                  >
                    <span>🔄 Refresh</span>
                  </button>
                </div>
              </div>
              
              {enquiries.length > 0 ? (
                <div className={styles.tableContainer}>
                  <table className={styles.adminTable}>
                    <thead>
                      <tr>
                        <th style={{ width: '135px' }}>Date & Time</th>
                        <th>Type</th>
                        <th style={{ width: '220px' }}>Page URL</th>
                        <th>Contact Info</th>
                        <th>Details</th>
                        <th>Message</th>
                        <th>Mail Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredEnquiries.length === 0 ? (
                        <tr>
                          <td colSpan={7} style={{ textAlign: 'center', padding: '2.5rem', color: '#64748b' }}>
                            <div>No enquiries found for the selected date range.</div>
                            <button
                              onClick={() => {
                                setEnquiryFromDate('');
                                setEnquiryToDate('');
                              }}
                              style={{
                                marginTop: '0.75rem',
                                background: 'var(--color-secondary-navy)',
                                color: '#ffffff',
                                border: 'none',
                                padding: '0.4rem 0.85rem',
                                borderRadius: '6px',
                                fontSize: '0.825rem',
                                cursor: 'pointer',
                                fontWeight: 600
                              }}
                            >
                              Clear Date Filter
                            </button>
                          </td>
                        </tr>
                      ) : (
                        filteredEnquiries.map((enq) => {
                          const pageUrl = getEnquiryPageUrl(enq);
                          return (
                            <tr key={enq.id}>
                              <td style={{ whiteSpace: 'nowrap' }}>
                                {enq.created_at ? (
                                  <div>
                                    <div style={{ fontWeight: 600, color: 'var(--color-secondary-navy)' }}>
                                      {new Date(enq.created_at).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}
                                    </div>
                                    <div style={{ fontSize: '0.75rem', color: '#64748b', marginTop: '2px' }}>
                                      {new Date(enq.created_at).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true })}
                                    </div>
                                  </div>
                                ) : (
                                  'N/A'
                                )}
                              </td>
                              <td>
                                <span className={`${styles.badge} ${enq.type === 'hotel' ? styles.badgeHotel : styles.badgeDestination}`}>
                                  {enq.type === 'package' ? 'PACKAGE' : enq.type.toUpperCase()}
                                </span>
                              </td>
                              <td style={{ maxWidth: '240px' }}>
                                {pageUrl ? (
                                  <a 
                                    href={pageUrl} 
                                    target="_blank" 
                                    rel="noopener noreferrer"
                                    style={{ 
                                      color: '#2563eb', 
                                      textDecoration: 'underline', 
                                      fontWeight: 600,
                                      fontSize: '0.85rem',
                                      display: 'inline-flex', 
                                      alignItems: 'center', 
                                      gap: '3px',
                                      wordBreak: 'break-all'
                                    }}
                                    title={`Open ${pageUrl}`}
                                  >
                                    <span>{pageUrl}</span>
                                    <span style={{ fontSize: '10px', textDecoration: 'none' }}>↗</span>
                                  </a>
                                ) : (
                                  <span style={{ color: '#94a3b8' }}>—</span>
                                )}
                              </td>
                              <td>
                                <div style={{ fontWeight: 750 }}>{enq.name}</div>
                                <div>✉ {enq.email}</div>
                                <div>📞 {enq.phone}</div>
                              </td>
                              <td>
                                {enq.type === 'flight' ? (
                                  <div>
                                    <div>🛫 Route: {enq.from} &rarr; {enq.to}</div>
                                    <div>✈️ Type: {enq.trip_type} • Class: {enq.cabin_class}</div>
                                    <div>📅 Dep: {enq.departure_date} {enq.return_date ? `• Ret: ${enq.return_date}` : ''}</div>
                                    <div>🧑 Adults: {enq.num_adults} • Child: {enq.num_children} • Infants: {enq.num_infants}</div>
                                    {enq.preferred_airline && <div>Airline: {enq.preferred_airline}</div>}
                                  </div>
                                ) : enq.type === 'hotel' ? (
                                  <div>
                                    {enq.check_in && <div>📅 In: {enq.check_in}</div>}
                                    {enq.check_out && <div>📅 Out: {enq.check_out}</div>}
                                    <div>🧑 Adults: {enq.num_adults || 1}, Child: {enq.num_children || 0}</div>
                                  </div>
                                ) : (
                                  <div>
                                    <div>🧑 Peoples: {enq.num_people || enq.num_adults || 'N/A'}</div>
                                    {enq.num_children !== undefined && enq.num_children > 0 && (
                                      <div>👶 Child: {enq.num_children} {enq.children_ages ? `(Ages: ${enq.children_ages})` : ''}</div>
                                    )}
                                    <div>📅 Date: {enq.travel_date || 'N/A'}</div>
                                  </div>
                                )}
                              </td>
                              <td style={{ maxWidth: '350px', whiteSpace: 'pre-wrap' }}>{enq.message || '—'}</td>
                              <td>
                                <EnquiryMailStatusCell logs={enq.mail_logs} />
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p style={{ color: 'var(--color-text-secondary)', padding: '2rem 0', textAlign: 'center' }}>
                  No enquiries have been submitted yet.
                </p>
              )}
            </div>
          )}

          {activeTab === 'crm' && (
            <CrmAdmin />
          )}

          {/* ==========================================
             HOTELS MODULE (LIST & FORM DETAILS)
             ========================================== */}
          {activeTab === 'hotels' && (
            <div>
              {/* LIST VIEW (Image 1 Model) */}
              {!isCreatingHotel && !selectedHotelId && (
                <div className={styles.panelCard}>
                  <div className={styles.tableHeaderToolbar}>
                    <h3 className={styles.panelTitle} style={{ margin: 0 }}>Hotels Management</h3>
                    
                    <div className={styles.toolbarFilters}>
                      <div className={styles.searchWrapper}>
                        <span className={styles.searchIcon}>🔍</span>
                        <input
                          type="text"
                          placeholder="Search hotel..."
                          className={`${styles.toolbarSearchInput}`}
                          value={hotelSearch}
                          onChange={(e) => setHotelSearch(e.target.value)}
                        />
                      </div>
                      
                      <select 
                        className={`searchSelect ${styles.toolbarSelect}`}
                        value={hotelLocationFilter}
                        onChange={(e) => setHotelLocationFilter(e.target.value)}
                      >
                        <option value="">All Locations</option>
                        {destinations.map(d => (
                          <option key={d.id} value={d.id}>{d.name}</option>
                        ))}
                      </select>

                      <select 
                        className={`searchSelect ${styles.toolbarSelect}`}
                        value={hotelCategoryFilter}
                        onChange={(e) => setHotelCategoryFilter(e.target.value)}
                      >
                        <option value="">All Categories</option>
                        <option value="5-Star">5-Star</option>
                        <option value="4-Star">4-Star</option>
                        <option value="Boutique">Boutique</option>
                        <option value="Resort">Resort</option>
                      </select>

                      <select 
                        className={`searchSelect ${styles.toolbarSelect}`}
                        value={hotelStatusFilter}
                        onChange={(e) => setHotelStatusFilter(e.target.value)}
                      >
                        <option value="">All Status</option>
                        <option value="Active">Active</option>
                        <option value="Inactive">Inactive</option>
                      </select>

                      <button type="button" className={styles.filterBtn}>
                        <span>🎛️</span> Filter
                      </button>
                    </div>

                    <button 
                      className="btn btn-primary"
                      onClick={() => {
                        const nextHotelOrder = hotels.length > 0 ? Math.max(...hotels.map(h => Number(h.order_no) || 0)) + 1 : 1;
                        setIsCreatingHotel(true);
                        setNewHotel({
                          id: '', name: '', destination_id: destinations[0]?.id || '', short_description: '', about: '',
                          location: '', distance_from_attractions: '', category: '5-Star', price: 0,
                          offer_label: '', featured: false, show_rooms: true, show_offer_label: true,
                          show_price: true, order_no: nextHotelOrder, status: 'Active', country: 'India', state: 'Kerala',
                          city: 'Munnar', inclusions: '', exclusions: '', terms_conditions: '',
                          gallery: [], facilities: [], related_hotels: [], rooms: [], video_url: ''
                        });
                      }}
                    >
                      + Add New Hotel
                    </button>
                  </div>

                  <div className={styles.tableContainer}>
                    <table className={styles.adminTable}>
                      <thead>
                        <tr>
                          <th>Sl No</th>
                          <th>Hotel Name</th>
                          <th>Location</th>
                          <th>Category</th>
                          <th>Status</th>
                          <th>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {hotels
                          .filter(hotel => {
                            const matchSearch = hotel.name.toLowerCase().includes(hotelSearch.toLowerCase()) || 
                              (hotel.location && hotel.location.toLowerCase().includes(hotelSearch.toLowerCase()));
                            const matchLocation = !hotelLocationFilter || hotel.destination_id === hotelLocationFilter;
                            const matchCategory = !hotelCategoryFilter || hotel.category === hotelCategoryFilter;
                            const normalizedStatus = (hotel.status || 'Active').toLowerCase();
                            const matchStatus = !hotelStatusFilter || normalizedStatus === hotelStatusFilter.toLowerCase();
                            return matchSearch && matchLocation && matchCategory && matchStatus;
                          })
                          .sort((a, b) => {
                            const orderA = a.order_no ?? Infinity;
                            const orderB = b.order_no ?? Infinity;
                            if (orderA !== orderB) return orderA - orderB;
                            return a.name.localeCompare(b.name);
                          })
                          .map((hotel, idx) => (
                            <tr key={hotel.id}>
                              <td>{idx + 1}</td>
                              <td style={{ fontWeight: 700, color: 'var(--color-secondary-navy)' }}>{hotel.name}</td>
                              <td>{hotel.location || hotel.destination_id}</td>
                              <td>{hotel.category}</td>
                              <td>
                                <span className={`${styles.statusPill} ${(hotel.status || 'Active').toLowerCase() === 'active' ? styles.statusActive : styles.statusDraft}`}>
                                  {hotel.status ? hotel.status : 'Active'}
                                </span>
                              </td>
                              <td>
                                <a 
                                  href={`/hotels/${hotel.url_slug || hotel.id}`} 
                                  target="_blank" 
                                  rel="noreferrer" 
                                  className={`${styles.tableActionBtn} ${styles.actionView}`}
                                >
                                  View
                                </a>
                                <button 
                                  type="button" 
                                  onClick={() => {
                                    setSelectedHotelId(hotel.id);
                                    setIsCreatingHotel(false);
                                  }} 
                                  className={`${styles.tableActionBtn} ${styles.actionEdit}`}
                                >
                                  Edit
                                </button>
                                <button 
                                  type="button" 
                                  onClick={() => handleDeleteHotelDirect(hotel.id, hotel.name)} 
                                  className={`${styles.tableActionBtn} ${styles.actionDelete}`}
                                >
                                  Delete
                                </button>
                              </td>
                            </tr>
                          ))}
                      </tbody>
                    </table>
                  </div>

                  <div className={styles.tableFooterRow}>
                    <span>Showing 1 to {hotels.length} of {hotels.length} entries</span>
                    <div className={styles.paginationWrapper}>
                      <button className={styles.paginationBtn}>Previous</button>
                      <button className={`${styles.paginationBtn} ${styles.paginationBtnActive}`}>1</button>
                      <button className={styles.paginationBtn}>Next</button>
                    </div>
                  </div>
                </div>
              )}

              {/* TWO COLUMN FORM BUILDER (Image 2 Model) */}
              {(isCreatingHotel || selectedHotelId) && (
                <>
                  <div className={styles.editorGrid}>
                    
                    {/* LEFT COLUMN: Main Form Elements (65%) */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                    
                    {/* Hotel Details Card */}
                    <div className={styles.formCard}>
                      <h4 className={styles.formCardTitle}>Hotel Details</h4>
                      
                      <div className={styles.formRow}>
                        <div className="formGroup">
                          <label htmlFor="hotel_name">Hotel Name <span className="required-star">*</span></label>
                          <input
                            type="text"
                            name="name"
                            id="hotel_name"
                            required
                            placeholder="Enter hotel name"
                            value={isCreatingHotel ? newHotel.name : selectedHotel?.name || ''}
                            onChange={handleHotelTextChange}
                          />
                        </div>

                        <div className="formGroup">
                          <label htmlFor="hotel_slug">Hotel Slug / ID (Unique) <span className="required-star">*</span></label>
                          <input
                            type="text"
                            name="id"
                            id="hotel_slug"
                            required
                            placeholder="e.g. blanket-hotel-spa-munnar"
                            disabled={!isCreatingHotel}
                            value={isCreatingHotel ? (newHotel.id || newHotel.url_slug || '') : (selectedHotel?.id || '')}
                            onChange={handleHotelTextChange}
                          />
                        </div>
                      </div>

                      <div className={styles.formRow}>
                        <div className="formGroup">
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem' }}>
                            <label htmlFor="country" style={{ margin: 0 }}>Country <span className="required-star">*</span></label>
                            <button
                              type="button"
                              onClick={() => openLocationModal('country', 'hotel')}
                              className={styles.btnAddLocationSmall}
                              title="Add a new country"
                            >
                              <span style={{ color: '#dc2626', fontWeight: 800 }}>+</span> Add New
                            </button>
                          </div>
                          <select
                            name="country"
                            id="country"
                            value={isCreatingHotel ? newHotel.country || '' : selectedHotel?.country || ''}
                            onChange={handleHotelTextChange}
                          >
                            <option value="">Select country</option>
                            {availableCountries.map(c => (
                              <option key={c} value={c}>{c}</option>
                            ))}
                            <option value="__ADD_NEW_COUNTRY__" style={{ fontWeight: 'bold', color: '#dc2626' }}>+ Add New Country...</option>
                          </select>
                        </div>

                        <div className="formGroup">
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem' }}>
                            <label htmlFor="state" style={{ margin: 0 }}>State / Country Name <span className="required-star">*</span></label>
                            <button
                              type="button"
                              onClick={() => openLocationModal('state', 'hotel')}
                              className={styles.btnAddLocationSmall}
                              title="Add a new state/province"
                            >
                              <span style={{ color: '#dc2626', fontWeight: 800 }}>+</span> Add New
                            </button>
                          </div>
                          <select
                            name="state"
                            id="state"
                            value={isCreatingHotel ? newHotel.state || '' : selectedHotel?.state || ''}
                            onChange={handleHotelTextChange}
                          >
                            <option value="">Select state</option>
                            {hotelStates.map(s => (
                              <option key={s} value={s}>{s}</option>
                            ))}
                            <option value="__ADD_NEW_STATE__" style={{ fontWeight: 'bold', color: '#dc2626' }}>+ Add New State...</option>
                          </select>
                        </div>

                        <div className="formGroup">
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem' }}>
                            <label htmlFor="city" style={{ margin: 0 }}>City (Optional)</label>
                            <button
                              type="button"
                              onClick={() => openLocationModal('city', 'hotel')}
                              className={styles.btnAddLocationSmall}
                              title="Add a new city"
                            >
                              <span style={{ color: '#dc2626', fontWeight: 800 }}>+</span> Add New
                            </button>
                          </div>
                          <select
                            name="city"
                            id="city"
                            value={isCreatingHotel ? newHotel.city || '' : selectedHotel?.city || ''}
                            onChange={handleHotelTextChange}
                          >
                            <option value="">Select city</option>
                            {hotelCities.map(ct => (
                              <option key={ct} value={ct}>{ct}</option>
                            ))}
                            <option value="__ADD_NEW_CITY__" style={{ fontWeight: 'bold', color: '#dc2626' }}>+ Add New City...</option>
                          </select>
                        </div>
                      </div>

                      <div className={styles.formRow}>
                        <div className="formGroup" style={{ gridColumn: 'span 2' }}>
                          <label htmlFor="location">Location Address <span className="required-star">*</span></label>
                          <input
                            type="text"
                            name="location"
                            id="location"
                            placeholder="Enter location"
                            value={isCreatingHotel ? newHotel.location || '' : selectedHotel?.location || ''}
                            onChange={handleHotelTextChange}
                          />
                        </div>

                        <div className="formGroup">
                          <label htmlFor="distance_from_attractions">Distance</label>
                          <input
                            type="text"
                            name="distance_from_attractions"
                            id="distance_from_attractions"
                            placeholder="e.g. 5 km from Munnar Town"
                            value={isCreatingHotel ? newHotel.distance_from_attractions || '' : selectedHotel?.distance_from_attractions || ''}
                            onChange={handleHotelTextChange}
                          />
                        </div>
                      </div>

                      <div className={styles.formRow}>
                        <div className="formGroup" style={{ gridColumn: 'span 2' }}>
                          <label htmlFor="video_url">Video Tour URL (YouTube / Vimeo / etc.)</label>
                          <input
                            type="text"
                            name="video_url"
                            id="video_url"
                            placeholder="e.g. https://www.youtube.com/watch?v=..."
                            value={isCreatingHotel ? newHotel.video_url || '' : selectedHotel?.video_url || ''}
                            onChange={handleHotelTextChange}
                          />
                        </div>
                      </div>

                      <div className={styles.formRow}>
                        <div className="formGroup">
                          <label htmlFor="category">Category <span className="required-star">*</span></label>
                          <input
                            type="text"
                            name="category"
                            id="category"
                            placeholder="Type category (e.g. 5-Star, Luxury Resort, Boutique, Heritage)"
                            value={isCreatingHotel ? newHotel.category || '' : selectedHotel?.category || ''}
                            onChange={handleHotelTextChange}
                            required
                          />
                        </div>

                        <div className="formGroup">
                          <label htmlFor="order_no">Order No</label>
                          <input
                            type="number"
                            min="1"
                            name="order_no"
                            id="order_no"
                            placeholder="Enter display order number (serial position)"
                            value={isCreatingHotel ? (newHotel.order_no ?? (hotels.length > 0 ? Math.max(0, ...hotels.map(h => Number(h.order_no) || 0)) + 1 : 1)) : (selectedHotel?.order_no ?? '')}
                            onChange={handleHotelTextChange}
                          />
                        </div>

                        <div className="formGroup">
                          <label htmlFor="belongs_dest">Belongs to Destination / Place <span className="required-star">*</span></label>
                          <select
                            name="destination_id"
                            id="belongs_dest"
                            value={isCreatingHotel ? newHotel.destination_id || '' : selectedHotel?.destination_id || ''}
                            onChange={handleHotelTextChange}
                          >
                            <option value="" disabled>Select destination or place...</option>
                            {destinations.map(d => (
                              <option key={d.id} value={d.id}>{d.name} ({d.type === 'international' ? 'International' : 'Domestic'})</option>
                            ))}
                          </select>
                        </div>

                        <div className="formGroup">
                          <label htmlFor="hotel_status">Status</label>
                          <select
                            name="status"
                            id="hotel_status"
                            value={isCreatingHotel ? (newHotel.status || 'Active') : (selectedHotel?.status || 'Active')}
                            onChange={handleHotelTextChange}
                          >
                            <option value="Active">Active</option>
                            <option value="Inactive">Inactive</option>
                          </select>
                        </div>
                      </div>

                      <div className={styles.formRow}>
                        <div className="formGroup">
                          <label htmlFor="price">Price Starting From</label>
                          <div style={{ display: 'flex', alignItems: 'center' }}>
                            <span style={{ padding: '0.75rem', background: '#f1f5f9', border: '1px solid var(--color-border)', borderRight: 'none', borderRadius: 'var(--radius-md) 0 0 var(--radius-md)', fontWeight: 700 }}>₹</span>
                            <input
                              type="text"
                              name="price"
                              id="price"
                              placeholder="Enter price (optional)"
                              style={{ borderRadius: '0 var(--radius-md) var(--radius-md) 0' }}
                              value={isCreatingHotel ? (newHotel.price ?? '') : (selectedHotel?.price ?? '')}
                              onChange={handleHotelTextChange}
                            />
                          </div>
                        </div>

                        <div className="formGroup" style={{ gridColumn: 'span 2' }}>
                          <label htmlFor="offer_label">Offer Label</label>
                          <input
                            type="text"
                            name="offer_label"
                            id="offer_label"
                            placeholder="e.g. Special 15% Off"
                            value={isCreatingHotel ? newHotel.offer_label || '' : selectedHotel?.offer_label || ''}
                            onChange={handleHotelTextChange}
                          />
                        </div>
                      </div>

                      <div className="formGroup">
                        <label htmlFor="short_description">Short Description <span className="required-star">*</span></label>
                        <textarea
                          name="short_description"
                          id="short_description"
                          rows={3}
                          maxLength={250}
                          placeholder="Enter short description about hotel"
                          value={isCreatingHotel ? newHotel.short_description || '' : selectedHotel?.short_description || ''}
                          onChange={handleHotelTextChange}
                        />
                        <span className={styles.seoLengthIndicator}>
                          {isCreatingHotel ? (newHotel.short_description || '').length : (selectedHotel?.short_description || '').length}/250 Characters
                        </span>
                      </div>

                      {/* Visibilities / Toggles inside details card */}
                      <div style={{ marginTop: '1.5rem', borderTop: '1px solid var(--color-border)', paddingTop: '1.5rem' }}>
                        <label style={{ fontSize: '0.85rem', fontWeight: 800, color: 'var(--color-secondary-navy)', textTransform: 'uppercase', display: 'block', marginBottom: '1rem' }}>Display Configurations</label>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                          <label className={styles.checklistItem}>
                            <input
                              type="checkbox"
                              checked={isCreatingHotel ? newHotel.featured : selectedHotel?.featured || false}
                              onChange={() => handleHotelToggle('featured')}
                            />
                            <span style={{ fontWeight: 700, color: '#15803d' }}>Show on Home Page (Featured Hotel)</span>
                          </label>
                          <label className={styles.checklistItem}>
                            <input
                              type="checkbox"
                              checked={isCreatingHotel ? newHotel.show_rooms : selectedHotel?.show_rooms || false}
                              onChange={() => handleHotelToggle('show_rooms')}
                            />
                            <span>Show Room Categories</span>
                          </label>
                          <label className={styles.checklistItem}>
                            <input
                              type="checkbox"
                              checked={isCreatingHotel ? (newHotel.show_price !== false && (newHotel.show_price as any) !== 0 && (newHotel.show_price as any) !== '0') : (selectedHotel?.show_price !== false && (selectedHotel?.show_price as any) !== 0 && (selectedHotel?.show_price as any) !== '0')}
                              onChange={() => handleHotelToggle('show_price')}
                            />
                            <span>Show Price</span>
                          </label>
                          <label className={styles.checklistItem}>
                            <input
                              type="checkbox"
                              checked={isCreatingHotel ? newHotel.show_offer_label : selectedHotel?.show_offer_label || false}
                              onChange={() => handleHotelToggle('show_offer_label')}
                            />
                            <span>Show Offer Label</span>
                          </label>
                          <label className={styles.checklistItem}>
                            <input
                              type="checkbox"
                              checked={isCreatingHotel ? newHotel.show_details !== false : selectedHotel?.show_details !== false}
                              onChange={() => {
                                if (isCreatingHotel) {
                                  setNewHotel(prev => ({ ...prev, show_details: !prev.show_details }));
                                } else {
                                  setSelectedHotel(prev => prev ? { ...prev, show_details: !prev.show_details } : null);
                                }
                              }}
                            />
                            <span>Show Hotel Details on Frontend</span>
                          </label>
                        </div>
                      </div>
                    </div>

                    {/* About Hotel / Description Card */}
                    <div className={styles.formCard}>
                      <h4 className={styles.formCardTitle}>About Hotel / Description *</h4>
                      <RichTextEditor
                        id="hotel_about"
                        label=""
                        value={isCreatingHotel ? newHotel.about || '' : selectedHotel?.about || ''}
                        placeholder="Write about the hotel, its highlights, experience, nearby places etc."
                        onChange={(val) => {
                          if (isCreatingHotel) {
                            setNewHotel(prev => ({ ...prev, about: val }));
                          } else {
                            setSelectedHotel(prev => prev ? { ...prev, about: val } : null);
                          }
                        }}
                      />
                    </div>

                  </div>

                  {/* RIGHT COLUMN: Media, SEO & Publish Blocks (35%) */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                    
                    {/* Images Upload Card */}
                    <div className={styles.formCard}>
                      <h4 className={styles.formCardTitle}>Images</h4>
                      
                      {/* Featured Image Block */}
                      <div className={styles.imageUploadCard}>
                        <label style={{ fontSize: '0.8rem', fontWeight: 800, color: 'var(--color-secondary-navy)', display: 'block', marginBottom: '0.5rem', textTransform: 'uppercase' }}>
                          Featured Image * <span style={{ fontSize: '0.75rem', color: '#64748b', fontWeight: 'normal', textTransform: 'none' }}>(Recommended: 800 × 600 px, Max 1 MB)</span>
                        </label>
                        <img 
                          src={getFeaturedImage(isCreatingHotel ? newHotel.gallery : selectedHotel?.gallery) || '/images/default_hotel.png'} 
                          alt="Featured Preview" 
                          className={styles.imageCardPreview}
                        />
                        <div className={styles.imageCardControls}>
                          <label className={styles.btnUploadFile}>
                            📤 Upload Featured Image
                            <input 
                              type="file" 
                              accept="image/*" 
                              style={{ display: 'none' }}
                              onChange={(e) => handleLocalImageUploadForSection(e, 'featured')}
                            />
                          </label>
                          <input 
                            type="text" 
                            placeholder="Featured Image Alt Text"
                            defaultValue="Featured Hotel View"
                            className="formInput"
                            style={{ padding: '0.5rem', fontSize: '0.8rem', marginBottom: 0 }}
                          />
                        </div>
                      </div>

                      {/* Banner Image Block (Task 29 & Task 41) */}
                      <div className={styles.imageUploadCard}>
                        <label style={{ fontSize: '0.8rem', fontWeight: 800, color: 'var(--color-secondary-navy)', display: 'block', marginBottom: '0.5rem', textTransform: 'uppercase' }}>
                          Banner Image * <span style={{ fontSize: '0.75rem', color: '#64748b', fontWeight: 'normal', textTransform: 'none' }}>(Recommended: 1920 × 460 px, Max 1 MB)</span>
                        </label>
                        <img 
                          src={getBannerImage(isCreatingHotel ? newHotel.gallery : selectedHotel?.gallery) || '/images/default_hotel.png'} 
                          alt="Banner Preview" 
                          className={styles.imageCardPreview}
                          style={{ height: '80px' }}
                        />
                        <div className={styles.imageCardControls}>
                          <label className={styles.btnUploadFile}>
                            📤 Upload Banner Image
                            <input 
                              type="file" 
                              accept="image/*" 
                              style={{ display: 'none' }}
                              onChange={(e) => handleLocalImageUploadForSection(e, 'banner')}
                            />
                          </label>
                          <div style={{ marginTop: '0.5rem', width: '100%', display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                            <input 
                              type="text" 
                              placeholder="Banner Heading (Title)"
                              value={isCreatingHotel ? newHotel.banner_heading || '' : selectedHotel?.banner_heading || ''}
                              onChange={(e) => {
                                const val = e.target.value;
                                if (isCreatingHotel) setNewHotel(prev => ({ ...prev, banner_heading: val }));
                                else setSelectedHotel(prev => prev ? { ...prev, banner_heading: val } : null);
                              }}
                              className="formInput"
                              style={{ padding: '0.4rem 0.6rem', fontSize: '0.8rem', width: '100%', marginBottom: 0 }}
                            />
                            <input 
                              type="text" 
                              placeholder="Banner Tagline (Subtitle)"
                              value={isCreatingHotel ? newHotel.banner_tagline || '' : selectedHotel?.banner_tagline || ''}
                              onChange={(e) => {
                                const val = e.target.value;
                                if (isCreatingHotel) setNewHotel(prev => ({ ...prev, banner_tagline: val }));
                                else setSelectedHotel(prev => prev ? { ...prev, banner_tagline: val } : null);
                              }}
                              className="formInput"
                              style={{ padding: '0.4rem 0.6rem', fontSize: '0.8rem', width: '100%', marginBottom: 0 }}
                            />
                          </div>
                        </div>
                      </div>

                      {/* Gallery Images Block */}
                      <div className={styles.imageUploadCard}>
                        <label style={{ fontSize: '0.8rem', fontWeight: 800, color: 'var(--color-secondary-navy)', display: 'block', marginBottom: '0.5rem', textTransform: 'uppercase' }}>
                          Gallery Images <span style={{ fontSize: '0.75rem', color: '#64748b', fontWeight: 'normal', textTransform: 'none' }}>(Recommended size: 1200 × 800 px)</span>
                        </label>
                        <div className={styles.imageGridThumbnails}>
                          {getGalleryImagesOnly(isCreatingHotel ? newHotel.gallery : selectedHotel?.gallery).map((img, idx) => {
                            const url = typeof img === 'string' ? img : img.url;
                            return (
                              <div key={idx} className={styles.thumbWrapper}>
                                <img src={getImageUrl(url)} alt={`Gallery ${idx}`} className={styles.thumbImg} />
                                <button 
                                  type="button" 
                                  className={styles.thumbRemoveBtn}
                                  onClick={() => handleRemoveGalleryImage(url)}
                                >
                                  ×
                                </button>
                              </div>
                            );
                          })}
                        </div>
                        <label className={styles.btnUploadFile} style={{ width: '100%' }}>
                          ➕ Add More Gallery Images
                          <input 
                            type="file" 
                            accept="image/*" 
                            style={{ display: 'none' }}
                            onChange={(e) => handleLocalImageUploadForSection(e, 'gallery')}
                          />
                        </label>
                      </div>

                    </div>

                    {/* SEO Settings Card */}
                    <div className={styles.formCard}>
                      <h4 className={styles.formCardTitle}>SEO Settings</h4>
                      
                      <div className="formGroup">
                        <label htmlFor="meta_title">Meta Title <span className="required-star">*</span></label>
                        <input
                          type="text"
                          name="meta_title"
                          id="meta_title"
                          placeholder="Enter meta title"
                          value={isCreatingHotel ? newHotel.meta_title || '' : selectedHotel?.meta_title || ''}
                          onChange={handleHotelTextChange}
                        />
                        <span className={styles.seoLengthIndicator}>
                          {isCreatingHotel ? (newHotel.meta_title || '').length : (selectedHotel?.meta_title || '').length}/60
                        </span>
                      </div>

                      <div className="formGroup">
                        <label htmlFor="meta_description">Meta Description <span className="required-star">*</span></label>
                        <textarea
                          name="meta_description"
                          id="meta_description"
                          rows={3}
                          placeholder="Enter meta description"
                          value={isCreatingHotel ? newHotel.meta_description || '' : selectedHotel?.meta_description || ''}
                          onChange={handleHotelTextChange}
                        />
                        <span className={styles.seoLengthIndicator}>
                          {isCreatingHotel ? (newHotel.meta_description || '').length : (selectedHotel?.meta_description || '').length}/160
                        </span>
                      </div>

                      <div className="formGroup">
                        <label htmlFor="url_slug">URL Slug <span className="required-star">*</span></label>
                        <div style={{ display: 'flex', alignItems: 'center' }}>
                          <span style={{ padding: '0.75rem', background: '#f1f5f9', border: '1px solid var(--color-border)', borderRight: 'none', borderRadius: 'var(--radius-md) 0 0 var(--radius-md)', fontSize: '0.8rem', color: 'var(--color-text-secondary)', fontWeight: 600 }}>/hotels/</span>
                          <input
                            type="text"
                            name="url_slug"
                            id="url_slug"
                            placeholder="enter-url-slug"
                            style={{ borderRadius: '0 var(--radius-md) var(--radius-md) 0' }}
                            value={isCreatingHotel ? (newHotel.url_slug || newHotel.id || '') : (selectedHotel?.url_slug || '')}
                            onChange={handleHotelTextChange}
                          />
                        </div>
                      </div>

                      <div className="formGroup">
                        <label htmlFor="canonical_url">Canonical URL</label>
                        <input
                          type="text"
                          name="canonical_url"
                          id="canonical_url"
                          placeholder="https://www.example.com/hotels/slug"
                          value={isCreatingHotel ? newHotel.canonical_url || '' : selectedHotel?.canonical_url || ''}
                          onChange={handleHotelTextChange}
                        />
                      </div>

                      <OgSeoFields
                        ogTitle={isCreatingHotel ? newHotel.og_title : selectedHotel?.og_title}
                        ogDescription={isCreatingHotel ? newHotel.og_description : selectedHotel?.og_description}
                        ogImage={isCreatingHotel ? newHotel.og_image : selectedHotel?.og_image}
                        fallbackTitle={(isCreatingHotel ? newHotel.meta_title || newHotel.name : selectedHotel?.meta_title || selectedHotel?.name) || 'Luxury Hotel'}
                        fallbackDescription={(isCreatingHotel ? newHotel.meta_description || newHotel.short_description : selectedHotel?.meta_description || selectedHotel?.short_description) || 'Book luxury stays with Dyna Tours.'}
                        fallbackImage="/images/hotels_banner.jpg"
                        onChange={(field, val) => {
                          if (isCreatingHotel) {
                            setNewHotel((prev) => ({ ...prev, [field]: val }));
                          } else if (selectedHotel) {
                            setSelectedHotel((prev) => (prev ? { ...prev, [field]: val } : prev));
                          }
                        }}
                      />
                    </div>



                  </div>

                </div>

                {/* Full Width Policy Editors */}
                <div style={{ marginTop: '2rem', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                  {/* Amenities Card */}
                  <div className={styles.formCard}>
                    <h4 className={styles.formCardTitle}>Amenities</h4>
                    
                    <div className={styles.formRow} style={{ marginBottom: '1rem' }}>
                      <div className="formGroup" style={{ gridColumn: 'span 3' }}>
                        <label>Section Headline</label>
                        <input 
                          type="text" 
                          placeholder="Hotel Provides Following Amenities" 
                          defaultValue="Hotel Provides Following Amenities"
                          disabled
                        />
                      </div>
                    </div>

                    <label style={{ fontSize: '0.85rem', fontWeight: 800, color: 'var(--color-secondary-navy)', textTransform: 'uppercase', display: 'block', marginBottom: '0.5rem' }}>Select Amenities <span className="required-star">*</span></label>
                    <div className={styles.tagChecklist} style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))' }}>
                      {facilities.map((facility) => {
                        const currentFacilities = isCreatingHotel ? newHotel.facilities || [] : selectedHotel?.facilities || [];
                        const currentIds = currentFacilities.map(f => typeof f === 'object' && f !== null ? f.id : f) as number[];
                        const isChecked = currentIds.includes(facility.id);
                        return (
                          <label key={facility.id} className={styles.checklistItem} style={{ padding: '4px 0', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <input
                              type="checkbox"
                              checked={isChecked}
                              onChange={() => {
                                let updated: any[];
                                if (isChecked) {
                                  updated = currentFacilities.filter(f => (typeof f === 'object' && f !== null ? f.id : f) !== facility.id);
                                } else {
                                  updated = [...currentFacilities, facility];
                                }
                                if (isCreatingHotel) {
                                  setNewHotel(prev => ({ ...prev, facilities: updated }));
                                } else {
                                  setSelectedHotel(prev => prev ? { ...prev, facilities: updated } : null);
                                }
                              }}
                            />
                            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                              <AmenityIcon name={facility.icon} size={16} />
                              <span style={{ fontSize: '0.85rem' }}>{facility.name}</span>
                            </div>
                          </label>
                        );
                      })}
                    </div>
                  </div>

                  {/* Room categories & Pricing card */}
                  <div className={styles.formCard}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', borderBottom: '1px solid var(--color-border)', paddingBottom: '0.75rem' }}>
                      <h4 style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--color-secondary-navy)', margin: 0 }}>Room Categories & Pricing Management</h4>
                      <button 
                        type="button" 
                        className="btn btn-secondary btn-sm"
                        onClick={openAddRoomModal}
                      >
                        + Add Room Category
                      </button>
                    </div>
                    
                    <div className={styles.roomList}>
                      {(isCreatingHotel ? newHotel.rooms || [] : selectedHotel?.rooms || []).map((room, index) => (
                        <div key={index} className={styles.roomRowCard}>
                          <div className={styles.roomRowInfo}>
                            {room.image || (room.images && room.images.length > 0 && room.images[0]) ? (
                              <img 
                                src={getImageUrl(room.image || room.images![0])} 
                                alt={room.type} 
                                className={styles.roomRowImg} 
                              />
                            ) : (
                              <div className={styles.roomRowPlaceholder}>
                                🛏️
                              </div>
                            )}
                            <div className={styles.roomRowText}>
                              <span className={styles.roomRowName}>{room.type}</span>
                              <span className={styles.roomRowDetails}>
                                Occupancy: {room.occupancy} | Price: {room.show_price === false ? <span style={{ color: '#64748b', fontStyle: 'italic' }}>Hidden on site (Custom Rates)</span> : (room.price ? `₹${room.price}/night` : 'Contact for Rates')}
                              </span>
                            </div>
                          </div>
                          <div className={styles.roomRowActions}>
                            <button
                              type="button"
                              className="btn btn-outline btn-xs"
                              onClick={() => openEditRoomModal(index)}
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              className="btn btn-outline btn-xs"
                              style={{ borderColor: 'var(--color-primary-red)', color: 'var(--color-primary-red)' }}
                              onClick={() => deleteRoomCategory(index)}
                            >
                              Delete
                            </button>
                          </div>
                        </div>
                      ))}
                      {(isCreatingHotel ? !newHotel.rooms || newHotel.rooms.length === 0 : !selectedHotel?.rooms || selectedHotel.rooms.length === 0) && (
                        <p style={{ textAlign: 'center', color: 'var(--color-text-secondary)', padding: '1rem 0', fontStyle: 'italic', fontSize: '0.9rem' }}>
                          No room categories defined. Click "+ Add Room Category" to build room types.
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Related Hotels card */}
                  <div className={styles.formCard}>
                    <h4 className={styles.formCardTitle}>Related Hotels Mapping</h4>
                    <input
                      type="text"
                      placeholder="Search other hotels by name or address keyword..."
                      className={styles.searchBar}
                      value={hotelSearchQuery}
                      onChange={(e) => setHotelSearchQuery(e.target.value)}
                    />
                    <div className={styles.checklistGrid}>
                      {filteredHotels.map(h => {
                        const isChecked = isCreatingHotel
                          ? (newHotel.related_hotels || []).includes(h.id)
                          : (selectedHotel?.related_hotels || []).includes(h.id);
                        return (
                          <label key={h.id} className={styles.checklistItem}>
                            <input
                              type="checkbox"
                              checked={isChecked}
                              onChange={() => handleHotelRelatedToggle(h.id)}
                            />
                            <span>{h.name} ({h.location.split(',')[1]?.trim() || h.destination_id})</span>
                          </label>
                        );
                      })}
                    </div>
                  </div>

                  {/* Inclusion Card */}
                  <div className={styles.formCard}>
                    <h4 className={styles.formCardTitle}>Inclusion</h4>
                    <RichTextEditor
                      id="hotel_inclusions"
                      label=""
                      value={isCreatingHotel ? newHotel.inclusions || '' : selectedHotel?.inclusions || ''}
                      placeholder="Package Includes"
                      onChange={(val) => {
                        if (isCreatingHotel) {
                          setNewHotel(prev => ({ ...prev, inclusions: val }));
                        } else {
                          setSelectedHotel(prev => prev ? { ...prev, inclusions: val } : null);
                        }
                      }}
                    />
                  </div>

                  {/* Exclusion Card */}
                  <div className={styles.formCard}>
                    <h4 className={styles.formCardTitle}>Exclusion</h4>
                    <RichTextEditor
                      id="hotel_exclusions"
                      label=""
                      value={isCreatingHotel ? newHotel.exclusions || '' : selectedHotel?.exclusions || ''}
                      placeholder="Package Excludes"
                      onChange={(val) => {
                        if (isCreatingHotel) {
                          setNewHotel(prev => ({ ...prev, exclusions: val }));
                        } else {
                          setSelectedHotel(prev => prev ? { ...prev, exclusions: val } : null);
                        }
                      }}
                    />
                  </div>

                  {/* Terms & Conditions Card */}
                  <div className={styles.formCard}>
                    <h4 className={styles.formCardTitle}>Terms & Conditions</h4>
                    <RichTextEditor
                      id="hotel_terms"
                      label=""
                      value={isCreatingHotel ? newHotel.terms_conditions || '' : selectedHotel?.terms_conditions || ''}
                      placeholder="Terms & Conditions"
                      onChange={(val) => {
                        if (isCreatingHotel) {
                          setNewHotel(prev => ({ ...prev, terms_conditions: val }));
                        } else {
                          setSelectedHotel(prev => prev ? { ...prev, terms_conditions: val } : null);
                        }
                      }}
                    />
                  </div>
                </div>
                
                {/* Global Action Buttons */}
                <div style={{ marginTop: '2rem', padding: '1.5rem', background: '#ffffff', borderRadius: 'var(--radius-lg)', border: '1px solid var(--color-border)', boxShadow: 'var(--shadow-sm)', display: 'flex', justifyContent: 'flex-end', gap: '1rem' }}>
                  <button 
                    type="button" 
                    className="btn" 
                    style={{ background: '#64748b', color: '#ffffff', minWidth: '120px' }}
                    onClick={() => {
                      setIsCreatingHotel(false);
                      setSelectedHotelId('');
                      setSelectedHotel(null);
                    }}
                  >
                    Cancel
                  </button>
                  <button 
                    type="button" 
                    className="btn btn-primary"
                    style={{ minWidth: '150px' }}
                    onClick={saveHotelSettings}
                  >
                    {isCreatingHotel ? 'Submit' : 'Update'}
                  </button>
                </div>
                </>
              )}
            </div>
          )}

          {/* ==========================================
             DESTINATIONS MODULE (LIST & FORM DETAILS)
             ========================================== */}
          {activeTab === 'destinations' && (
            <div>
              {/* LIST VIEW (Image 1 Model for Destinations) */}
              {!isCreatingDest && !selectedDestId && (
                <div className={styles.panelCard}>
                  <div className={styles.tableHeaderToolbar}>
                    <h3 className={styles.panelTitle} style={{ margin: 0 }}>Destinations Management</h3>
                    
                    <div className={styles.toolbarFilters}>
                      <div className={styles.searchWrapper}>
                        <span className={styles.searchIcon}>🔍</span>
                        <input
                          type="text"
                          placeholder="Search destination..."
                          className={styles.toolbarSearchInput}
                          value={destSearch}
                          onChange={(e) => setDestSearch(e.target.value)}
                        />
                      </div>
                      
                      <select 
                        className={`searchSelect ${styles.toolbarSelect}`}
                        value={destTypeFilter}
                        onChange={(e) => setDestTypeFilter(e.target.value)}
                      >
                        <option value="">All Types</option>
                        <option value="domestic">Domestic</option>
                        <option value="international">International</option>
                      </select>

                      <button type="button" className={styles.filterBtn}>
                        <span>🎛️</span> Filter
                      </button>
                    </div>

                    <button 
                      className="btn btn-primary"
                      onClick={() => {
                        const nextOrder = destinations.length > 0 ? Math.max(...destinations.map(d => d.order_no || 0)) + 1 : 1;
                        setIsCreatingDest(true);
                        setNewDest({
                          id: '', name: '', type: 'domestic', parent_id: null, overview: '',
                          show_packages: true, show_hotels: true, country: 'India', state: 'Kerala', city: '',
                          meta_title: '', meta_description: '', url_slug: '', canonical_url: '',
                          gallery: [], top_attractions: [], related_tours: [], order_no: nextOrder, status: 'Active'
                        });
                      }}
                    >
                      + Add Destination
                    </button>
                  </div>

                  <div className={styles.tableContainer}>
                    <table className={styles.adminTable}>
                      <thead>
                        <tr>
                          <th>Sl No</th>
                          <th>Destination Name</th>
                          <th>Type</th>
                          <th>Country</th>
                          <th>Status</th>
                          <th>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {destinations
                          .filter(dest => {
                            const matchSearch = dest.name.toLowerCase().includes(destSearch.toLowerCase()) || 
                              (dest.country && dest.country.toLowerCase().includes(destSearch.toLowerCase()));
                            const matchType = !destTypeFilter || dest.type === destTypeFilter;
                            return matchSearch && matchType;
                          })
                          .map((dest, idx) => (
                            <tr key={dest.id}>
                              <td>{idx + 1}</td>
                              <td style={{ fontWeight: 700, color: 'var(--color-secondary-navy)' }}>{dest.name}</td>
                              <td>
                                <span className={`${styles.badge} ${dest.type === 'international' ? styles.badgeHotel : styles.badgeDestination}`}>
                                  {dest.type}
                                </span>
                              </td>
                              <td>{dest.country || 'India'}</td>
                              <td>
                                <span className={`${styles.statusPill} ${dest.status !== 'Inactive' ? styles.statusActive : styles.statusDraft}`}>
                                  {dest.status || 'Active'}
                                </span>
                              </td>
                              <td>
                                <a 
                                  href={`/destinations/${dest.url_slug || dest.id}`} 
                                  target="_blank" 
                                  rel="noreferrer" 
                                  className={`${styles.tableActionBtn} ${styles.actionView}`}
                                >
                                  View
                                </a>
                                <button 
                                  type="button" 
                                  onClick={() => {
                                    setSelectedDestId(dest.id);
                                    setIsCreatingDest(false);
                                  }} 
                                  className={`${styles.tableActionBtn} ${styles.actionEdit}`}
                                >
                                  Edit
                                </button>
                                <button 
                                  type="button" 
                                  onClick={() => handleDeleteDestDirect(dest.id, dest.name, dest.url_slug)} 
                                  className={`${styles.tableActionBtn} ${styles.actionDelete}`}
                                >
                                  Delete
                                </button>
                              </td>
                            </tr>
                          ))}
                      </tbody>
                    </table>
                  </div>

                  <div className={styles.tableFooterRow}>
                    <span>Showing 1 to {destinations.length} of {destinations.length} entries</span>
                    <div className={styles.paginationWrapper}>
                      <button className={styles.paginationBtn}>Previous</button>
                      <button className={`${styles.paginationBtn} ${styles.paginationBtnActive}`}>1</button>
                    </div>
                  </div>
                </div>
              )}

              {/* FORM BUILDER (Two Column Model for Destinations) */}
              {(isCreatingDest || selectedDestId) && (
                <>
                <div className={styles.editorGrid}>
                  
                  {/* LEFT COLUMN: Main specifications (65%) */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', minWidth: 0 }}>
                    
                    {/* Destination Details Card */}
                    <div className={styles.formCard}>
                      <h4 className={styles.formCardTitle}>Destination Details</h4>
                      
                      <div className={styles.formRow}>
                        <div className="formGroup">
                          <label htmlFor="dest_name">Destination Name <span className="required-star">*</span></label>
                          <input
                            type="text"
                            name="name"
                            id="dest_name"
                            required
                            placeholder="e.g. Kerala, Thailand"
                            value={isCreatingDest ? newDest.name : selectedDest?.name || ''}
                            onChange={handleDestTextChange}
                          />
                        </div>

                        <div className="formGroup">
                          <label htmlFor="dest_slug">Destination ID / Slug (Unique) <span className="required-star">*</span></label>
                          <input
                            type="text"
                            name="id"
                            id="dest_slug"
                            required
                            placeholder="e.g. kerala, phuket"
                            disabled={!isCreatingDest}
                            value={isCreatingDest ? (newDest.id || newDest.url_slug || '') : (selectedDest?.id || '')}
                            onChange={handleDestTextChange}
                          />
                        </div>
                      </div>

                      <div className={styles.formRow}>
                        <div className="formGroup">
                          <label htmlFor="type">Category Type <span className="required-star">*</span></label>
                          <select
                            name="type"
                            id="type"
                            value={isCreatingDest ? newDest.type : selectedDest?.type || 'domestic'}
                            onChange={handleDestTextChange}
                          >
                            <option value="domestic">Domestic</option>
                            <option value="international">International</option>
                          </select>
                        </div>

                        <div className="formGroup">
                          <label htmlFor="parent_id">Parent Destination (Optional)</label>
                          <select
                            name="parent_id"
                            id="parent_id"
                            value={isCreatingDest ? (newDest.parent_id || '') : (selectedDest?.parent_id || '')}
                            onChange={handleDestTextChange}
                          >
                            <option value="">-- None (Self-Referenced Parent) --</option>
                            {destinations
                              .filter(d => d.id !== (isCreatingDest ? '' : selectedDestId) && d.parent_id === null)
                              .map(d => (
                                <option key={d.id} value={d.id}>{d.name}</option>
                              ))}
                          </select>
                        </div>
                      </div>

                      <div className={styles.formRow}>
                        <div className="formGroup">
                          <label htmlFor="order_no">Order No</label>
                          <input
                            type="number"
                            min="1"
                            name="order_no"
                            id="order_no"
                            placeholder="e.g. 1"
                            value={isCreatingDest ? (newDest.order_no ?? (destinations.length > 0 ? Math.max(0, ...destinations.map(d => Number(d.order_no) || 0)) + 1 : 1)) : (selectedDest?.order_no ?? '')}
                            onChange={handleDestTextChange}
                          />
                        </div>

                        <div className="formGroup">
                          <label htmlFor="dest_status">Status</label>
                          <select
                            name="status"
                            id="dest_status"
                            value={isCreatingDest ? newDest.status || 'Active' : selectedDest?.status || 'Active'}
                            onChange={handleDestTextChange}
                          >
                            <option value="Active">Active</option>
                            <option value="Inactive">Inactive</option>
                          </select>
                        </div>
                      </div>

                      <div className={styles.formRow} style={{ gridTemplateColumns: 'repeat(3, 1fr)' }}>
                        <div className="formGroup">
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem' }}>
                            <label htmlFor="country" style={{ margin: 0 }}>Country</label>
                            <button
                              type="button"
                              onClick={() => openLocationModal('country', 'dest')}
                              className={styles.btnAddLocationSmall}
                              title="Add a new country"
                            >
                              <span style={{ color: '#dc2626', fontWeight: 800 }}>+</span> Add New
                            </button>
                          </div>
                          <select
                            name="country"
                            id="country"
                            value={isCreatingDest ? newDest.country || '' : selectedDest?.country || ''}
                            onChange={handleDestTextChange}
                          >
                            <option value="">-- Select Country --</option>
                            {availableCountries.map(c => (
                              <option key={c} value={c}>{c}</option>
                            ))}
                            <option value="__ADD_NEW_COUNTRY__" style={{ fontWeight: 'bold', color: '#dc2626' }}>+ Add New Country...</option>
                          </select>
                        </div>

                        <div className="formGroup">
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem' }}>
                            <label htmlFor="state" style={{ margin: 0 }}>State / Province</label>
                            <button
                              type="button"
                              onClick={() => openLocationModal('state', 'dest')}
                              className={styles.btnAddLocationSmall}
                              title="Add a new state/province"
                            >
                              <span style={{ color: '#dc2626', fontWeight: 800 }}>+</span> Add New
                            </button>
                          </div>
                          <select
                            name="state"
                            id="state"
                            value={isCreatingDest ? newDest.state || '' : selectedDest?.state || ''}
                            onChange={handleDestTextChange}
                          >
                            <option value="">-- Select State --</option>
                            {destStates.map(s => (
                              <option key={s} value={s}>{s}</option>
                            ))}
                            <option value="__ADD_NEW_STATE__" style={{ fontWeight: 'bold', color: '#dc2626' }}>+ Add New State...</option>
                          </select>
                        </div>

                        <div className="formGroup">
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem' }}>
                            <label htmlFor="city" style={{ margin: 0 }}>City (Optional)</label>
                            <button
                              type="button"
                              onClick={() => openLocationModal('city', 'dest')}
                              className={styles.btnAddLocationSmall}
                              title="Add a new city"
                            >
                              <span style={{ color: '#dc2626', fontWeight: 800 }}>+</span> Add New
                            </button>
                          </div>
                          <select
                            name="city"
                            id="city"
                            value={isCreatingDest ? newDest.city || '' : selectedDest?.city || ''}
                            onChange={handleDestTextChange}
                          >
                            <option value="">-- Select City --</option>
                            {destCities.map(ct => (
                              <option key={ct} value={ct}>{ct}</option>
                            ))}
                            <option value="__ADD_NEW_CITY__" style={{ fontWeight: 'bold', color: '#dc2626' }}>+ Add New City...</option>
                          </select>
                        </div>
                      </div>

                      {/* Visibilities / Toggles inside card */}
                      <div style={{ marginTop: '1.5rem', borderTop: '1px solid var(--color-border)', paddingTop: '1.5rem' }}>
                        <label style={{ fontSize: '0.85rem', fontWeight: 800, color: 'var(--color-secondary-navy)', textTransform: 'uppercase', display: 'block', marginBottom: '1rem' }}>Display Configurations</label>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                          <label className={styles.checklistItem}>
                            <input
                              type="checkbox"
                              checked={isCreatingDest ? (newDest.show_on_home !== false) : (selectedDest?.show_on_home !== false)}
                              onChange={() => handleDestToggle('show_on_home')}
                            />
                            <span style={{ fontWeight: 700, color: '#15803d' }}>Show on Home Page (Popular Destination)</span>
                          </label>
                          <label className={styles.checklistItem}>
                            <input
                              type="checkbox"
                              checked={isCreatingDest ? Boolean(newDest.show_packages) : (selectedDest?.show_packages !== false && (selectedDest?.show_packages as any) !== 0 && (selectedDest?.show_packages as any) !== '0')}
                              onChange={() => handleDestToggle('show_packages')}
                            />
                            <span>Display Tour Packages</span>
                          </label>
                          <label className={styles.checklistItem}>
                            <input
                              type="checkbox"
                              checked={isCreatingDest ? Boolean(newDest.show_hotels) : (selectedDest?.show_hotels !== false && (selectedDest?.show_hotels as any) !== 0 && (selectedDest?.show_hotels as any) !== '0')}
                              onChange={() => handleDestToggle('show_hotels')}
                            />
                            <span>Display Hotels Near Destination</span>
                          </label>
                        </div>
                      </div>
                    </div>

                    {/* About Destination Overview Description Card */}
                    <div className={styles.formCard}>
                      <h4 className={styles.formCardTitle}>Destination Overview Description</h4>
                      <RichTextEditor
                        id="dest_overview"
                        label=""
                        value={isCreatingDest ? newDest.overview || '' : selectedDest?.overview || ''}
                        placeholder="Write detailed overview description for this destination..."
                        onChange={(val) => {
                          if (isCreatingDest) {
                            setNewDest(prev => ({ ...prev, overview: val }));
                          } else {
                            setSelectedDest(prev => prev ? { ...prev, overview: val } : null);
                          }
                        }}
                      />
                    </div>

                    {/* How to Reach Details Card */}
                    <div className={styles.formCard}>
                      <h4 className={styles.formCardTitle}>How to Reach Details</h4>
                      <RichTextEditor
                        id="dest_how_to_reach"
                        label=""
                        value={isCreatingDest ? newDest.how_to_reach || '' : selectedDest?.how_to_reach || ''}
                        placeholder="Explain travel methods (air, rail, road)..."
                        onChange={(val) => {
                          if (isCreatingDest) {
                            setNewDest(prev => ({ ...prev, how_to_reach: val }));
                          } else {
                            setSelectedDest(prev => prev ? { ...prev, how_to_reach: val } : null);
                          }
                        }}
                      />
                    </div>

                    {/* Best Time to Visit Details Card */}
                    <div className={styles.formCard}>
                      <h4 className={styles.formCardTitle}>Best Time to Visit Details</h4>
                      <RichTextEditor
                        id="dest_best_time"
                        label=""
                        value={isCreatingDest ? newDest.best_time_to_visit || '' : selectedDest?.best_time_to_visit || ''}
                        placeholder="Explain seasons and weather patterns..."
                        onChange={(val) => {
                          if (isCreatingDest) {
                            setNewDest(prev => ({ ...prev, best_time_to_visit: val }));
                          } else {
                            setSelectedDest(prev => prev ? { ...prev, best_time_to_visit: val } : null);
                          }
                        }}
                      />
                    </div>

                    {/* Top Places to Visit (Attractions) Card */}
                    <div className={styles.formCard}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                        <div>
                          <h4 className={styles.formCardTitle} style={{ margin: 0 }}>Top Places to Visit (Attractions)</h4>
                          <p style={{ margin: '0.25rem 0 0 0', fontSize: '0.85rem', color: 'var(--color-text-secondary)' }}>
                            Add tourist spots, parks, viewpoints, and monuments with timing, highlights, and fee details.
                          </p>
                        </div>
                        <button
                          type="button"
                          className="btn btn-outline"
                          style={{ padding: '0.4rem 0.85rem', fontSize: '0.85rem' }}
                          onClick={handleAddAttraction}
                        >
                          + Add New Place
                        </button>
                      </div>

                      {((isCreatingDest ? newDest.top_attractions : selectedDest?.top_attractions) || []).length === 0 ? (
                        <div style={{ padding: '2rem', textAlign: 'center', background: '#f8fafc', borderRadius: 'var(--radius-md)', border: '1px dashed var(--color-border)' }}>
                          <p style={{ margin: 0, color: 'var(--color-text-secondary)', fontSize: '0.9rem' }}>
                            No attractions added yet. Click <strong>+ Add New Place</strong> to add popular places to visit.
                          </p>
                        </div>
                      ) : (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                          {((isCreatingDest ? newDest.top_attractions : selectedDest?.top_attractions) || []).map((att, idx) => (
                            <div 
                              key={idx} 
                              style={{ 
                                background: '#f8fafc', 
                                border: '1px solid var(--color-border)', 
                                borderRadius: 'var(--radius-md)', 
                                padding: '1rem',
                                position: 'relative'
                              }}
                            >
                              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                                <span style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--color-secondary-navy)' }}>
                                  Place #{idx + 1}
                                </span>
                                <button
                                  type="button"
                                  style={{ background: 'transparent', border: 'none', color: '#ef4444', cursor: 'pointer', fontWeight: 600, fontSize: '0.8rem' }}
                                  onClick={() => handleDeleteAttraction(idx)}
                                >
                                  ✕ Remove Place
                                </button>
                              </div>

                              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', marginBottom: '0.75rem' }}>
                                <div className="formGroup" style={{ margin: 0 }}>
                                  <label style={{ fontSize: '0.8rem' }}>Attraction / Place Name <span className="required-star">*</span></label>
                                  <input
                                    type="text"
                                    placeholder="e.g. Eravikulam National Park"
                                    value={att.name || ''}
                                    onChange={(e) => handleUpdateAttraction(idx, 'name', e.target.value)}
                                  />
                                </div>
                                <div className="formGroup" style={{ margin: 0 }}>
                                  <label style={{ fontSize: '0.8rem' }}>Entry Fee</label>
                                  <input
                                    type="text"
                                    placeholder="e.g. INR 125 (Indian adults), INR 420 (foreign tourists)"
                                    value={att.fee || ''}
                                    onChange={(e) => handleUpdateAttraction(idx, 'fee', e.target.value)}
                                  />
                                </div>
                              </div>

                              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', marginBottom: '0.75rem' }}>
                                <div className="formGroup" style={{ margin: 0 }}>
                                  <label style={{ fontSize: '0.8rem' }}>Timings</label>
                                  <input
                                    type="text"
                                    placeholder="e.g. 07:30 AM – 04:00 PM"
                                    value={att.timings || ''}
                                    onChange={(e) => handleUpdateAttraction(idx, 'timings', e.target.value)}
                                  />
                                </div>
                                <div className="formGroup" style={{ margin: 0 }}>
                                  <label style={{ fontSize: '0.8rem' }}>Highlights</label>
                                  <input
                                    type="text"
                                    placeholder="e.g. Nilgiri Tahr spotting, Anamudi Peak views, trekking routes"
                                    value={att.highlights || ''}
                                    onChange={(e) => handleUpdateAttraction(idx, 'highlights', e.target.value)}
                                  />
                                </div>
                              </div>

                              <div className="formGroup" style={{ margin: 0 }}>
                                <label style={{ fontSize: '0.8rem' }}>Special Note (Optional)</label>
                                <input
                                  type="text"
                                  placeholder="e.g. Entry is controlled and tickets are issued in time slots during peak season"
                                  value={att.note || ''}
                                  onChange={(e) => handleUpdateAttraction(idx, 'note', e.target.value)}
                                />
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Related Tour Packages mapping */}
                    <div className={styles.formCard}>
                      <h4 className={styles.formCardTitle}>Related Tour Packages Mapping</h4>
                      <input
                        type="text"
                        placeholder="Search tour packages by title or country..."
                        className={styles.searchBar}
                        value={tourSearchQuery}
                        onChange={(e) => setTourSearchQuery(e.target.value)}
                      />
                      <div className={styles.checklistGrid}>
                        {filteredTours.map(tour => {
                          const isChecked = isCreatingDest
                            ? (newDest.related_tours || []).includes(tour.id)
                            : (selectedDest?.related_tours || []).includes(tour.id);
                          return (
                            <label key={tour.id} className={styles.checklistItem}>
                              <input
                                type="checkbox"
                                checked={isChecked}
                                onChange={() => handleDestRelatedTourToggle(tour.id)}
                              />
                              <span>{tour.title}</span>
                            </label>
                          );
                        })}
                      </div>
                    </div>

                    {/* Recommended Hotels mapping */}
                    <div className={styles.formCard}>
                      <h4 className={styles.formCardTitle}>Recommended Hotels Mapping</h4>
                      <input
                        type="text"
                        placeholder="Search hotels by name or location..."
                        className={styles.searchBar}
                        value={hotelSearchQuery}
                        onChange={(e) => setHotelSearchQuery(e.target.value)}
                      />
                      <div className={styles.checklistGrid}>
                        {filteredHotels.map(hotel => {
                          const isChecked = isCreatingDest
                            ? (newDest.related_hotels || []).includes(hotel.id)
                            : (selectedDest?.related_hotels || []).includes(hotel.id);
                          return (
                            <label key={hotel.id} className={styles.checklistItem}>
                              <input
                                type="checkbox"
                                checked={isChecked}
                                onChange={() => handleDestRelatedHotelToggle(hotel.id)}
                              />
                              <span>{hotel.name} ({[hotel.location, hotel.city, hotel.state].filter(Boolean).join(', ') || 'General'})</span>
                            </label>
                          );
                        })}
                      </div>
                    </div>

                  </div>

                  {/* RIGHT COLUMN: Media & SEO (35%) */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', minWidth: 0 }}>
                    
                    {/* Images Card */}
                    <div className={styles.formCard}>
                      <h4 className={styles.formCardTitle}>Images</h4>
                      
                      {/* Banner Image Block */}
                      <div className={styles.imageUploadCard}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                          <label style={{ fontSize: '0.8rem', fontWeight: 800, color: 'var(--color-secondary-navy)', textTransform: 'uppercase', margin: 0 }}>
                            Banner Image * <span style={{ fontSize: '0.75rem', color: '#64748b', fontWeight: 'normal', textTransform: 'none' }}>(Recommended: 1920 × 460 px, Max 1 MB)</span>
                          </label>
                          {(isCreatingDest ? newDest.banner_image : selectedDest?.banner_image) && (
                            <button
                              type="button"
                              onClick={() => {
                                if (isCreatingDest) setNewDest(prev => ({ ...prev, banner_image: null }));
                                else setSelectedDest(prev => prev ? { ...prev, banner_image: null } : null);
                              }}
                              style={{ background: '#ef4444', color: '#fff', border: 'none', borderRadius: '50%', width: '22px', height: '22px', fontSize: '0.8rem', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                              title="Remove/Replace Banner Image"
                            >
                              ✕
                            </button>
                          )}
                        </div>
                        <img 
                          src={getImageUrl((isCreatingDest ? newDest.banner_image : selectedDest?.banner_image) || '/images/default_hotel.png')} 
                          alt="Banner Preview" 
                          className={styles.imageCardPreview}
                          style={{ height: '90px', objectFit: 'cover' }}
                        />
                        <div className={styles.imageCardControls} style={{ gap: '0.6rem' }}>
                          <label className={styles.btnUploadFile} style={{ width: '100%', margin: 0 }}>
                            📤 Upload Banner Image File
                            <input 
                              type="file" 
                              accept="image/*" 
                              style={{ display: 'none' }}
                              onChange={(e) => handleLocalImageUploadForSection(e, 'banner')}
                            />
                          </label>

                          <input 
                            type="text" 
                            placeholder="Or paste image URL / Base64 string..."
                            value={(() => {
                              const url = isCreatingDest ? newDest.banner_image : selectedDest?.banner_image;
                              if (!url) return '';
                              if (url.startsWith('data:image/')) return '[Uploaded Image File]';
                              return url;
                            })()}
                            onChange={(e) => {
                              const val = e.target.value;
                              if (val === '[Uploaded Image File]') return;
                              if (isCreatingDest) setNewDest(prev => ({ ...prev, banner_image: val }));
                              else setSelectedDest(prev => prev ? { ...prev, banner_image: val } : null);
                            }}
                            className="formInput"
                            style={{ padding: '0.45rem 0.65rem', fontSize: '0.8rem', width: '100%', marginBottom: 0 }}
                          />

                          <div style={{ marginTop: '0.3rem', width: '100%', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                            <div>
                              <label style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--color-secondary-navy)', display: 'block', marginBottom: '0.2rem' }}>Banner Title / Heading</label>
                              <input 
                                type="text" 
                                placeholder="e.g. Explore Tropical Kerala"
                                value={isCreatingDest ? newDest.banner_heading || '' : selectedDest?.banner_heading || ''}
                                onChange={(e) => {
                                  const val = e.target.value;
                                  if (isCreatingDest) setNewDest(prev => ({ ...prev, banner_heading: val }));
                                  else setSelectedDest(prev => prev ? { ...prev, banner_heading: val } : null);
                                }}
                                className="formInput"
                                style={{ padding: '0.45rem 0.65rem', fontSize: '0.8rem', width: '100%', marginBottom: 0 }}
                              />
                            </div>
                            <div>
                              <label style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--color-secondary-navy)', display: 'block', marginBottom: '0.2rem' }}>Banner Subtitle / Tagline</label>
                              <input 
                                type="text" 
                                placeholder="e.g. God's Own Country - Backwaters & Hills"
                                value={isCreatingDest ? newDest.banner_tagline || '' : selectedDest?.banner_tagline || ''}
                                onChange={(e) => {
                                  const val = e.target.value;
                                  if (isCreatingDest) setNewDest(prev => ({ ...prev, banner_tagline: val }));
                                  else setSelectedDest(prev => prev ? { ...prev, banner_tagline: val } : null);
                                }}
                                className="formInput"
                                style={{ padding: '0.45rem 0.65rem', fontSize: '0.8rem', width: '100%', marginBottom: 0 }}
                              />
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Destination Image Gallery */}
                      <div className={styles.imageUploadCard}>
                        <label style={{ fontSize: '0.8rem', fontWeight: 800, color: 'var(--color-secondary-navy)', display: 'block', marginBottom: '0.5rem', textTransform: 'uppercase' }}>
                          Gallery Images <span style={{ fontSize: '0.75rem', color: '#64748b', fontWeight: 'normal', textTransform: 'none' }}>(Recommended size: 1200 × 800 px)</span>
                        </label>
                        <div className={styles.imageGridThumbnails}>
                          {getGalleryImagesOnly(isCreatingDest ? newDest.gallery : selectedDest?.gallery).map((img, idx) => {
                            const url = typeof img === 'string' ? img : img.url;
                            return (
                              <div key={idx} className={styles.thumbWrapper}>
                                <img src={getImageUrl(url)} alt={`Gallery ${idx}`} className={styles.thumbImg} />
                                <button 
                                  type="button" 
                                  className={styles.thumbRemoveBtn}
                                  onClick={() => handleRemoveGalleryImage(url)}
                                >
                                  ×
                                </button>
                              </div>
                            );
                          })}
                        </div>
                        <label className={styles.btnUploadFile} style={{ width: '100%' }}>
                          ➕ Add More Gallery Images
                          <input 
                            type="file" 
                            accept="image/*" 
                            style={{ display: 'none' }}
                            onChange={(e) => handleLocalImageUploadForSection(e, 'gallery')}
                          />
                        </label>
                      </div>

                    </div>

                    {/* SEO & URL Management Card */}
                    <div className={styles.formCard}>
                      <h4 className={styles.formCardTitle}>SEO & URL Management</h4>
                      
                      <div className="formGroup">
                        <label htmlFor="meta_title">Meta Title <span className="required-star">*</span></label>
                        <input
                          type="text"
                          name="meta_title"
                          id="meta_title"
                          placeholder="Page title for search engines"
                          value={isCreatingDest ? newDest.meta_title || '' : selectedDest?.meta_title || ''}
                          onChange={handleDestTextChange}
                        />
                      </div>

                      <div className="formGroup">
                        <label htmlFor="meta_description">Meta Description <span className="required-star">*</span></label>
                        <textarea
                          name="meta_description"
                          id="meta_description"
                          rows={3}
                          placeholder="Short snippet for Google (under 160 characters)"
                          value={isCreatingDest ? newDest.meta_description || '' : selectedDest?.meta_description || ''}
                          onChange={handleDestTextChange}
                        />
                      </div>

                      <div className="formGroup">
                        <label htmlFor="url_slug">Custom URL Slug <span className="required-star">*</span></label>
                        <input
                          type="text"
                          name="url_slug"
                          id="url_slug"
                          placeholder="e.g. kerala"
                          value={isCreatingDest ? (newDest.url_slug || newDest.id || '') : (selectedDest?.url_slug || '')}
                          onChange={handleDestTextChange}
                        />
                      </div>

                      <div className="formGroup">
                        <label htmlFor="canonical_url">Canonical URL</label>
                        <input
                          type="text"
                          name="canonical_url"
                          id="canonical_url"
                          placeholder="e.g. https://dynatours.com/destinations/kerala"
                          value={isCreatingDest ? newDest.canonical_url || '' : selectedDest?.canonical_url || ''}
                          onChange={handleDestTextChange}
                        />
                      </div>

                      <OgSeoFields
                        ogTitle={isCreatingDest ? newDest.og_title : selectedDest?.og_title}
                        ogDescription={isCreatingDest ? newDest.og_description : selectedDest?.og_description}
                        ogImage={isCreatingDest ? newDest.og_image : selectedDest?.og_image}
                        fallbackTitle={(isCreatingDest ? newDest.meta_title || newDest.name : selectedDest?.meta_title || selectedDest?.name) || 'Destination Guide'}
                        fallbackDescription={(isCreatingDest ? newDest.meta_description : selectedDest?.meta_description) || 'Explore attractions, stays, and tour packages.'}
                        fallbackImage={(isCreatingDest ? newDest.banner_image : selectedDest?.banner_image) || '/images/default_banner.png'}
                        onChange={(field, val) => {
                          if (isCreatingDest) {
                            setNewDest((prev) => ({ ...prev, [field]: val }));
                          } else if (selectedDest) {
                            setSelectedDest((prev) => (prev ? { ...prev, [field]: val } : prev));
                          }
                        }}
                      />
                    </div>

                  </div>

                </div>

                {/* Global Action Buttons */}
                <div style={{ marginTop: '2rem', padding: '1.5rem', background: '#ffffff', borderRadius: 'var(--radius-lg)', border: '1px solid var(--color-border)', boxShadow: 'var(--shadow-sm)', display: 'flex', justifyContent: 'flex-end', gap: '1rem' }}>
                  <button 
                    type="button" 
                    className="btn" 
                    style={{ background: '#64748b', color: '#ffffff', minWidth: '120px' }}
                    onClick={() => {
                      setIsCreatingDest(false);
                      setSelectedDestId('');
                      setSelectedDest(null);
                    }}
                  >
                    Cancel
                  </button>
                  <button 
                    type="button" 
                    className="btn btn-primary"
                    style={{ minWidth: '150px' }}
                    onClick={saveDestinationSettings}
                  >
                    {isCreatingDest ? 'Submit' : 'Update'}
                  </button>
                </div>
                </>
              )}
            </div>
          )}

          {/* ==========================================
             AMENITIES CRUD MANAGER
             ========================================== */}
          {activeTab === 'facilities' && (
            <div style={{ background: '#ffffff', padding: '2rem', borderRadius: 'var(--radius-lg)', boxShadow: 'var(--shadow-premium)', border: '1px solid var(--color-border)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', borderBottom: '1px solid var(--color-border)', paddingBottom: '1rem' }}>
                <div>
                  <h3 style={{ color: 'var(--color-secondary-navy)', fontSize: '1.25rem', fontWeight: 800, margin: 0 }}>Amenities Manager</h3>
                  <p style={{ color: 'var(--color-text-muted)', fontSize: '0.85rem', margin: '0.25rem 0 0 0' }}>Manage stay amenities, matching icons, and hover descriptions.</p>
                </div>
                {!isCreatingFacility && (
                  <button 
                    type="button" 
                    className="btn btn-primary"
                    onClick={() => {
                      setEditingFacilityId(null);
                      setFacilityForm({ name: '', icon: 'wifi', description: '' });
                      setIsCreatingFacility(true);
                    }}
                  >
                    + Add New Amenity
                  </button>
                )}
              </div>

              {isCreatingFacility ? (
                <div style={{ background: '#f8fafc', padding: '2rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)', marginBottom: '2rem' }}>
                  <h4 style={{ fontSize: '1.05rem', fontWeight: 800, color: 'var(--color-secondary-navy)', marginBottom: '1.5rem' }}>
                    {editingFacilityId === null ? 'Add New Amenity' : 'Edit Amenity Details'}
                  </h4>
                  <form onSubmit={handleFacilitySave}>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '1.5rem' }}>
                      <div className="formGroup">
                        <label>Amenity Name <span className="required-star">*</span></label>
                        <input
                          type="text"
                          placeholder="e.g. EV Charger, Spa"
                          className="formInput"
                          required
                          value={facilityForm.name || ''}
                          onChange={(e) => setFacilityForm(prev => ({ ...prev, name: e.target.value }))}
                        />
                      </div>
                      <div className="formGroup">
                        <label>Select Icon <span className="required-star">*</span></label>
                        <select
                          className="searchSelect"
                          style={{ width: '100%', height: '44px' }}
                          value={facilityForm.icon || 'wifi'}
                          onChange={(e) => setFacilityForm(prev => ({ ...prev, icon: e.target.value }))}
                        >
                          <option value="wifi">Wifi</option>
                          <option value="breakfast">Breakfast</option>
                          <option value="pool">Pool / Swimming Pool</option>
                          <option value="gym">Gym / Fitness</option>
                          <option value="yoga">Yoga / Meditation</option>
                          <option value="air conditioning">Air Conditioning / AC</option>
                          <option value="car parking">Car Parking / Parking</option>
                          <option value="jacuzzi">Jacuzzi / Hot Tub</option>
                          <option value="spa">Spa / Wellness</option>
                          <option value="restaurant">Restaurant / Dining</option>
                          <option value="bar">Bar / Lounge</option>
                          <option value="indoor games">Indoor Games</option>
                          <option value="activity">Activity / Compass</option>
                          <option value="airport transport">Airport Transport / Car</option>
                          <option value="sight seeing">Sightseeing / Camera</option>
                          <option value="tv">TV / Television</option>
                          <option value="balcony">Balcony / Terrace</option>
                          <option value="safe">Safe / Locker</option>
                          <option value="room service">Room Service</option>
                          <option value="tea maker">Coffee / Tea Maker</option>
                        </select>
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1rem' }}>
                      <button type="submit" className="btn btn-primary">Save Amenity</button>
                      <button 
                        type="button" 
                        className="btn btn-outline"
                        onClick={() => {
                          setIsCreatingFacility(false);
                          setEditingFacilityId(null);
                        }}
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                </div>
              ) : null}

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '1rem' }}>
                {facilities.map((fac) => (
                  <div 
                    key={fac.id} 
                    style={{ 
                      border: '1px solid var(--color-border)', 
                      borderRadius: 'var(--radius-md)', 
                      padding: '1.25rem', 
                      background: '#ffffff',
                      display: 'flex',
                      flexDirection: 'column',
                      position: 'relative'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
                      <div style={{ 
                        width: '36px', 
                        height: '36px', 
                        borderRadius: '50%', 
                        background: 'var(--color-secondary-navy-light)', 
                        display: 'flex', 
                        alignItems: 'center', 
                        justifyContent: 'center',
                        color: 'var(--color-primary-red)'
                      }}>
                        <AmenityIcon name={fac.icon} size={18} />
                      </div>
                      <strong style={{ fontSize: '0.95rem', color: 'var(--color-secondary-navy)' }}>{fac.name}</strong>
                    </div>
                    <div style={{ display: 'flex', gap: '0.5rem', borderTop: '1px solid var(--color-border)', paddingTop: '0.75rem' }}>
                      <button 
                        type="button" 
                        className="btn btn-outline btn-sm"
                        style={{ flexGrow: 1, padding: '4px 8px', fontSize: '0.75rem' }}
                        onClick={() => handleFacilityEdit(fac)}
                      >
                        Edit
                      </button>
                      <button 
                        type="button" 
                        className="btn btn-outline btn-sm"
                        style={{ flexGrow: 1, padding: '4px 8px', fontSize: '0.75rem', color: 'var(--color-primary-red)', borderColor: 'var(--color-primary-red)' }}
                        onClick={() => handleFacilityDelete(fac.id)}
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ==========================================
             PACKAGES MODULE (LIST & FORM DETAILS)
             ========================================== */}
          {activeTab === 'packages' && (
            <PackagesAdmin />
          )}

          {activeTab === 'visas' && (
            <VisasAdmin />
          )}

          {activeTab === 'flights' && (
            <FlightsAdmin />
          )}

          {/* ==========================================
             PLACEHOLDER MODULES (BOOKINGS, OFFERS)
             ========================================== */}
          {(activeTab === 'bookings' || activeTab === 'offers') && (
            <div className={styles.formCard} style={{ minHeight: '300px', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', textAlign: 'center' }}>
              <span style={{ fontSize: '3rem', marginBottom: '1rem' }}>🏗️</span>
              <h3 className={styles.formCardTitle} style={{ borderBottom: 'none', paddingBottom: 0, textTransform: 'capitalize' }}>
                {activeTab} Management Module
              </h3>
              <p style={{ color: 'var(--color-text-secondary)', maxWidth: '500px' }}>
                This section is currently under development. The sidebar layout, hotel and destination lists, and details forms have been successfully updated to the new mockup layout model.
              </p>
            </div>
          )}

          {activeTab === 'settings' && <ChangePasswordAdmin />}

          {activeTab === 'groupTours' && <GroupToursAdmin />}
          {activeTab === 'groupTourPage' && <GroupTourPageAdmin />}
          {activeTab === 'groupTourEnquiries' && <GroupTourEnquiriesAdmin />}
          {activeTab === 'aboutPage' && <AboutAdmin />}
          {activeTab === 'contactPage' && <ContactAdmin />}
          {activeTab === 'staff' && <StaffAdmin />}
          {activeTab === 'cruise' && <CruiseAdmin />}

        </main>
      </div>

      {/* ========================================================================= */}
      {/* ROOM CATEGORY BUILDER MODAL (Overlay) */}
      {/* ========================================================================= */}
      {isRoomModalOpen && (
        <div className={styles.modalOverlay}>
          <div className={styles.modalContent}>
            <div className={styles.modalHeader}>
              <h3 className={styles.modalTitle}>
                {editingRoomIndex === null ? 'Add Room Category' : `Editing Room Type: ${roomForm.type}`}
              </h3>
              <button className={styles.modalCloseBtn} onClick={() => setIsRoomModalOpen(false)}>×</button>
            </div>
            
            <div className={styles.modalBody}>
              <div className={styles.formRow}>
                <div className="formGroup">
                  <label>Room Category Name <span className="required-star">*</span></label>
                  <input
                    type="text"
                    placeholder="e.g. Deluxe Suite, Premium Garden Room"
                    className="formInput"
                    value={roomForm.type || ''}
                    onChange={(e) => setRoomForm(prev => ({ ...prev, type: e.target.value }))}
                  />
                </div>

                <div className="formGroup">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <label style={{ margin: 0 }}>Room Price ($ per night, optional)</label>
                    <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', cursor: 'pointer', fontSize: '0.75rem', fontWeight: 600, color: roomForm.show_price !== false ? '#166534' : '#64748b' }}>
                      <input
                        type="checkbox"
                        checked={roomForm.show_price !== false}
                        onChange={(e) => setRoomForm(prev => ({ ...prev, show_price: e.target.checked }))}
                        style={{ cursor: 'pointer', width: '15px', height: '15px', accentColor: '#E7282B' }}
                      />
                      <span>Show Price</span>
                    </label>
                  </div>
                  <input
                    type="text"
                    placeholder="e.g. 240"
                    className="formInput"
                    style={{ marginTop: '0.35rem' }}
                    value={roomForm.price || ''}
                    onChange={(e) => setRoomForm(prev => ({ ...prev, price: e.target.value ? Number(e.target.value) : undefined }))}
                  />
                </div>

                <div className="formGroup">
                  <label>Remaining Rooms</label>
                  <input
                    type="number"
                    placeholder="e.g. 5"
                    className="formInput"
                    value={roomForm.remaining_rooms || ''}
                    onChange={(e) => setRoomForm(prev => ({ ...prev, remaining_rooms: e.target.value ? Number(e.target.value) : undefined }))}
                  />
                </div>
              </div>

              <div className={styles.formRow}>
                <div className="formGroup">
                  <label>Max Occupancy <span className="required-star">*</span></label>
                  <input
                    type="text"
                    placeholder="e.g. 2 Adults"
                    className="formInput"
                    value={roomForm.occupancy || ''}
                    onChange={(e) => setRoomForm(prev => ({ ...prev, occupancy: e.target.value }))}
                  />
                </div>

                <div className="formGroup">
                  <label>Dimensions / Size (Optional)</label>
                  <input
                    type="text"
                    placeholder="e.g. 380 sq.ft"
                    className="formInput"
                    value={roomForm.size || ''}
                    onChange={(e) => setRoomForm(prev => ({ ...prev, size: e.target.value }))}
                  />
                </div>
              </div>

              <div className={styles.formRow}>
                <div className="formGroup">
                  <label>View Description (Optional)</label>
                  <input
                    type="text"
                    placeholder="e.g. Valley View"
                    className="formInput"
                    value={roomForm.view || ''}
                    onChange={(e) => setRoomForm(prev => ({ ...prev, view: e.target.value }))}
                  />
                </div>

                <div className="formGroup">
                  <label>Bed Configuration (Optional)</label>
                  <input
                    type="text"
                    placeholder="e.g. King Size Double Bed"
                    className="formInput"
                    value={roomForm.bed_type || ''}
                    onChange={(e) => setRoomForm(prev => ({ ...prev, bed_type: e.target.value }))}
                  />
                </div>
              </div>

              <div className="formGroup">
                <label>Breakfast Option</label>
                <select
                  className="searchSelect"
                  style={{ width: '100%' }}
                  value={roomForm.breakfast || 'Included'}
                  onChange={(e) => setRoomForm(prev => ({ ...prev, breakfast: e.target.value }))}
                >
                  <option value="Included">Breakfast Included</option>
                  <option value="Not Included">Room Only (Not Included)</option>
                  <option value="Complimentary High Tea">With High Tea Complimentary</option>
                </select>
              </div>

              <div className="formGroup">
                <label>Room Video Tour URL (YouTube / Vimeo / etc.)</label>
                <input
                  type="text"
                  placeholder="e.g. https://www.youtube.com/watch?v=..."
                  className="formInput"
                  value={roomForm.video_url || ''}
                  onChange={(e) => setRoomForm(prev => ({ ...prev, video_url: e.target.value }))}
                />
              </div>

              {/* Room images picker */}
              <div style={{ border: '1px solid var(--color-border)', borderRadius: 'var(--radius-md)', padding: '1rem', background: '#f8fafc' }}>
                <label style={{ fontSize: '0.8rem', fontWeight: 700, display: 'block', marginBottom: '0.5rem' }}>
                  Room Images Upload <span style={{ fontSize: '0.75rem', color: '#64748b', fontWeight: 'normal' }}>(Recommended size: 800 × 600 px)</span>
                </label>
                <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem' }}>
                  <input
                    type="text"
                    placeholder="Paste image web URL..."
                    className="formInput"
                    style={{ marginBottom: 0 }}
                    value={tempRoomImageUrl}
                    onChange={(e) => setTempRoomImageUrl(e.target.value)}
                  />
                  <button 
                    type="button" 
                    className="btn btn-secondary" 
                    onClick={() => addRoomImageUrl(tempRoomImageUrl)}
                  >
                    Add
                  </button>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.8rem', marginBottom: '1rem' }}>
                  <span>or Upload file:</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleRoomLocalImageUpload}
                  />
                </div>
                
                {/* Images grid for rooms */}
                <div className={styles.imageGrid} style={{ gridTemplateColumns: 'repeat(4, 1fr)', gap: '0.5rem', marginBottom: 0 }}>
                  {(roomForm.images || []).map((rmImg, rIdx) => (
                    <div key={rIdx} className={styles.imageCard}>
                      <img src={getImageUrl(rmImg)} alt="Room" className={styles.imagePreview} style={{ height: '70px' }} />
                      <div className={styles.imageCardControls} style={{ padding: '2px', justifyContent: 'center' }}>
                        <button
                          type="button"
                          className={styles.controlIconBtn}
                          onClick={() => removeRoomGalleryImage(rIdx)}
                          title="Remove Image"
                          style={{ color: 'var(--color-primary-red)', padding: 0 }}
                        >
                          🗑 Delete
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Room description */}
              <div className="formGroup">
                <label>Room Description Overview</label>
                <textarea
                  placeholder="Enter detailed room category description..."
                  className="formInput"
                  rows={3}
                  value={roomForm.description || ''}
                  onChange={(e) => setRoomForm(prev => ({ ...prev, description: e.target.value }))}
                ></textarea>
              </div>

              {/* Room amenities checklist */}
              <div className={styles.tagInputWrapper}>
                <label style={{ fontSize: '0.85rem', fontWeight: 700 }}>Select Room Amenities</label>
                <div className={styles.tagChecklist}>
                  {ROOM_AMENITIES_LIST.map((amenity) => {
                    const isChecked = (roomForm.amenities || []).includes(amenity);
                    return (
                      <label key={amenity} className={styles.tagLabel}>
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => handleRoomAmenityToggle(amenity)}
                        />
                        <span>{amenity}</span>
                      </label>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className={styles.modalFooter}>
              <button 
                type="button" 
                className="btn btn-outline" 
                onClick={() => setIsRoomModalOpen(false)}
              >
                Cancel
              </button>
              <button 
                type="button" 
                className="btn btn-primary" 
                onClick={saveRoomCategory}
              >
                Save Room Type
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ADD LOCATION MODAL (Country / State / City) */}
      {locationModal && (
        <div className={styles.modalOverlay} onClick={() => setLocationModal(null)} style={{ zIndex: 1100 }}>
          <div 
            className={styles.modalContent} 
            style={{ maxWidth: '460px', width: '90%' }} 
            onClick={(e) => e.stopPropagation()}
          >
            <div className={styles.modalHeader}>
              <h3 className={styles.modalTitle}>
                {locationModal.type === 'country' && 'Add New Country'}
                {locationModal.type === 'state' && 'Add New State / Province'}
                {locationModal.type === 'city' && 'Add New City'}
              </h3>
              <button 
                type="button" 
                className={styles.modalCloseBtn} 
                onClick={() => setLocationModal(null)}
              >
                ×
              </button>
            </div>

            <div className={styles.modalBody} style={{ padding: '1.5rem' }}>
              {locationModal.type === 'state' && (
                <div style={{ marginBottom: '1rem', padding: '0.6rem 0.85rem', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '6px', fontSize: '0.85rem', color: '#475569' }}>
                  Adding State to Country: <strong style={{ color: '#0f172a' }}>{locationModal.parentCountry}</strong>
                </div>
              )}

              {locationModal.type === 'city' && (
                <div style={{ marginBottom: '1rem', padding: '0.6rem 0.85rem', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '6px', fontSize: '0.85rem', color: '#475569' }}>
                  Country: <strong style={{ color: '#0f172a' }}>{locationModal.parentCountry}</strong>
                  {locationModal.parentState ? (
                    <> &bull; State: <strong style={{ color: '#0f172a' }}>{locationModal.parentState}</strong></>
                  ) : ''}
                </div>
              )}

              <label style={{ fontSize: '0.875rem', fontWeight: 700, color: '#1e293b', marginBottom: '0.5rem', display: 'block' }}>
                {locationModal.type === 'country' && 'Country Name *'}
                {locationModal.type === 'state' && 'State / Province Name *'}
                {locationModal.type === 'city' && 'City Name *'}
              </label>

              <input
                type="text"
                autoFocus
                value={newLocationInput}
                onChange={(e) => {
                  setNewLocationInput(e.target.value);
                  if (locationError) setLocationError('');
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleSaveNewLocation();
                  }
                }}
                placeholder={
                  locationModal.type === 'country' ? 'e.g. Maldives, France, Vietnam' :
                  locationModal.type === 'state' ? 'e.g. Male Atoll, Bavaria, Texas' :
                  'e.g. Male, Munich, Austin'
                }
                style={{
                  width: '100%',
                  padding: '0.75rem 0.9rem',
                  fontSize: '0.95rem',
                  border: locationError ? '1.5px solid #ef4444' : '1px solid #cbd5e1',
                  borderRadius: '6px',
                  outline: 'none',
                  boxSizing: 'border-box'
                }}
              />

              {locationError && (
                <p style={{ color: '#ef4444', fontSize: '0.8rem', marginTop: '0.4rem', fontWeight: 600 }}>
                  {locationError}
                </p>
              )}
            </div>

            <div className={styles.modalFooter} style={{ padding: '1rem 1.5rem', display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => setLocationModal(null)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="btn btn-primary"
                onClick={handleSaveNewLocation}
                style={{ background: '#0f172a', borderColor: '#0f172a', color: '#fff' }}
              >
                Add {locationModal.type === 'country' ? 'Country' : locationModal.type === 'state' ? 'State' : 'City'}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
