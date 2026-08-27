import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { taskService } from '../../services/taskService';
import { Task, TaskPriority, TaskStatus } from '../../types/tasks';
import {
  CheckSquare,
  Plus,
  Search,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Flame,
  Building2,
  Check,
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { Table, TableBody, TableCell, TableHead, TableHeaderCell, TableRow } from '../../components/ui/Table';
import { Spinner } from '../../components/ui/Spinner';
import { CreateTaskModal } from './CreateTaskModal';

export const TaskListPage: React.FC = () => {
  const [search, setSearch] = useState('');
  const [statusTab, setStatusTab] = useState<'PENDING' | 'OVERDUE' | 'COMPLETED' | 'ALL'>('PENDING');
  const [priorityFilter, setPriorityFilter] = useState<TaskPriority | 'ALL'>('ALL');
  const [createModalOpen, setCreateModalOpen] = useState(false);

  // 1. Fetch Task KPIs
  const { data: stats, refetch: refetchStats } = useQuery({
    queryKey: ['task-stats'],
    queryFn: () => taskService.getTaskStats(),
  });

  // 2. Fetch Tasks List
  const { data: tasksData, isLoading, refetch: refetchTasks } = useQuery({
    queryKey: ['tasks-list', search, statusTab, priorityFilter],
    queryFn: () =>
      taskService.listTasks({
        page: 1,
        page_size: 50,
        search: search || undefined,
        status: statusTab === 'ALL' || statusTab === 'OVERDUE' ? undefined : (statusTab as TaskStatus),
        is_overdue_only: statusTab === 'OVERDUE' ? true : undefined,
        priority: priorityFilter === 'ALL' ? undefined : priorityFilter,
      }),
  });

  const tasks = tasksData?.data || [];

  const handleToggleComplete = async (task: Task) => {
    const nextStatus = task.status === 'COMPLETED' ? 'PENDING' : 'COMPLETED';
    try {
      await taskService.updateTaskStatus(task.id, nextStatus as TaskStatus);
      refetchTasks();
      refetchStats();
    } catch (err) {
      alert('Failed to update task status.');
    }
  };

  const getPriorityBadge = (priority: TaskPriority) => {
    switch (priority) {
      case 'URGENT':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold bg-rose-500/15 text-rose-400 border border-rose-500/30">
            <Flame className="w-3 h-3 text-rose-400" />
            Urgent
          </span>
        );
      case 'HIGH':
        return <Badge variant="warning" size="sm">High</Badge>;
      case 'MEDIUM':
        return <Badge variant="info" size="sm">Medium</Badge>;
      case 'LOW':
        return <Badge variant="neutral" size="sm">Low</Badge>;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-800">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2.5">
            <CheckSquare className="w-6 h-6 text-brand-400" />
            Tasks & Follow-Up Reminders
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Prioritized action items, automated SLA overdue tracking, and customer account follow-ups
          </p>
        </div>
        <Button
          variant="primary"
          size="sm"
          leftIcon={<Plus className="w-3.5 h-3.5" />}
          onClick={() => setCreateModalOpen(true)}
        >
          Create Task
        </Button>
      </div>

      {/* KPI Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="glass-card">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs text-slate-400 font-medium">Pending Tasks</p>
              <p className="text-xl font-bold text-cyan-400 mt-0.5">{stats?.pending_tasks || 0}</p>
            </div>
            <div className="p-2.5 rounded-xl bg-cyan-500/10 border border-cyan-500/20 text-cyan-400">
              <Clock className="w-5 h-5" />
            </div>
          </CardContent>
        </Card>

        <Card className="glass-card">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs text-slate-400 font-medium">Overdue Reminders</p>
              <p className="text-xl font-bold text-rose-400 mt-0.5">{stats?.overdue_tasks || 0}</p>
            </div>
            <div className="p-2.5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400">
              <AlertTriangle className="w-5 h-5" />
            </div>
          </CardContent>
        </Card>

        <Card className="glass-card">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs text-slate-400 font-medium">High / Urgent Priority</p>
              <p className="text-xl font-bold text-amber-400 mt-0.5">{stats?.high_priority_tasks || 0}</p>
            </div>
            <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-400">
              <Flame className="w-5 h-5" />
            </div>
          </CardContent>
        </Card>

        <Card className="glass-card">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs text-slate-400 font-medium">Completed Tasks</p>
              <p className="text-xl font-bold text-emerald-400 mt-0.5">{stats?.completed_tasks || 0}</p>
            </div>
            <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
              <CheckCircle2 className="w-5 h-5" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tabs & Search Filter */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-slate-900/60 p-3 rounded-xl border border-slate-800">
        <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-lg border border-slate-800 w-full sm:w-auto">
          <button
            onClick={() => setStatusTab('PENDING')}
            className={`px-3 py-1 rounded-md text-xs font-medium transition ${
              statusTab === 'PENDING'
                ? 'bg-brand-500/20 text-brand-300 border border-brand-500/30'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Pending
          </button>
          <button
            onClick={() => setStatusTab('OVERDUE')}
            className={`px-3 py-1 rounded-md text-xs font-medium transition ${
              statusTab === 'OVERDUE'
                ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30 font-semibold'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Overdue 🔥
          </button>
          <button
            onClick={() => setStatusTab('COMPLETED')}
            className={`px-3 py-1 rounded-md text-xs font-medium transition ${
              statusTab === 'COMPLETED'
                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Completed
          </button>
          <button
            onClick={() => setStatusTab('ALL')}
            className={`px-3 py-1 rounded-md text-xs font-medium transition ${
              statusTab === 'ALL'
                ? 'bg-slate-800 text-slate-200 border border-slate-700'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            All
          </button>
        </div>

        <div className="flex items-center gap-3 w-full sm:w-auto">
          <div className="relative w-full sm:w-72">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search tasks..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-lg pl-8 pr-3 py-1.5 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-brand-500"
            />
          </div>

          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value as any)}
            className="bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-slate-300 focus:border-brand-500 focus:outline-none"
          >
            <option value="ALL">All Priorities</option>
            <option value="URGENT">Urgent</option>
            <option value="HIGH">High</option>
            <option value="MEDIUM">Medium</option>
            <option value="LOW">Low</option>
          </select>
        </div>
      </div>

      {/* Tasks Table */}
      <Card className="glass-card">
        <CardHeader>
          <CardTitle className="text-base">
            Action Items ({tasksData?.meta?.total_items || tasks.length})
          </CardTitle>
          <CardDescription>Scheduled deliverables and team follow-ups</CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="py-12 flex justify-center">
              <Spinner size="lg" className="text-brand-400" />
            </div>
          ) : tasks.length === 0 ? (
            <div className="text-center py-12 text-slate-400 text-xs space-y-2">
              <CheckSquare className="w-8 h-8 mx-auto text-slate-600" />
              <p>No tasks matching this filter criteria.</p>
              <Button
                variant="outline"
                size="sm"
                className="mt-2"
                onClick={() => setCreateModalOpen(true)}
              >
                Create First Task
              </Button>
            </div>
          ) : (
            <Table>
              <TableHead>
                <TableRow>
                  <TableHeaderCell className="w-10">Done</TableHeaderCell>
                  <TableHeaderCell>Task Title</TableHeaderCell>
                  <TableHeaderCell>Account</TableHeaderCell>
                  <TableHeaderCell>Type</TableHeaderCell>
                  <TableHeaderCell>Priority</TableHeaderCell>
                  <TableHeaderCell>Due Date</TableHeaderCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {tasks.map((t) => (
                  <TableRow key={t.id}>
                    <TableCell>
                      <button
                        onClick={() => handleToggleComplete(t)}
                        className={`w-5 h-5 rounded-md border flex items-center justify-center transition ${
                          t.status === 'COMPLETED'
                            ? 'bg-emerald-500 border-emerald-400 text-white'
                            : 'border-slate-700 bg-slate-900 hover:border-slate-500 text-transparent'
                        }`}
                      >
                        <Check className="w-3.5 h-3.5" />
                      </button>
                    </TableCell>

                    <TableCell>
                      <div>
                        <p
                          className={`text-xs font-semibold ${
                            t.status === 'COMPLETED'
                              ? 'line-through text-slate-500'
                              : 'text-slate-100'
                          }`}
                        >
                          {t.title}
                        </p>
                        {t.description && (
                          <p className="text-[11px] text-slate-400 line-clamp-1 mt-0.5">
                            {t.description}
                          </p>
                        )}
                      </div>
                    </TableCell>

                    <TableCell>
                      {t.customer ? (
                        <Link
                          to={`/customers/${t.customer_id}`}
                          className="flex items-center gap-1 text-xs text-brand-400 hover:underline"
                        >
                          <Building2 className="w-3 h-3 text-slate-500" />
                          <span>{t.customer.name}</span>
                        </Link>
                      ) : (
                        <span className="text-xs text-slate-500">-</span>
                      )}
                    </TableCell>

                    <TableCell>
                      <Badge variant="neutral" size="sm">
                        {t.task_type}
                      </Badge>
                    </TableCell>

                    <TableCell>{getPriorityBadge(t.priority)}</TableCell>

                    <TableCell>
                      {t.due_date ? (
                        <div className="flex items-center gap-1.5 text-xs font-mono">
                          <span
                            className={
                              t.is_overdue
                                ? 'text-rose-400 font-bold'
                                : 'text-slate-300'
                            }
                          >
                            {new Date(t.due_date).toLocaleDateString()}
                          </span>
                          {t.is_overdue && (
                            <span className="px-1.5 py-0.2 rounded bg-rose-500/20 text-rose-400 border border-rose-500/30 text-[10px] uppercase font-bold">
                              Overdue
                            </span>
                          )}
                        </div>
                      ) : (
                        <span className="text-xs text-slate-500">No date</span>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Create Task Modal */}
      <CreateTaskModal
        isOpen={createModalOpen}
        onClose={() => setCreateModalOpen(false)}
        onSuccess={() => {
          refetchTasks();
          refetchStats();
        }}
      />
    </div>
  );
};
