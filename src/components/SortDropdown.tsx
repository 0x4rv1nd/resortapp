'use client';

import React from 'react';
import { Menu } from '@mui/icons-material';

interface SortOption {
  value: string;
  label: string;
}

const sortOptions: SortOption[] = [
  { value: 'createdAt,-1', label: 'Newest First' },
  { value: 'createdAt,1', label: 'Oldest First' },
  { value: 'pricePerNight,1', label: 'Price: Low to High' },
  { value: 'pricePerNight,-1', label: 'Price: High to Low' },
  { value: 'rating,-1', label: 'Highest Rated' },
  { value: 'name,1', label: 'Name: A to Z' },
  { value: 'name,-1', label: 'Name: Z to A' },
];

interface SortDropdownProps {
  currentSort: string;
  onSortChange: (sortValue: string) => void;
  variant?: 'button' | 'dropdown';
}

export default function SortDropdown({
  currentSort,
  onSortChange,
  variant = 'button',
}: SortDropdownProps) {
  const currentOption = sortOptions.find(opt => opt.value === currentSort);
  const [isOpen, setIsOpen] = React.useState(false);

  if (variant === 'button') {
    return (
      <div className="relative">
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="flex items-center gap-2 border border-border-main rounded-xl px-5 py-3 hover:border-black transition-all"
        >
          <Menu sx={{ fontSize: 20 }} />
          <span className="text-[14px] font-bold">
            {currentOption?.label || 'Sort'}
          </span>
        </button>

        {isOpen && (
          <>
            <div className="fixed inset-0 z-10" onClick={() => setIsOpen(false)} />
            <div className="absolute right-0 top-full mt-2 bg-white rounded-xl shadow-lg border border-gray-100 py-2 z-20 min-w-[200px]">
              {sortOptions.map((option) => (
                <button
                  key={option.value}
                  onClick={() => {
                    onSortChange(option.value);
                    setIsOpen(false);
                  }}
                  className={`w-full text-left px-4 py-2.5 text-sm hover:bg-gray-50 transition-colors ${
                    currentSort === option.value ? 'font-semibold text-black' : 'text-gray-700'
                  }`}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </>
        )}
      </div>
    );
  }

  return (
    <select
      value={currentSort}
      onChange={(e) => onSortChange(e.target.value)}
      className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-black/5"
    >
      {sortOptions.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
  );
}

export { sortOptions };
