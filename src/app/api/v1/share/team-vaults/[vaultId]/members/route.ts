import { createClient } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';

export async function POST(
  request: Request,
  { params }: { params: Promise<{ vaultId: string }> }
) {
  try {
    const { user_id, encrypted_vault_key, role } = await request.json();
    const { vaultId } = await params;
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Note: RLS on team_vault_members ensures only an ADMIN or OWNER can insert a new member
    const { error: memberError } = await supabase
      .from('team_vault_members')
      .insert({
        vault_id: vaultId,
        user_id,
        role: role || 'MEMBER',
        encrypted_vault_key,
        added_by: user.id
      });

    if (memberError) throw memberError;

    return NextResponse.json({ message: 'Member added successfully' });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
