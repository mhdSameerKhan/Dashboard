import { useState } from 'react';
import { CircleCheckBig, Pencil, Plus, Trash2 } from 'lucide-react';
import { tasksApi } from '@/api';
import { PRIORITY_OPTIONS, TaskDialog, taskState } from '@/components/forms/TaskDialog';
import { ConfirmDialog } from '@/components/shared/ConfirmDialog';
import { DataTable, type Column } from '@/components/shared/DataTable';
import { EmptyState } from '@/components/shared/EmptyState';
import { ListToolbar } from '@/components/shared/ListToolbar';
import { PageHeader } from '@/components/shared/PageHeader';
import { RowActions } from '@/components/shared/RowActions';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { useApi } from '@/hooks/useApi';
import { useDialog } from '@/hooks/useDialog';
import { useListParams } from '@/hooks/useListParams';
import { usePermissions } from '@/hooks/usePermissions';
import { formatDueDate } from '@/lib/format';
import { toast } from '@/lib/toast';
import { cn } from '@/lib/utils';
import type { Task } from '@/types';

/** Without a choice the page shows what is still open. */
const STATUS_FILTERS = [
  { value: 'in_progress', label: 'In progress' },
  { value: 'completed', label: 'Completed' },
  { value: 'any', label: 'All tasks' },
];

const isLate = (task: Task) =>
  task.status !== 'completed' && !!task.dueDate && new Date(task.dueDate) < new Date();

export default function Tasks() {
  const { can } = usePermissions();
  const list = useListParams();
  const status = list.getParam('status') || 'open';
  const { data, error, isLoading, reload } = useApi(list.key, () =>
    tasksApi.list({ ...list.query, status: status === 'any' ? undefined : status })
  );
  const editor = useDialog<Task>();
  const remover = useDialog<Task>();
  const [busyId, setBusyId] = useState('');

  const toggle = async (task: Task) => {
    const isDone = task.status === 'completed';
    setBusyId(task.id);
    try {
      await tasksApi.update(task.id, { status: isDone ? 'pending' : 'completed' });
      toast.success(isDone ? 'Task is open again' : 'Task completed');
      reload();
    } catch (caught) {
      toast.error(caught);
    } finally {
      setBusyId('');
    }
  };

  const columns: Column<Task>[] = [
    {
      header: 'Done',
      hideHeader: true,
      className: 'w-10 pr-0',
      cell: (task) => (
        <input
          type="checkbox"
          aria-label={`"${task.title}" is done`}
          checked={task.status === 'completed'}
          disabled={!can('tasks:edit') || busyId === task.id}
          onChange={() => void toggle(task)}
          className="accent-primary block size-4"
        />
      ),
    },
    {
      header: 'Task',
      className: 'min-w-36 whitespace-normal',
      cell: (task) => (
        <>
          <span className={cn(task.status === 'completed' && 'text-muted-foreground line-through')}>
            {task.title}
          </span>
          {task.dueDate && (
            <span
              className={cn(
                'text-muted-foreground mt-0.5 block text-xs sm:hidden',
                isLate(task) && 'text-destructive font-medium'
              )}
            >
              {isLate(task) && 'Overdue: '}
              {formatDueDate(task.dueDate)}
            </span>
          )}
        </>
      ),
    },
    {
      header: 'Due',
      className: 'hidden sm:table-cell',
      cell: (task) =>
        task.dueDate ? (
          <span
            className={cn(isLate(task) ? 'text-destructive font-medium' : 'text-muted-foreground')}
          >
            {isLate(task) && 'Overdue: '}
            {formatDueDate(task.dueDate)}
          </span>
        ) : (
          <span className="text-muted-foreground">No date</span>
        ),
    },
    {
      header: 'Priority',
      className: 'hidden md:table-cell',
      cell: (task) => <StatusBadge state={task.priority} />,
    },
    { header: 'Status', cell: (task) => <StatusBadge state={taskState(task.status)} /> },
    {
      header: 'Assigned to',
      className: 'hidden lg:table-cell text-muted-foreground',
      cell: (task) => task.assignee?.name ?? 'Nobody',
    },
    {
      header: 'Actions',
      hideHeader: true,
      className: 'w-12 text-right',
      cell: (task) => (
        <RowActions
          label={task.title}
          actions={[
            {
              label: 'Edit',
              icon: Pencil,
              onSelect: () => editor.show(task),
              hidden: !can('tasks:edit'),
            },
            {
              label: 'Delete',
              icon: Trash2,
              onSelect: () => remover.show(task),
              hidden: !can('tasks:delete'),
              destructive: true,
            },
          ]}
        />
      ),
    },
  ];

  return (
    <>
      <PageHeader title="Tasks" description="Sorted by due date, so the next one is on top.">
        {can('tasks:create') && (
          <Button onClick={() => editor.show()}>
            <Plus /> Add task
          </Button>
        )}
      </PageHeader>

      <Card>
        <ListToolbar
          list={list}
          searchLabel="Search tasks"
          filters={[
            { name: 'status', allLabel: 'Open tasks', options: STATUS_FILTERS },
            { name: 'priority', allLabel: 'All priorities', options: PRIORITY_OPTIONS },
          ]}
        />
        <DataTable
          label="Tasks"
          columns={columns}
          page={data}
          isLoading={isLoading}
          error={error}
          onRetry={reload}
          onPageChange={(page) => list.setParam('page', String(page))}
          empty={
            <EmptyState
              icon={CircleCheckBig}
              title={list.hasFilters ? 'No task matches this' : 'Nothing to do'}
              description={
                list.hasFilters ? 'Try another search or another filter.' : 'Add the first task.'
              }
            />
          }
        />
      </Card>

      <TaskDialog {...editor} onSaved={reload} />
      <ConfirmDialog
        open={remover.open}
        onOpenChange={remover.onOpenChange}
        title="Delete this task?"
        description={`"${remover.item?.title ?? ''}" is removed for everyone.`}
        confirmLabel="Delete task"
        onConfirm={async () => {
          if (!remover.item) return;
          await tasksApi.remove(remover.item.id);
          toast.success('Task deleted');
          reload();
        }}
      />
    </>
  );
}
