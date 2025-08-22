'use client';
import { useSupabase } from '@/lib/supabaseClient';
import { useState, useRef } from 'react';
import exifr from 'exifr';

export default function UploadWidget() {
  const supabase = useSupabase();
  const [busy, setBusy] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleSelect = async (files: FileList | null) => {
    if (!files || !files.length) return;
    setBusy(true);
    try {
      for (const file of Array.from(files)) {
        // 1) Ask API for a storage path (unique) and presigned url
        const r = await fetch('/api/photos/upload-url', { method: 'POST', body: JSON.stringify({ filename: file.name, type: file.type }) });
        const { url, storage_path } = await r.json();

        // 2) Upload directly to Supabase Storage (signed URL)
        const put = await fetch(url, { method: 'PUT', headers: { 'Content-Type': file.type }, body: file });
        if (!put.ok) throw new Error('Upload failed');

        // 3) Extract EXIF (taken date) on the client for MVP (you may move this server-side later)
        let takenAt: string | null = null;
        try { const ex = await exifr.parse(file, ['DateTimeOriginal']); if (ex?.DateTimeOriginal) takenAt = new Date(ex.DateTimeOriginal).toISOString(); } catch {}

        // 4) Tell server to record photo row (and set year)
        const done = await fetch('/api/photos/complete', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ storage_path, taken_at: takenAt })
        });
        if (!done.ok) throw new Error('Complete failed');
      }
      if (inputRef.current) inputRef.current.value = '';
      // naive refresh
      window.location.reload();
    } catch (e:any) {
      alert(e.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="toolbar">
      <input ref={inputRef} type="file" accept="image/*" multiple disabled={busy} onChange={(e)=>handleSelect(e.target.files)} />
      <button className="btn" disabled={busy} onClick={()=>inputRef.current?.click()}>{busy ? 'Uploading...' : 'Upload photos'}</button>
    </div>
  );
}
