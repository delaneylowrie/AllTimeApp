import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabaseServer';

export async function POST(req: NextRequest) {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { filename, type } = await req.json();
  const ext = filename.split('.').pop();
  const storage_path = `${user.id}/${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;

  // Create an empty file so that we can sign a URL to upload to it
  const { error: upErr } = await supabase.storage.from('photos').upload(storage_path, new Blob([new Uint8Array()]), { upsert: false, contentType: type });
  if (upErr && upErr.message && !upErr.message.includes('The resource already exists')) {
    return NextResponse.json({ error: upErr.message }, { status: 400 });
  }

  // Create a signed URL with PUT permissions — Supabase doesn't natively sign PUT; we simulate by removing and using public upload.
  // Simpler: we return a public upload endpoint using the Storage API via service role on server — for MVP, use client upload instead.
  // Here, fall back to client-side upload using supabase-js directly (but our client uses fetch PUT). So return a signed URL via createSignedUploadUrl.

  const { data: signed, error } = await supabase.storage.from('photos').createSignedUploadUrl(storage_path);
  if (error || !signed) return NextResponse.json({ error: error?.message || 'sign failed' }, { status: 400 });

  return NextResponse.json({ url: signed.signedUrl, storage_path });
}
