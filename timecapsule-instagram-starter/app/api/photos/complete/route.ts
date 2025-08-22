import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabaseServer';

export async function POST(req: NextRequest) {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { storage_path, taken_at } = await req.json();
  const { data, error } = await supabase.from('photos').insert([{
    owner_id: user.id, storage_path, taken_at: taken_at || null, thumb_path: storage_path
  }]).select().single();

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ ok: true, photo: data });
}
