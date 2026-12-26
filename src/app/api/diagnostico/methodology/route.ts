import { NextResponse } from 'next/server';
import { activeMethodology } from '@/lib/methodology/active';
import { publicQuestions } from '@/lib/rota/client-view';

export async function GET() {
  return NextResponse.json(publicQuestions(await activeMethodology()), { headers: { 'cache-control': 'public, max-age=300' } });
}
