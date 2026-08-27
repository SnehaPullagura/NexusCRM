import React, { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { knowledgeService, KnowledgeArticle } from '../../services/knowledgeService';
import {
  BookOpen,
  Plus,
  Search,
  ThumbsUp,
  ThumbsDown,
  Eye,
  ArrowLeft,
  X,
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Spinner } from '../../components/ui/Spinner';

export const KnowledgeBasePage: React.FC = () => {
  const [selectedArticle, setSelectedArticle] = useState<KnowledgeArticle | null>(null);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | undefined>(undefined);

  // Form states
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Product Guide');
  const [content, setContent] = useState('');
  const [tagsInput, setTagsInput] = useState('guide, documentation');

  const { data: articles, isLoading, refetch } = useQuery({
    queryKey: ['knowledge-articles', selectedCategory, searchQuery],
    queryFn: () => knowledgeService.listArticles(selectedCategory, searchQuery),
  });

  const createMutation = useMutation({
    mutationFn: (payload: any) => knowledgeService.createArticle(payload),
    onSuccess: () => {
      setIsCreateModalOpen(false);
      resetForm();
      refetch();
    },
  });

  const feedbackMutation = useMutation({
    mutationFn: ({ id, isHelpful }: { id: string; isHelpful: boolean }) =>
      knowledgeService.recordFeedback(id, isHelpful),
    onSuccess: (updated) => {
      setSelectedArticle(updated);
      refetch();
    },
  });

  const resetForm = () => {
    setTitle('');
    setContent('');
    setCategory('Product Guide');
    setTagsInput('guide, documentation');
  };

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) return;

    createMutation.mutate({
      title,
      content,
      category,
      tags: tagsInput.split(',').map((t) => t.trim()),
    });
  };

  const articleList = articles || [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2.5">
            <BookOpen className="w-7 h-7 text-brand-400" />
            Knowledge Base & Developer Documentation Wiki
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Browse product architecture guides, API integration tutorials, security policies, and standard operating procedures
          </p>
        </div>

        <Button variant="primary" size="sm" onClick={() => setIsCreateModalOpen(true)} className="flex items-center gap-2">
          <Plus className="w-3.5 h-3.5" />
          <span>Write Article</span>
        </Button>
      </div>

      {/* Article Reader View */}
      {selectedArticle ? (
        <div className="space-y-4">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => setSelectedArticle(null)}
            className="flex items-center gap-1 text-xs"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to All Articles</span>
          </Button>

          <Card className="glass-card">
            <CardHeader className="pb-4 border-b border-slate-800 bg-slate-950/40">
              <div className="flex items-center gap-2 text-[10px] font-mono text-cyan-400">
                <span>{selectedArticle.category}</span>
                <span>•</span>
                <span className="flex items-center gap-1">
                  <Eye className="w-3 h-3" /> {selectedArticle.view_count} views
                </span>
              </div>
              <CardTitle className="text-xl mt-1 text-white">{selectedArticle.title}</CardTitle>
              <div className="flex flex-wrap gap-1 mt-2">
                {selectedArticle.tags.map((t) => (
                  <span key={t} className="px-2 py-0.5 rounded bg-slate-900 border border-slate-800 text-[10px] text-slate-400">
                    #{t}
                  </span>
                ))}
              </div>
            </CardHeader>

            <CardContent className="p-6 space-y-6">
              <div className="text-sm text-slate-300 leading-relaxed whitespace-pre-line">
                {selectedArticle.content}
              </div>

              {/* Feedback Widget */}
              <div className="pt-6 border-t border-slate-800 flex items-center justify-between">
                <span className="text-xs text-slate-400">Was this article helpful?</span>
                <div className="flex items-center gap-2">
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => feedbackMutation.mutate({ id: selectedArticle.id, isHelpful: true })}
                    className="flex items-center gap-1.5 text-xs text-emerald-400 hover:text-emerald-300"
                  >
                    <ThumbsUp className="w-3.5 h-3.5" />
                    <span>Yes ({selectedArticle.helpful_yes})</span>
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => feedbackMutation.mutate({ id: selectedArticle.id, isHelpful: false })}
                    className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-rose-300"
                  >
                    <ThumbsDown className="w-3.5 h-3.5" />
                    <span>No ({selectedArticle.helpful_no})</span>
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      ) : (
        /* Article Gallery & Search */
        <div className="space-y-5">
          {/* Search & Category Filter Bar */}
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-slate-500" />
              <input
                type="text"
                placeholder="Search articles by title, keywords, or content..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-8 pr-3 py-1.5 text-xs text-white focus:outline-none focus:border-brand-500"
              />
            </div>

            <div className="flex gap-1.5 overflow-x-auto">
              {[undefined, 'Product Guide', 'Security & Identity', 'Integrations', 'AI & Automation'].map((cat) => (
                <Button
                  key={cat || 'all'}
                  variant={selectedCategory === cat ? 'primary' : 'secondary'}
                  size="sm"
                  onClick={() => setSelectedCategory(cat)}
                  className="text-xs whitespace-nowrap"
                >
                  {cat || 'All Categories'}
                </Button>
              ))}
            </div>
          </div>

          {/* Article Cards Grid */}
          {isLoading ? (
            <div className="py-20 flex justify-center">
              <Spinner size="lg" className="text-brand-400" />
            </div>
          ) : articleList.length === 0 ? (
            <div className="py-16 text-center text-xs text-slate-500">No knowledge base articles found.</div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {articleList.map((art) => (
                <Card
                  key={art.id}
                  onClick={() => setSelectedArticle(art)}
                  className="glass-card hover:border-brand-500/40 cursor-pointer transition flex flex-col justify-between"
                >
                  <CardHeader className="pb-2">
                    <span className="text-[10px] font-mono text-cyan-400 font-bold">{art.category}</span>
                    <CardTitle className="text-sm mt-1 text-white line-clamp-2">{art.title}</CardTitle>
                    <CardDescription className="text-xs line-clamp-2 mt-1">{art.content}</CardDescription>
                  </CardHeader>
                  <CardContent className="pt-0">
                    <div className="flex items-center justify-between text-[10px] text-slate-500 font-mono pt-3 border-t border-slate-800/60">
                      <span className="flex items-center gap-1">
                        <Eye className="w-3 h-3" /> {art.view_count} views
                      </span>
                      <span className="flex items-center gap-1 text-emerald-400">
                        <ThumbsUp className="w-3 h-3" /> {art.helpful_yes}
                      </span>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Write Article Modal */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-lg bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="p-4 border-b border-slate-800 flex items-center justify-between bg-slate-950/60">
              <div className="flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-brand-400" />
                <h3 className="text-sm font-bold text-white">Publish Knowledge Article</h3>
              </div>
              <button onClick={() => setIsCreateModalOpen(false)} className="p-1 rounded-lg text-slate-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateSubmit} className="p-5 space-y-4 text-xs">
              <div>
                <label className="block text-slate-400 mb-1 font-medium">Article Title *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Configuring Custom Webhook Subscriptions"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-brand-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-400 mb-1 font-medium">Category</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-brand-500"
                  >
                    <option value="Product Guide">Product Guide</option>
                    <option value="Security & Identity">Security & Identity</option>
                    <option value="Integrations">Integrations</option>
                    <option value="AI & Automation">AI & Automation</option>
                    <option value="API & Webhooks">API & Webhooks</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-400 mb-1 font-medium">Tags (comma separated)</label>
                  <input
                    type="text"
                    value={tagsInput}
                    onChange={(e) => setTagsInput(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-brand-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-400 mb-1 font-medium">Article Content (Markdown supported) *</label>
                <textarea
                  required
                  rows={6}
                  placeholder="Write clear, comprehensive steps..."
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-brand-500 font-mono resize-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-800">
                <Button variant="secondary" size="sm" type="button" onClick={() => setIsCreateModalOpen(false)}>
                  Cancel
                </Button>
                <Button variant="primary" size="sm" type="submit" disabled={createMutation.isPending || !title.trim()}>
                  {createMutation.isPending ? <Spinner size="sm" /> : <Plus className="w-3.5 h-3.5 mr-1" />}
                  <span>Publish Article</span>
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
