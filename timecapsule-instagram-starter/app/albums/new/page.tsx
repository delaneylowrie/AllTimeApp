'use client';
import { useSearchParams, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useSupabase } from '@/lib/supabaseClient';

export default function NewAlbumPage() {
  const sp = useSearchParams();
  const router = useRouter();
  const supabase = useSupabase();
  const [title, setTitle] = useState('My Album');
  const [year, setYear] = useState<number | ''>(sp.get('year') ? parseInt(sp.get('year')!) : '');
  const [visibility, setVisibility] = useState<'private'|'public'>('private');
  const [photos, setPhotos] = useState<any[]>([]);
  const [selected, setSelected] = useState<Record<string, boolean>>({});

  useEffect(() => {
    (async () => {
      let q = supabase.from('photos').select('*').order('uploaded_at', { ascending:false });
      if (year) q = q.eq('year', year);
      const { data } = await q;
      setPhotos(data || []);
    })();
  }, [year]);

  const toggle = (id: string) => setSelected(s => ({...s, [id]: !s[id]}));

  const create = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return alert('Sign in');
    const { data: album, error } = await supabase.from('albums').insert([{
      owner_id: user.id, title, year: year || null, visibility, public_slug: visibility==='public' ? crypto.randomUUID().slice(0,8) : null
    }]).select().single();
    if (error) return alert(error.message);
    const ids = Object.keys(selected).filter(k => selected[k]);
    if (ids.length) {
      await supabase.from('album_photos').insert(ids.map((pid, i)=>({ album_id: album.id, photo_id: pid, position: i })));
    }
    router.push(`/albums/${album.id}`);
  };

  return (
    <div className="card">
      <h2>New Album</h2>
      <div className="toolbar">
        <input className="input" placeholder="Title" value={title} onChange={e=>setTitle(e.target.value)} />
        <input className="input" placeholder="Year (optional)" value={year} onChange={e=>setYear(e.target.value ? parseInt(e.target.value) : '')} />
        <select className="input" value={visibility} onChange={e=>setVisibility(e.target.value as any)}>
          <option value="private">Private</option>
          <option value="public">Public</option>
        </select>
        <button className="btn" onClick={create}>Create</button>
      </div>
      <div className="grid">
        {photos.map(p => (
          <label key={p.id} className="card" style={{cursor:'pointer'}}>
            <input type="checkbox" checked={!!selected[p.id]} onChange={()=>toggle(p.id)} />
            <img src={`/api/photos/file?path=${encodeURIComponent(p.thumb_path || p.storage_path)}`} className="photo" />
          </label>
        ))}
      </div>
    </div>
  );
}
