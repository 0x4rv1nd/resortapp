import { NextRequest, NextResponse } from 'next/server';
import axios from 'axios';
import { checkRole } from '@/lib/apiAuth';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5001/api';

export async function GET(_req: NextRequest) {
  const { authorized, session, response } = await checkRole('resort_owner');

  if (!authorized) {
    return response || NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const res = await axios.get(`${API_BASE_URL}/managers/owner`, {
      headers: { Authorization: `Bearer ${(session as any).accessToken}` },
    });
    return NextResponse.json(res.data, { status: res.status });
  } catch (error: any) {
    console.error('Get owner managers error:', error?.response?.data || error.message || error);
    return NextResponse.json(
      { error: 'Failed to fetch managers', details: error?.response?.data?.message },
      { status: error?.response?.status || 500 }
    );
  }
}