'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSession } from 'next-auth/react';
import { resortAPI, setAuthToken } from '@/lib/api';
import { Resort } from '@/types';
import ResortCard from '@/components/ResortCard';
import CategoryFilter from '@/components/CategoryFilter';
import FilterModal from '@/components/FilterModal';
import SkeletonCard from '@/components/SkeletonCard';
import Pagination from '@/components/Pagination';
import HeroSearch from '@/components/HeroSearch';
import { useSearchParams, useRouter } from 'next/navigation';
import { FilterList } from '@mui/icons-material';
import { motion } from 'framer-motion';

function ResortList() {
  const { data: session, status } = useSession();
  const [resorts, setResorts] = useState<Resort[]>([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({
    page: 1,
    pages: 1,
    total: 0,
    limit: 10,
  });

  useEffect(() => {
    if (status === 'authenticated' && session?.accessToken) {
      setAuthToken(session.accessToken);
    } else {
      setAuthToken(null);
    }
  }, [session, status]);

  const searchParams = useSearchParams();
  const router = useRouter();
  const searchParamsString = searchParams.toString();

  const selectedCategory = searchParams.get('category') ?? 'Trending';

  const fetchResorts = React.useCallback(async () => {
    try {
      setLoading(true);
      const params: Record<string, string> = {};
      const sp = new URLSearchParams(searchParamsString);
      sp.forEach((value, key) => { if (value) params[key] = value; });
      params.limit = pagination.limit.toString();

      const response = await resortAPI.getAll(params);
      const data = response?.data;

      if (data?.data) {
        setResorts(data.data);
        setPagination(prev => ({
          ...prev,
          page: data.page || 1,
          pages: data.pages || 1,
          total: data.total || 0,
        }));
      }
    } catch (error) {
      console.error('Failed to fetch resorts:', error);
    } finally {
      setLoading(false);
    }
  }, [searchParamsString, pagination.limit]);

  useEffect(() => {
    fetchResorts();
  }, [fetchResorts, status]);

  const isFiltersOpen = searchParams.get('filters') === 'open';

  return (
    <div className="flex flex-col bg-white">
      {/* Search Header */}
      <div className="px-4 py-2 bg-white sticky top-14 z-[90] border-b border-gray-50">
        <HeroSearch />
      </div>

      {/* Category Pills */}
      <div className="bg-white sticky top-[118px] z-[80] border-b border-gray-50">
        <CategoryFilter
          selectedCategory={selectedCategory}
          onCategoryChange={(cat) => {
            const params = new URLSearchParams(window.location.search);
            if (cat === 'Trending') params.delete('category');
            else params.set('category', cat);
            params.set('page', '1');
            router.push(`/?${params.toString()}`);
          }}
        />
      </div>

      <div className="px-4 py-4">
        {loading ? (
          <div className="grid grid-cols-2 gap-3">
            {[...Array(6)].map((_, i) => <SkeletonCard key={i} />)}
          </div>
        ) : resorts.length > 0 ? (
          <>
            <div className="grid grid-cols-2 gap-3">
              {resorts.map((resort) => (
                <ResortCard key={resort.id || resort._id} resort={resort} />
              ))}
            </div>
            
            {pagination.pages > 1 && (
              <div className="mt-8 mb-4">
                 <Pagination
                   currentPage={pagination.page}
                   totalPages={pagination.pages}
                   totalItems={pagination.total}
                   itemsPerPage={pagination.limit}
                   onPageChange={(p) => {
                      const params = new URLSearchParams(window.location.search);
                      params.set('page', p.toString());
                      router.push(`/?${params.toString()}`);
                   }}
                 />
              </div>
            )}
          </>
        ) : (
          <div className="flex flex-col items-center justify-center py-20 text-center px-6">
            <span className="text-4xl mb-4">🏖️</span>
            <h3 className="font-bold text-lg">No results found</h3>
            <p className="text-sm text-gray-500 mt-2">Try adjusting your search or filters.</p>
          </div>
        )}
      </div>

      <FilterModal
        open={isFiltersOpen}
        onClose={() => {
          const params = new URLSearchParams(window.location.search);
          params.delete('filters');
          router.replace(`/?${params.toString()}`, { scroll: false });
        }}
      />

      {/* Floating Filter Action */}
      <div className="fixed bottom-[84px] right-4 z-[90]">
        <motion.button
          whileTap={{ scale: 0.9 }}
          onClick={() => router.push('/?filters=open')}
          className="w-12 h-12 bg-black text-white rounded-full shadow-2xl flex items-center justify-center"
        >
          <FilterList sx={{ fontSize: 24 }} />
        </motion.button>
      </div>
    </div>
  );
}

export default function Home() {
  return (
    <Suspense fallback={<div className="flex items-center justify-center h-screen"><div className="animate-spin text-2xl">🌀</div></div>}>
      <ResortList />
    </Suspense>
  );
}