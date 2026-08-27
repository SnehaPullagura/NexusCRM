import React, { useEffect, useState } from 'react';
import { financeService } from '../../services/financeService';
import { crmService } from '../../services/crmService';
import { Customer } from '../../types/crm';
import { Product } from '../../types/finance';
import { Modal } from '../../components/ui/Modal';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { FileText, Plus, Trash2, Calendar, AlertCircle } from 'lucide-react';

interface CreateQuoteModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  defaultCustomerId?: string;
  defaultOpportunityId?: string;
}

interface LineItemState {
  productId: string;
  description: string;
  quantity: number;
  unitPrice: number;
  discountPercentage: number;
}

export const CreateQuoteModal: React.FC<CreateQuoteModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
  defaultCustomerId,
  defaultOpportunityId,
}) => {
  const [title, setTitle] = useState('');
  const [customerId, setCustomerId] = useState(defaultCustomerId || '');
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [discountPercentage, setDiscountPercentage] = useState(0);
  const [taxPercentage, setTaxPercentage] = useState(0);
  const [validUntil, setValidUntil] = useState('');
  const [terms, setTerms] = useState('Standard Net 30 payment terms. Valid for 30 days from issue.');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const [items, setItems] = useState<LineItemState[]>([
    { productId: '', description: '', quantity: 1, unitPrice: 0, discountPercentage: 0 },
  ]);

  useEffect(() => {
    if (isOpen) {
      crmService.listCustomers({ page: 1, page_size: 100 }).then((res) => {
        setCustomers(res.data);
      });
      financeService.listProducts({ page: 1, page_size: 100 }).then((res) => {
        setProducts(res.data);
      });
      if (defaultCustomerId) setCustomerId(defaultCustomerId);
    }
  }, [isOpen, defaultCustomerId]);

  const handleProductSelect = (index: number, prodId: string) => {
    const prod = products.find((p) => p.id === prodId);
    const newItems = [...items];
    if (prod) {
      newItems[index] = {
        productId: prod.id,
        description: prod.name,
        quantity: newItems[index].quantity || 1,
        unitPrice: prod.unit_price,
        discountPercentage: newItems[index].discountPercentage || 0,
      };
    } else {
      newItems[index].productId = '';
    }
    setItems(newItems);
  };

  const updateItem = (index: number, field: keyof LineItemState, value: any) => {
    const newItems = [...items];
    newItems[index] = { ...newItems[index], [field]: value };
    setItems(newItems);
  };

  const addItem = () => {
    setItems([
      ...items,
      { productId: '', description: '', quantity: 1, unitPrice: 0, discountPercentage: 0 },
    ]);
  };

  const removeItem = (index: number) => {
    if (items.length > 1) {
      setItems(items.filter((_, i) => i !== index));
    }
  };

  // Real-time CPQ calculations
  const subtotal = items.reduce((acc, item) => {
    const base = item.quantity * item.unitPrice;
    const disc = base * (item.discountPercentage / 100);
    return acc + (base - disc);
  }, 0);

  const overallDiscountAmt = subtotal * (discountPercentage / 100);
  const taxable = subtotal - overallDiscountAmt;
  const taxAmt = taxable * (taxPercentage / 100);
  const grandTotal = taxable + taxAmt;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !customerId) {
      setError('Please provide a quote title and select a customer.');
      return;
    }
    if (items.some((i) => !i.description.trim() || i.quantity <= 0 || i.unitPrice < 0)) {
      setError('Please fill in valid descriptions and positive prices for all line items.');
      return;
    }

    setError(null);
    setIsLoading(true);
    try {
      await financeService.createQuote({
        title: title.trim(),
        customer_id: customerId,
        opportunity_id: defaultOpportunityId || undefined,
        discount_percentage: Number(discountPercentage) || 0,
        tax_percentage: Number(taxPercentage) || 0,
        valid_until: validUntil ? new Date(validUntil).toISOString() : undefined,
        terms_and_conditions: terms.trim() || undefined,
        notes: notes.trim() || undefined,
        items: items.map((i) => ({
          product_id: i.productId || undefined,
          description: i.description.trim(),
          quantity: Number(i.quantity),
          unit_price: Number(i.unitPrice),
          discount_percentage: Number(i.discountPercentage) || 0,
        })),
      });
      onSuccess();
      onClose();
    } catch (err: any) {
      setError(err.response?.data?.error?.message || 'Failed to generate quote.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Create CPQ Sales Quote"
      description="Configure multi-line items, tiered product pricing, line discounts, and tax rates."
      maxWidth="xl"
    >
      {error && (
        <div className="mb-4 rounded-lg bg-rose-500/10 border border-rose-500/30 p-3 flex items-start gap-2.5 text-xs text-rose-300">
          <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <Input
            label="Quote Proposal Title"
            placeholder="e.g. Enterprise License & Implementation"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            leftIcon={<FileText className="w-4 h-4" />}
            required
          />

          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-slate-300">Customer Account *</label>
            <select
              value={customerId}
              onChange={(e) => setCustomerId(e.target.value)}
              className="block w-full rounded-lg border border-slate-800 bg-slate-900 px-3 py-2 text-xs text-slate-100 focus:border-brand-500 focus:outline-none"
              required
            >
              <option value="">-- Select Customer --</option>
              {customers.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Line Items Table */}
        <div className="space-y-2 border border-slate-800 rounded-xl p-3.5 bg-slate-950/40">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold text-slate-200 uppercase tracking-wider">
              Quote Line Items ({items.length})
            </h3>
            <Button
              type="button"
              variant="outline"
              size="sm"
              leftIcon={<Plus className="w-3 h-3" />}
              onClick={addItem}
            >
              Add Product
            </Button>
          </div>

          <div className="space-y-2">
            {items.map((item, idx) => {
              const lineTotal =
                item.quantity * item.unitPrice * (1 - item.discountPercentage / 100);
              return (
                <div
                  key={idx}
                  className="grid grid-cols-12 gap-2 items-center bg-slate-900/60 p-2 rounded-lg border border-slate-800 text-xs"
                >
                  <div className="col-span-4 space-y-1">
                    <select
                      value={item.productId}
                      onChange={(e) => handleProductSelect(idx, e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded px-2 py-1 text-[11px] text-slate-200 focus:outline-none"
                    >
                      <option value="">-- Custom Item / SKU --</option>
                      {products.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name} (${p.unit_price.toLocaleString()})
                        </option>
                      ))}
                    </select>
                    <input
                      type="text"
                      placeholder="Item description"
                      value={item.description}
                      onChange={(e) => updateItem(idx, 'description', e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded px-2 py-1 text-[11px] text-slate-200 focus:outline-none"
                      required
                    />
                  </div>

                  <div className="col-span-2">
                    <label className="text-[10px] text-slate-400 block">Qty</label>
                    <input
                      type="number"
                      min="1"
                      value={item.quantity}
                      onChange={(e) => updateItem(idx, 'quantity', parseInt(e.target.value) || 1)}
                      className="w-full bg-slate-950 border border-slate-800 rounded px-2 py-1 text-[11px] text-slate-200 focus:outline-none"
                    />
                  </div>

                  <div className="col-span-2">
                    <label className="text-[10px] text-slate-400 block">Unit Price ($)</label>
                    <input
                      type="number"
                      step="0.01"
                      value={item.unitPrice}
                      onChange={(e) =>
                        updateItem(idx, 'unitPrice', parseFloat(e.target.value) || 0)
                      }
                      className="w-full bg-slate-950 border border-slate-800 rounded px-2 py-1 text-[11px] text-slate-200 focus:outline-none"
                    />
                  </div>

                  <div className="col-span-2">
                    <label className="text-[10px] text-slate-400 block">Disc %</label>
                    <input
                      type="number"
                      min="0"
                      max="100"
                      value={item.discountPercentage}
                      onChange={(e) =>
                        updateItem(idx, 'discountPercentage', parseFloat(e.target.value) || 0)
                      }
                      className="w-full bg-slate-950 border border-slate-800 rounded px-2 py-1 text-[11px] text-slate-200 focus:outline-none"
                    />
                  </div>

                  <div className="col-span-1 text-right font-mono font-semibold text-slate-200">
                    <label className="text-[10px] text-slate-400 block">Total</label>
                    ${lineTotal.toFixed(2)}
                  </div>

                  <div className="col-span-1 text-right">
                    <button
                      type="button"
                      onClick={() => removeItem(idx)}
                      disabled={items.length <= 1}
                      className="text-slate-500 hover:text-rose-400 disabled:opacity-30 p-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* CPQ Pricing & Discounts */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start bg-slate-900/40 p-3 rounded-xl border border-slate-800">
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-2">
              <Input
                label="Overall Discount %"
                type="number"
                min="0"
                max="100"
                value={discountPercentage}
                onChange={(e) => setDiscountPercentage(parseFloat(e.target.value) || 0)}
              />
              <Input
                label="Tax Rate %"
                type="number"
                min="0"
                max="100"
                value={taxPercentage}
                onChange={(e) => setTaxPercentage(parseFloat(e.target.value) || 0)}
              />
            </div>
            <Input
              label="Valid Until"
              type="date"
              value={validUntil}
              onChange={(e) => setValidUntil(e.target.value)}
              leftIcon={<Calendar className="w-4 h-4" />}
            />
          </div>

          <div className="space-y-1.5 p-3 rounded-lg bg-slate-950 border border-slate-800 text-xs font-mono">
            <div className="flex justify-between text-slate-400">
              <span>Subtotal:</span>
              <span>${subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-amber-400">
              <span>Discount ({discountPercentage}%):</span>
              <span>-${overallDiscountAmt.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-slate-400">
              <span>Tax ({taxPercentage}%):</span>
              <span>+${taxAmt.toFixed(2)}</span>
            </div>
            <div className="pt-2 border-t border-slate-800 flex justify-between text-sm font-bold text-emerald-400">
              <span>Quote Total:</span>
              <span>${grandTotal.toFixed(2)}</span>
            </div>
          </div>
        </div>

        {/* Terms & Notes */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-slate-300">Terms & Conditions</label>
            <textarea
              rows={2}
              value={terms}
              onChange={(e) => setTerms(e.target.value)}
              className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2 text-xs text-slate-200 focus:outline-none focus:border-brand-500"
            />
          </div>
          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-slate-300">Internal Notes</label>
            <textarea
              rows={2}
              placeholder="Deal context, custom pricing justification..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2 text-xs text-slate-200 focus:outline-none focus:border-brand-500"
            />
          </div>
        </div>

        <div className="pt-4 border-t border-slate-800 flex justify-end gap-2.5">
          <Button type="button" variant="outline" size="sm" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" size="sm" isLoading={isLoading}>
            Generate Quote
          </Button>
        </div>
      </form>
    </Modal>
  );
};
