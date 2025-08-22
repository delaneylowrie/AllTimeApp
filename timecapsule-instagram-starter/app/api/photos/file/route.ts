import { NextRequest } from 'next/server';
import { createClient } from '@/lib/supabaseServer';

export async function GET(req: NextRequest) {
  const url = new URL(req.url);
  const path = url.searchParams.get('path');
  if (!path) return new Response('Bad Request', { status: 400 });
  const supabase = createClient();
  const { data, error } = await supabase.storage.from('photos').download(path);
  if (error || !data) return new Response('Not Found', { status: 404 });
  return new Response(data.stream(), { headers: { 'Content-Type': 'image/jpeg', 'Cache-Control': 'public, max-age=3600' } });
}
