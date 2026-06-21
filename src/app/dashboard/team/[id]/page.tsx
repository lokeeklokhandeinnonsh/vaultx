'use client';

import React, { useState, useEffect } from 'react';
import { Search, MoreVertical, KeyRound, Copy, X, ExternalLink, Folder, Plus } from 'lucide-react';
import { useVaultEncryption } from '@/hooks/useVaultEncryption';
import Link from 'next/link';

type VaultItem = {
  id: string;
  vault_id: string;
  type: string;
  payload: string;
  updated_at: string;
};

type DecryptedItem = VaultItem & {
  decryptedData: any;
};

export default function TeamDashboardPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = React.use(params);
  const [items, setItems] = useState<DecryptedItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedItem, setSelectedItem] = useState<DecryptedItem | null>(null);

  useEffect(() => {
    const fetchItems = async () => {
      try {
        const res = await fetch(`/api/v1/share/team-vaults/${id}/items`);
        if (res.ok) {
          const data = await res.json();
          if (data.items) {
            const parsedItems = data.items.map((item: VaultItem) => {
              try {
                return { ...item, decryptedData: JSON.parse(item.payload) };
              } catch (e) {
                return { ...item, decryptedData: { title: 'Decryption Failed' } };
              }
            });
            setItems(parsedItems);
          }
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchItems();
  }, [id]);

  const filteredItems = items.filter(item => 
    item.decryptedData?.title?.toLowerCase().includes(search.toLowerCase()) ||
    item.decryptedData?.product?.toLowerCase().includes(search.toLowerCase())
  );

  // Group by Product
  const groupedItems = filteredItems.reduce((acc, item) => {
    const product = item.decryptedData?.product || 'Uncategorized';
    if (!acc[product]) acc[product] = [];
    acc[product].push(item);
    return acc;
  }, {} as Record<string, DecryptedItem[]>);

  return (
    <div className="h-full flex flex-col">
      <div className="mb-6 flex items-center gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input 
            type="text"
            placeholder="Search team vault..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-white border border-gray-200 rounded-xl pl-10 pr-4 py-2.5 text-sm text-gray-900 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all shadow-sm"
          />
        </div>
        <Link 
          href={`/dashboard/new?teamId=${id}`}
          className="bg-indigo-600 hover:bg-indigo-700 text-white font-medium px-4 py-2.5 rounded-xl transition-colors flex items-center gap-2 shadow-sm"
        >
          <Plus className="w-4 h-4" />
          Add Client Credential
        </Link>
      </div>

      <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden flex-1 shadow-sm overflow-y-auto">
        {loading ? (
          <div className="py-12 text-center text-gray-500">
            Loading team vault...
          </div>
        ) : Object.keys(groupedItems).length === 0 ? (
          <div className="py-12 text-center">
            <div className="flex flex-col items-center gap-3 text-gray-500">
              <KeyRound className="w-12 h-12 text-gray-300" />
              <p>No items found in this team</p>
            </div>
          </div>
        ) : (
          <div className="p-6 space-y-8">
            {Object.entries(groupedItems).map(([product, productItems]) => (
              <div key={product} className="space-y-3">
                <h3 className="flex items-center gap-2 text-sm font-bold text-gray-900 border-b border-gray-100 pb-2">
                  <Folder className="w-4 h-4 text-indigo-500" />
                  {product}
                </h3>
                <div className="border border-gray-100 rounded-xl overflow-hidden">
                  <table className="w-full text-left border-collapse">
                    <thead className="bg-gray-50/50 hidden md:table-header-group">
                      <tr className="border-b border-gray-100 text-xs text-gray-500">
                        <th className="py-3 px-6 font-medium">Role / Title</th>
                        <th className="py-3 px-6 font-medium">Username</th>
                        <th className="py-3 px-6 font-medium">Last Updated</th>
                        <th className="py-3 px-6 font-medium text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="text-sm bg-white">
                      {productItems.map((item) => (
                        <tr 
                          key={item.id} 
                          onClick={() => setSelectedItem(item)}
                          className="border-b border-gray-50 hover:bg-gray-50/80 transition-colors group cursor-pointer last:border-0 block md:table-row"
                        >
                          <td className="py-3 px-6 block md:table-cell">
                            <div className="flex items-center gap-3">
                              <span className="font-medium text-gray-900">{item.decryptedData?.title || 'Unknown'}</span>
                            </div>
                          </td>
                          <td className="py-3 px-6 text-gray-600 block md:table-cell">
                            {item.decryptedData?.username || '---'}
                          </td>
                          <td className="py-3 px-6 text-gray-400 block md:table-cell text-xs">
                            {new Date(item.updated_at).toLocaleDateString()}
                          </td>
                          <td className="py-3 px-6 text-right block md:table-cell">
                            <div className="flex items-center md:justify-end gap-2 opacity-100 md:opacity-0 group-hover:opacity-100 transition-opacity">
                              <button 
                                className="p-2 hover:bg-gray-200 rounded-lg transition-colors tooltip-trigger"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  navigator.clipboard.writeText(item.decryptedData?.password || '');
                                }}
                              >
                                <Copy className="w-4 h-4 text-gray-400 hover:text-gray-900" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Item Details Modal */}
      {selectedItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/40 backdrop-blur-sm">
          <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
            <div className="flex items-center justify-between p-6 border-b border-gray-100">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-indigo-500/10 flex items-center justify-center text-indigo-500 font-bold text-lg">
                  {selectedItem.decryptedData?.title?.charAt(0) || '?'}
                </div>
                <h2 className="text-xl font-bold text-gray-900">
                  {selectedItem.decryptedData?.title || 'Unknown'}
                </h2>
              </div>
              <button 
                onClick={() => setSelectedItem(null)}
                className="p-2 text-gray-400 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="p-6 space-y-5">
              <div>
                <label className="block text-xs font-medium text-gray-500 uppercase tracking-wider mb-1">Username / Email</label>
                <div className="flex items-center justify-between bg-gray-50 px-4 py-3 rounded-xl border border-gray-100">
                  <span className="text-gray-900 font-medium select-all">
                    {selectedItem.decryptedData?.username || '---'}
                  </span>
                  {selectedItem.decryptedData?.username && (
                    <button 
                      onClick={() => navigator.clipboard.writeText(selectedItem.decryptedData.username)}
                      className="text-gray-400 hover:text-indigo-600 transition-colors"
                    >
                      <Copy className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-500 uppercase tracking-wider mb-1">Password</label>
                <div className="flex items-center justify-between bg-gray-50 px-4 py-3 rounded-xl border border-gray-100">
                  <span className="text-gray-900 font-mono select-all">
                    {selectedItem.decryptedData?.password || '---'}
                  </span>
                  {selectedItem.decryptedData?.password && (
                    <button 
                      onClick={() => navigator.clipboard.writeText(selectedItem.decryptedData.password)}
                      className="text-gray-400 hover:text-indigo-600 transition-colors"
                    >
                      <Copy className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>

              {selectedItem.decryptedData?.url && (
                <div>
                  <label className="block text-xs font-medium text-gray-500 uppercase tracking-wider mb-1">Website URL</label>
                  <a 
                    href={selectedItem.decryptedData.url.startsWith('http') ? selectedItem.decryptedData.url : `https://${selectedItem.decryptedData.url}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 text-indigo-600 hover:text-indigo-700 font-medium px-4 py-3 bg-indigo-50/50 rounded-xl transition-colors"
                  >
                    <ExternalLink className="w-4 h-4" />
                    {selectedItem.decryptedData.url}
                  </a>
                </div>
              )}

              {selectedItem.decryptedData?.notes && (
                <div>
                  <label className="block text-xs font-medium text-gray-500 uppercase tracking-wider mb-1">Notes</label>
                  <div className="bg-gray-50 px-4 py-3 rounded-xl border border-gray-100 text-gray-700 text-sm whitespace-pre-wrap">
                    {selectedItem.decryptedData.notes}
                  </div>
                </div>
              )}

              {selectedItem.decryptedData?.clientDetails && (
                <div>
                  <label className="block text-xs font-medium text-gray-500 uppercase tracking-wider mb-1">Client Details</label>
                  <div className="bg-indigo-50/50 px-4 py-3 rounded-xl border border-indigo-100 text-gray-800 text-sm whitespace-pre-wrap leading-relaxed">
                    {selectedItem.decryptedData.clientDetails}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
