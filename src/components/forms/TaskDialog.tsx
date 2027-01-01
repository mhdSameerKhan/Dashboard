import { tasksApi } from '@/api';
import { stateLabel } from '@/components/shared/StatusBadge';
import { fromDateInput, toDateInput } from '@/lib/format';
import { toast } from '@/lib/toast';
import type { Task, TaskInput, TaskPriority, TaskStatus } from '@/types';
import { SelectField, TextField } from './fields';
import { FormDialog } from './FormDialog';

export const PRIORITY_OPTIONS = (['high', 'medium', 'low'] satisfies TaskPriority[]).map(
  (value) => ({ value, label: stateLabel(value) })
);

/** The server calls a task that nobody has started "pending". On the screen it is "To do". */
export const taskState = (status: TaskStatus) => (status === 'pending' ? 'todo' : status);

const STATUS_OPTIONS = (['pending', 'in_progress', 'completed'] satisfies TaskStatus[]).map(
  (value) => ({ value, label: stateLabel(taskState(value)) })
);

interface TaskDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Leave it out to add a new task. */
  item?: Task;
  onSaved: () => void;
}

export function TaskDialog({ open, onOpenChange, item, onSaved }: TaskDialogProps) {
  const save = async (values: Omit<TaskInput, 'dueDate'> & { dueDate: string }) => {
    const input: TaskInput = { ...values, dueDate: fromDateInput(values.dueDate) };
    if (item) await tasksApi.update(item.id, input);
    else await tasksApi.create(input);
    toast.success(item ? 'Task saved' : 'Task added');
    onSaved();
  };

  return (
    <FormDialog
      open={open}
      onOpenChange={onOpenChange}
      title={item ? 'Edit task' : 'Add a task'}
      description={
        item ? `Assigned to ${item.assignee?.name ?? 'nobody'}.` : 'It is assigned to you.'
      }
      submitLabel={item ? 'Save' : 'Add task'}
      onSubmit={save}
    >
      <TextField
        name="title"
        label="What has to be done?"
        defaultValue={item?.title}
        maxLength={200}
        required
      />
      <TextField
        name="dueDate"
        label="Due date"
        type="date"
        defaultValue={toDateInput(item?.dueDate)}
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <SelectField
          name="priority"
          label="Priority"
          options={PRIORITY_OPTIONS}
          defaultValue={item?.priority ?? 'medium'}
        />
        <SelectField
          name="status"
          label="Status"
          options={STATUS_OPTIONS}
          defaultValue={item?.status ?? 'pending'}
        />
      </div>
    </FormDialog>
  );
}
