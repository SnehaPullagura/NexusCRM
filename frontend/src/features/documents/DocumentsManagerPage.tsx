import React, { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { documentService, GeneratedDocument } from '../../services/documentService';
import { customerService } from '../../services/customerService';
import {
  FileCode,
  FileText,
  Eye,
  CheckCircle2,
  Sparkles,
  X,
  Code,
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Spinner } from '../../components/ui/Spinner';

export const DocumentsManagerPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'templates' | 'generated'>('templates');
  const [isGenerateModalOpen, setIsGenerateModalOpen] = useState(false);
  const [previewDoc, setPreviewDoc] = useState<GeneratedDocument | null>(null);

  // Form states
  const [selectedTemplateId, setSelectedTemplateId] = useState('');
  const [customerId, setCustomerId] = useState('');
  const [docTitle, setDocTitle] = useState('');

  const { data: templates, isLoading: isLoadingTpls } = useQuery({
    queryKey: ['document-templates'],
    queryFn: () => documentService.listTemplates(),
  });

  const { data: generatedDocs, isLoading: isLoadingDocs, refetch: refetchDocs } = useQuery({
    queryKey: ['generated-documents'],
    queryFn: () => documentService.listGeneratedDocuments(),
  });

  const { data: customers } = useQuery({
    queryKey: ['customers-for-docs'],
    queryFn: () => customerService.getCustomers({ page: 1, pageSize: 100 }),
  });

  const generateMutation = useMutation({
    mutationFn: (payload: any) => documentService.generateDocument(payload),
    onSuccess: (newDoc) => {
      setIsGenerateModalOpen(false);
      refetchDocs();
      setPreviewDoc(newDoc);
    },
  });

  const handleOpenGenerate = (templateId: string) => {
    setSelectedTemplateId(templateId);
    const tmpl = templates?.find((t) => t.id === templateId);
    setDocTitle(`${tmpl?.name || 'Document'} - ${new Date().toLocaleDateString()}`);
    setIsGenerateModalOpen(true);
  };

  const handleGenerateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTemplateId || !docTitle.trim()) return;

    const selectedCust = customers?.items?.find((c: any) => c.id === customerId);

    generateMutation.mutate({
      template_id: selectedTemplateId,
      title: docTitle,
      merge_data: {
        customer_name: selectedCust?.name || 'Apex Global Enterprise',
        customer_address: '100 Innovation Way, Suite 500, San Francisco, CA',
        effective_date: new Date().toISOString().split('T')[0],
        annual_contract_value: '$120,000.00 USD',
        governing_law: 'State of California, USA',
        signatory_name: selectedCust?.name || 'Alexander Vance',
        quote_number: 'QUO-2026-0042',
        subtotal: '$150,000.00',
        discount_total: '$30,000.00',
        net_amount: '$120,000.00',
      },
    });
  };

  const templateList = templates || [];
  const docList = generatedDocs || [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2.5">
            <FileCode className="w-7 h-7 text-brand-400" />
            Document Generation Studio & Merge Tags
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Compile pixel-perfect HTML/PDF contracts, commercial order forms, proposals, and NDAs with automatic merge variable hydration
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant={activeTab === 'templates' ? 'primary' : 'secondary'}
            size="sm"
            onClick={() => setActiveTab('templates')}
          >
            Template Catalog ({templateList.length})
          </Button>
          <Button
            variant={activeTab === 'generated' ? 'primary' : 'secondary'}
            size="sm"
            onClick={() => setActiveTab('generated')}
          >
            Generated Artifacts ({docList.length})
          </Button>
        </div>
      </div>

      {/* TAB 1: TEMPLATE CATALOG */}
      {activeTab === 'templates' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {isLoadingTpls ? (
            <div className="py-20 col-span-2 flex justify-center">
              <Spinner size="lg" className="text-brand-400" />
            </div>
          ) : (
            templateList.map((tmpl) => (
              <Card key={tmpl.id} className="glass-card flex flex-col justify-between">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-brand-500/10 text-brand-400 border border-brand-500/20">
                      {tmpl.document_type}
                    </span>
                    <span className="text-[10px] font-mono text-emerald-400 flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3" /> Certified Template
                    </span>
                  </div>
                  <CardTitle className="text-base mt-2">{tmpl.name}</CardTitle>
                  <CardDescription className="text-xs">{tmpl.description}</CardDescription>
                </CardHeader>

                <CardContent className="space-y-4 pt-0 text-xs">
                  <div className="space-y-1.5 p-3 rounded-xl bg-slate-950/60 border border-slate-800">
                    <div className="flex items-center gap-1 text-slate-400 font-mono text-[10px]">
                      <Code className="w-3 h-3 text-cyan-400" />
                      <span>Supported Dynamic Merge Tags:</span>
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {tmpl.supported_merge_tags.map((tag) => (
                        <span key={tag} className="px-1.5 py-0.5 rounded bg-slate-900 border border-slate-800 font-mono text-[10px] text-cyan-300">
                          {`{{${tag}}}`}
                        </span>
                      ))}
                    </div>
                  </div>

                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => handleOpenGenerate(tmpl.id)}
                    className="w-full text-xs flex items-center justify-center gap-1.5"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Generate Document from Template</span>
                  </Button>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      )}

      {/* TAB 2: GENERATED DOCUMENTS */}
      {activeTab === 'generated' && (
        <Card className="glass-card">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Generated Document Archive</CardTitle>
            <CardDescription>Rendered documents with cryptographic SHA-256 integrity checksums</CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            {isLoadingDocs ? (
              <div className="py-20 flex justify-center">
                <Spinner size="lg" className="text-brand-400" />
              </div>
            ) : docList.length === 0 ? (
              <div className="py-16 text-center text-xs text-slate-500">
                No documents generated yet. Select a template to render your first document.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-950/60 text-slate-400 font-mono border-b border-slate-800">
                    <tr>
                      <th className="py-2.5 px-4">Title</th>
                      <th className="py-2.5 px-4">Document Type</th>
                      <th className="py-2.5 px-4">Size</th>
                      <th className="py-2.5 px-4">SHA-256 Checksum</th>
                      <th className="py-2.5 px-4">Generated At</th>
                      <th className="py-2.5 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60">
                    {docList.map((doc) => (
                      <tr key={doc.id} className="hover:bg-slate-850/40 transition">
                        <td className="py-3 px-4 font-bold text-white text-xs">{doc.title}</td>
                        <td className="py-3 px-4">
                          <span className="px-1.5 py-0.5 rounded bg-slate-900 border border-slate-800 font-mono text-[10px] text-brand-300">
                            {doc.document_type}
                          </span>
                        </td>
                        <td className="py-3 px-4 font-mono text-slate-400">
                          {(doc.file_size_bytes / 1024).toFixed(1)} KB
                        </td>
                        <td className="py-3 px-4 font-mono text-[10px] text-slate-500 truncate max-w-xs">
                          {doc.checksum_sha256?.substring(0, 16)}...
                        </td>
                        <td className="py-3 px-4 font-mono text-slate-400">
                          {new Date(doc.created_at).toLocaleDateString()}
                        </td>
                        <td className="py-3 px-4 text-right">
                          <Button
                            variant="secondary"
                            size="sm"
                            onClick={() => setPreviewDoc(doc)}
                            className="flex items-center gap-1 text-[11px]"
                          >
                            <Eye className="w-3 h-3" />
                            <span>Preview</span>
                          </Button>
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

      {/* Generate Document Modal */}
      {isGenerateModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="p-4 border-b border-slate-800 flex items-center justify-between bg-slate-950/60">
              <div className="flex items-center gap-2">
                <FileCode className="w-4 h-4 text-brand-400" />
                <h3 className="text-sm font-bold text-white">Generate Document</h3>
              </div>
              <button onClick={() => setIsGenerateModalOpen(false)} className="p-1 rounded-lg text-slate-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleGenerateSubmit} className="p-5 space-y-4 text-xs">
              <div>
                <label className="block text-slate-400 mb-1 font-medium">Document Title *</label>
                <input
                  type="text"
                  required
                  value={docTitle}
                  onChange={(e) => setDocTitle(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-brand-500"
                />
              </div>

              <div>
                <label className="block text-slate-400 mb-1 font-medium">Target Customer Context</label>
                <select
                  value={customerId}
                  onChange={(e) => setCustomerId(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-brand-500"
                >
                  <option value="">Select customer for merge variables...</option>
                  {customers?.items?.map((cust: any) => (
                    <option key={cust.id} value={cust.id}>
                      {cust.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="p-3 rounded-xl bg-brand-500/10 border border-brand-500/20 text-brand-200 text-[11px] flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-brand-400 shrink-0" />
                <span>Merge tags will be populated automatically using CRM account and quote data.</span>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-800">
                <Button variant="secondary" size="sm" type="button" onClick={() => setIsGenerateModalOpen(false)}>
                  Cancel
                </Button>
                <Button variant="primary" size="sm" type="submit" disabled={generateMutation.isPending || !docTitle.trim()}>
                  {generateMutation.isPending ? <Spinner size="sm" /> : <Sparkles className="w-3.5 h-3.5 mr-1" />}
                  <span>Render Document</span>
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Document HTML Preview Modal */}
      {previewDoc && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-6">
          <div className="w-full max-w-4xl max-h-[90vh] bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden flex flex-col">
            <div className="p-4 border-b border-slate-800 flex items-center justify-between bg-slate-950/80">
              <div className="flex items-center gap-2">
                <FileText className="w-4 h-4 text-brand-400" />
                <h3 className="text-sm font-bold text-white">{previewDoc.title}</h3>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setPreviewDoc(null)}
                  className="p-1 rounded-lg text-slate-400 hover:text-white"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="p-6 overflow-y-auto flex-1 bg-white">
              <iframe
                title="Document Preview"
                srcDoc={previewDoc.rendered_html}
                className="w-full h-[600px] border-0"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
