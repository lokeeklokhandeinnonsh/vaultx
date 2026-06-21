'use client';

import { Shield, Key, FolderHeart, Users, Settings, LogOut, Plus, ChevronDown, Check, Info } from 'lucide-react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [teams, setTeams] = useState<any[]>([]);
  const [isCreatingTeam, setIsCreatingTeam] = useState(false);
  const [newTeamName, setNewTeamName] = useState('');
  const supabase = createClient();

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    router.push('/login');
  };

  const fetchTeams = async () => {
    try {
      const res = await fetch('/api/v1/share/team-vaults');
      if (res.ok) {
        const data = await res.json();
        setTeams(data.vaults || []);
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchTeams();
  }, []);

  const handleCreateTeam = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTeamName.trim()) return;
    
    try {
      const res = await fetch('/api/v1/share/team-vaults', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          name: newTeamName,
          encrypted_vault_key: 'demo-key-bypass' // For demo prototype
        })
      });
      
      if (res.ok) {
        const data = await res.json();
        setNewTeamName('');
        setIsCreatingTeam(false);
        fetchTeams();
        router.push(`/dashboard/team/${data.vault.id}`);
      }
    } catch (err) {
      console.error('Failed to create team', err);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 flex">
      {/* Sidebar */}
      <aside className="w-64 border-r border-gray-200 bg-white flex flex-col hidden md:flex">
        <div className="h-16 flex items-center px-6 border-b border-gray-200">
          <Link href="/dashboard" className="flex items-center gap-2 font-bold text-lg">
            <Shield className="w-5 h-5 text-indigo-500" />
            <span>VaultX</span>
          </Link>
        </div>
        
        <div className="p-4 flex-1">
          <Link href="/dashboard/new" className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-medium py-2 rounded-lg mb-6 flex items-center justify-center gap-2 transition-colors">
            <Plus className="w-4 h-4" />
            New Item
          </Link>

          <nav className="space-y-1 mb-6">
            <NavItem href="/dashboard" icon={<Key className="w-4 h-4" />} label="My Vault" active={pathname === '/dashboard'} />
            <NavItem href="/dashboard/favorites" icon={<FolderHeart className="w-4 h-4" />} label="Favorites" active={pathname === '/dashboard/favorites'} />
          </nav>

          <div className="flex items-center justify-between px-3 mb-2">
            <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Clients / Teams</span>
            <button 
              onClick={() => setIsCreatingTeam(true)}
              className="text-gray-400 hover:text-indigo-600 transition-colors p-1"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>

          {isCreatingTeam && (
            <form onSubmit={handleCreateTeam} className="px-3 mb-2 flex items-center gap-2">
              <input 
                type="text" 
                autoFocus
                placeholder="Team name..." 
                value={newTeamName}
                onChange={(e) => setNewTeamName(e.target.value)}
                className="w-full bg-gray-50 border border-gray-300 rounded px-2 py-1 text-sm focus:outline-none focus:border-indigo-500"
              />
              <button type="submit" className="text-indigo-600 hover:text-indigo-700">
                <Check className="w-4 h-4" />
              </button>
            </form>
          )}

          <nav className="space-y-1">
            {teams.map(team => (
              <NavItem 
                key={team.id}
                href={`/dashboard/team/${team.id}`} 
                icon={<Users className="w-4 h-4" />} 
                label={team.name} 
                active={pathname === `/dashboard/team/${team.id}`} 
              />
            ))}
            {teams.length === 0 && !isCreatingTeam && (
              <div className="px-3 py-2 text-sm text-gray-400 italic">No teams yet</div>
            )}
          </nav>
        </div>

        <div className="p-4 border-t border-gray-200 space-y-1">
          <NavItem href="/dashboard/settings" icon={<Settings className="w-4 h-4" />} label="Settings" active={pathname === '/dashboard/settings'} />
          <NavItem href="/dashboard/about" icon={<Info className="w-4 h-4" />} label="About VaultX" active={pathname === '/dashboard/about'} />
          <button 
            onClick={handleSignOut}
            className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium text-gray-500 hover:text-red-600 hover:bg-red-50 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            Lock Vault
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-h-screen">
        <header className="h-16 border-b border-gray-200 bg-white flex items-center justify-between px-8">
          <h1 className="font-semibold text-lg text-gray-900">
            {pathname.includes('/dashboard/team/') 
              ? teams.find(t => pathname.includes(t.id))?.name || 'Team Vault'
              : pathname === '/dashboard/new' 
                ? 'Add New Item'
                : pathname === '/dashboard/favorites'
                  ? 'Favorites'
                  : pathname === '/dashboard/settings'
                    ? 'Settings'
                    : pathname === '/dashboard/about'
                      ? 'About VaultX'
                      : 'My Vault'}
          </h1>
          <button 
            onClick={handleSignOut}
            className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors border border-gray-200"
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
        </header>
        <div className="flex-1 overflow-auto p-8">
          {children}
        </div>
      </main>
    </div>
  );
}

function NavItem({ href, icon, label, active }: { href: string; icon: React.ReactNode; label: string; active?: boolean }) {
  return (
    <Link 
      href={href}
      className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
        active ? 'bg-indigo-50 text-indigo-600' : 'text-gray-500 hover:text-gray-900 hover:bg-gray-100'
      }`}
    >
      {icon}
      {label}
    </Link>
  );
}
