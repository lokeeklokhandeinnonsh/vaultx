import { createClient } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  try {
    const { email, authKey, salt } = await request.json();

    if (!email || !authKey || !salt) {
      return NextResponse.json(
        { error: 'Email, authKey, and salt are required' },
        { status: 400 }
      );
    }

    const supabase = await createClient();

    // 1. Sign up the user in Supabase Auth using the AuthKey as the password
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email,
      password: authKey,
      options: {
        data: {
          salt: salt // Store the user's salt in user_metadata so they can retrieve it pre-login
        }
      }
    });

    if (authError) {
      return NextResponse.json({ error: authError.message }, { status: 400 });
    }

    return NextResponse.json({
      message: 'Registration successful',
      user: authData.user
    });

  } catch (err: any) {
    return NextResponse.json(
      { error: 'Internal Server Error', details: err.message },
      { status: 500 }
    );
  }
}
