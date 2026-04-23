'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

interface BookingState {
  checkIn: string;
  checkOut: string;
  guests: number;
  rooms: number;
}

interface BookingContextType extends BookingState {
  setCheckIn: (date: string) => void;
  setCheckOut: (date: string) => void;
  setGuests: (guests: number) => void;
  setRooms: (rooms: number) => void;
  updateBookingState: (updates: Partial<BookingState>) => void;
}

const defaultState: BookingState = {
  checkIn: '',
  checkOut: '',
  guests: 1,
  rooms: 1,
};

const BookingContext = createContext<BookingContextType | undefined>(undefined);

export function BookingProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<BookingState>(defaultState);
  const [isMounted, setIsMounted] = useState(false);

  // Load state from localStorage on mount
  useEffect(() => {
    setIsMounted(true);
    try {
      const stored = localStorage.getItem('resortss_booking_state');
      if (stored) {
        setState(JSON.parse(stored));
      }
    } catch (error) {
      console.error('Failed to load booking state from localStorage:', error);
    }
  }, []);

  // Save state to localStorage on changes
  useEffect(() => {
    if (isMounted) {
      try {
        localStorage.setItem('resortss_booking_state', JSON.stringify(state));
      } catch (error) {
        console.error('Failed to save booking state to localStorage:', error);
      }
    }
  }, [state, isMounted]);

  const updateBookingState = (updates: Partial<BookingState>) => {
    setState((prev) => ({ ...prev, ...updates }));
  };

  const setCheckIn = (checkIn: string) => updateBookingState({ checkIn });
  const setCheckOut = (checkOut: string) => updateBookingState({ checkOut });
  const setGuests = (guests: number) => updateBookingState({ guests });
  const setRooms = (rooms: number) => updateBookingState({ rooms });

  return (
    <BookingContext.Provider
      value={{
        ...state,
        setCheckIn,
        setCheckOut,
        setGuests,
        setRooms,
        updateBookingState,
      }}
    >
      {children}
    </BookingContext.Provider>
  );
}

export function useBooking() {
  const context = useContext(BookingContext);
  if (context === undefined) {
    throw new Error('useBooking must be used within a BookingProvider');
  }
  return context;
}
