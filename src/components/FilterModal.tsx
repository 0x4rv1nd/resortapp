'use client';

import React, { useState, useEffect } from 'react';
import {
  Dialog,
  Slide,
  IconButton,
  Slider,
  Checkbox,
  FormControlLabel
} from '@mui/material';
import { Close } from '@mui/icons-material';
import { TransitionProps } from '@mui/material/transitions';
import { useRouter, useSearchParams } from 'next/navigation';

const Transition = React.forwardRef(function Transition(
  props: TransitionProps & {
    children: React.ReactElement<any, any>;
  },
  ref: React.Ref<unknown>,
) {
  return <Slide direction="up" ref={ref} {...props} />;
});

import { resortAPI, masterDataAPI } from '@/lib/api';

// Advanced Filters Data (Fallbacks)
const DEFAULT_CITIES = ['Goa', 'Manali', 'Rishikesh', 'Munnar', 'Udaipur', 'Shimla', 'Jaipur', 'Wayanad'];
const DEFAULT_AMENITIES = ['Pool', 'Spa', 'WiFi', 'Mountain view', 'Kitchen', 'Gym', 'Parking', 'AC'];
const DEFAULT_EVENTS = ['Weddings', 'Events', 'Parties'];
const DEFAULT_PROPERTY_TYPES = ['Resorts', 'Homestays'];
const DEFAULT_STAY_TYPES = ['Day Out', 'Night', 'hourly'];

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

  // Dynamic Options
  const [cities, setCities] = useState<string[]>(DEFAULT_CITIES);
  const [amenities, setAmenities] = useState<string[]>(DEFAULT_AMENITIES);
  const [events, setEvents] = useState<string[]>(DEFAULT_EVENTS);
  const [propTypes, setPropTypes] = useState<string[]>(DEFAULT_PROPERTY_TYPES);
  const [stayTypes, setStayTypes] = useState<string[]>(DEFAULT_STAY_TYPES);

  useEffect(() => {
    const fetchOptions = async () => {
      try {
        // Fetch legacy filters for locations (and fallbacks)
        const filterRes = await resortAPI.getFilters();
        if (filterRes.data?.data?.locations?.length) {
          setCities(filterRes.data.data.locations);
        }

        // Fetch Master Data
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
    if (open) {
      fetchOptions();
    }
  }, [open]);

  // Sync state from URL
  useEffect(() => {
    if (open) {
      const minParam = searchParams.get('minRate');
      const maxParam = searchParams.get('maxRate');
      const stayParam = searchParams.get('stay_type');
      const locParam = searchParams.get('location');
      const amenParam = searchParams.get('amenities');
      const eventParam = searchParams.get('events');
      const propParam = searchParams.get('property_type');

      if (minParam) setMinRate(parseInt(minParam));
      else setMinRate(0);

      if (maxParam) setMaxRate(parseInt(maxParam));
      else setMaxRate(100000);

      if (stayParam) setStayType(stayParam.split(','));
      else setStayType([]);

      if (locParam) setSelectedLocation(locParam);
      else setSelectedLocation('');

      if (amenParam) setSelectedAmenities(amenParam.split(','));
      else setSelectedAmenities([]);

      if (eventParam) setSelectedEvents(eventParam.split(','));
      else setSelectedEvents([]);

      if (propParam) setSelectedPropType(propParam);
      else setSelectedPropType('');
    }
  }, [open, searchParams]);

  const toggleList = (item: string, list: string[], setter: (val: string[]) => void) => {
    setter(list.includes(item) ? list.filter(i => i !== item) : [...list, item]);
  };

  const applyFilters = () => {
    const params = new URLSearchParams();

    // Only include if user changed from default
    if (minRate !== 0) params.set('minRate', minRate.toString());
    if (maxRate !== 100000) params.set('maxRate', maxRate.toString());

    if (stayType.length > 0) params.set('stay_type', stayType.join(','));

    if (selectedPropType) {
      params.set('property_type', selectedPropType);
    }

    if (selectedLocation) {
      params.set('location', selectedLocation);
    }

    if (selectedAmenities.length > 0) {
      params.set('amenities', selectedAmenities.join(','));
    }

    if (selectedEvents.length > 0) {
      params.set('events', selectedEvents.join(','));
    }

    router.push(`/?${params.toString()}`);
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      TransitionComponent={Transition}
      keepMounted
      fullWidth
      maxWidth="sm"
      PaperProps={{
        sx: {
          borderRadius: { xs: 0, sm: 3 },
          m: { xs: 0, sm: 2 },
          height: { xs: '100%', sm: 'auto' },
          maxHeight: { xs: '100%', sm: '85vh' },
        }
      }}
      slotProps={{
        backdrop: {
          sx: { backdropFilter: 'blur(4px)', backgroundColor: 'rgba(0,0,0,0.5)' }
        }
      }}
    >
      {/* Header */}
      <div className="flex items-center justify-between p-4 md:p-6 border-b border-border-light sticky top-0 bg-white z-10">
        <IconButton onClick={onClose} edge="start" size="small"><Close /></IconButton>
        <h2 className="text-[16px] font-bold text-text-main flex-1 text-center pr-8">Advanced Filters</h2>
      </div>

      {/* Body */}
      <div className="p-4 md:p-6 overflow-y-auto no-scrollbar pb-24 flex flex-col gap-8">

        {/* Stay Type */}
        <h3 className="text-[16px] sm:text-[18px] font-bold text-text-main">
          Stay Type
        </h3>

        <section className="space-y-3 sm:space-y-4">
          <div className="flex flex-wrap gap-2 sm:gap-4">
            {stayTypes.map((type) => (
              <FormControlLabel
                key={type}
                className="mr-0"
                control={
                  <Checkbox
                    color="primary"
                    checked={stayType.includes(type)}
                    onChange={(e) => {
                      if (e.target.checked) {
                        setStayType([...stayType, type]);
                      } else {
                        setStayType(stayType.filter((item) => item !== type));
                      }
                    }}
                  />
                }
                label={
                  <span className="text-[13px] sm:text-[15px] font-medium">
                    {type === "Night" ? "Night stay" : type}
                  </span>
                }
              />
            ))}
          </div>
        </section>

        {/* Property Type */}
        <section className="space-y-3 sm:space-y-4">
          <h3 className="text-[16px] sm:text-[18px] font-bold text-text-main">
            Property Type
          </h3>

          <div className="flex flex-wrap gap-2 sm:gap-3">
            {propTypes.map((type) => (
              <button
                type="button"
                key={type}
                onClick={() => setSelectedPropType(type)}
                className={`px-4 sm:px-6 py-2 rounded-full border text-[13px] sm:text-[14px] font-bold transition-all
          ${selectedPropType === type
                    ? "bg-[#222] text-white border-[#222]"
                    : "bg-transparent border-border-main text-text-main hover:border-text-main"
                  }`}
              >
                {type}
              </button>
            ))}
          </div>
        </section>

        {/* Location (City Selection) */}
        <section className="space-y-4">
          <h3 className="text-[18px] font-bold text-text-main">Location</h3>
          <div className="flex flex-wrap gap-2">
            {cities.map(city => (
              <button
                type="button"
                key={city}
                onClick={() => setSelectedLocation(selectedLocation === city ? '' : city)}
                className={`px-4 py-2 rounded-full border text-[13px] font-medium transition-all
                    ${selectedLocation === city ? 'bg-brand/10 border-brand text-brand' : 'border-border-main hover:border-brand text-text-muted'}
                  `}
              >
                {city}
              </button>
            ))}
          </div>
        </section>

        <div className="h-[1px] w-full bg-border-light" />

        {/* Price Slider */}
        <section className="space-y-4">
          <h3 className="text-[18px] font-bold text-text-main">Price range (per night)</h3>
          <div className="px-2 pb-2">
            <Slider
              value={[minRate, maxRate]}
              onChange={(_, val) => { const r = val as number[]; setMinRate(r[0]); setMaxRate(r[1]); }}
              min={0} max={100000} step={1000}
              sx={{ color: '#222', '& .MuiSlider-thumb': { width: 24, height: 24, bgcolor: '#fff', border: '1px solid #ddd' } }}
            />
          </div>
          <div className="flex items-center gap-4">
            <div className="flex-1 p-3 border rounded-xl bg-gray-50"><p className="text-[10px] text-muted-foreground uppercase font-semibold">Min</p><p className="font-bold">₹{minRate.toLocaleString()}</p></div>
            <div className="flex-1 p-3 border rounded-xl bg-gray-50"><p className="text-[10px] text-muted-foreground uppercase font-semibold">Max</p><p className="font-bold">₹{maxRate.toLocaleString()}</p></div>
          </div>
        </section>

        {/* Amenities */}
        <section className="space-y-4">
          <h3 className="text-[18px] font-bold text-text-main">Essential Amenities</h3>
          <div className="grid grid-cols-2 gap-y-2">
            {amenities.map(amen => (
              <FormControlLabel
                key={amen}
                control={<Checkbox checked={selectedAmenities.includes(amen)} onChange={() => toggleList(amen, selectedAmenities, setSelectedAmenities)} />}
                label={<span className="text-[14px]">{amen}</span>}
              />
            ))}
          </div>
        </section>

        {/* Event Support */}
        <section className="space-y-4">
          <div className="p-4 bg-brand/5 rounded-2xl border border-brand/20">
            <h3 className="text-[16px] font-bold text-brand mb-3">Event & Celebration Friendly</h3>
            <div className="flex flex-wrap gap-4">
              {events.map(event => (
                <FormControlLabel
                  key={event}
                  control={<Checkbox checked={selectedEvents.includes(event)} onChange={() => toggleList(event, selectedEvents, setSelectedEvents)} sx={{ color: '#0064D2', '&.Mui-checked': { color: '#0064D2' } }} />}
                  label={<span className="text-[14px] font-semibold text-text-main">{event}</span>}
                />
              ))}
            </div>
          </div>
        </section>

      </div>

      {/* Footer */}
      <div className="p-4 md:p-6 border-t border-border-light bg-white sticky bottom-0 z-10 flex items-center justify-between font-bold">
        <button type="button" onClick={() => { setMinRate(0); setMaxRate(100000); setStayType([]); setSelectedLocation(''); setSelectedAmenities([]); setSelectedEvents([]); setSelectedPropType(''); }} className="text-[14px] underline">Clear all</button>
        <button type="button" onClick={applyFilters} className="bg-brand text-white px-10 py-3 rounded-xl hover:bg-brand-dark transition-all">Show results</button>
      </div>
    </Dialog >
  );
}
