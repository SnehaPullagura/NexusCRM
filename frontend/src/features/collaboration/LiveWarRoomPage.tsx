import React, { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { collaborationService, WarRoom } from '../../services/collaborationService';
import {
  Users,
  Plus,
  StickyNote,
  Radio,
  Send,
  Trash2,
  X,
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Spinner } from '../../components/ui/Spinner';

export const LiveWarRoomPage: React.FC = () => {
  const [selectedRoom, setSelectedRoom] = useState<WarRoom | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newNoteContent, setNewNoteContent] = useState('');
  const [noteAuthor] = useState('Elena Rostova');
  const [noteColor, setNoteColor] = useState('#0284c7');

  // Form states
  const [roomTitle, setRoomTitle] = useState('');
  const [roomDesc, setRoomDesc] = useState('');

  const { data: rooms, isLoading, refetch } = useQuery({
    queryKey: ['collaboration-war-rooms'],
    queryFn: () => collaborationService.listWarRooms(),
  });

  const createMutation = useMutation({
    mutationFn: (payload: any) => collaborationService.createWarRoom(payload),
    onSuccess: () => {
      setIsModalOpen(false);
      setRoomTitle('');
      setRoomDesc('');
      refetch();
    },
  });

  const addNoteMutation = useMutation({
    mutationFn: ({ roomId, payload }: { roomId: string; payload: any }) =>
      collaborationService.addNote(roomId, payload),
    onSuccess: (updated) => {
      setSelectedRoom(updated);
      setNewNoteContent('');
      refetch();
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => collaborationService.deleteWarRoom(id),
    onSuccess: () => {
      setSelectedRoom(null);
      refetch();
    },
  });

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!roomTitle.trim()) return;

    createMutation.mutate({
      title: roomTitle,
      description: roomDesc,
    });
  };

  const handleAddNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRoom || !newNoteContent.trim()) return;

    addNoteMutation.mutate({
      roomId: selectedRoom.id,
      payload: { author_name: noteAuthor, content: newNoteContent, color: noteColor },
    });
  };

  const roomList = rooms || [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2.5">
            <Users className="w-7 h-7 text-brand-400" />
            Real-Time Deal War Rooms & Live Whiteboard Presence
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Multi-stakeholder executive war rooms, live sticky note boards, deal strategy collaboration, and real-time cursor presence
          </p>
        </div>

        <Button variant="primary" size="sm" onClick={() => setIsModalOpen(true)} className="flex items-center gap-2">
          <Plus className="w-3.5 h-3.5" />
          <span>Launch Deal War Room</span>
        </Button>
      </div>

      {/* Room Directory and Active Room Canvas */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: War Rooms List */}
        <div className={selectedRoom ? 'lg:col-span-4' : 'lg:col-span-12'}>
          <Card className="glass-card">
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Active Deal War Rooms</CardTitle>
              <CardDescription>Collaborative strategy sessions for high-value enterprise pipeline</CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              {isLoading ? (
                <div className="py-20 flex justify-center">
                  <Spinner size="lg" className="text-brand-400" />
                </div>
              ) : roomList.length === 0 ? (
                <div className="py-16 text-center text-xs text-slate-500">No active war rooms found.</div>
              ) : (
                <div className="divide-y divide-slate-800/60">
                  {roomList.map((r) => (
                    <div
                      key={r.id}
                      onClick={() => setSelectedRoom(r)}
                      className={`p-4 cursor-pointer transition space-y-2 ${
                        selectedRoom?.id === r.id ? 'bg-brand-950/30 border-l-2 border-brand-500' : 'hover:bg-slate-850/40'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="flex items-center gap-1.5 text-[10px] font-mono text-emerald-400 font-bold bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
                          <Radio className="w-2.5 h-2.5 animate-pulse" />
                          {r.status}
                        </span>
                        <span className="text-[10px] text-slate-400 font-mono">
                          {r.active_participants.length} Active Participants
                        </span>
                      </div>

                      <h3 className="font-bold text-white text-xs line-clamp-2">{r.title}</h3>
                      {r.description && <p className="text-slate-400 text-[11px] line-clamp-2">{r.description}</p>}
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Right Column: Live Sticky Note Canvas */}
        {selectedRoom && (
          <div className="lg:col-span-8 space-y-4">
            <Card className="glass-card flex flex-col h-full">
              <CardHeader className="pb-3 border-b border-slate-800 bg-slate-950/40">
                <div className="flex items-start justify-between">
                  <div>
                    <span className="text-[10px] font-mono text-brand-400 font-bold uppercase">Live War Room</span>
                    <CardTitle className="text-sm mt-0.5">{selectedRoom.title}</CardTitle>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => deleteMutation.mutate(selectedRoom.id)}
                      className="p-1.5 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 transition"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                    <button onClick={() => setSelectedRoom(null)} className="p-1 rounded-lg text-slate-500 hover:text-white">
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </CardHeader>

              <CardContent className="p-4 space-y-4 flex-1 flex flex-col justify-between">
                {/* Sticky Notes Canvas */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 min-h-[300px]">
                  {(selectedRoom.pinned_notes || []).map((note, idx) => (
                    <div
                      key={note.id || idx}
                      className="p-4 rounded-xl shadow-lg text-xs space-y-2 border"
                      style={{
                        backgroundColor: `${note.color}15`,
                        borderColor: `${note.color}40`,
                      }}
                    >
                      <div className="flex items-center justify-between text-[10px] font-bold" style={{ color: note.color }}>
                        <span className="flex items-center gap-1">
                          <StickyNote className="w-3 h-3" /> {note.author}
                        </span>
                      </div>
                      <p className="text-slate-200 text-xs leading-relaxed">{note.content}</p>
                    </div>
                  ))}
                </div>

                {/* Add Sticky Note Form */}
                <form onSubmit={handleAddNote} className="pt-3 border-t border-slate-800 flex gap-2">
                  <input
                    type="text"
                    placeholder="Pin a deal note, blocker, or action item to the board..."
                    value={newNoteContent}
                    onChange={(e) => setNewNoteContent(e.target.value)}
                    className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-brand-500"
                  />
                  <select
                    value={noteColor}
                    onChange={(e) => setNoteColor(e.target.value)}
                    className="bg-slate-950 border border-slate-800 rounded-xl px-2 py-1 text-xs text-white focus:outline-none"
                  >
                    <option value="#0284c7">Blue (Intel)</option>
                    <option value="#10b981">Green (Validation)</option>
                    <option value="#f59e0b">Amber (Risk)</option>
                    <option value="#8b5cf6">Purple (Legal)</option>
                  </select>
                  <Button variant="primary" size="sm" type="submit" disabled={!newNoteContent.trim()}>
                    <Send className="w-3.5 h-3.5" />
                  </Button>
                </form>
              </CardContent>
            </Card>
          </div>
        )}
      </div>

      {/* New War Room Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="p-4 border-b border-slate-800 flex items-center justify-between bg-slate-950/60">
              <div className="flex items-center gap-2">
                <Users className="w-4 h-4 text-brand-400" />
                <h3 className="text-sm font-bold text-white">Create Deal War Room</h3>
              </div>
              <button onClick={() => setIsModalOpen(false)} className="p-1 rounded-lg text-slate-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateSubmit} className="p-5 space-y-4 text-xs">
              <div>
                <label className="block text-slate-400 mb-1 font-medium">War Room Topic / Opportunity Title *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Q3 Banking Strategic Transformation ($1.8M ARR)"
                  value={roomTitle}
                  onChange={(e) => setRoomTitle(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-brand-500"
                />
              </div>

              <div>
                <label className="block text-slate-400 mb-1 font-medium">Objective & Context</label>
                <textarea
                  rows={3}
                  placeholder="Brief description of the deal team's target..."
                  value={roomDesc}
                  onChange={(e) => setRoomDesc(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-brand-500 resize-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-800">
                <Button variant="secondary" size="sm" type="button" onClick={() => setIsModalOpen(false)}>
                  Cancel
                </Button>
                <Button variant="primary" size="sm" type="submit" disabled={createMutation.isPending || !roomTitle.trim()}>
                  {createMutation.isPending ? <Spinner size="sm" /> : <Plus className="w-3.5 h-3.5 mr-1" />}
                  <span>Launch Room</span>
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
