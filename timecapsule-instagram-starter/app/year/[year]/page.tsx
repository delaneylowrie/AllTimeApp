import { createClient } from '@/lib/supabaseServer';
import { getUser } from '@/lib/getUser';
import Image from 'next/image';
import Link from 'next/link';

export default async function YearPage({ params }: { params: { year: string } }) {
  const user = await getUser();
  if (!user) return <div className="card"><p>Please <Link href="/auth">sign in</Link>.</p></div>;

  const year = parseInt(params.year);
  const supabase = createClient();
  const { data: photos } = await supabase.from('photos')
    .select('*').eq('owner_id', user.id).eq('year', year).order('uploaded_at', { ascending: false }).limit(200);

  return (
    <div className="card">
      <div className="header">
        <h2>{year}</h2>
        <Link className="btn" href={`/albums/new?year=${year}`}>Create album from selection</Link>
      </div>
      <div className="grid">
        {photos?.map(p => (
          <img key={p.id} src={`/api/photos/file?path=${encodeURIComponent(p.thumb_path || p.storage_path)}`} className="photo" alt="" />
        ))}
      </div>
    </div>
  );
}
