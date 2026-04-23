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
import SortDropdown from '@/components/SortDropdown';
import { useSearchParams, useRouter } from 'next/navigation';
import { FilterList, SwapVert } from '@mui/icons-material';

function ResortList() {
  const { data: session, status } = useSession();
  const [resorts, setResorts] = useState<Resort[]>([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({
    page: 1,
    pages: 1,
    total: 0,
    limit: 12,
  });

  useEffect(() => {
    if (status === 'authenticated' && session?.accessToken) {
      setAuthToken(session.accessToken);
    } else if (status === 'unauthenticated') {
      setAuthToken(null);
    }
  }, [session, status]);

  const searchParams = useSearchParams();
  const router = useRouter();
  const searchParamsString = searchParams.toString();

  const selectedCategory = searchParams.get('category') ?? 'Trending';
  const currentPage = parseInt(searchParams.get('page') ?? '1');
  const currentSort = searchParams.get('sort') ?? 'createdAt,-1';

  const handleCategoryChange = (category: string) => {
    const params = new URLSearchParams();
    if (category === 'Trending') {
      params.delete('category');
    } else {
      params.set('category', category);
    }
    params.delete('filters');
    params.set('page', '1');
    params.set('sort', currentSort);
    router.push(`/?${params.toString()}`);
  };

  const handlePageChange = (page: number) => {
    const params = new URLSearchParams(window.location.search);
    params.set('page', page.toString());
    router.push(`/?${params.toString()}`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSortChange = (sortValue: string) => {
    const params = new URLSearchParams(window.location.search);
    params.set('sort', sortValue);
    params.set('page', '1');
    router.push(`/?${params.toString()}`);
  };

  const fetchResorts = React.useCallback(async () => {
    try {
      setLoading(true);
      const params: Record<string, string> = {};
      const sp = new URLSearchParams(searchParamsString);
      sp.forEach((value, key) => {
        if (value) params[key] = value;
      });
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
      } else {
        setResorts(Array.isArray(data) ? data : []);
      }
    } catch (error) {
      console.error('Failed to fetch resorts:', error);
    } finally {
      setLoading(false);
    }
  }, [searchParamsString]);

  useEffect(() => {
    fetchResorts();
  }, [fetchResorts, status]);

  const isFiltersOpen = searchParams.get('filters') === 'open';

  return (
    <main className="min-h-screen bg-white">
      <div className="static md:sticky md:top-[80px] lg:top-[90px] z-40 bg-white border-b border-border-light shadow-sm">
        <div className="max-w-[2520px] mx-auto px-4 sm:px-8 md:px-12 xl:px-20">
          <CategoryFilter
            selectedCategory={selectedCategory}
            onCategoryChange={handleCategoryChange}
          />
        </div>
      </div>

      <div className="max-w-[2520px] mx-auto px-4 sm:px-8 md:px-12 xl:px-20 py-8 md:py-12">
 
        {loading ? (
          <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-6 gap-y-6 sm:gap-y-10">
            {[...Array(8)].map((_, i) => (
              <SkeletonCard key={i} />
            ))}
          </div>
        ) : resorts.length > 0 ? (
          <>
            <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-6 gap-y-6 sm:gap-y-10">
              {resorts.map((resort) => (
                <ResortCard key={resort.id || resort._id} resort={resort} />
              ))}
            </div>
            <Pagination
              currentPage={pagination.page}
              totalPages={pagination.pages}
              totalItems={pagination.total}
              itemsPerPage={pagination.limit}
              onPageChange={handlePageChange}
            />
          </>
        ) : (
          <div className="flex flex-col items-center justify-center py-32 text-center border-2 border-dashed rounded-3xl mx-6">
            <div className="text-[48px] mb-4">🏠</div>
            <h3 className="text-[20px] font-bold">No listings matched your criteria</h3>
            <p className="mt-2 mb-8 max-w-md">
              Try adjusting your filters or location.
            </p>
            <button
              onClick={() => router.push('/')}
              className="bg-black text-white px-8 py-3 rounded-xl"
            >
              Explore all resorts
            </button>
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
    </main>
  );
}

export default function Home() {
  return (
    <Suspense fallback={
      <div className="flex justify-center items-center min-h-screen">
        <div className="animate-spin text-[40px]">⭕</div>
      </div>
    }>
      <ResortList />
    </Suspense>
  );
}