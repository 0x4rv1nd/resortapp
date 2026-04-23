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
        <div className="max-w-[1120px] mx-auto px-4 md:px-10 py-6 md:py-16">
          <div className="flex items-center gap-3 md:gap-4 mb-6 md:mb-8">
            <button onClick={() => router.back()} className="p-2 hover:bg-bg-offset rounded-full transition-colors">
              <ChevronLeft sx={{ fontSize: { xs: 22, md: 24 } }} />
            </button>
            <h1 className="text-[22px] md:text-[32px] font-bold text-text-main">Payment successful!</h1>
          </div>
          <div className="flex flex-col items-center justify-center py-16 md:py-20 text-center animate-in fade-in zoom-in duration-500">
            <div className="w-16 h-16 md:w-20 md:h-20 bg-green-100 text-green-600 rounded-full flex items-center justify-center mb-4 md:mb-6">
              <CheckCircle sx={{ fontSize: { xs: 32, md: 40 } }} />
            </div>
            <h2 className="text-[20px] md:text-[24px] font-bold text-text-main mb-2">Payment successful!</h2>
            <p className="text-text-muted max-w-md text-sm md:text-base">
              Your booking has been confirmed. Redirecting you to your bookings...
            </p>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-white pb-20">
      <div className="max-w-[1120px] mx-auto px-4 md:px-10 py-4 md:py-16">
        <div className="flex items-center gap-3 md:gap-4 mb-6 md:mb-8">
          <button onClick={() => router.back()} className="p-2 -ml-2 hover:bg-bg-offset rounded-full transition-colors active:scale-95">
            <ChevronLeft sx={{ fontSize: { xs: 22, md: 24 } }} />
          </button>
          <h1 className="text-[22px] md:text-[32px] font-bold text-text-main">Confirm and pay</h1>
        </div>

        {/* Mobile: stacked, show resort card first; Desktop: side by side */}
        <div className="flex flex-col-reverse lg:grid lg:grid-cols-2 gap-6 lg:gap-20">
          <div className="space-y-6 md:space-y-10">
            <section className="space-y-4 md:space-y-6">
              <h2 className="text-[18px] md:text-[22px] font-semibold text-text-main">Your trip</h2>
              <div className="flex justify-between items-start">
                <div>
                  <h4 className="font-semibold text-text-main text-[14px] md:text-base">Dates</h4>
                  <p className="text-text-muted text-[13px] md:text-base">
                    {bookingData.flexibleDates 
                      ? 'Dates to be arranged with host' 
                      : `${dayjs(bookingData.checkInDate).format('MMM D')} – ${dayjs(bookingData.checkOutDate).format('MMM D, YYYY')}`
                    }
                  </p>
                </div>
              </div>
              <div className="flex justify-between items-start">
                <div>
                  <h4 className="font-semibold text-text-main text-[14px] md:text-base">Guests</h4>
                  <p className="text-text-muted text-[13px] md:text-base">{bookingData.numberOfGuests} guest{bookingData.numberOfGuests > 1 ? 's' : ''}, {bookingData.numberOfRooms} room{bookingData.numberOfRooms > 1 ? 's' : ''}</p>
                </div>
              </div>
            </section>

            <hr className="border-border-light" />

            <section className="space-y-4 md:space-y-6">
              <h2 className="text-[18px] md:text-[22px] font-semibold text-text-main">Pay with</h2>
              
              <div className="border border-border-main rounded-xl overflow-hidden">
                <button 
                  onClick={handleRazorpayPayment}
                  disabled={loading}
                  className="p-3 md:p-4 border-b border-border-main bg-bg-offset flex justify-between items-center cursor-pointer hover:bg-gray-50 transition-colors w-full text-left active:scale-[0.99]"
                >
                  <div className="flex items-center gap-3">
                    <CreditCard sx={{ color: '#FF385C', fontSize: { xs: 20, md: 24 } }} />
                    <span className="text-text-main font-medium text-[14px] md:text-base">Pay with Razorpay</span>
                  </div>
                  <div className="p-1.5 bg-brand rounded-full">
                    <div className="w-2 h-2 bg-white rounded-full" />
                  </div>
                </button>
              </div>

              <p className="text-xs md:text-sm text-text-muted">
                Click to proceed with Razorpay payment gateway
              </p>
            </section>

            <section className="pt-2 md:pt-4">
              <button 
                onClick={handleRazorpayPayment}
                disabled={loading}
                className="w-full px-8 md:px-12 py-3.5 md:py-4 bg-brand text-white font-bold text-[16px] md:text-[18px] rounded-xl hover:bg-brand-dark transition-all disabled:opacity-50 active:scale-[0.98]"
              >
                {loading ? <CircularProgress size={22} color="inherit" /> : 'Pay now'}
              </button>
              <p className="mt-3 md:mt-4 text-[11px] md:text-[12px] text-text-muted flex items-center gap-1 justify-center">
                <Lock sx={{ fontSize: 12 }} /> 
                Secure payment powered by Razorpay
              </p>
            </section>
          </div>

          <div className="relative">
            <div className="lg:sticky lg:top-28 border border-border-light rounded-2xl md:rounded-3xl p-4 md:p-6 shadow-sm lg:shadow-trip overflow-hidden">
              <div className="flex gap-3 md:gap-4 mb-4 md:mb-6">
                <div className="relative w-20 md:w-32 aspect-square rounded-xl overflow-hidden bg-bg-offset flex-shrink-0">
                  <Image 
                    src={bookingData.resortImage || getPlaceholderImage()} 
                    alt="Resort" 
                    fill 
                    className="object-cover" 
                  />
                </div>
                <div className="flex flex-col justify-between py-0.5 md:py-1 min-w-0">
                  <div>
                    <span className="text-[11px] md:text-[12px] text-text-muted block">{bookingData.resortLocation || 'Property'}</span>
                    <h3 className="text-[14px] md:text-[16px] font-semibold text-text-main leading-tight truncate">{bookingData.resortName}</h3>
                  </div>
                  <div className="flex items-center gap-1 text-[11px] md:text-[12px]">
                    <Star sx={{ fontSize: 12 }} />
                    <span className="font-bold">4.95</span>
                    <span className="text-text-muted">(124 reviews)</span>
                  </div>
                </div>
              </div>

              <hr className="border-border-light my-4 md:my-6" />

              <h3 className="text-[16px] md:text-[18px] font-semibold text-text-main mb-4 md:mb-6">Price details</h3>
              <div className="space-y-3 md:space-y-4 text-[14px] md:text-[16px] text-text-main">
                <div className="flex justify-between">
                  <span className="underline text-[13px] md:text-[16px]">{formatRupee(bookingData.price)} x {bookingData.numberOfRooms || 1} room x {bookingData.nights || 1} night</span>
                  <span className="font-medium">{formatRupee(bookingData.totalPrice)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="underline text-[13px] md:text-[16px]">Service Fee</span>
                  <span>{formatRupee(0)}</span>
                </div>
                <hr className="border-border-light pt-1 md:pt-2" />
                <div className="flex justify-between font-bold text-[16px] md:text-[18px]">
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