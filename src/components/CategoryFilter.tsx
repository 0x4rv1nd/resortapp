'use client';

import React from 'react';
import { 
  Pool, 
  BeachAccess, 
  Terrain, 
  Villa, 
  LocalFireDepartment,
  Tune,
  House
} from '@mui/icons-material';
import { useRouter } from 'next/navigation';

const categories = [
  { label: 'Trending', icon: LocalFireDepartment },
  { label: 'Mountains', icon: Terrain },
  { label: 'Beachfront', icon: BeachAccess },
  { label: 'Amazing pools', icon: Pool },
  { label: 'Luxury', icon: Villa },
  { label: 'Homestay', icon: House },
];

interface CategoryFilterProps {
  selectedCategory?: string;
  onCategoryChange: (category: string) => void;
}

export default function CategoryFilter({ selectedCategory, onCategoryChange }: CategoryFilterProps) {
  const router = useRouter();

  return (
    <div className="flex items-center justify-between w-full h-20">

      {/* Categories Scroll */}
      <div className="flex items-center justify-between overflow-x-auto no-scrollbar scroll-smooth flex-grow py-2">
        {categories.map((cat) => {
          const Icon = cat.icon;
          const isActive = selectedCategory === cat.label;

          return (
            <button
              key={cat.label}
              onClick={() => onCategoryChange(cat.label)}
              className={`
                flex flex-col items-center gap-2.5 min-w-fit cursor-pointer group transition-all relative pt-2 pb-1 px-4
                ${isActive ? 'opacity-100' : 'opacity-60 hover:opacity-100'}
              `}
            >
              <div className={`
                transition-all duration-300 transform group-hover:scale-110
                ${isActive ? 'text-brand' : 'group-hover:text-text-main'}
              `}>
                <Icon sx={{ fontSize: 26 }} />
              </div>

              <span className={`
                text-[12px] font-bold whitespace-nowrap tracking-tight
                ${isActive ? 'text-text-main' : 'text-text-muted group-hover:text-text-main'}
              `}>
                {cat.label}
              </span>

              {/* Active Indicator */}
              <div className={`
                absolute -bottom-[8px] left-2 right-2 h-[2.5px] rounded-full transition-all duration-300
                ${isActive 
                  ? 'bg-text-main opacity-100 scale-x-100' 
                  : 'bg-transparent opacity-0 scale-x-0 group-hover:bg-border-main group-hover:opacity-40 group-hover:scale-x-75'}
              `} />
            </button>
          );
        })}
      </div>

      {/* ✅ Filters Button */}
      <button 
        onClick={() => router.push('/?filters=open')}
        className="flex flex-shrink-0 ml-6 items-center gap-2.5 border border-border-light rounded-xl px-4 py-3 hover:border-[#222222] hover:bg-bg-offset transition-all text-[13px] font-bold text-text-main shadow-sm active:scale-95 bg-white"
      >
        <Tune sx={{ fontSize: 18 }} />
        <span className="hidden sm:inline">Filters</span>
      </button>

    </div>
  );
}