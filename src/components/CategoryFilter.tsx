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
import { motion } from 'framer-motion';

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
    <div className="flex items-center justify-between w-full h-20 bg-white">

      {/* Categories Scroll */}
      <div className="flex items-center overflow-x-auto no-scrollbar scroll-smooth flex-grow py-2 gap-2">
        {categories.map((cat) => {
          const Icon = cat.icon;
          const isActive = selectedCategory === cat.label;

          return (
            <motion.button
              key={cat.label}
              whileTap={{ scale: 0.95 }}
              onClick={() => onCategoryChange(cat.label)}
              className={`
                flex flex-col items-center gap-2 min-w-fit cursor-pointer group transition-all relative pt-2 pb-1 px-4
                ${isActive ? 'opacity-100' : 'opacity-60 hover:opacity-100'}
              `}
            >
              <div className={`
                transition-all duration-300 transform
                ${isActive ? 'text-brand' : 'group-hover:text-text-main'}
              `}>
                <Icon sx={{ fontSize: 24 }} />
              </div>

              <span className={`
                text-[12px] font-bold whitespace-nowrap tracking-tight
                ${isActive ? 'text-text-main' : 'text-text-muted group-hover:text-text-main'}
              `}>
                {cat.label}
              </span>

              {/* Active Indicator */}
              {isActive && (
                <motion.div 
                  layoutId="active-category"
                  className="absolute -bottom-[1px] left-2 right-2 h-[2.5px] bg-text-main rounded-full"
                  transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                />
              )}
            </motion.button>
          );
        })}
      </div>

      {/* Filters Button */}
      <motion.button 
        whileTap={{ scale: 0.95 }}
        onClick={() => router.push('/?filters=open')}
        className="flex flex-shrink-0 ml-4 items-center gap-2 border border-border-light rounded-xl px-4 py-2.5 hover:border-[#222222] transition-all text-[12px] font-bold text-text-main shadow-sm bg-white"
      >
        <Tune sx={{ fontSize: 18 }} />
        <span className="hidden sm:inline">Filters</span>
      </motion.button>

    </div>
  );
}