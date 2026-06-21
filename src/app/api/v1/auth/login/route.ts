import { createClient } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  try {
    const { email, authKey } = await request.json();

    if (!email || !authKey) {
      return NextResponse.json(
        { error: 'Email and authKey are required' },
        { status: 400 }
      );
    }

    const supabase = await createClient();

    const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
      email,
      password: authKey,
    });

    if (authError) {
      return NextResponse.json({ error: authError.message }, { status: 401 });
    }

    return NextResponse.json({
      message: 'Login successful',
      user: authData.user,
      session: authData.session
    });

  } catch (err: any) {
    return NextResponse.json(
      { error: 'Internal Server Error', details: err.message },
      { status: 500 }
    );
  }
}
