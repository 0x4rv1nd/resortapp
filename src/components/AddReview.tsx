'use client';

import React, { useState } from 'react';
import { useSession } from 'next-auth/react';
import { Button, TextField, Rating, CircularProgress } from '@mui/material';
import { Star } from '@mui/icons-material';
import { reviewAPI } from '@/lib/api';
import { setAuthToken } from '@/lib/api';
import Link from 'next/link';

interface AddReviewProps {
  resortId: string;
  onReviewAdded?: () => void;
}

export default function AddReview({ resortId, onReviewAdded }: AddReviewProps) {
  const { data: session } = useSession();
  const [rating, setRating] = useState<number | null>(0);
  const [comment, setComment] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  if (!session) {
    return (
      <div className="bg-gray-50 rounded-2xl p-6">
        <h3 className="text-lg font-semibold mb-3">Leave a Review</h3>
        <p className="text-gray-600 mb-4">Sign in to share your experience and help others.</p>
        <Link href="/login">
          <Button variant="contained" sx={{ bgcolor: 'black', '&:hover': { bgcolor: '#333' }, borderRadius: 2 }}>
            Sign In to Review
          </Button>
        </Link>
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!rating || rating < 1) {
      setError('Please select a rating');
      return;
    }

    if (!comment.trim() || comment.length < 10) {
      setError('Please write at least 10 characters');
      return;
    }

    try {
      setLoading(true);
      if (session?.accessToken) {
        setAuthToken(session.accessToken);
      }
      await reviewAPI.addReview({ resortId, rating, comment });
      setSuccess(true);
      setRating(0);
      setComment('');
      onReviewAdded?.();
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Failed to submit review');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="bg-green-50 rounded-2xl p-6 text-center">
        <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-3">
          <Star sx={{ color: 'green', fontSize: 28 }} />
        </div>
        <h3 className="text-lg font-semibold text-green-800 mb-2">Thank you!</h3>
        <p className="text-green-700">Your review has been submitted successfully.</p>
        <Button
          onClick={() => setSuccess(false)}
          sx={{ mt: 2, textTransform: 'none' }}
        >
          Write another review
        </Button>
      </div>
    );
  }

  return (
    <div className="bg-white border border-gray-200 rounded-2xl p-6">
      <h3 className="text-lg font-semibold mb-4">Leave a Review</h3>
      
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Your Rating</label>
          <Rating
            value={rating}
            onChange={(_, newValue) => setRating(newValue)}
            size="large"
            sx={{
              color: '#FF385C',
              '& .MuiRating-iconFilled': { color: '#FF385C' },
            }}
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Your Review</label>
          <TextField
            fullWidth
            multiline
            rows={4}
            placeholder="Share your experience at this property..."
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            sx={{
              '& .MuiOutlinedInput-root': {
                borderRadius: 2,
              },
            }}
          />
          <p className="text-xs text-gray-500 mt-1">{comment.length} characters (minimum 10)</p>
        </div>

        {error && (
          <div className="bg-red-50 text-red-600 px-4 py-2 rounded-lg text-sm">
            {error}
          </div>
        )}

        <Button
          type="submit"
          variant="contained"
          disabled={loading}
          sx={{
            bgcolor: 'black',
            '&:hover': { bgcolor: '#333' },
            borderRadius: 2,
            px: 4,
            py: 1.5,
            textTransform: 'none',
            fontWeight: 600,
          }}
        >
          {loading ? <CircularProgress size={24} color="inherit" /> : 'Submit Review'}
        </Button>
      </form>
    </div>
  );
}
