import { getUser } from '@/lib/getUser';
import { createClient } from '@/lib/supabaseServer';
import Link from 'next/link';
import UploadWidget from './upload/UploadWidget';

export default async function Home() {
  const user = await getUser();
  if (!user) return (
    <div className="card">
      <h2>Welcome</h2>
      <p>Create an account to upload photos. They’ll be auto‑grouped by year using EXIF dates.</p>
      <Link className="btn" href="/auth">Get started</Link>
    </div>
  );

  const supabase = createClient();
  const { data: years, error } = await supabase
    .from('photos')
    .select('year, count:year')
    .eq('owner_id', user.id)
    .not('year', 'is', null)
    .group('year')
    .order('year', { ascending: false });

  return (
    <div className="card">
      <div className="header">
        <h2>Your Library</h2>
        <UploadWidget />
      </div>
      {!years?.length && <p className="small">No photos yet. Upload to get started.</p>}
      <div className="grid">
        {years?.map((y: any) => (
          <Link key={y.year} href={`/year/${y.year}`} className="card">
            <div className="year">{y.year}</div>
            <div className="small">{y.count} photos</div>
          </Link>
        ))}
      </div>
    </div>
  );
}
