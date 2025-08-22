'use client';
import { useSupabase } from '@/lib/supabaseClient';
import { useState } from 'react';

export default function AuthPage() {
  const supabase = useSupabase();
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);

  const signIn = async () => {
    const { error } = await supabase.auth.signInWithOtp({ email });
    if (!error) setSent(true);
    else alert(error.message);
  };

  return (
    <div className="card">
      <h2>Sign in</h2>
      <p className="small">Enter your email to receive a magic link.</p>
      <input className="input" placeholder="you@example.com" value={email} onChange={e=>setEmail(e.target.value)} />
      <div style={{height:8}} />
      <button className="btn" onClick={signIn}>Send magic link</button>
      {sent && <p className="small">Check your inbox!</p>}
    </div>
  );
}
