'use client';

import { motion } from 'framer-motion';
import { Shield, Lock, Users, ArrowRight } from 'lucide-react';
import Link from 'next/link';

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 selection:bg-indigo-500/30">
      <nav className="fixed w-full z-50 border-b border-gray-200 bg-white/80 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2 font-bold text-xl tracking-tight">
            <Shield className="w-6 h-6 text-indigo-500" />
            <span>VaultX</span>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/login" className="text-sm text-gray-600 hover:text-gray-900 transition-colors">
              Sign In
            </Link>
            <Link 
              href="/register" 
              className="px-4 py-2 text-sm font-medium bg-gray-900 text-white rounded-full hover:bg-gray-800 transition-colors"
            >
              Get Started
            </Link>
          </div>
        </div>
      </nav>

      <main className="pt-32 pb-20">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center max-w-4xl mx-auto mt-20">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight mb-8 bg-gradient-to-br from-gray-900 to-gray-500 bg-clip-text text-transparent">
                Enterprise security. <br/> Zero knowledge.
              </h1>
              <p className="text-xl text-gray-600 mb-10 max-w-2xl mx-auto leading-relaxed">
                Protect your team's most sensitive credentials with mathematical certainty. 
                VaultX uses client-side Web Crypto API to ensure your data is encrypted before it ever leaves your device.
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                <Link 
                  href="/register"
                  className="px-8 py-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-full font-medium text-lg transition-all flex items-center gap-2 hover:gap-3 group"
                >
                  Create your vault
                  <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </Link>
              </div>
            </motion.div>
          </div>

          <div className="mt-40 grid md:grid-cols-3 gap-8">
            <FeatureCard 
              icon={<Lock className="w-6 h-6 text-indigo-400" />}
              title="Client-Side Encryption"
              description="AES-256-GCM encryption happens directly in your browser. The server only stores mathematically unreadable blobs."
            />
            <FeatureCard 
              icon={<Shield className="w-6 h-6 text-indigo-400" />}
              title="Zero Trust Architecture"
              description="Rigorous Row Level Security (RLS) ensures that even with database access, your secrets cannot be decrypted."
            />
            <FeatureCard 
              icon={<Users className="w-6 h-6 text-indigo-400" />}
              title="Secure Sharing"
              description="Share passwords with your team using X25519 Diffie-Hellman Key Exchange without ever exposing your Master Key."
            />
          </div>
        </div>
      </main>
    </div>
  );
}

function FeatureCard({ icon, title, description }: { icon: React.ReactNode, title: string, description: string }) {
  return (
    <motion.div 
      whileHover={{ y: -5 }}
      className="p-8 rounded-2xl bg-white border border-gray-200 shadow-sm hover:border-gray-300 transition-all"
    >
      <div className="w-12 h-12 rounded-xl bg-indigo-500/10 flex items-center justify-center mb-6">
        {icon}
      </div>
      <h3 className="text-xl font-bold mb-3">{title}</h3>
      <p className="text-gray-600 leading-relaxed">
        {description}
      </p>
    </motion.div>
  );
}
