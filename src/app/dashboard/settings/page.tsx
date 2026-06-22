'use client';

import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';
import { Shield, Loader2, KeyRound, QrCode, ShieldCheck, ShieldAlert, Key, Globe, Download } from 'lucide-react';
import { useVaultEncryption } from '@/hooks/useVaultEncryption';

export default function SettingsPage() {
  const [loading, setLoading] = useState(true);
  const [mfaEnabled, setMfaEnabled] = useState(false);
  const [factorId, setFactorId] = useState<string | null>(null);
  const [enrolling, setEnrolling] = useState(false);
  const [qrCode, setQrCode] = useState<string | null>(null);
  const [secret, setSecret] = useState<string | null>(null);
  const [verifyCode, setVerifyCode] = useState('');
  const [verifyLoading, setVerifyLoading] = useState(false);
  const [error, setError] = useState('');
  
  // New features state
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [pwdLoading, setPwdLoading] = useState(false);
  const [pwdMessage, setPwdMessage] = useState({ text: '', type: '' });

  const [globalSignOutLoading, setGlobalSignOutLoading] = useState(false);
  const [globalSignOutMessage, setGlobalSignOutMessage] = useState('');

  const [exportLoading, setExportLoading] = useState(false);

  const supabase = createClient();
  const { decryptItem, isReady } = useVaultEncryption();

  const checkMFA = async () => {
    try {
      const { data, error } = await supabase.auth.mfa.listFactors();
      if (error) throw error;

      const totp = data.totp[0];
      if (totp && totp.status === 'verified') {
        setMfaEnabled(true);
        setFactorId(totp.id);
      } else {
        setMfaEnabled(false);
        setFactorId(null);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    checkMFA();
  }, []);

  const startEnrollment = async () => {
    setEnrolling(true);
    setError('');
    try {
      // First, clean up any existing unverified factors
      const { data: factorsData, error: factorsError } = await supabase.auth.mfa.listFactors();
      if (!factorsError && factorsData?.totp) {
        const unverifiedFactors = factorsData.totp.filter(f => f.status === 'unverified');
        for (const factor of unverifiedFactors) {
          await supabase.auth.mfa.unenroll({ factorId: factor.id });
        }
      }

      const { data, error } = await supabase.auth.mfa.enroll({ 
        factorType: 'totp',
        issuer: 'VaultX',
        friendlyName: 'VaultX Account'
      });
      if (error) throw error;

      setFactorId(data.id);
      setQrCode(data.totp.qr_code);
      setSecret(data.totp.secret);
    } catch (err: any) {
      setError(err.message || 'Failed to start MFA enrollment');
      setEnrolling(false);
    }
  };

  const cancelEnrollment = async () => {
    if (factorId && !mfaEnabled) {
      await supabase.auth.mfa.unenroll({ factorId });
    }
    setEnrolling(false);
    setQrCode(null);
    setSecret(null);
    setVerifyCode('');
    setError('');
  };

  const verifyEnrollment = async () => {
    if (!factorId || !verifyCode) return;
    setVerifyLoading(true);
    setError('');

    try {
      const challenge = await supabase.auth.mfa.challenge({ factorId });
      if (challenge.error) throw challenge.error;

      const verify = await supabase.auth.mfa.verify({
        factorId,
        challengeId: challenge.data.id,
        code: verifyCode
      });

      if (verify.error) throw verify.error;

      // Success
      setMfaEnabled(true);
      setEnrolling(false);
      setQrCode(null);
      setSecret(null);
      setVerifyCode('');
    } catch (err: any) {
      setError(err.message || 'Invalid code. Try again.');
    } finally {
      setVerifyLoading(false);
    }
  };

  const disableMFA = async () => {
    if (!factorId) return;
    if (!confirm('Are you sure you want to disable Two-Factor Authentication? This reduces account security.')) return;
    
    try {
      setLoading(true);
      const { error } = await supabase.auth.mfa.unenroll({ factorId });
      if (error) throw error;
      
      setMfaEnabled(false);
      setFactorId(null);
    } catch (err: any) {
      alert(err.message || 'Failed to disable MFA');
    } finally {
      setLoading(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      setPwdMessage({ text: 'Passwords do not match.', type: 'error' });
      return;
    }
    if (newPassword.length < 6) {
      setPwdMessage({ text: 'Password must be at least 6 characters.', type: 'error' });
      return;
    }

    setPwdLoading(true);
    setPwdMessage({ text: '', type: '' });

    try {
      const { error } = await supabase.auth.updateUser({ password: newPassword });
      if (error) throw error;
      setPwdMessage({ text: 'Password updated successfully!', type: 'success' });
      setNewPassword('');
      setConfirmPassword('');
    } catch (err: any) {
      setPwdMessage({ text: err.message || 'Failed to update password', type: 'error' });
    } finally {
      setPwdLoading(false);
    }
  };

  const handleGlobalSignOut = async () => {
    if (!confirm('Are you sure you want to sign out of all OTHER active devices? This device will remain signed in.')) return;
    setGlobalSignOutLoading(true);
    try {
      const { error } = await supabase.auth.signOut({ scope: 'others' });
      if (error) throw error;
      setGlobalSignOutMessage('Successfully signed out of all other devices.');
      setTimeout(() => setGlobalSignOutMessage(''), 5000);
    } catch (err: any) {
      alert(err.message || 'Failed to sign out of other devices');
    } finally {
      setGlobalSignOutLoading(false);
    }
  };

  const handleExportVault = async () => {
    setExportLoading(true);
    try {
      if (!isReady) throw new Error('Encryption is not ready. Please try again.');

      // 1. Fetch personal items
      const res = await fetch('/api/v1/vault/items');
      let personalItems = [];
      if (res.ok) {
        const data = await res.json();
        personalItems = data.items || [];
      }

      // 2. Fetch teams
      const teamRes = await fetch('/api/v1/share/team-vaults');
      let teamItems = [];
      if (teamRes.ok) {
        const teamData = await teamRes.json();
        const teams = teamData.vaults || [];
        
        for (const team of teams) {
          const itemsRes = await fetch(`/api/v1/share/team-vaults/${team.id}/items`);
          if (itemsRes.ok) {
            const itemsData = await itemsRes.json();
            const items = itemsData.items || [];
            teamItems = teamItems.concat(items.map((i: any) => ({ ...i, team_name: team.name })));
          }
        }
      }

      // Combine and decrypt
      const allItems = [...personalItems, ...teamItems];
      const decryptedData = allItems.map(item => {
        try {
          return {
            id: item.id,
            team: item.team_name || 'Personal Vault',
            created_at: item.created_at || item.updated_at,
            details: JSON.parse(item.payload)
          };
        } catch (e) {
          return { id: item.id, error: 'Decryption failed for this item' };
        }
      });

      // Trigger download
      const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(decryptedData, null, 2));
      const downloadAnchorNode = document.createElement('a');
      downloadAnchorNode.setAttribute("href", dataStr);
      downloadAnchorNode.setAttribute("download", `vaultx_export_${new Date().toISOString().split('T')[0]}.json`);
      document.body.appendChild(downloadAnchorNode);
      downloadAnchorNode.click();
      downloadAnchorNode.remove();

    } catch (err: any) {
      alert(err.message || 'Failed to export vault');
    } finally {
      setExportLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <Loader2 className="w-8 h-8 animate-spin text-indigo-500" />
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-8 pb-12">
      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Account Settings</h2>
        <p className="text-gray-500">Manage your security preferences and profile settings.</p>
      </div>

      <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-sm">
        <div className="p-6 border-b border-gray-100 flex items-start justify-between">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Shield className="w-5 h-5 text-indigo-500" />
              <h3 className="text-lg font-bold text-gray-900">Two-Factor Authentication (2FA)</h3>
            </div>
            <p className="text-gray-500 text-sm">
              Protect your vault with an additional layer of security using an authenticator app like Google Authenticator or Authy.
            </p>
          </div>
          
          <div className="ml-4 flex-shrink-0">
            {mfaEnabled ? (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-green-50 text-green-700 text-sm font-medium border border-green-200">
                <ShieldCheck className="w-4 h-4" />
                Enabled
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-gray-100 text-gray-600 text-sm font-medium border border-gray-200">
                <ShieldAlert className="w-4 h-4" />
                Disabled
              </span>
            )}
          </div>
        </div>

        <div className="p-6 bg-gray-50/50">
          {error && (
            <div className="mb-4 bg-red-50 text-red-600 p-3 rounded-xl text-sm border border-red-100">
              {error}
            </div>
          )}

          {!mfaEnabled && !enrolling && (
            <button
              onClick={startEnrollment}
              className="bg-indigo-600 hover:bg-indigo-700 text-white font-medium px-6 py-2.5 rounded-xl transition-colors shadow-sm flex items-center gap-2"
            >
              <QrCode className="w-4 h-4" />
              Setup Authenticator App
            </button>
          )}

          {mfaEnabled && !enrolling && (
            <button
              onClick={disableMFA}
              className="bg-white border border-red-200 hover:bg-red-50 text-red-600 font-medium px-6 py-2.5 rounded-xl transition-colors shadow-sm"
            >
              Disable 2FA
            </button>
          )}

          {enrolling && qrCode && (
            <div className="space-y-6 animate-in fade-in slide-in-from-top-4 duration-300">
              <div className="flex flex-col md:flex-row gap-8 items-center bg-white p-6 rounded-2xl border border-gray-200 shadow-sm">
                <div className="flex-shrink-0 bg-white p-2 border border-gray-100 rounded-xl shadow-sm w-48 h-48 flex items-center justify-center">
                  <img src={qrCode} alt="QR Code" className="w-full h-full object-contain" />
                </div>
                
                <div className="space-y-4 flex-1 w-full">
                  <div>
                    <h4 className="font-bold text-gray-900 mb-1">1. Scan the QR Code</h4>
                    <p className="text-sm text-gray-500">
                      Open your authenticator app and scan the QR code. If you can't scan it, you can manually enter the secret key: 
                      <code className="block mt-2 bg-gray-100 px-3 py-2 rounded text-xs font-mono text-gray-800 select-all border border-gray-200">
                        {secret}
                      </code>
                    </p>
                  </div>
                  
                  <div>
                    <h4 className="font-bold text-gray-900 mb-2">2. Enter the verification code</h4>
                    <div className="flex gap-2">
                      <div className="relative flex-1">
                        <KeyRound className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                        <input
                          type="text"
                          maxLength={6}
                          value={verifyCode}
                          onChange={(e) => setVerifyCode(e.target.value.replace(/\D/g, ''))}
                          placeholder="000000"
                          className="w-full pl-9 pr-4 py-2 border border-gray-300 rounded-xl focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 font-mono tracking-widest"
                        />
                      </div>
                      <button
                        onClick={verifyEnrollment}
                        disabled={verifyCode.length !== 6 || verifyLoading}
                        className="bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white px-4 py-2 rounded-xl font-medium transition-colors min-w-[100px] flex justify-center"
                      >
                        {verifyLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Verify'}
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              <button
                onClick={cancelEnrollment}
                className="text-sm font-medium text-gray-500 hover:text-gray-900 transition-colors"
              >
                Cancel Setup
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Change Password */}
      <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-sm">
        <div className="p-6 border-b border-gray-100 flex items-start justify-between">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Key className="w-5 h-5 text-indigo-500" />
              <h3 className="text-lg font-bold text-gray-900">Change Master Password</h3>
            </div>
            <p className="text-gray-500 text-sm">
              Update your account's primary login password.
            </p>
          </div>
        </div>
        <div className="p-6 bg-gray-50/50">
          {pwdMessage.text && (
            <div className={`mb-4 p-3 rounded-xl text-sm border ${pwdMessage.type === 'error' ? 'bg-red-50 text-red-600 border-red-100' : 'bg-green-50 text-green-700 border-green-200'}`}>
              {pwdMessage.text}
            </div>
          )}
          <form onSubmit={handleChangePassword} className="space-y-4 max-w-sm">
            <div>
              <label className="block text-xs font-medium text-gray-500 uppercase tracking-wider mb-1">New Password</label>
              <input
                type="password"
                required
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full bg-white border border-gray-300 rounded-xl px-4 py-2 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-500 uppercase tracking-wider mb-1">Confirm New Password</label>
              <input
                type="password"
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full bg-white border border-gray-300 rounded-xl px-4 py-2 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
              />
            </div>
            <button
              type="submit"
              disabled={pwdLoading || !newPassword || !confirmPassword}
              className="bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-medium px-4 py-2 rounded-xl transition-colors w-full flex justify-center items-center gap-2 shadow-sm"
            >
              {pwdLoading && <Loader2 className="w-4 h-4 animate-spin" />}
              Update Password
            </button>
          </form>
        </div>
      </div>

      {/* Emergency Vault Export */}
      <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-sm">
        <div className="p-6 border-b border-gray-100 flex items-start justify-between">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Download className="w-5 h-5 text-indigo-500" />
              <h3 className="text-lg font-bold text-gray-900">Export Vault Data</h3>
            </div>
            <p className="text-gray-500 text-sm">
              Download a decrypted backup of all your personal and team credentials in JSON format.
            </p>
          </div>
        </div>
        <div className="p-6 bg-gray-50/50">
          <button
            onClick={handleExportVault}
            disabled={exportLoading}
            className="bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-medium px-6 py-2.5 rounded-xl transition-colors shadow-sm flex items-center gap-2"
          >
            {exportLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
            Download Backup (.json)
          </button>
        </div>
      </div>

      {/* Session Management */}
      <div className="bg-white rounded-2xl border border-red-200 overflow-hidden shadow-sm">
        <div className="p-6 border-b border-red-100 flex items-start justify-between bg-red-50/30">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Globe className="w-5 h-5 text-red-500" />
              <h3 className="text-lg font-bold text-red-700">Global Session Management</h3>
            </div>
            <p className="text-red-600/80 text-sm">
              If you lost a device or forgot to log out on a public computer, you can terminate all other active sessions immediately.
            </p>
          </div>
        </div>
        <div className="p-6 bg-red-50/10">
          {globalSignOutMessage && (
            <div className="mb-4 bg-green-50 text-green-700 p-3 rounded-xl text-sm border border-green-200">
              {globalSignOutMessage}
            </div>
          )}
          <button
            onClick={handleGlobalSignOut}
            disabled={globalSignOutLoading}
            className="bg-white border border-red-200 hover:bg-red-50 disabled:opacity-50 text-red-600 font-medium px-6 py-2.5 rounded-xl transition-colors shadow-sm flex items-center gap-2"
          >
            {globalSignOutLoading && <Loader2 className="w-4 h-4 animate-spin" />}
            Sign Out of All Other Devices
          </button>
        </div>
      </div>
    </div>
  );
}
