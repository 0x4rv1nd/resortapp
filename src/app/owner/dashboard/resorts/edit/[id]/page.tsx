'use client';

import React, { useState, useRef, useEffect } from 'react';
import { useSession, signOut } from 'next-auth/react';
import { resortAPI, setAuthToken } from '@/lib/api';
import { useRouter, useParams } from 'next/navigation';
import { 
  ChevronLeft,
  AddPhotoAlternate,
  CloudUpload,
  KeyboardArrowRight,
  KeyboardArrowLeft,
  Delete
} from '@mui/icons-material';
import { CircularProgress } from '@mui/material';
import Link from 'next/link';
import PageSkeleton from '@/components/PageSkeleton';

export default function EditResort() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const params = useParams();
  const id = params?.id as string;
  
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [step, setStep] = useState(1);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    location: '',
    address: '',
    area: '',
    contactNumber: '',
    pricePerNight: '',
    maxGuests: '2',
    rooms: '1',
    property_type: 'Resorts',
    stay_type: 'Night',
    amenities: [] as string[],
    events: [] as string[],
    images: [] as string[],
    latitude: '0',
    longitude: '0',
    enableRoomManagement: false,
  });

  useEffect(() => {
    if (status === 'loading') return;
    if (status !== 'authenticated') {
      router.push('/login');
      return;
    }

    if (!id) return;

    const fetchResort = async () => {
      try {
        setFetching(true);
        if (session?.accessToken) setAuthToken(session.accessToken);
        const res = await resortAPI.getById(id);
        const resort = res.data?.data || res.data;
        
        if (resort) {
          setFormData({
            name: resort.name || '',
            description: resort.description || '',
            location: resort.location || '',
            address: resort.address || '',
            area: resort.area || '',
            contactNumber: resort.contactNumber || '',
            pricePerNight: resort.pricePerNight?.toString() || '',
            maxGuests: resort.maxGuests?.toString() || '2',
            rooms: resort.rooms?.toString() || '1',
            property_type: resort.property_type || 'Resorts',
            stay_type: resort.stay_type || 'Night',
            amenities: Array.isArray(resort.amenities) ? resort.amenities : [],
            events: Array.isArray(resort.events) ? resort.events : [],
            images: Array.isArray(resort.images) && resort.images.length > 0 
              ? resort.images 
              : resort.image ? [resort.image] : [],
            latitude: resort.latitude?.toString() || '0',
            longitude: resort.longitude?.toString() || '0',
            enableRoomManagement: resort.enableRoomManagement || false,
          });
        }
      } catch (error: any) {
        if (error?.response?.status === 401) {
          signOut({ callbackUrl: '/login' });
          return;
        }
        console.error('Failed to fetch resort details:', error);
        alert('Failed to load resort data. Redirecting back...');
        router.push('/owner/dashboard/resorts');
      } finally {
        setFetching(false);
      }
    };

    fetchResort();
  }, [id, session, status, router]);

  const amenitiesList = [
    'Wifi', 'Kitchen', 'Free parking', 'Pool', 'Air conditioning', 
    'Beach access', 'Gym', 'Workspace', 'TV', 'Dryer', 'Breakfast', 'CCTV'
  ];

  const propertyTypes = ['Resorts', 'Homestays', 'Hotels', 'Villas'];
  const stayTypes = ['Day Out', 'Night', 'hourly'];
  const eventsList = ['Wedding', 'Party', 'Corporate', 'Birthday'];

  const handleToggleItem = (item: string, field: 'amenities' | 'events') => {
    setFormData(prev => ({
      ...prev,
      [field]: prev[field].includes(item) 
        ? prev[field].filter(a => a !== item)
        : [...prev[field], item]
    }));
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    try {
      setUploading(true);
      const uploadFormData = new FormData();
      Array.from(files).forEach(file => {
        uploadFormData.append('images', file);
      });

      if (session?.accessToken) setAuthToken(session.accessToken);
      const res = await resortAPI.uploadImages(uploadFormData);
      
      if (res.data?.success || res.status === 200) {
        const newImages = res.data?.data || [];
        setFormData(prev => ({
          ...prev,
          images: [...prev.images, ...newImages]
        }));
      }
    } catch (error) {
      console.error("Upload failed:", error);
      alert("Failed to upload images. Please check your R2 configuration.");
    } finally {
      setUploading(false);
    }
  };

  const removeImage = (index: number) => {
    setFormData(prev => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== index)
    }));
  };

  const handleSubmit = async () => {
    try {
      if (!formData.name || !formData.pricePerNight || !formData.address || !formData.rooms) {
        alert('Please fill in all required fields (Name, Price, Address, Rooms)');
        return;
      }

      setLoading(true);
      const payload = {
        ...formData,
        pricePerNight: Number(formData.pricePerNight),
        maxGuests: Number(formData.maxGuests),
        rooms: Number(formData.rooms),
        latitude: Number(formData.latitude),
        longitude: Number(formData.longitude),
        image: formData.images[0] || 'https://images.unsplash.com/photo-1540553016722-983e48a2cd10?auto=format&fit=crop&w=800&q=80',
        images: formData.images,
      };

      if (session?.accessToken) setAuthToken(session.accessToken);
      const res = await resortAPI.update(id, payload);
      
      if (res.status === 200 || res.status === 201) {
        router.push('/owner/dashboard/resorts');
      }
    } catch (error: any) {
      if (error.response?.status === 401) {
        signOut({ callbackUrl: '/login' });
        return;
      }
      console.error("Failed to update resort:", error);
      const msg = error.response?.data?.message || 'Failed to update resort listing';
      alert(msg);
    } finally {
      setLoading(false);
    }
  };

  const renderStep = () => {
    switch(step) {
      case 1:
        return (
          <div className="space-y-6 animate-in fade-in duration-500">
            <h2 className="text-[24px] font-bold text-text-main">Basic Information</h2>
            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-[14px] font-semibold text-text-main">Resort Name *</label>
                <input 
                  type="text" name="name" value={formData.name} onChange={handleInputChange}
                  placeholder="e.g. Sunset Paradise" 
                  className="w-full p-4 border border-border-main rounded-xl focus:ring-2 focus:ring-brand outline-none transition-all"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-[14px] font-semibold text-text-main">Property Type</label>
                  <select name="property_type" value={formData.property_type} onChange={handleInputChange} className="w-full p-4 border border-border-main rounded-xl bg-white">
                    {propertyTypes.map(t => <option key={t} value={t}>{t}</option>)}
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-[14px] font-semibold text-text-main">Stay Duration</label>
                  <select name="stay_type" value={formData.stay_type} onChange={handleInputChange} className="w-full p-4 border border-border-main rounded-xl bg-white">
                    {stayTypes.map(t => <option key={t} value={t}>{t}</option>)}
                  </select>
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-[14px] font-semibold text-text-main">Contact Number</label>
                <input 
                  type="text" name="contactNumber" value={formData.contactNumber} onChange={handleInputChange}
                  placeholder="e.g. 9876543210" 
                  className="w-full p-4 border border-border-main rounded-xl outline-none"
                />
              </div>
              <div className="space-y-2">
                <label className="text-[14px] font-semibold text-text-main">Property Description *</label>
                <textarea 
                  name="description" value={formData.description} onChange={handleInputChange} rows={4}
                  placeholder="Tell guests what makes your property special..." 
                  className="w-full p-4 border border-border-main rounded-xl outline-none"
                />
              </div>
            </div>
          </div>
        );
      case 2:
        return (
          <div className="space-y-6 animate-in fade-in duration-500">
            <h2 className="text-[24px] font-bold text-text-main">Location & Address</h2>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-[14px] font-semibold text-text-main">City (Location) *</label>
                  <input 
                    type="text" name="location" value={formData.location} onChange={handleInputChange}
                    placeholder="e.g. Goa" className="w-full p-4 border border-border-main rounded-xl"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[14px] font-semibold text-text-main">Area / Landmark *</label>
                  <input 
                    type="text" name="area" value={formData.area} onChange={handleInputChange}
                    placeholder="e.g. Near Baga Beach" className="w-full p-4 border border-border-main rounded-xl"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-[14px] font-semibold text-text-main">Full Address *</label>
                <input 
                  type="text" name="address" value={formData.address} onChange={handleInputChange}
                  placeholder="Street name, Building number..." className="w-full p-4 border border-border-main rounded-xl"
                />
              </div>
              <div className="grid grid-cols-2 gap-4 pt-2">
                <div className="space-y-2">
                  <label className="text-[12px] font-semibold text-text-muted">Latitude (Optional)</label>
                  <input type="text" name="latitude" value={formData.latitude} onChange={handleInputChange} className="w-full p-3 border border-border-main rounded-xl text-[13px]" />
                </div>
                <div className="space-y-2">
                  <label className="text-[12px] font-semibold text-text-muted">Longitude (Optional)</label>
                  <input type="text" name="longitude" value={formData.longitude} onChange={handleInputChange} className="w-full p-3 border border-border-main rounded-xl text-[13px]" />
                </div>
              </div>
            </div>
          </div>
        );
      case 3:
        return (
          <div className="space-y-6 animate-in fade-in duration-500">
            <h2 className="text-[24px] font-bold text-text-main">Pricing & Rooms</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="space-y-2">
                <label className="text-[14px] font-semibold text-text-main">Price (INR) *</label>
                <input 
                  type="number" name="pricePerNight" value={formData.pricePerNight} onChange={handleInputChange}
                  placeholder="2500" className="w-full p-4 border border-border-main rounded-xl"
                />
              </div>
              <div className="space-y-2">
                <label className="text-[14px] font-semibold text-text-main">Total Rooms *</label>
                <input 
                  type="number" name="rooms" value={formData.rooms} onChange={handleInputChange}
                  className="w-full p-4 border border-border-main rounded-xl"
                />
              </div>
                <input 
                  type="number" name="maxGuests" value={formData.maxGuests} onChange={handleInputChange}
                  placeholder="2" className="w-full p-4 border border-border-main rounded-xl"
                />
            </div>

            <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-xl p-6 mt-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-[18px] font-semibold text-text-main">Room Management</h3>
                  <p className="text-text-muted text-[14px] mt-1">Enable to add individual rooms with different prices and availability</p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input 
                    type="checkbox" 
                    name="enableRoomManagement"
                    checked={formData.enableRoomManagement}
                    onChange={(e) => setFormData(prev => ({ ...prev, enableRoomManagement: e.target.checked }))}
                    className="sr-only peer" 
                  />
                  <div className="w-14 h-7 bg-gray-300 peer-focus:ring-2 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-[4px] after:bg-white after:rounded-full after:h-6 after:w-6 after:transition-all peer-checked:bg-blue-600"></div>
                </label>
              </div>
            </div>
            
            <div className="space-y-4 pt-4">
              <h3 className="text-[18px] font-semibold text-text-main">Amenities</h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {amenitiesList.map(item => (
                  <button
                    key={item} onClick={() => handleToggleItem(item, 'amenities')}
                    className={`p-3 border rounded-xl text-[13px] font-medium transition-all ${
                      formData.amenities.includes(item)
                        ? 'border-text-main bg-bg-offset ring-1 ring-text-main' : 'border-border-main hover:border-text-main bg-white'
                    }`}
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>
          </div>
        );
      case 4:
        return (
          <div className="space-y-6 animate-in fade-in duration-500">
            <h2 className="text-[24px] font-bold text-text-main">Photos & Events</h2>
            <p className="text-text-muted">High-quality photos and special event tags help listings stand out.</p>
            
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <button 
                onClick={() => fileInputRef.current?.click()}
                disabled={uploading}
                className="aspect-square border-2 border-dashed border-border-main rounded-2xl flex flex-col items-center justify-center gap-2 hover:bg-bg-offset transition-all text-text-muted hover:text-text-main disabled:opacity-50"
              >
                {uploading ? <CircularProgress size={24} color="inherit" /> : <AddPhotoAlternate sx={{ fontSize: 32 }} />}
                <span className="text-[12px] font-bold uppercase">{uploading ? 'Uploading...' : 'Add Photos'}</span>
              </button>
              <input 
                type="file" 
                ref={fileInputRef} 
                onChange={handleFileChange} 
                multiple 
                accept="image/*" 
                className="hidden" 
              />
              
              {formData.images.map((url, index) => (
                <div key={index} className="aspect-square rounded-2xl overflow-hidden relative group border border-border-light">
                   {/* eslint-disable-next-line @next/next/no-img-element */}
                   <img src={url} alt="Room" className="w-full h-full object-cover" />
                   <button 
                     onClick={() => removeImage(index)}
                     className="absolute top-2 right-2 w-7 h-7 bg-white/90 rounded-full flex items-center justify-center text-red-500 shadow-md opacity-0 group-hover:opacity-100 transition-all hover:bg-white"
                   >
                     <Delete sx={{ fontSize: 16 }} />
                   </button>
                   {index === 0 && (
                     <div className="absolute bottom-2 left-2 px-2 py-1 bg-brand text-white text-[10px] font-bold rounded shadow-sm">HERO</div>
                   )}
                </div>
              ))}
            </div>

            <div className="space-y-4 pt-4">
              <h3 className="text-[18px] font-semibold text-text-main">Allowed Events</h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {eventsList.map(item => (
                  <button
                    key={item} onClick={() => handleToggleItem(item, 'events')}
                    className={`p-3 border rounded-xl text-[13px] font-medium transition-all ${
                      formData.events.includes(item)
                        ? 'border-orange-500 bg-orange-50 ring-1 ring-orange-500' : 'border-border-main bg-white'
                    }`}
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>
          </div>
        );
    }
  };

  if (fetching) return <PageSkeleton />;

  return (
    <div className="min-h-screen bg-white pb-20">
      <div className="max-w-[800px] mx-auto px-4 py-12">
        <Link href="/owner/dashboard/resorts" className="flex items-center gap-2 text-text-muted hover:text-text-main mb-8 font-medium">
          <ChevronLeft />
          Back to Resorts
        </Link>
        
        <div className="flex justify-between items-center mb-10">
          <div>
            <h1 className="text-[32px] font-bold text-text-main">Edit Resort</h1>
            <p className="text-text-muted font-medium mt-1">Step {step} of 4</p>
          </div>
          <div className="flex gap-1">
            {[1, 2, 3, 4].map(s => (
              <div key={s} className={`h-2 w-10 rounded-full ${s <= step ? 'bg-orange-500' : 'bg-border-light'}`} />
            ))}
          </div>
        </div>

        <div className="min-h-[400px]">
          {renderStep()}
        </div>

        <div className="mt-12 pt-8 border-t border-border-light flex justify-between">
          {step > 1 ? (
            <button 
              onClick={() => setStep(s => s - 1)}
              className="flex items-center gap-2 px-6 py-3 font-bold text-text-main hover:bg-bg-offset rounded-xl transition-all"
            >
              <KeyboardArrowLeft />
              Back
            </button>
          ) : <div />}
          
          {step < 4 ? (
            <button 
              onClick={() => setStep(s => s + 1)}
              className="flex items-center gap-2 bg-text-main text-white px-8 py-3 rounded-xl font-bold hover:bg-opacity-90 transition-all focus:ring-4 focus:ring-bg-offset"
            >
              Next
              <KeyboardArrowRight />
            </button>
          ) : (
            <button 
              onClick={handleSubmit}
              disabled={loading}
              className="bg-brand text-white px-12 py-3 rounded-xl font-bold hover:bg-brand-dark transition-all disabled:opacity-50"
            >
              {loading ? <CircularProgress size={24} color="inherit" /> : 'Update Listing'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
