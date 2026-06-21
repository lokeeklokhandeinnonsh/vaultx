import { createClient } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';

export async function GET(request: Request) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { data: vaults, error } = await supabase
      .from('team_vaults')
      .select(`
        id,
        name,
        created_at,
        team_vault_members!inner(role)
      `)
      .eq('team_vault_members.user_id', user.id);

    if (error) throw error;

    return NextResponse.json({ vaults });
  } catch (err: any) {
    console.error('GET team-vaults Error:', err);
    require('fs').writeFileSync('api_error_get.log', err.message || JSON.stringify(err));
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const { name, encrypted_vault_key } = await request.json();
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // 1. Create the team vault
    const { data: vault, error: vaultError } = await supabase
      .from('team_vaults')
      .insert({
        owner_id: user.id,
        name
      })
      .select()
      .single();

    if (vaultError) throw vaultError;

    // 2. Add the owner as a member with the encrypted vault key
    const { error: memberError } = await supabase
      .from('team_vault_members')
      .insert({
        vault_id: vault.id,
        user_id: user.id,
        role: 'OWNER',
        encrypted_vault_key,
        added_by: user.id
      });

    if (memberError) throw memberError;

    return NextResponse.json({ vault });
  } catch (err: any) {
    console.error('POST team-vaults Error:', err);
    require('fs').writeFileSync('api_error.log', err.message || JSON.stringify(err));
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
