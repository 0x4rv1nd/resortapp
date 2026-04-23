'use client';

import React, { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { managerAPI, setAuthToken } from '@/lib/api';
import { formatRupee } from '@/lib/formatRupee';
import { 
  HomeWork, 
  CheckCircle,
  Pending,
  Visibility,
  LocationOn
} from '@mui/icons-material';
import { Chip, Button } from '@mui/material';
import Link from 'next/link';
import Image from 'next/image';
import PageSkeleton from '@/components/PageSkeleton';

interface ManagerResort {
  id: string;
  _id?: string;
  name: string;
  location: string;
  image?: string;
  images?: string[];
  pricePerNight: number;
  verified?: boolean;
  status?: string;
}

export default function ManagerResorts() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [resorts, setResorts] = useState<ManagerResort[]>([]);

  useEffect(() => {
    if (status === 'loading') return;
    if (status !== 'authenticated') {
      router.push('/login');
      return;
    }
    
    const role = (session?.user as any)?.role;
    if (role !== 'resort_manager') {
      router.push('/');
      return;
    }

    const token = (session as any)?.accessToken;
    if (!token) return;
    setAuthToken(token);

    const fetchResorts = async () => {
      try {
        const res = await managerAPI.getMyResorts();
        setResorts(res.data?.data || res.data || []);
      } catch (err: any) {
        console.error('Failed to fetch resorts:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchResorts();
  }, [session, status, router]);

  if (loading) return <PageSkeleton />;

  const verifiedCount = resorts.filter(r => r.verified).length;
  const pendingCount = resorts.filter(r => !r.verified).length;

  return (
    <div className="min-h-screen bg-[#fafafa]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-black text-[#111827]">My Resorts</h1>
          <p className="text-[#737373] mt-1">Resorts assigned to you</p>
        </div>

        <div className="flex gap-4 mb-6">
          <div className="bg-white px-4 py-2 rounded-lg border border-gray-200">
            <span className="text-sm text-[#737373]">Total: </span>
            <span className="font-semibold text-[#111827]">{resorts.length}</span>
          </div>
          <div className="bg-green-50 px-4 py-2 rounded-lg border border-green-200">
            <span className="text-sm text-green-700">Verified: </span>
            <span className="font-semibold text-green-700">{verifiedCount}</span>
          </div>
          <div className="bg-yellow-50 px-4 py-2 rounded-lg border border-yellow-200">
            <span className="text-sm text-yellow-700">Pending: </span>
            <span className="font-semibold text-yellow-700">{pendingCount}</span>
          </div>
        </div>

        {resorts.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {resorts.map((resort) => {
              const id = resort.id || resort._id;
              return (
                <div key={id} className="bg-white border border-gray-200 rounded-2xl overflow-hidden hover:shadow-lg transition-shadow">
                  <div className="relative h-48">
                    <Image 
                      src={resort.images?.[0] || resort.image || 'https://images.unsplash.com/photo-1540553016722-983e48a2cd10?auto=format&fit=crop&w=400&q=80'}
                      alt={resort.name}
                      fill
                      className="object-cover"
                    />
                    <div className="absolute top-2 left-2">
                      <Chip 
                        size="small"
                        icon={resort.status === 'approved' ? <CheckCircle sx={{ fontSize: 14, color: '#fff !important' }} /> : <Pending sx={{ fontSize: 14, color: '#fff !important' }} />}
                        label={resort.status === 'approved' ? 'Verified' : 'Pending'}
                        sx={{ 
                          bgcolor: resort.status === 'approved' ? 'rgba(16, 185, 129, 0.9)' : 'rgba(245, 158, 11, 0.9)',
                          color: '#fff',
                          '& .MuiChip-icon': { color: '#fff' }
                        }}
                      />
                    </div>
                  </div>
                  <div className="p-5">
                    <h3 className="text-lg font-bold text-[#111827] truncate">{resort.name}</h3>
                    <div className="flex items-center gap-1 mt-1 text-[#737373] text-sm">
                      <LocationOn sx={{ fontSize: 16 }} />
                      <span>{resort.location}</span>
                    </div>
                    <div className="flex items-center justify-between mt-3">
                      <div>
                        <span className="text-xl font-black text-[#111827]">{formatRupee(resort.pricePerNight)}</span>
                        <span className="text-xs text-[#737373]"> /night</span>
                      </div>
                    </div>
                    <Link href={`/resorts/${id}`} className="block mt-3">
                      <Button 
                        fullWidth 
                        variant="outlined" 
                        startIcon={<Visibility />}
                        sx={{ borderRadius: '8px', textTransform: 'none' }}
                      >
                        View Resort
                      </Button>
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-12 bg-white rounded-2xl border border-gray-200">
            <HomeWork sx={{ fontSize: 48, color: '#d1d5db', mb: 2 }} />
            <p className="text-[#737373]">No resorts assigned to you yet</p>
            <p className="text-sm text-[#9ca3af] mt-1">Contact your resort owner to get access</p>
          </div>
        )}
      </div>
    </div>
  );
}