'use client';

import { Shield, Lock, Users, Server, Zap, QrCode, Globe, ArrowLeft } from 'lucide-react';
import Link from 'next/link';

export default function AboutPage() {
  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-12">
      <Link href="/dashboard" className="inline-flex items-center gap-2 text-sm font-medium text-gray-500 hover:text-gray-900 transition-colors mb-2">
        <ArrowLeft className="w-4 h-4" />
        Back to Dashboard
      </Link>

      <div className="text-center mb-12">
        <div className="w-20 h-20 bg-indigo-100 rounded-3xl flex items-center justify-center mx-auto mb-6 text-indigo-600 shadow-sm border border-indigo-200">
          <Shield className="w-10 h-10" />
        </div>
        <h1 className="text-4xl font-extrabold text-gray-900 tracking-tight mb-4">VaultX</h1>
        <p className="text-lg text-gray-500 max-w-2xl mx-auto">
          The ultimate enterprise-grade password manager designed for agencies, teams, and individuals who demand absolute security without compromising on speed or design.
        </p>
      </div>

      {/* Core Philosophy */}
      <div className="bg-white rounded-3xl border border-gray-200 overflow-hidden shadow-sm p-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center gap-2">
          <Zap className="w-6 h-6 text-indigo-500" />
          What VaultX Provides
        </h2>
        <p className="text-gray-600 leading-relaxed mb-6">
          VaultX solves the problem of decentralized credentials. As professionals, we manage hundreds of logins across different clients, personal accounts, and internal platforms. VaultX provides a single, deeply encrypted vault to store all your secrets.
        </p>
        <div className="grid md:grid-cols-2 gap-6">
          <div className="bg-indigo-50/50 p-6 rounded-2xl border border-indigo-100">
            <h3 className="font-bold text-indigo-900 mb-2 flex items-center gap-2">
              <Lock className="w-4 h-4 text-indigo-600" />
              Personal Vault
            </h3>
            <p className="text-sm text-indigo-700/80">
              A private space solely for your own credentials. End-to-end encrypted locally in your browser before ever touching our servers.
            </p>
          </div>
          <div className="bg-purple-50/50 p-6 rounded-2xl border border-purple-100">
            <h3 className="font-bold text-purple-900 mb-2 flex items-center gap-2">
              <Users className="w-4 h-4 text-purple-600" />
              Client / Team Vaults
            </h3>
            <p className="text-sm text-purple-700/80">
              Dedicated isolated spaces to organize credentials by client or product. Keep your "Workgrid" passwords strictly separate from your personal logins.
            </p>
          </div>
        </div>
      </div>

      {/* Security Architecture */}
      <div className="space-y-6">
        <h2 className="text-2xl font-bold text-gray-900 px-2">Security Architecture</h2>
        
        <div className="grid md:grid-cols-3 gap-6">
          
          <div className="bg-white p-6 rounded-3xl border border-gray-200 shadow-sm flex flex-col items-center text-center">
            <div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center mb-4">
              <Lock className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-gray-900 mb-2">AES-256 Encryption</h3>
            <p className="text-sm text-gray-500">
              Every single password, URL, and note is encrypted using military-grade AES-256-GCM right inside your browser. The server only sees unintelligible ciphertext.
            </p>
          </div>

          <div className="bg-white p-6 rounded-3xl border border-gray-200 shadow-sm flex flex-col items-center text-center">
            <div className="w-12 h-12 bg-green-100 text-green-600 rounded-full flex items-center justify-center mb-4">
              <Server className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-gray-900 mb-2">Row-Level Security</h3>
            <p className="text-sm text-gray-500">
              Powered by Supabase PostgreSQL. Database policies strictly prevent any user from even querying or seeing a row of data that they do not explicitly own.
            </p>
          </div>

          <div className="bg-white p-6 rounded-3xl border border-gray-200 shadow-sm flex flex-col items-center text-center">
            <div className="w-12 h-12 bg-orange-100 text-orange-600 rounded-full flex items-center justify-center mb-4">
              <QrCode className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-gray-900 mb-2">Authenticator 2FA</h3>
            <p className="text-sm text-gray-500">
              Enterprise Identity Access Management requiring a time-based 6-digit code (TOTP) from an authenticator app to authorize logins.
            </p>
          </div>

        </div>
      </div>

      {/* How to Enable Security Features */}
      <div className="bg-gray-900 text-white rounded-3xl overflow-hidden shadow-xl mt-12">
        <div className="p-8 md:p-10">
          <h2 className="text-2xl font-bold mb-6 flex items-center gap-3">
            <Shield className="w-6 h-6 text-indigo-400" />
            How to Enable Maximum Security
          </h2>
          
          <ul className="space-y-6">
            <li className="flex gap-4">
              <div className="flex-shrink-0 w-8 h-8 rounded-full bg-indigo-500/20 text-indigo-300 flex items-center justify-center font-bold font-mono text-sm border border-indigo-500/30">1</div>
              <div>
                <h4 className="font-bold text-indigo-100 mb-1">Enable Two-Factor Authentication (2FA)</h4>
                <p className="text-gray-400 text-sm">Navigate to the <strong>Settings</strong> tab. Click "Setup Authenticator App" and scan the QR code with Google Authenticator or Authy. This makes your account virtually immune to password leaks.</p>
              </div>
            </li>
            <li className="flex gap-4">
              <div className="flex-shrink-0 w-8 h-8 rounded-full bg-indigo-500/20 text-indigo-300 flex items-center justify-center font-bold font-mono text-sm border border-indigo-500/30">2</div>
              <div>
                <h4 className="font-bold text-indigo-100 mb-1">Manage Active Sessions</h4>
                <p className="text-gray-400 text-sm">In <strong>Settings</strong>, you can instantly terminate all other active logins across the globe using the "Sign Out of All Other Devices" button. Perfect if you leave yourself logged in on a public network.</p>
              </div>
            </li>
            <li className="flex gap-4">
              <div className="flex-shrink-0 w-8 h-8 rounded-full bg-indigo-500/20 text-indigo-300 flex items-center justify-center font-bold font-mono text-sm border border-indigo-500/30">3</div>
              <div>
                <h4 className="font-bold text-indigo-100 mb-1">Backup Your Vault</h4>
                <p className="text-gray-400 text-sm">You own your data. Use the "Export Vault Data" tool in <strong>Settings</strong> to decrypt and download a complete JSON backup of every credential you own for emergency safekeeping.</p>
              </div>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}
