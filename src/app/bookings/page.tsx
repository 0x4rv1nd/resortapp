'use client';

import React, { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { bookingAPI, setAuthToken } from '@/lib/api';
import { formatRupee } from '@/lib/formatRupee';
import { getPlaceholderImage } from '@/lib/images';
import Image from 'next/image';
import Link from 'next/link';
import { CircularProgress } from '@mui/material';
import dayjs from 'dayjs';
import EmptyState from '@/components/EmptyState';
import ErrorState from '@/components/ErrorState';

interface Booking {
  id: string;
  resortId: string;
  resortName: string;
  resortImage?: string;
  resortLocation?: string;
  checkInDate: string;
  checkOutDate: string;
  totalPrice: number;
  status: string;
}

export default function BookingsPage() {
  const { data: session, status: sessionStatus } = useSession();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchBookings = async () => {
    const token = (session as any)?.accessToken;
    if (!token) {
      setLoading(false);
      return;
    }
    
    try {
      setLoading(true);
      setError(null);
      setAuthToken(token);
      const response = await bookingAPI.getAll();
      const data = response.data?.data || response.data;
      setBookings(Array.isArray(data) ? data : []);
    } catch (err: any) {
      console.error('Failed to fetch bookings:', err);
      setError(err?.response?.data?.message || 'Failed to load bookings');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (sessionStatus === 'authenticated') {
      fetchBookings();
    } else if (sessionStatus === 'unauthenticated') {
      setLoading(false);
    }
  }, [session, sessionStatus]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'confirmed': return 'text-green-600 bg-green-50';
      case 'pending': return 'text-yellow-600 bg-yellow-50';
      case 'cancelled': return 'text-red-600 bg-red-50';
      case 'completed': return 'text-blue-600 bg-blue-50';
      default: return 'text-gray-600 bg-gray-50';
    }
  };

  if (sessionStatus === 'unauthenticated') {
    return (
      <main className="min-h-screen bg-white">
        <div className="max-w-[1280px] mx-auto px-4 md:px-10 py-8 md:py-12">
          <h1 className="text-[24px] md:text-[32px] font-bold text-text-main mb-6 md:mb-10">Trips</h1>
          <EmptyState
            icon="calendar"
            title="Sign in to view your trips"
            description="Create an account or sign in to see your bookings and manage your trips."
            actionLabel="Sign In"
            href="/login"
          />
        </div>
      </main>
    );
  }

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-4">
        <CircularProgress size={40} sx={{ color: '#FF385C' }} />
        <p className="text-text-muted font-medium">Loading your trips...</p>
      </div>
    );
  }

  if (error) {
    return (
      <main className="min-h-screen bg-white">
        <div className="max-w-[1280px] mx-auto px-4 md:px-10 py-8 md:py-12">
          <h1 className="text-[24px] md:text-[32px] font-bold text-text-main mb-6 md:mb-10">Trips</h1>
          <ErrorState
            title="Failed to load bookings"
            message={error}
            onRetry={fetchBookings}
          />
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-white">
      <div className="max-w-[1280px] mx-auto px-4 md:px-10 py-6 md:py-12">
        <h1 className="text-[24px] md:text-[32px] font-bold text-text-main mb-6 md:mb-10">Trips</h1>

        {bookings.length > 0 ? (
          <div className="space-y-4 md:space-y-0 md:grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 md:gap-6 lg:gap-8">
            {bookings.map((booking) => (
              <div key={booking.id} className="group border border-border-light rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-shadow">
                {/* Mobile: horizontal card layout; Desktop: vertical card */}
                <div className="flex md:flex-col">
                  <div className="relative w-28 md:w-full aspect-square md:aspect-[4/3] flex-shrink-0">
                    <Image 
                      src={booking.resortImage || getPlaceholderImage()} 
                      alt={booking.resortName}
                      fill
                      className="object-cover"
                    />
                    <div className="absolute top-2 right-2 md:top-3 md:right-3">
                      <span className={`px-2 md:px-3 py-0.5 md:py-1 rounded-full text-[10px] md:text-[12px] font-bold uppercase tracking-wider backdrop-blur-sm ${getStatusColor(booking.status)}`}>
                        {booking.status}
                      </span>
                    </div>
                  </div>
                  
                  <div className="flex-1 p-3 md:p-4 space-y-1 md:space-y-2 flex flex-col justify-between">
                    <div>
                      <h3 className="font-bold text-[15px] md:text-[18px] text-text-main truncate">{booking.resortName}</h3>
                      <div className="flex flex-col text-text-muted text-[12px] md:text-[14px]">
                        <span>{dayjs(booking.checkInDate).format('MMM D')} – {dayjs(booking.checkOutDate).format('MMM D, YYYY')}</span>
                        <span className="font-medium mt-0.5 md:mt-1">{formatRupee(booking.totalPrice)} total</span>
                      </div>
                    </div>
                    
                    <div className="flex gap-2 md:gap-3 pt-2 md:pt-4">
                      <Link href={`/resorts/${booking.resortId}`} className="flex-1 text-center py-2 md:py-2.5 bg-bg-offset rounded-lg text-[12px] md:text-[14px] font-bold text-text-main border border-border-main hover:bg-white transition-colors active:scale-95">
                        View
                      </Link>
                      <Link href={`/bookings/${booking.id}`} className="flex-1 py-2 md:py-2.5 bg-black text-white rounded-lg text-[12px] md:text-[14px] font-bold text-center hover:bg-gray-800 transition-colors active:scale-95">
                        Details
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <EmptyState
            icon="calendar"
            title="No trips booked yet!"
            description="Time to dust off your bags and start planning your next adventure."
            actionLabel="Start searching"
            href="/resorts"
          />
        )}
      </div>
    </main>
  );
}
