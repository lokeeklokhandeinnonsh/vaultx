-- Shared Vaults (Team Vaults)
CREATE TABLE public.team_vaults (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  owner_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
  name TEXT NOT NULL, -- Encrypted blob (encrypted with team_vault_key)
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE public.team_vaults ENABLE ROW LEVEL SECURITY;

-- Team Vault Members
CREATE TYPE vault_role AS ENUM ('OWNER', 'ADMIN', 'MEMBER');

CREATE TABLE public.team_vault_members (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  vault_id UUID REFERENCES public.team_vaults(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
  role vault_role DEFAULT 'MEMBER',
  encrypted_vault_key TEXT NOT NULL, -- The team_vault_key encrypted with the user's X25519 public key
  added_by UUID REFERENCES public.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(vault_id, user_id)
);

ALTER TABLE public.team_vault_members ENABLE ROW LEVEL SECURITY;

-- Team Vault Items
CREATE TABLE public.team_vault_items (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  vault_id UUID REFERENCES public.team_vaults(id) ON DELETE CASCADE NOT NULL,
  type item_type NOT NULL,
  payload TEXT NOT NULL, -- Encrypted AES-256-GCM blob (encrypted with team_vault_key)
  created_by UUID REFERENCES public.users(id) ON DELETE SET NULL,
  deleted_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE public.team_vault_items ENABLE ROW LEVEL SECURITY;

-- RLS Policies for Team Vaults
CREATE POLICY "Users can see vaults they are members of"
  ON public.team_vaults FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.team_vault_members
      WHERE vault_id = id AND user_id = auth.uid()
    )
  );

CREATE POLICY "Owners and admins can update team vaults"
  ON public.team_vaults FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM public.team_vault_members
      WHERE vault_id = id AND user_id = auth.uid() AND role IN ('OWNER', 'ADMIN')
    )
  );

-- RLS Policies for Members
CREATE POLICY "Users can see members of their team vaults"
  ON public.team_vault_members FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.team_vault_members as tvm
      WHERE tvm.vault_id = vault_id AND tvm.user_id = auth.uid()
    )
  );

CREATE POLICY "Admins can add members"
  ON public.team_vault_members FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.team_vault_members as tvm
      WHERE tvm.vault_id = vault_id AND tvm.user_id = auth.uid() AND tvm.role IN ('OWNER', 'ADMIN')
    )
  );

-- RLS Policies for Team Vault Items
CREATE POLICY "Members can view items in their team vaults"
  ON public.team_vault_items FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.team_vault_members
      WHERE vault_id = vault_id AND user_id = auth.uid()
    )
  );

CREATE POLICY "Members can manage items in their team vaults"
  ON public.team_vault_items FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM public.team_vault_members
      WHERE vault_id = vault_id AND user_id = auth.uid()
    )
  );
