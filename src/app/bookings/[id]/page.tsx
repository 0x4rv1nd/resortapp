'use client';

import React, { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { bookingAPI, setAuthToken } from '@/lib/api';
import BookingConfirmation from '@/components/BookingConfirmation';
import { CircularProgress, Alert } from '@mui/material';
import { ArrowBack } from '@mui/icons-material';

interface BookingData {
  id: string;
  resortName: string;
  resortLocation: string;
  resortImage: string;
  checkInDate: string;
  checkOutDate: string;
  numberOfGuests: number;
  totalPrice: number;
  status: string;
  specialRequests?: string;
  userEmail?: string;
  userPhone?: string;
  userName?: string;
}

export default function BookingDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { data: session } = useSession();
  const [booking, setBooking] = useState<BookingData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (session?.accessToken) {
      setAuthToken(session.accessToken);
    }
  }, [session]);

  useEffect(() => {
    const fetchBooking = async () => {
      if (!session?.accessToken) {
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        const res = await bookingAPI.getById(params.id as string);
        const data = res.data?.data || res.data;
        setBooking(data);
      } catch (err: any) {
        console.error('Failed to fetch booking:', err);
        setError(err?.response?.data?.message || 'Failed to load booking');
      } finally {
        setLoading(false);
      }
    };

    if (params.id) {
      fetchBooking();
    }
  }, [params.id, session]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white">
        <div className="text-center">
          <CircularProgress sx={{ color: '#FF385C' }} size={48} />
          <p className="mt-4 text-gray-600">Loading your booking...</p>
        </div>
      </div>
    );
  }

  if (error || !booking) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white">
        <div className="text-center max-w-md px-4">
          <Alert severity="error" className="mb-4">{error || 'Booking not found'}</Alert>
          <Link href="/bookings" className="text-blue-600 hover:underline">
            ← Back to Bookings
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="bg-white border-b">
        <div className="max-w-[1280px] mx-auto px-4 py-4">
          <button
            onClick={() => router.back()}
            className="flex items-center gap-2 text-gray-600 hover:text-black transition-colors"
          >
            <ArrowBack sx={{ fontSize: 20 }} />
            <span>Back to bookings</span>
          </button>
        </div>
      </div>
      <BookingConfirmation booking={booking} />
    </div>
  );
}
