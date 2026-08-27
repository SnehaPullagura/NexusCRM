import React, { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { customFieldService } from '../../services/customFieldService';
import {
  CustomFieldDefinitionCreate,
  CustomFieldType,
} from '../../types/customFields';
import {
  Sliders,
  Plus,
  Trash2,
  X,
  Sparkles,
  Layers,
  FileCode,
  Tag,
  Hash,
  DollarSign,
  Calendar,
  ListFilter,
  CheckSquare,
  Globe,
  Mail,
  Phone,
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Spinner } from '../../components/ui/Spinner';

const ENTITY_TYPES = [
  { id: 'CUSTOMER', label: 'Customers & Accounts' },
  { id: 'OPPORTUNITY', label: 'Deals & Opportunities' },
  { id: 'LEAD', label: 'Leads' },
  { id: 'CONTACT', label: 'Contacts' },
  { id: 'QUOTE', label: 'Quotes & Proposals' },
  { id: 'INVOICE', label: 'Invoices & Billing' },
];

const FIELD_TYPE_ICONS: Record<CustomFieldType, React.ElementType> = {
  TEXT: Tag,
  NUMBER: Hash,
  CURRENCY: DollarSign,
  DATE: Calendar,
  SELECT: ListFilter,
  MULTI_SELECT: Layers,
  BOOLEAN: CheckSquare,
  URL: Globe,
  EMAIL: Mail,
  PHONE: Phone,
};

export const CustomFieldsManagerPage: React.FC = () => {
  const [selectedEntity, setSelectedEntity] = useState<string>('CUSTOMER');
  const [isModalOpen, setIsModalOpen] = useState(false);

  // New Field Form State
  const [label, setLabel] = useState('');
  const [fieldKey, setFieldKey] = useState('');
  const [fieldType, setFieldType] = useState<CustomFieldType>('TEXT');
  const [description, setDescription] = useState('');
  const [placeholder, setPlaceholder] = useState('');
  const [isRequired, setIsRequired] = useState(false);
  const [defaultValue, setDefaultValue] = useState('');
  const [optionsStr, setOptionsStr] = useState('OPTION_1, OPTION_2, OPTION_3');
  const [validationRegex, setValidationRegex] = useState('');
  const [minValue, setMinValue] = useState<string>('');
  const [maxValue, setMaxValue] = useState<string>('');

  // 1. Fetch Field Definitions for selected entity
  const { data: fields, isLoading, refetch } = useQuery({
    queryKey: ['custom-field-definitions', selectedEntity],
    queryFn: () => customFieldService.getDefinitions(selectedEntity),
  });

  // 2. Create Field Mutation
  const createMutation = useMutation({
    mutationFn: (payload: CustomFieldDefinitionCreate) => customFieldService.createDefinition(payload),
    onSuccess: () => {
      setIsModalOpen(false);
      resetForm();
      refetch();
    },
  });

  // 3. Delete Field Mutation
  const deleteMutation = useMutation({
    mutationFn: (id: string) => customFieldService.deleteDefinition(id),
    onSuccess: () => {
      refetch();
    },
  });

  const resetForm = () => {
    setLabel('');
    setFieldKey('');
    setFieldType('TEXT');
    setDescription('');
    setPlaceholder('');
    setIsRequired(false);
    setDefaultValue('');
    setOptionsStr('OPTION_1, OPTION_2, OPTION_3');
    setValidationRegex('');
    setMinValue('');
    setMaxValue('');
  };

  const handleLabelChange = (val: string) => {
    setLabel(val);
    setFieldKey(
      val
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '_')
        .replace(/^_+|_+$/g, '')
    );
  };

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!label.trim() || !fieldKey.trim()) return;

    const options =
      fieldType === 'SELECT' || fieldType === 'MULTI_SELECT'
        ? optionsStr.split(',').map((s) => s.trim()).filter(Boolean)
        : undefined;

    createMutation.mutate({
      entity_type: selectedEntity,
      field_key: fieldKey,
      label,
      field_type: fieldType,
      description: description || undefined,
      placeholder: placeholder || undefined,
      is_required: isRequired,
      default_value: defaultValue || undefined,
      options,
      validation_regex: validationRegex || undefined,
      min_value: minValue ? parseFloat(minValue) : undefined,
      max_value: maxValue ? parseFloat(maxValue) : undefined,
    });
  };

  const fieldList = fields || [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2.5">
            <Sliders className="w-7 h-7 text-brand-400" />
            Platform Customization & Schema Extensibility
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Define dynamic custom attributes, validation constraints, and tailored form fields across CRM entities
          </p>
        </div>

        <Button
          variant="primary"
          size="sm"
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-2"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Add Custom Field</span>
        </Button>
      </div>

      {/* Entity Selector Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-800 pb-2">
        {ENTITY_TYPES.map((ent) => (
          <button
            key={ent.id}
            onClick={() => setSelectedEntity(ent.id)}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition ${
              selectedEntity === ent.id
                ? 'bg-brand-600 text-white shadow-md shadow-brand-500/20'
                : 'bg-slate-900 border border-slate-800 text-slate-400 hover:text-slate-200'
            }`}
          >
            {ent.label}
          </button>
        ))}
      </div>

      {/* Schema Table */}
      <Card className="glass-card">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-base flex items-center gap-2">
                <FileCode className="w-4 h-4 text-brand-400" />
                Active Custom Fields for {ENTITY_TYPES.find((e) => e.id === selectedEntity)?.label}
              </CardTitle>
              <CardDescription>
                Fields automatically inject into entity forms, search indexes, and detail layouts
              </CardDescription>
            </div>
            <span className="text-xs font-mono text-slate-400">
              {fieldList.length} Attributes Defined
            </span>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="py-20 flex justify-center">
              <Spinner size="lg" className="text-brand-400" />
            </div>
          ) : fieldList.length === 0 ? (
            <div className="py-16 text-center space-y-2 text-xs text-slate-500">
              <p>No custom fields configured for this entity yet.</p>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setIsModalOpen(true)}
                className="mt-2"
              >
                <Plus className="w-3 h-3 mr-1" /> Add your first field
              </Button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-950/60 text-slate-400 font-mono border-b border-slate-800">
                  <tr>
                    <th className="py-3 px-4">Field Label</th>
                    <th className="py-3 px-4">Key Identifier</th>
                    <th className="py-3 px-4">Field Type</th>
                    <th className="py-3 px-4">Constraints</th>
                    <th className="py-3 px-4">Default Value</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {fieldList.map((f) => {
                    const Icon = FIELD_TYPE_ICONS[f.field_type] || Tag;
                    return (
                      <tr key={f.id} className="hover:bg-slate-850/40 transition">
                        <td className="py-3 px-4">
                          <div className="font-bold text-white flex items-center gap-1.5">
                            <span>{f.label}</span>
                            {f.is_required && (
                              <span className="text-rose-400 text-xs font-bold" title="Required Field">
                                *
                              </span>
                            )}
                          </div>
                          {f.description && (
                            <p className="text-[10px] text-slate-400 mt-0.5">{f.description}</p>
                          )}
                        </td>
                        <td className="py-3 px-4 font-mono text-brand-300">{f.field_key}</td>
                        <td className="py-3 px-4">
                          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-slate-900 border border-slate-800 font-mono text-[10px] text-slate-300">
                            <Icon className="w-3 h-3 text-brand-400" />
                            {f.field_type}
                          </span>
                        </td>
                        <td className="py-3 px-4 font-mono text-[10px] text-slate-400">
                          {f.is_required && <span className="text-rose-400 mr-2">Required</span>}
                          {f.options && (
                            <span className="text-cyan-400 mr-2">{f.options.length} Choices</span>
                          )}
                          {f.min_value !== null && f.min_value !== undefined && (
                            <span className="text-amber-400 mr-2">&ge; {f.min_value}</span>
                          )}
                          {f.max_value !== null && f.max_value !== undefined && (
                            <span className="text-amber-400 mr-2">&le; {f.max_value}</span>
                          )}
                          {f.validation_regex && <span className="text-purple-400">Regex Validated</span>}
                          {!f.is_required && !f.options && f.min_value === null && !f.validation_regex && (
                            <span className="text-slate-600">Standard</span>
                          )}
                        </td>
                        <td className="py-3 px-4 font-mono text-slate-400">
                          {f.default_value || '—'}
                        </td>
                        <td className="py-3 px-4 text-right">
                          <button
                            onClick={() => deleteMutation.mutate(f.id)}
                            className="p-1.5 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 transition"
                            title="Delete Field"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Add Custom Field Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-xl bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="p-4 border-b border-slate-800 flex items-center justify-between bg-slate-950/60">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Sliders className="w-4 h-4 text-brand-400" />
                Add Custom Field to {ENTITY_TYPES.find((e) => e.id === selectedEntity)?.label}
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateSubmit} className="p-5 space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-400 mb-1 font-medium">Field Label *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Contract SLA Tier"
                    value={label}
                    onChange={(e) => handleLabelChange(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-brand-500"
                  />
                </div>

                <div>
                  <label className="block text-slate-400 mb-1 font-medium">Field Key Identifier *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. contract_sla_tier"
                    value={fieldKey}
                    onChange={(e) => setFieldKey(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-brand-300 font-mono focus:outline-none focus:border-brand-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-400 mb-1 font-medium">Field Data Type</label>
                  <select
                    value={fieldType}
                    onChange={(e) => setFieldType(e.target.value as CustomFieldType)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-brand-500"
                  >
                    <option value="TEXT">Text (Single Line)</option>
                    <option value="NUMBER">Number (Decimal / Integer)</option>
                    <option value="CURRENCY">Currency ($ USD)</option>
                    <option value="DATE">Date / Timestamp</option>
                    <option value="SELECT">Select Dropdown (Single Choice)</option>
                    <option value="MULTI_SELECT">Multi-Select (Multiple Choices)</option>
                    <option value="BOOLEAN">Checkbox (Boolean)</option>
                    <option value="URL">URL / Web Link</option>
                    <option value="EMAIL">Email Address</option>
                    <option value="PHONE">Phone Number</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-400 mb-1 font-medium">Default Value</label>
                  <input
                    type="text"
                    placeholder="Optional default"
                    value={defaultValue}
                    onChange={(e) => setDefaultValue(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-brand-500"
                  />
                </div>
              </div>

              {/* Conditional: Select Options */}
              {(fieldType === 'SELECT' || fieldType === 'MULTI_SELECT') && (
                <div>
                  <label className="block text-slate-400 mb-1 font-medium">
                    Allowed Options (Comma-separated)
                  </label>
                  <input
                    type="text"
                    value={optionsStr}
                    onChange={(e) => setOptionsStr(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-cyan-300 font-mono focus:outline-none focus:border-brand-500"
                  />
                </div>
              )}

              {/* Conditional: Number Bounds */}
              {(fieldType === 'NUMBER' || fieldType === 'CURRENCY') && (
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-slate-400 mb-1 font-medium">Minimum Value</label>
                    <input
                      type="number"
                      placeholder="e.g. 0"
                      value={minValue}
                      onChange={(e) => setMinValue(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-brand-500"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-400 mb-1 font-medium">Maximum Value</label>
                    <input
                      type="number"
                      placeholder="e.g. 1000000"
                      value={maxValue}
                      onChange={(e) => setMaxValue(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-brand-500"
                    />
                  </div>
                </div>
              )}

              {/* Conditional: Regex */}
              {fieldType === 'TEXT' && (
                <div>
                  <label className="block text-slate-400 mb-1 font-medium">Validation Regex Pattern</label>
                  <input
                    type="text"
                    placeholder="e.g. ^[A-Z]{3}-[0-9]{4}$"
                    value={validationRegex}
                    onChange={(e) => setValidationRegex(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-purple-300 font-mono focus:outline-none focus:border-brand-500"
                  />
                </div>
              )}

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="isRequired"
                  checked={isRequired}
                  onChange={(e) => setIsRequired(e.target.checked)}
                  className="rounded bg-slate-950 border-slate-800 text-brand-500 focus:ring-0"
                />
                <label htmlFor="isRequired" className="text-slate-300 font-medium cursor-pointer">
                  Mark as Required field on forms
                </label>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-800">
                <Button variant="secondary" size="sm" type="button" onClick={() => setIsModalOpen(false)}>
                  Cancel
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  type="submit"
                  disabled={createMutation.isPending || !label.trim()}
                >
                  {createMutation.isPending ? <Spinner size="sm" /> : <Sparkles className="w-3.5 h-3.5 mr-1" />}
                  <span>Save Field Definition</span>
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
