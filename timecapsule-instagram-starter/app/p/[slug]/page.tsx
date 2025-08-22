import { createClient } from '@/lib/supabaseServer';

export default async function PublicAlbum({ params }: { params: { slug: string } }) {
  const supabase = createClient();
  const { data: album } = await supabase.from('albums').select('*').eq('public_slug', params.slug).single();
  if (!album || album.visibility !== 'public') return <div className="card"><p>Album not found.</p></div>;
  const { data: items } = await supabase
    .from('album_photos').select('photo_id, position, photos(*)').eq('album_id', album.id).order('position');

  return (
    <div className="card">
      <h2>{album.title}</h2>
      <p className="small">Public album</p>
      <div className="grid">
        {items?.map((it:any)=> (
          <img key={it.photo_id} src={`/api/photos/file?path=${encodeURIComponent(it.photos.thumb_path || it.photos.storage_path)}`} className="photo" />
        ))}
      </div>
    </div>
  );
}
