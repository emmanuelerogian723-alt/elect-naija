import { NextResponse } from 'next/server';
import { getNews } from '@/lib/news';

export const revalidate = 300;

export async function GET() {
  const data = await getNews();
  return NextResponse.json(data, { headers: { 'cache-control': 'public, s-maxage=300, stale-while-revalidate=600' } });
}
