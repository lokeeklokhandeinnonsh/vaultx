import { createClient } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  try {
    const { action, factorId, challengeId, code } = await request.json();
    const supabase = await createClient();

    if (action === 'enroll') {
      const { data, error } = await supabase.auth.mfa.enroll({
        factorType: 'totp',
        issuer: 'VaultX'
      });
      if (error) throw error;
      return NextResponse.json({ factor: data });
    }

    if (action === 'challenge') {
      const { data, error } = await supabase.auth.mfa.challenge({ factorId });
      if (error) throw error;
      return NextResponse.json({ challenge: data });
    }

    if (action === 'verify') {
      const { data, error } = await supabase.auth.mfa.verify({
        factorId,
        challengeId,
        code,
      });
      if (error) throw error;
      return NextResponse.json({ verification: data });
    }

    return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || 'Internal Server Error' },
      { status: 500 }
    );
  }
}
