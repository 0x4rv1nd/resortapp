'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { CheckCircle, CalendarToday, LocationOn, People, ArrowForward, Payment, HourglassTop } from '@mui/icons-material';
import { Button } from '@mui/material';
import dayjs from 'dayjs';
import { getResortImage } from '@/lib/images';

interface BookingConfirmationProps {
  booking: {
    id: string;
    resortName: string;
    resortLocation: string;
    resortImage: string;
    checkInDate: string;
    checkOutDate: string;
    numberOfGuests: number;
    totalPrice: number;
    status: string;
    userEmail?: string;
    userPhone?: string;
    userName?: string;
  };
}

export default function BookingConfirmation({ booking }: BookingConfirmationProps) {
  const nights = dayjs(booking.checkOutDate).diff(dayjs(booking.checkInDate), 'day');
  const isConfirmed = booking.status === 'confirmed';
  const isPending = booking.status === 'pending' || !isConfirmed;

  return (
    <main className={`min-h-screen bg-gradient-to-b ${isPending ? 'from-blue-50 to-white' : 'from-green-50 to-white'}`}>
      <div className="max-w-[900px] mx-auto px-4 py-12 md:py-20">
        <div className="text-center mb-10">
          <div className={`w-20 h-20 ${isPending ? 'bg-blue-500' : 'bg-green-500'} rounded-full flex items-center justify-center mx-auto mb-6`}>
            {isPending ? (
              <Payment sx={{ fontSize: 44, color: 'white' }} />
            ) : (
              <CheckCircle sx={{ fontSize: 48, color: 'white' }} />
            )}
          </div>
          <h1 className="text-[32px] md:text-[40px] font-bold text-gray-900 mb-3">
            {isPending ? 'Payment Successful!' : 'Booking Confirmed!'}
          </h1>
          <p className="text-lg text-gray-600">
            {isPending 
              ? 'Your payment has been received. Waiting for booking confirmation from the resort.'
              : 'Your reservation has been confirmed by the host. You\'re all set!'
            }
          </p>
          {isPending && (
            <div className="mt-4 inline-flex items-center gap-2 bg-amber-50 border border-amber-200 text-amber-700 px-4 py-2 rounded-full text-sm font-medium">
              <HourglassTop sx={{ fontSize: 16 }} />
              Awaiting confirmation from resort
            </div>
          )}
          <p className="text-sm text-gray-500 mt-3">
            Booking ID: <span className="font-mono font-semibold">{booking.id}</span>
          </p>
        </div>

        <div className="bg-white rounded-3xl shadow-lg overflow-hidden">
          <div className="relative h-48 md:h-64 bg-gray-200">
            <Image
              src={getResortImage(booking.resortImage)}
              alt={booking.resortName}
              fill
              className="object-cover"
              sizes="(max-width: 768px) 100vw, 800px"
            />
            <div className={`absolute top-4 right-4 px-3 py-1 rounded-full text-sm font-semibold shadow ${
              isConfirmed 
                ? 'bg-green-100 text-green-700'
                : 'bg-amber-100 text-amber-700'
            }`}>
              {isConfirmed ? '✓ Confirmed' : '⏳ Awaiting Confirmation'}
            </div>
          </div>

          <div className="p-6 md:p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-1">{booking.resortName}</h2>
            <div className="flex items-center gap-1 text-gray-500 mb-6">
              <LocationOn sx={{ fontSize: 18 }} />
              <span>{booking.resortLocation}</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
              <div className="bg-gray-50 rounded-xl p-4">
                <div className="flex items-center gap-2 text-gray-600 mb-2">
                  <CalendarToday sx={{ fontSize: 20 }} />
                  <span className="font-medium">Check-in</span>
                </div>
                <p className="text-lg font-semibold">
                  {dayjs(booking.checkInDate).format('ddd, MMM D, YYYY')}
                </p>
                <p className="text-sm text-gray-500">From 2:00 PM</p>
              </div>

              <div className="bg-gray-50 rounded-xl p-4">
                <div className="flex items-center gap-2 text-gray-600 mb-2">
                  <CalendarToday sx={{ fontSize: 20 }} />
                  <span className="font-medium">Check-out</span>
                </div>
                <p className="text-lg font-semibold">
                  {dayjs(booking.checkOutDate).format('ddd, MMM D, YYYY')}
                </p>
                <p className="text-sm text-gray-500">Until 11:00 AM</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8 text-sm">
              <div className="flex items-center gap-2">
                <People sx={{ fontSize: 20, color: 'gray' }} />
                <span>{booking.numberOfGuests} guest{booking.numberOfGuests > 1 ? 's' : ''}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-gray-500">Duration:</span>
                <span>{nights} night{nights > 1 ? 's' : ''}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-gray-500">Total:</span>
                <span className="font-bold">₹{booking.totalPrice.toLocaleString('en-IN')}</span>
              </div>
            </div>

            <div className="border-t border-gray-100 pt-6 mb-8">
              <h3 className="font-semibold text-gray-800 mb-4">What's included</h3>
              <ul className="space-y-2 text-sm text-gray-600">
                <li className="flex items-center gap-2">
                  <CheckCircle sx={{ fontSize: 18, color: 'green' }} />
                  Room accommodation for {nights} night{nights > 1 ? 's' : ''}
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle sx={{ fontSize: 18, color: 'green' }} />
                  Free WiFi access
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle sx={{ fontSize: 18, color: 'green' }} />
                  Complimentary breakfast
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle sx={{ fontSize: 18, color: 'green' }} />
                  Free cancellation until 24 hours before check-in
                </li>
              </ul>
            </div>

            <div className="bg-blue-50 border border-blue-100 rounded-xl p-4 mb-8">
              <h3 className="font-semibold text-blue-800 mb-2">What to bring</h3>
              <ul className="space-y-1 text-sm text-blue-700">
                <li>• Valid government-issued ID</li>
                <li>• Booking confirmation (digital or print)</li>
                <li>• Credit card for incidentals</li>
              </ul>
            </div>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/bookings">
                <Button
                  variant="contained"
                  size="large"
                  endIcon={<ArrowForward />}
                  sx={{
                    bgcolor: 'black',
                    '&:hover': { bgcolor: '#333' },
                    px: 4,
                    py: 1.5,
                    borderRadius: 3,
                    textTransform: 'none',
                    fontWeight: 600,
                  }}
                >
                  View My Bookings
                </Button>
              </Link>
              <Link href="/">
                <Button
                  variant="outlined"
                  size="large"
                  sx={{
                    px: 4,
                    py: 1.5,
                    borderRadius: 3,
                    textTransform: 'none',
                    fontWeight: 600,
                  }}
                >
                  Explore More
                </Button>
              </Link>
            </div>
          </div>
        </div>

        <p className="text-center text-sm text-gray-500 mt-8">
          Need help? Contact us at{' '}
          <a href="mailto:support@scaper.com" className="text-blue-600 hover:underline">
            support@scaper.com
          </a>{' '}
          or call{' '}
          <a href="tel:+911234567890" className="text-blue-600 hover:underline">
            +91 123 456 7890
          </a>
        </p>
      </div>
    </main>
  );
}
