import { createClient } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';

export async function GET(request: Request) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { data: items, error } = await supabase
      .from('vault_items')
      .select('id, vault_id, type, payload, updated_at')
      .is('deleted_at', null);

    if (error) {
      throw error;
    }

    return NextResponse.json({ items });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const { vault_id, type, payload } = await request.json();
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    let current_vault_id = vault_id;

    if (!current_vault_id) {
      const { data: existingVaults } = await supabase
        .from('vaults')
        .select('id')
        .eq('user_id', user.id)
        .limit(1);

      if (existingVaults && existingVaults.length > 0) {
        current_vault_id = existingVaults[0].id;
      } else {
        const { data: newVault, error: vaultError } = await supabase
          .from('vaults')
          .insert({ user_id: user.id, name: 'Personal Vault' })
          .select()
          .single();
        if (vaultError) throw vaultError;
        current_vault_id = newVault.id;
      }
    }

    const { data: item, error } = await supabase
      .from('vault_items')
      .insert({
        vault_id: current_vault_id,
        type: type || 'LOGIN',
        payload
      })
      .select()
      .single();

    if (error) {
      throw error;
    }

    return NextResponse.json({ item });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
