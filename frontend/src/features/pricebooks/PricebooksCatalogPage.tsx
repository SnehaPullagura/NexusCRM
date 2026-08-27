import React, { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { pricebookService, Pricebook } from '../../services/pricebookService';
import {
  Book,
  Plus,
  CheckCircle2,
  Tag,
  X,
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Spinner } from '../../components/ui/Spinner';

export const PricebooksCatalogPage: React.FC = () => {
  const [selectedPricebook, setSelectedPricebook] = useState<Pricebook | null>(null);
  const [isPbModalOpen, setIsPbModalOpen] = useState(false);
  const [isEntryModalOpen, setIsEntryModalOpen] = useState(false);

  // PB Form
  const [pbName, setPbName] = useState('');
  const [pbCurrency, setPbCurrency] = useState('USD');
  const [pbDescription, setPbDescription] = useState('');

  // Entry Form
  const [productId, setProductId] = useState('prod_nexus_core');
  const [unitPrice, setUnitPrice] = useState('2400');
  const [listPrice, setListPrice] = useState('3000');

  const { data: pricebooks, isLoading: isLoadingPbs, refetch: refetchPbs } = useQuery({
    queryKey: ['pricebooks'],
    queryFn: () => pricebookService.listPricebooks(),
  });

  const { data: entries, isLoading: isLoadingEntries, refetch: refetchEntries } = useQuery({
    queryKey: ['pricebook-entries', selectedPricebook?.id],
    queryFn: () => (selectedPricebook ? pricebookService.listEntries(selectedPricebook.id) : Promise.resolve([])),
    enabled: !!selectedPricebook,
  });

  const createPbMutation = useMutation({
    mutationFn: (payload: any) => pricebookService.createPricebook(payload),
    onSuccess: () => {
      setIsPbModalOpen(false);
      setPbName('');
      refetchPbs();
    },
  });

  const addEntryMutation = useMutation({
    mutationFn: (payload: any) =>
      selectedPricebook ? pricebookService.addEntry(selectedPricebook.id, payload) : Promise.resolve({} as any),
    onSuccess: () => {
      setIsEntryModalOpen(false);
      refetchEntries();
    },
  });

  const pbList = pricebooks || [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2.5">
            <Book className="w-7 h-7 text-brand-400" />
            Global Pricebooks & Multi-Currency Product Catalogs
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Maintain segmented rate cards, localized EMEA/APAC currency price schedules, and minimum margin discount guardrails
          </p>
        </div>

        <Button variant="primary" size="sm" onClick={() => setIsPbModalOpen(true)} className="flex items-center gap-2">
          <Plus className="w-3.5 h-3.5" />
          <span>New Pricebook</span>
        </Button>
      </div>

      {/* Grid of Pricebooks */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {isLoadingPbs ? (
          <div className="col-span-3 py-20 flex justify-center">
            <Spinner size="lg" className="text-brand-400" />
          </div>
        ) : (
          pbList.map((pb) => (
            <Card
              key={pb.id}
              onClick={() => setSelectedPricebook(pb)}
              className={`glass-card cursor-pointer transition ${
                selectedPricebook?.id === pb.id ? 'border-brand-500 bg-brand-950/20' : 'hover:border-slate-700'
              }`}
            >
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold text-brand-400 bg-brand-500/10 px-2 py-0.5 rounded border border-brand-500/20">
                    {pb.currency}
                  </span>
                  {pb.is_standard && (
                    <span className="text-[10px] text-emerald-400 font-mono flex items-center gap-1 font-bold">
                      <CheckCircle2 className="w-3 h-3" /> Standard Master
                    </span>
                  )}
                </div>
                <CardTitle className="text-sm mt-1">{pb.name}</CardTitle>
                <CardDescription className="text-xs">{pb.description}</CardDescription>
              </CardHeader>
              <CardContent className="pt-0 text-[11px] text-slate-400 flex items-center justify-between">
                <span>Active Commercial Catalog</span>
                <span className="text-brand-300 font-bold">Select to view entries →</span>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      {/* Selected Pricebook Entries Pane */}
      {selectedPricebook && (
        <Card className="glass-card">
          <CardHeader className="pb-3 border-b border-slate-800 bg-slate-950/40">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-base flex items-center gap-2">
                  <Tag className="w-4 h-4 text-brand-400" />
                  Entries for: {selectedPricebook.name} ({selectedPricebook.currency})
                </CardTitle>
                <CardDescription>Product pricing rates, list prices, and minimum allowable floor discounts</CardDescription>
              </div>

              <Button
                variant="primary"
                size="sm"
                onClick={() => setIsEntryModalOpen(true)}
                className="flex items-center gap-1.5 text-xs"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Product Rate</span>
              </Button>
            </div>
          </CardHeader>

          <CardContent className="p-0">
            {isLoadingEntries ? (
              <div className="py-16 flex justify-center">
                <Spinner size="lg" className="text-brand-400" />
              </div>
            ) : (entries || []).length === 0 ? (
              <div className="py-16 text-center text-xs text-slate-500">
                No product entries in this pricebook yet. Click "Add Product Rate" to configure product pricing.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-950/60 text-slate-400 font-mono border-b border-slate-800">
                    <tr>
                      <th className="py-2.5 px-4">Product ID</th>
                      <th className="py-2.5 px-4">List Price ({selectedPricebook.currency})</th>
                      <th className="py-2.5 px-4">Standard Unit Price</th>
                      <th className="py-2.5 px-4">Min Floor Price</th>
                      <th className="py-2.5 px-4">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60 font-mono">
                    {entries?.map((e) => (
                      <tr key={e.id} className="hover:bg-slate-850/40 transition">
                        <td className="py-3 px-4 font-bold text-white text-xs">{e.product_id}</td>
                        <td className="py-3 px-4 text-slate-400">${e.list_price.toLocaleString()}</td>
                        <td className="py-3 px-4 font-bold text-emerald-400">${e.unit_price.toLocaleString()}</td>
                        <td className="py-3 px-4 text-amber-400">${e.min_price?.toLocaleString() || '—'}</td>
                        <td className="py-3 px-4">
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/10 text-emerald-400">
                            ACTIVE
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* New Pricebook Modal */}
      {isPbModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="p-4 border-b border-slate-800 flex items-center justify-between bg-slate-950/60">
              <div className="flex items-center gap-2">
                <Book className="w-4 h-4 text-brand-400" />
                <h3 className="text-sm font-bold text-white">Create New Pricebook</h3>
              </div>
              <button onClick={() => setIsPbModalOpen(false)} className="p-1 rounded-lg text-slate-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                createPbMutation.mutate({ name: pbName, currency: pbCurrency, description: pbDescription });
              }}
              className="p-5 space-y-4 text-xs"
            >
              <div>
                <label className="block text-slate-400 mb-1 font-medium">Pricebook Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. LATAM Regional Pesos Pricebook"
                  value={pbName}
                  onChange={(e) => setPbName(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-brand-500"
                />
              </div>

              <div>
                <label className="block text-slate-400 mb-1 font-medium">Currency Code (ISO 4217)</label>
                <select
                  value={pbCurrency}
                  onChange={(e) => setPbCurrency(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white font-mono focus:outline-none focus:border-brand-500"
                >
                  <option value="USD">USD - US Dollar ($)</option>
                  <option value="EUR">EUR - Euro (€)</option>
                  <option value="GBP">GBP - British Pound (£)</option>
                  <option value="JPY">JPY - Japanese Yen (¥)</option>
                  <option value="AUD">AUD - Australian Dollar (A$)</option>
                  <option value="CAD">CAD - Canadian Dollar (C$)</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-400 mb-1 font-medium">Description</label>
                <input
                  type="text"
                  placeholder="e.g. Commercial rates for South American accounts"
                  value={pbDescription}
                  onChange={(e) => setPbDescription(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-brand-500"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-800">
                <Button variant="secondary" size="sm" type="button" onClick={() => setIsPbModalOpen(false)}>
                  Cancel
                </Button>
                <Button variant="primary" size="sm" type="submit" disabled={createPbMutation.isPending || !pbName.trim()}>
                  {createPbMutation.isPending ? <Spinner size="sm" /> : <Plus className="w-3.5 h-3.5 mr-1" />}
                  <span>Save Pricebook</span>
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Entry Modal */}
      {isEntryModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="p-4 border-b border-slate-800 flex items-center justify-between bg-slate-950/60">
              <div className="flex items-center gap-2">
                <Tag className="w-4 h-4 text-brand-400" />
                <h3 className="text-sm font-bold text-white">Add Product Pricing Entry</h3>
              </div>
              <button onClick={() => setIsEntryModalOpen(false)} className="p-1 rounded-lg text-slate-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                addEntryMutation.mutate({
                  product_id: productId,
                  unit_price: parseFloat(unitPrice) || 0,
                  list_price: parseFloat(listPrice) || 0,
                });
              }}
              className="p-5 space-y-4 text-xs"
            >
              <div>
                <label className="block text-slate-400 mb-1 font-medium">Product ID / SKU *</label>
                <input
                  type="text"
                  required
                  value={productId}
                  onChange={(e) => setProductId(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white font-mono focus:outline-none focus:border-brand-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-400 mb-1 font-medium">List Price</label>
                  <input
                    type="number"
                    value={listPrice}
                    onChange={(e) => setListPrice(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white font-mono focus:outline-none focus:border-brand-500"
                  />
                </div>

                <div>
                  <label className="block text-slate-400 mb-1 font-medium">Unit Price</label>
                  <input
                    type="number"
                    value={unitPrice}
                    onChange={(e) => setUnitPrice(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white font-mono focus:outline-none focus:border-brand-500"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-800">
                <Button variant="secondary" size="sm" type="button" onClick={() => setIsEntryModalOpen(false)}>
                  Cancel
                </Button>
                <Button variant="primary" size="sm" type="submit" disabled={addEntryMutation.isPending}>
                  {addEntryMutation.isPending ? <Spinner size="sm" /> : <Plus className="w-3.5 h-3.5 mr-1" />}
                  <span>Save Entry</span>
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
