'use client';

import React, { useState } from 'react';
import dayjs, { Dayjs } from 'dayjs';
import isSameOrBefore from 'dayjs/plugin/isSameOrBefore';
import isSameOrAfter from 'dayjs/plugin/isSameOrAfter';
import { ChevronLeft, ChevronRight } from '@mui/icons-material';

dayjs.extend(isSameOrBefore);
dayjs.extend(isSameOrAfter);

interface StayDatePickerProps {
  checkIn: string;
  checkOut: string;
  onSelect: (start: string, end: string) => void;
  onClear: () => void;
  isMobile?: boolean;
}

export default function StayDatePicker({ checkIn, checkOut, onSelect, onClear, isMobile = false }: StayDatePickerProps) {
  const [currentMonth, setCurrentMonth] = useState(dayjs());
  const [hoverDate, setHoverDate] = useState<Dayjs | null>(null);

  const start = checkIn ? dayjs(checkIn) : null;
  const end = checkOut ? dayjs(checkOut) : null;

  const handleDateClick = (date: Dayjs) => {
    if (!start || (start && end)) {
      onSelect(date.toISOString(), '');
    } else if (start && !end) {
      if (date.isBefore(start)) {
        onSelect(date.toISOString(), '');
      } else {
        onSelect(start.toISOString(), date.toISOString());
      }
    }
  };

  const renderMonth = (month: Dayjs) => {
    const daysInMonth = month.daysInMonth();
    const startDay = month.startOf('month').day();
    const days = [];

    // Weekdays headers
    const weekdays = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

    for (let i = 0; i < startDay; i++) {
      days.push(<div key={`empty-${i}`} className="h-10 w-full" />);
    }

    for (let i = 1; i <= daysInMonth; i++) {
      const date = month.date(i);
      const isPast = date.isBefore(dayjs(), 'day');
      const isSelected = (start && date.isSame(start, 'day')) || (end && date.isSame(end, 'day'));
      const inRange = start && end && date.isAfter(start, 'day') && date.isBefore(end, 'day');
      const inHoverRange = start && !end && hoverDate && date.isAfter(start, 'day') && date.isSameOrBefore(hoverDate, 'day');

      days.push(
        <div 
          key={i} 
          className={`h-10 w-full flex items-center justify-center relative cursor-pointer group transition-all
            ${inRange || inHoverRange ? 'bg-[#F7F7F7] first-of-type:rounded-l-full last-of-type:rounded-r-full' : ''}
            ${isSelected ? 'z-10' : ''}
          `}
          onClick={() => !isPast && handleDateClick(date)}
          onMouseEnter={() => !isPast && setHoverDate(date)}
        >
          <div className={`
            h-full w-full flex items-center justify-center rounded-full text-[14px] font-semibold transition-all
            ${isSelected ? 'bg-[#222222] text-white' : 'text-[#222222]'}
            ${isPast ? 'text-[#DDDDDD] cursor-default' : 'hover:border hover:border-[#222222]'}
          `}>
            {i}
          </div>
          {/* Range selection background highlight for range extremes */}
          {start && date.isSame(start, 'day') && (end || (hoverDate && hoverDate.isAfter(start))) && (
             <div className="absolute right-0 top-0 bottom-0 left-1/2 bg-[#F7F7F7] -z-10 rounded-l-none" />
          )}
          {end && date.isSame(end, 'day') && (
             <div className="absolute left-0 top-0 bottom-0 right-1/2 bg-[#F7F7F7] -z-10 rounded-r-none" />
          )}
        </div>
      );
    }

    return (
      <div className="flex-1 min-w-[300px] px-4">
        <div className="text-center font-bold text-[16px] mb-4">
          {month.format('MMMM YYYY')}
        </div>
        <div className="grid grid-cols-7 gap-y-1 mb-2">
          {weekdays.map(d => (
            <div key={d} className="text-center text-[12px] font-bold text-[#717171] uppercase tracking-tight">
              {d}
            </div>
          ))}
          {days}
        </div>
      </div>
    );
  };

  return (
    <div className={`bg-white rounded-3xl p-6 ${isMobile ? 'flex flex-col p-0' : 'shadow-2xl border border-border-light'}`}>
      {isMobile && (
        <div className="px-6 pt-6 pb-4 border-b border-border-light">
          <div className="font-bold text-[18px]">Select dates</div>
        </div>
      )}
      
      {!isMobile && (
        <div className="flex justify-between items-center mb-6">
          <button 
              onClick={() => setCurrentMonth(currentMonth.subtract(1, 'month'))}
              className="p-2 hover:bg-bg-offset rounded-full transition-colors"
            >
              <ChevronLeft sx={{ fontSize: 24 }} />
            </button>
          <button 
             onClick={() => setCurrentMonth(currentMonth.add(1, 'month'))}
             className="p-2 hover:bg-bg-offset rounded-full transition-colors"
          >
            <ChevronRight sx={{ fontSize: 24 }} />
          </button>
        </div>
      )}

      <div className={`flex ${isMobile ? 'flex-col gap-10 overflow-y-auto max-h-[400px] p-6 no-scrollbar' : 'gap-4 overflow-x-hidden'}`}>
        {renderMonth(currentMonth)}
        {!isMobile && renderMonth(currentMonth.add(1, 'month'))}
        {isMobile && renderMonth(currentMonth.add(1, 'month'))}
        {isMobile && renderMonth(currentMonth.add(2, 'month'))}
        {isMobile && renderMonth(currentMonth.add(3, 'month'))}
      </div>

      {!isMobile && (
        <div className="flex items-center justify-between pt-6 border-t border-border-light mt-6">
          <button 
            onClick={onClear}
            className="text-[14px] font-bold underline underline-offset-4 hover:bg-bg-offset px-4 py-2 rounded-lg transition-colors"
          >
            Clear dates
          </button>
        </div>
      )}
    </div>
  );
}

