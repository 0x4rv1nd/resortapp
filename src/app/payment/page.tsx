'use client';

import React, { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter, useSearchParams } from 'next/navigation';
import { bookingAPI, paymentAPI } from '@/lib/api';
import { formatRupee } from '@/lib/formatRupee';
import { decryptData } from '@/lib/encrypt';
import { getPlaceholderImage } from '@/lib/images';
import Image from 'next/image';
import { Star, ChevronLeft, Lock, CheckCircle, CreditCard } from '@mui/icons-material';
import { CircularProgress, Snackbar, Alert } from '@mui/material';
import dayjs from 'dayjs';

declare global {
  interface Window {
    Razorpay: any;
  }
}

export default function PaymentPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { data: session } = useSession();
  const [bookingData, setBookingData] = useState<any | null>(null);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const d = searchParams?.get('data');
    if (!d) return;
    
    // Check if it looks like base64 (encrypted) or plain JSON
    const isBase64 = /^[A-Za-z0-9+/=]+$/.test(d) && d.length > 50;
    
    if (isBase64) {
      const decrypted = decryptData(d);
      if (decrypted) {
        setBookingData(decrypted as any);
        return;
      }
    }
    
    try {
      setBookingData(JSON.parse(decodeURIComponent(d)));
    } catch (e2) {
      console.error('Failed to parse booking data', e2);
    }
  }, [searchParams]);

  const handleRazorpayPayment = async () => {
    if (!session?.accessToken || !bookingData) return;
    try {
      setLoading(true);
      setError(null);

      const orderRes = await paymentAPI.createOrder({
        amount: Number(bookingData.totalPrice),
        currency: 'INR',
      });

      const { orderId, amount } = orderRes.data;
      const razorpayAmount = typeof amount === 'number' ? amount : Number(amount);
      
      if (!orderId || !razorpayAmount) {
        throw new Error('Invalid order response');
      }

      const razorpayOptions = {
        key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
        order_id: orderId,
        amount: razorpayAmount,
        currency: 'INR',
        name: 'Resort Booking',
        description: `Booking for ${bookingData.resortName}`,
        image: bookingData.resortImage || 'https://resortss.in/logo.png',
        handler: async (response: any) => {
          try {
            const verifyRes = await paymentAPI.verify({
              razorpayOrderId: response.razorpay_order_id,
              razorpayPaymentId: response.razorpay_payment_id,
              razorpaySignature: response.razorpay_signature,
            });

            if (verifyRes.data.success) {
              const payload = {
                resortId: bookingData.resortId,
                checkInDate: bookingData.checkInDate,
                checkOutDate: bookingData.checkOutDate,
                numberOfGuests: bookingData.numberOfGuests,
                numberOfRooms: bookingData.numberOfRooms,
                totalPrice: bookingData.totalPrice,
                paymentMethod: 'razorpay',
                paymentId: response.razorpay_payment_id,
                status: 'pending',
              };
              const bookingRes = await bookingAPI.create(payload);
              const bookingId = bookingRes.data?._id || bookingRes.data?.data?._id;

              if (bookingId) {
                setSuccess(true);
                setTimeout(() => {
                  router.push(`/bookings/${bookingId}`);
                }, 3000);
              } else {
                console.error('Booking response:', bookingRes.data);
                setError('Failed to create booking. Please contact support with payment ID: ' + response.razorpay_payment_id);
              }
            } else {
              setError(verifyRes.data?.message || 'Payment verification failed');
            }
          } catch (err: any) {
            console.error('Payment verification failed', err);
            setError('Payment verification failed');
          }
        },
        prefill: {
          name: session.user?.name || '',
          email: session.user?.email || '',
          contact: (session.user as any)?.phone || '',
        },
        theme: {
          color: '#FF385C',
        },
      };

      if (!window.Razorpay) {
        throw new Error('Payment gateway is still loading. Please wait a moment and try again.');
      }

      const razorpay = new window.Razorpay(razorpayOptions);
      razorpay.open();
    } catch (err: any) {
      console.error('Razorpay payment failed', err);
      setError(err?.response?.data?.message || 'Payment failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (!bookingData) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <CircularProgress sx={{ color: '#FF385C' }} />
      </div>
    );
  }

  if (success) {
    return (
      <main className="min-h-screen bg-white pb-20">
        <div className="max-w-[1120px] mx-auto px-4 md:px-10 py-8 md:py-16">
          <div className="flex items-center gap-4 mb-8">
            <button onClick={() => router.back()} className="p-2 hover:bg-bg-offset rounded-full transition-colors">
              <ChevronLeft sx={{ fontSize: 24 }} />
            </button>
            <h1 className="text-[32px] font-bold text-text-main">Payment successful!</h1>
          </div>
          <div className="flex flex-col items-center justify-center py-20 text-center animate-in fade-in zoom-in duration-500">
            <div className="w-20 h-20 bg-green-100 text-green-600 rounded-full flex items-center justify-center mb-6">
              <CheckCircle sx={{ fontSize: 40 }} />
            </div>
            <h2 className="text-[24px] font-bold text-text-main mb-2">Payment successful!</h2>
            <p className="text-text-muted max-w-md">
              Your booking has been confirmed. Redirecting you to your bookings...
            </p>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-white pb-20">
      <div className="max-w-[1120px] mx-auto px-4 md:px-10 py-8 md:py-16">
        <div className="flex items-center gap-4 mb-8">
          <button onClick={() => router.back()} className="p-2 hover:bg-bg-offset rounded-full transition-colors">
            <ChevronLeft sx={{ fontSize: 24 }} />
          </button>
          <h1 className="text-[32px] font-bold text-text-main">Confirm and pay</h1>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-20">
          <div className="space-y-10">
            <section className="space-y-6">
              <h2 className="text-[22px] font-semibold text-text-main">Your trip</h2>
              <div className="flex justify-between items-start">
                <div>
                  <h4 className="font-semibold text-text-main">Dates</h4>
                  <p className="text-text-muted">
                    {bookingData.flexibleDates 
                      ? 'Dates to be arranged with host' 
                      : `${dayjs(bookingData.checkInDate).format('MMM D')} – ${dayjs(bookingData.checkOutDate).format('MMM D, YYYY')}`
                    }
                  </p>
                </div>
              </div>
              <div className="flex justify-between items-start">
                <div>
                  <h4 className="font-semibold text-text-main">Guests</h4>
                  <p className="text-text-muted">{bookingData.numberOfGuests} guest{bookingData.numberOfGuests > 1 ? 's' : ''}, {bookingData.numberOfRooms} room{bookingData.numberOfRooms > 1 ? 's' : ''}</p>
                </div>
              </div>
            </section>

            <hr className="border-border-light" />

            <section className="space-y-6">
              <h2 className="text-[22px] font-semibold text-text-main">Pay with</h2>
              
              <div className="border border-border-main rounded-xl overflow-hidden">
                <button 
                  onClick={handleRazorpayPayment}
                  disabled={loading}
                  className="p-4 border-b border-border-main bg-bg-offset flex justify-between items-center cursor-pointer hover:bg-gray-50 transition-colors w-full text-left"
                >
                  <div className="flex items-center gap-3">
                    <CreditCard sx={{ color: '#FF385C' }} />
                    <span className="text-text-main font-medium">Pay with Razorpay</span>
                  </div>
                  <div className="p-1.5 bg-brand rounded-full">
                    <div className="w-2 h-2 bg-white rounded-full" />
                  </div>
                </button>
              </div>

              <p className="text-sm text-text-muted">
                Click to proceed with Razorpay payment gateway
              </p>
            </section>

            <section className="pt-4">
              <button 
                onClick={handleRazorpayPayment}
                disabled={loading}
                className="w-full md:w-fit px-12 py-4 bg-brand text-white font-bold text-[18px] rounded-xl hover:bg-brand-dark transition-all disabled:opacity-50"
              >
                {loading ? <CircularProgress size={24} color="inherit" /> : 'Pay now'}
              </button>
              <p className="mt-4 text-[12px] text-text-muted flex items-center gap-1">
                <Lock sx={{ fontSize: 12 }} /> 
                Secure payment powered by Razorpay
              </p>
            </section>
          </div>

          <div className="relative">
            <div className="sticky top-28 border border-border-light rounded-3xl p-6 shadow-trip overflow-hidden">
              <div className="flex gap-4 mb-6">
                <div className="relative w-32 aspect-square rounded-xl overflow-hidden bg-bg-offset">
                  <Image 
                    src={bookingData.resortImage || getPlaceholderImage()} 
                    alt="Resort" 
                    fill 
                    className="object-cover" 
                  />
                </div>
                <div className="flex flex-col justify-between py-1">
                  <div>
                    <span className="text-[12px] text-text-muted block">{bookingData.resortLocation || 'Property'}</span>
                    <h3 className="text-[16px] font-semibold text-text-main leading-tight">{bookingData.resortName}</h3>
                  </div>
                  <div className="flex items-center gap-1 text-[12px]">
                    <Star sx={{ fontSize: 12 }} />
                    <span className="font-bold">4.95</span>
                    <span className="text-text-muted">(124 reviews)</span>
                  </div>
                </div>
              </div>

              <hr className="border-border-light my-6" />

              <h3 className="text-[18px] font-semibold text-text-main mb-6">Price details</h3>
              <div className="space-y-4 text-[16px] text-text-main">
                <div className="flex justify-between">
                  <span className="underline">{formatRupee(bookingData.price)} x {bookingData.numberOfRooms || 1} room x {bookingData.nights || 1} night</span>
                  <span>{formatRupee(bookingData.totalPrice)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="underline">Service Fee</span>
                  <span>{formatRupee(0)}</span>
                </div>
                <hr className="border-border-light pt-2" />
                <div className="flex justify-between font-bold text-[18px]">
                  <span>Total (INR)</span>
                  <span>{formatRupee(bookingData.totalPrice)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <Snackbar open={!!error} autoHideDuration={6000} onClose={() => setError(null)}>
        <Alert severity="error" onClose={() => setError(null)}>
          {error}
        </Alert>
      </Snackbar>
    </main>
  );
}