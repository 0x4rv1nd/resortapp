'use client';

import React, { useState, useEffect } from 'react';
import {
  Dialog,
  IconButton,
  Slider,
  Checkbox,
  FormControlLabel
} from '@mui/material';
import { Close } from '@mui/icons-material';
import { useRouter, useSearchParams } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { resortAPI, masterDataAPI } from '@/lib/api';

interface FilterModalProps {
  open: boolean;
  onClose: () => void;
}

export default function FilterModal({ open, onClose }: FilterModalProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [minRate, setMinRate] = useState<number>(0);
  const [maxRate, setMaxRate] = useState<number>(100000);
  const [stayType, setStayType] = useState<string[]>([]);
  const [selectedLocation, setSelectedLocation] = useState<string>('');
  const [selectedAmenities, setSelectedAmenities] = useState<string[]>([]);
  const [selectedEvents, setSelectedEvents] = useState<string[]>([]);
  const [selectedPropType, setSelectedPropType] = useState<string>('');

  const [cities, setCities] = useState<string[]>(['Goa', 'Manali', 'Rishikesh', 'Munnar', 'Udaipur']);
  const [amenities, setAmenities] = useState<string[]>(['Pool', 'Spa', 'WiFi', 'Kitchen']);
  const [events, setEvents] = useState<string[]>(['Weddings', 'Events']);
  const [propTypes, setPropTypes] = useState<string[]>(['Resorts', 'Homestays']);
  const [stayTypes, setStayTypes] = useState<string[]>(['Day Out', 'Night']);

  useEffect(() => {
    const fetchOptions = async () => {
      try {
        const filterRes = await resortAPI.getFilters();
        if (filterRes.data?.data?.locations?.length) setCities(filterRes.data.data.locations);
        const masterRes = await masterDataAPI.getAll();
        const masterData = masterRes.data?.data;
        if (masterData && Array.isArray(masterData)) {
          masterData.forEach((item: any) => {
            if (item.name === 'Amenities') setAmenities(item.data);
            if (item.name === 'Events') setEvents(item.data);
            if (item.name === 'Property type') setPropTypes(item.data);
            if (item.name === 'Stay type') setStayTypes(item.data);
          });
        }
      } catch (error) {
        console.error('Failed to fetch filter options:', error);
      }
    };
    if (open) fetchOptions();
  }, [open]);

  useEffect(() => {
    if (open) {
      setMinRate(parseInt(searchParams.get('minRate') || '0'));
      setMaxRate(parseInt(searchParams.get('maxRate') || '100000'));
      setStayType(searchParams.get('stay_type')?.split(',') || []);
      setSelectedLocation(searchParams.get('location') || '');
      setSelectedAmenities(searchParams.get('amenities')?.split(',') || []);
      setSelectedEvents(searchParams.get('events')?.split(',') || []);
      setSelectedPropType(searchParams.get('property_type') || '');
    }
  }, [open, searchParams]);

  const applyFilters = () => {
    const params = new URLSearchParams();
    if (minRate !== 0) params.set('minRate', minRate.toString());
    if (maxRate !== 100000) params.set('maxRate', maxRate.toString());
    if (stayType.length > 0) params.set('stay_type', stayType.join(','));
    if (selectedPropType) params.set('property_type', selectedPropType);
    if (selectedLocation) params.set('location', selectedLocation);
    if (selectedAmenities.length > 0) params.set('amenities', selectedAmenities.join(','));
    if (selectedEvents.length > 0) params.set('events', selectedEvents.join(','));
    router.push(`/?${params.toString()}`);
    onClose();
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullWidth
      maxWidth="sm"
      PaperProps={{
        sx: {
          borderRadius: { xs: '20px 20px 0 0', sm: 3 },
          m: { xs: 0, sm: 2 },
          height: { xs: 'calc(100% - 60px)', sm: '85vh' },
          marginTop: { xs: '60px', sm: 0 },
          maxHeight: { xs: '100%', sm: '85vh' },
          overflow: 'hidden'
        }
      }}
      slotProps={{
        backdrop: {
          sx: { backdropFilter: 'blur(4px)', backgroundColor: 'rgba(0,0,0,0.4)' }
        }
      }}
    >
      <div className="flex flex-col h-full bg-white">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-border-light bg-white sticky top-0 z-10">
          <IconButton onClick={onClose} size="small"><Close /></IconButton>
          <h2 className="text-[16px] font-bold text-text-main">Filters</h2>
          <div className="w-8" />
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-6 space-y-10 no-scrollbar">
          <section className="space-y-4">
            <h3 className="text-lg font-bold">Price range</h3>
            <div className="px-2">
              <Slider
                value={[minRate, maxRate]}
                onChange={(_, val) => { const r = val as number[]; setMinRate(r[0]); setMaxRate(r[1]); }}
                min={0} max={100000} step={1000}
                sx={{ color: '#FF385C' }}
              />
            </div>
            <div className="flex gap-4">
              <div className="flex-1 p-3 border rounded-xl bg-bg-offset"><p className="text-[10px] text-text-muted uppercase font-bold">Min</p><p className="font-bold">₹{minRate.toLocaleString()}</p></div>
              <div className="flex-1 p-3 border rounded-xl bg-bg-offset"><p className="text-[10px] text-text-muted uppercase font-bold">Max</p><p className="font-bold">₹{maxRate.toLocaleString()}</p></div>
            </div>
          </section>

          <section className="space-y-4">
            <h3 className="text-lg font-bold">Property type</h3>
            <div className="flex flex-wrap gap-2">
              {propTypes.map(type => (
                <motion.button
                  key={type}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setSelectedPropType(selectedPropType === type ? '' : type)}
                  className={`px-6 py-2.5 rounded-full border text-sm font-bold transition-all
                    ${selectedPropType === type ? 'bg-black text-white border-black' : 'border-border-main text-text-main'}
                  `}
                >
                  {type}
                </motion.button>
              ))}
            </div>
          </section>

          <section className="space-y-4 pb-10">
            <h3 className="text-lg font-bold">Amenities</h3>
            <div className="grid grid-cols-2 gap-y-2">
              {amenities.map(amen => (
                <FormControlLabel
                  key={amen}
                  control={<Checkbox checked={selectedAmenities.includes(amen)} onChange={() => {
                    setSelectedAmenities(prev => prev.includes(amen) ? prev.filter(a => a !== amen) : [...prev, amen]);
                  }} sx={{ color: '#222', '&.Mui-checked': { color: '#222' } }} />}
                  label={<span className="text-sm font-medium">{amen}</span>}
                />
              ))}
            </div>
          </section>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-border-light bg-white flex items-center justify-between pb-safe">
          <button onClick={() => { setMinRate(0); setMaxRate(100000); setStayType([]); setSelectedLocation(''); setSelectedAmenities([]); setSelectedEvents([]); setSelectedPropType(''); }} className="text-sm font-bold underline">Clear all</button>
          <motion.button 
            whileTap={{ scale: 0.95 }}
            onClick={applyFilters} 
            className="bg-black text-white px-8 py-3 rounded-xl font-bold"
          >
            Show results
          </motion.button>
        </div>
      </div>
    </Dialog>
  );
}
