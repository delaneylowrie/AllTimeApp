import { createClient } from '@/lib/supabaseServer';
import { getUser } from '@/lib/getUser';
import Link from 'next/link';

export default async function AlbumPage({ params }: { params: { id: string } }) {
  const user = await getUser();
  if (!user) return <div className="card"><p>Please <Link href="/auth">sign in</Link>.</p></div>;

  const supabase = createClient();
  const { data: album } = await supabase.from('albums').select('*').eq('id', params.id).single();
  const { data: items } = await supabase.from('album_photos').select('photo_id, position, photos(*)').eq('album_id', params.id).order('position');

  const share = album?.visibility === 'public' ? `${process.env.NEXT_PUBLIC_SITE_URL || ''}/p/${album?.public_slug}` : null;

  return (
    <div className="card">
      <div className="header">
        <h2>{album?.title}</h2>
        {share ? <a className="btn" href={`/p/${album?.public_slug}`} target="_blank">View public link</a> : <span className="small">Private</span>}
      </div>
      <div className="grid">
        {items?.map((it:any)=> (
          <img key={it.photo_id} src={`/api/photos/file?path=${encodeURIComponent(it.photos.thumb_path || it.photos.storage_path)}`} className="photo" />
        ))}
      </div>
    </div>
  );
}
