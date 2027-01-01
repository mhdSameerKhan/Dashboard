import { KeyRound, Pencil, Plus, Trash2, UserCheck, UserCog, UserX } from 'lucide-react';
import { usersApi } from '@/api';
import { ROLE_OPTIONS, UserDialog, UserPasswordDialog } from '@/components/forms/UserDialogs';
import { ConfirmDialog } from '@/components/shared/ConfirmDialog';
import { DataTable, type Column } from '@/components/shared/DataTable';
import { EmptyState } from '@/components/shared/EmptyState';
import { ListToolbar } from '@/components/shared/ListToolbar';
import { PageHeader } from '@/components/shared/PageHeader';
import { RowActions } from '@/components/shared/RowActions';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { UserAvatar } from '@/components/shared/UserAvatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { IS_DEMO } from '@/config/constants';
import { getRoleLabel } from '@/config/permissions';
import { useApi } from '@/hooks/useApi';
import { useAuth } from '@/hooks/useAuth';
import { useDialog } from '@/hooks/useDialog';
import { useListParams } from '@/hooks/useListParams';
import { usePermissions } from '@/hooks/usePermissions';
import { formatDate } from '@/lib/format';
import { toast } from '@/lib/toast';
import { fullName } from '@/lib/utils';
import type { User } from '@/types';

const STATUS_FILTERS = [
  { value: 'active', label: 'Active' },
  { value: 'inactive', label: 'Inactive' },
];

export default function Users() {
  const { user: me } = useAuth();
  const { can } = usePermissions();
  const list = useListParams();
  const { data, error, isLoading, reload } = useApi(list.key, () => usersApi.list(list.query));
  const editor = useDialog<User>();
  const passwordEditor = useDialog<User>();
  const remover = useDialog<User>();

  const setActive = async (user: User, isActive: boolean) => {
    try {
      await usersApi.update(user.id, { isActive });
      toast.success(`${fullName(user)} is now ${isActive ? 'active' : 'inactive'}`);
      reload();
    } catch (caught) {
      toast.error(caught);
    }
  };

  const columns: Column<User>[] = [
    {
      header: 'User',
      cell: (user) => (
        <div className="flex items-center gap-3">
          <UserAvatar name={fullName(user)} src={user.avatarUrl} />
          <div className="max-w-36 min-w-0 sm:max-w-none">
            <p className="flex items-center gap-2 font-medium">
              <span className="truncate">{fullName(user)}</span>
              {user.id === me?.id && (
                <Badge variant="secondary" className="font-normal">
                  You
                </Badge>
              )}
            </p>
            <p className="text-muted-foreground truncate text-xs">{user.email}</p>
          </div>
        </div>
      ),
    },
    { header: 'Role', cell: (user) => getRoleLabel(user.role) },
    {
      header: 'Status',
      className: 'hidden sm:table-cell',
      cell: (user) => <StatusBadge state={user.isActive ? 'active' : 'inactive'} />,
    },
    {
      header: 'Added',
      className: 'hidden md:table-cell text-muted-foreground',
      cell: (user) => formatDate(user.createdAt),
    },
    {
      header: 'Actions',
      hideHeader: true,
      className: 'w-12 text-right',
      cell: (user) => {
        const isMe = user.id === me?.id;
        return (
          <RowActions
            label={fullName(user)}
            actions={[
              {
                label: 'Edit',
                icon: Pencil,
                onSelect: () => editor.show(user),
                hidden: !can('users:edit'),
              },
              {
                label: 'Set password',
                icon: KeyRound,
                onSelect: () => passwordEditor.show(user),
                hidden: IS_DEMO || isMe || !can('users:edit'),
              },
              {
                label: user.isActive ? 'Deactivate' : 'Activate',
                icon: user.isActive ? UserX : UserCheck,
                onSelect: () => void setActive(user, !user.isActive),
                hidden: isMe || !can('users:edit'),
              },
              {
                label: 'Delete',
                icon: Trash2,
                onSelect: () => remover.show(user),
                hidden: isMe || !can('users:delete'),
                destructive: true,
              },
            ]}
          />
        );
      },
    },
  ];

  return (
    <>
      <PageHeader title="Users" description="Who can sign in, and what they can do.">
        {can('users:create') && (
          <Button onClick={() => editor.show()}>
            <Plus /> Add user
          </Button>
        )}
      </PageHeader>

      <Card>
        <ListToolbar
          list={list}
          searchLabel="Search users"
          filters={[
            { name: 'role', allLabel: 'All roles', options: ROLE_OPTIONS },
            { name: 'status', allLabel: 'All statuses', options: STATUS_FILTERS },
          ]}
        />
        <DataTable
          label="Users"
          columns={columns}
          page={data}
          isLoading={isLoading}
          error={error}
          onRetry={reload}
          onPageChange={(page) => list.setParam('page', String(page))}
          empty={
            <EmptyState
              icon={UserCog}
              title="No user matches this"
              description="Try another name, role or status."
            />
          }
        />
      </Card>

      <UserDialog {...editor} onSaved={reload} />
      <UserPasswordDialog {...passwordEditor} />
      <ConfirmDialog
        open={remover.open}
        onOpenChange={remover.onOpenChange}
        title={`Delete ${remover.item ? fullName(remover.item) : 'this user'}?`}
        description="They can no longer sign in. To keep the account for later, deactivate it instead."
        confirmLabel="Delete user"
        onConfirm={async () => {
          if (!remover.item) return;
          await usersApi.remove(remover.item.id);
          toast.success('User deleted');
          reload();
        }}
      />
    </>
  );
}
