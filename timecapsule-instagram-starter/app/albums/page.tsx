import Link from 'next/link';
import { createClient } from '@/lib/supabaseServer';
import { getUser } from '@/lib/getUser';

export default async function AlbumsPage() {
  const user = await getUser();
  if (!user) return <div className="card"><p>Please <Link href="/auth">sign in</Link>.</p></div>;

  const supabase = createClient();
  const { data: albums } = await supabase.from('albums').select('*').eq('owner_id', user.id).order('created_at', { ascending: false });

  return (
    <div className="card">
      <div className="header">
        <h2>Your Albums</h2>
        <Link className="btn" href="/albums/new">New album</Link>
      </div>
      <div className="grid">
        {albums?.map(a => (
          <Link key={a.id} href={`/albums/${a.id}`} className="card">
            <div className="year">{a.title}</div>
            <div className="small">{a.visibility === 'public' ? 'Public' : 'Private'}</div>
          </Link>
        ))}
      </div>
    </div>
  );
}
