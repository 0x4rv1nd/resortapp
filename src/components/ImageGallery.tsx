'use client';

import React, { useState, useRef, useCallback, useEffect } from 'react';
import Image from 'next/image';
import { Close, ChevronLeft, ChevronRight, GridView } from '@mui/icons-material';
import { getPlaceholderImage } from '@/lib/images';

interface ImageGalleryProps {
  images: string[];
}

export default function ImageGallery({ images }: ImageGalleryProps) {
  const [showAll, setShowAll] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState(0);
  const [dragOffset, setDragOffset] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);

  const placeholder = getPlaceholderImage();
  const finalImages = images && images.length > 0 ? images : [placeholder];
  const totalImages = finalImages.length;

  // Navigate to specific index
  const goTo = useCallback((index: number) => {
    setCurrentIndex(Math.max(0, Math.min(index, totalImages - 1)));
  }, [totalImages]);

  const nextImage = useCallback(() => {
    setCurrentIndex((prev) => (prev + 1) % totalImages);
  }, [totalImages]);

  const prevImage = useCallback(() => {
    setCurrentIndex((prev) => (prev - 1 + totalImages) % totalImages);
  }, [totalImages]);

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') prevImage();
      if (e.key === 'ArrowRight') nextImage();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [nextImage, prevImage]);

  // Touch / Mouse drag handlers
  const handleDragStart = (clientX: number) => {
    setIsDragging(true);
    setDragStart(clientX);
    setDragOffset(0);
  };

  const handleDragMove = (clientX: number) => {
    if (!isDragging) return;
    const offset = clientX - dragStart;
    setDragOffset(offset);
  };

  const handleDragEnd = () => {
    if (!isDragging) return;
    setIsDragging(false);

    const containerWidth = containerRef.current?.offsetWidth || 400;
    const threshold = containerWidth * 0.15; // 15% threshold

    if (dragOffset > threshold && currentIndex > 0) {
      prevImage();
    } else if (dragOffset < -threshold && currentIndex < totalImages - 1) {
      nextImage();
    }
    setDragOffset(0);
  };

  // Calculate slide transform
  const getTransform = () => {
    const baseOffset = -(currentIndex * 100);
    if (isDragging && containerRef.current) {
      const containerWidth = containerRef.current.offsetWidth;
      const dragPercent = (dragOffset / containerWidth) * 100;
      return `translateX(${baseOffset + dragPercent}%)`;
    }
    return `translateX(${baseOffset}%)`;
  };

  return (
    <div className="relative w-full">
      {/* Instagram-style Carousel */}
      <div
        ref={containerRef}
        className="relative w-full overflow-hidden rounded-2xl bg-gray-100 select-none group"
        style={{ aspectRatio: '4/3' }}
        onMouseDown={(e) => { e.preventDefault(); handleDragStart(e.clientX); }}
        onMouseMove={(e) => handleDragMove(e.clientX)}
        onMouseUp={handleDragEnd}
        onMouseLeave={handleDragEnd}
        onTouchStart={(e) => handleDragStart(e.touches[0].clientX)}
        onTouchMove={(e) => handleDragMove(e.touches[0].clientX)}
        onTouchEnd={handleDragEnd}
      >
        {/* Slides Track */}
        <div
          className="flex h-full"
          style={{
            width: `${totalImages * 100}%`,
            transform: getTransform(),
            transition: isDragging ? 'none' : 'transform 0.4s cubic-bezier(0.25, 0.1, 0.25, 1)',
          }}
        >
          {finalImages.map((img, idx) => (
            <div
              key={idx}
              className="relative h-full cursor-grab active:cursor-grabbing"
              style={{ width: `${100 / totalImages}%` }}
            >
              <Image
                src={img}
                alt={`Resort Photo ${idx + 1}`}
                fill
                priority={idx === 0}
                className="object-cover pointer-events-none"
                sizes="(max-width: 768px) 100vw, (max-width: 1280px) 100vw, 1280px"
                draggable={false}
              />
            </div>
          ))}
        </div>

        {/* Navigation Arrows */}
        {totalImages > 1 && (
          <>
            {/* Left Arrow */}
            <button
              onClick={(e) => { e.stopPropagation(); prevImage(); }}
              className={`
                absolute left-3 top-1/2 -translate-y-1/2 z-10
                w-9 h-9 bg-white/90 hover:bg-white rounded-full
                flex items-center justify-center
                shadow-md hover:shadow-lg
                transition-all duration-200 hover:scale-105
                ${currentIndex === 0 ? 'opacity-0 pointer-events-none' : 'opacity-0 group-hover:opacity-100'}
              `}
              aria-label="Previous image"
            >
              <ChevronLeft sx={{ fontSize: 20 }} className="text-gray-800" />
            </button>

            {/* Right Arrow */}
            <button
              onClick={(e) => { e.stopPropagation(); nextImage(); }}
              className={`
                absolute right-3 top-1/2 -translate-y-1/2 z-10
                w-9 h-9 bg-white/90 hover:bg-white rounded-full
                flex items-center justify-center
                shadow-md hover:shadow-lg
                transition-all duration-200 hover:scale-105
                ${currentIndex === totalImages - 1 ? 'opacity-0 pointer-events-none' : 'opacity-0 group-hover:opacity-100'}
              `}
              aria-label="Next image"
            >
              <ChevronRight sx={{ fontSize: 20 }} className="text-gray-800" />
            </button>
          </>
        )}

        {/* Dot Indicators */}
        {totalImages > 1 && (
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-10 flex items-center gap-[6px]">
            {finalImages.map((_, idx) => {
              // Show max 5 dots with sliding window
              const maxDots = 5;
              let start = Math.max(0, currentIndex - Math.floor(maxDots / 2));
              let end = start + maxDots;
              if (end > totalImages) {
                end = totalImages;
                start = Math.max(0, end - maxDots);
              }

              if (totalImages <= maxDots || (idx >= start && idx < end)) {
                const isActive = idx === currentIndex;
                const distance = Math.abs(idx - currentIndex);
                return (
                  <button
                    key={idx}
                    onClick={(e) => { e.stopPropagation(); goTo(idx); }}
                    className="transition-all duration-300"
                    style={{
                      width: isActive ? 7 : distance >= 2 ? 5 : 6,
                      height: isActive ? 7 : distance >= 2 ? 5 : 6,
                      borderRadius: '50%',
                      backgroundColor: isActive ? '#fff' : 'rgba(255,255,255,0.5)',
                      boxShadow: '0 1px 3px rgba(0,0,0,0.3)',
                    }}
                    aria-label={`Go to image ${idx + 1}`}
                  />
                );
              }
              return null;
            })}
          </div>
        )}

        {/* Image Counter */}
        {totalImages > 1 && (
          <div className="absolute top-4 right-4 z-10 bg-black/50 text-white text-[12px] font-medium px-2.5 py-1 rounded-full backdrop-blur-sm">
            {currentIndex + 1} / {totalImages}
          </div>
        )}

        {/* Show all photos button */}
        <button
          onClick={() => setShowAll(true)}
          className="absolute bottom-4 right-4 z-10 flex items-center gap-2 bg-white/90 backdrop-blur-sm border border-gray-200 px-3 py-1.5 rounded-lg shadow-md hover:bg-white transition-all text-[13px] font-semibold text-gray-800"
        >
          <GridView sx={{ fontSize: 16 }} />
          <span className="hidden sm:inline">Show all</span>
        </button>
      </div>


      {/* Fullscreen Gallery Overlay */}
      {showAll && (
        <div className="fixed inset-0 z-[200] bg-black/95 backdrop-blur-md flex flex-col animate-in fade-in duration-300">
          {/* Header */}
          <div className="flex items-center justify-between px-6 py-4 bg-black/50 backdrop-blur-sm">
            <button
              onClick={() => setShowAll(false)}
              className="p-2 hover:bg-white/10 rounded-full transition-colors"
            >
              <Close sx={{ fontSize: 24 }} className="text-white" />
            </button>
            <span className="text-white/80 text-sm font-medium">
              {currentIndex + 1} / {totalImages}
            </span>
            <div className="w-10" />
          </div>

          {/* Fullscreen Carousel */}
          <div className="flex-1 flex items-center justify-center relative px-4">
            <div className="relative w-full max-w-[900px] aspect-[4/3] rounded-xl overflow-hidden">
              <Image
                src={finalImages[currentIndex]}
                alt={`Resort Photo ${currentIndex + 1}`}
                fill
                className="object-contain"
                sizes="100vw"
              />
            </div>

            {totalImages > 1 && (
              <>
                <button
                  onClick={prevImage}
                  className={`absolute left-4 md:left-8 top-1/2 -translate-y-1/2 w-11 h-11 bg-white/10 hover:bg-white/20 rounded-full flex items-center justify-center transition-all ${currentIndex === 0 ? 'opacity-30' : ''}`}
                >
                  <ChevronLeft sx={{ fontSize: 28 }} className="text-white" />
                </button>
                <button
                  onClick={nextImage}
                  className={`absolute right-4 md:right-8 top-1/2 -translate-y-1/2 w-11 h-11 bg-white/10 hover:bg-white/20 rounded-full flex items-center justify-center transition-all ${currentIndex === totalImages - 1 ? 'opacity-30' : ''}`}
                >
                  <ChevronRight sx={{ fontSize: 28 }} className="text-white" />
                </button>
              </>
            )}
          </div>

          {/* Thumbnail Strip */}
          {totalImages > 1 && (
            <div className="flex items-center justify-center gap-2 py-4 px-6 overflow-x-auto no-scrollbar">
              {finalImages.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => goTo(idx)}
                  className={`relative flex-shrink-0 w-16 h-12 rounded-lg overflow-hidden transition-all duration-300 ${
                    idx === currentIndex
                      ? 'ring-2 ring-white opacity-100 scale-105'
                      : 'opacity-40 hover:opacity-70'
                  }`}
                >
                  <Image
                    src={img}
                    alt={`Thumbnail ${idx + 1}`}
                    fill
                    className="object-cover"
                    sizes="64px"
                  />
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
