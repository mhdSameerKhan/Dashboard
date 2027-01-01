import { useState, useEffect, useCallback } from 'react';
import { PageHeader } from '@/components/shared/PageHeader';
import { UserTable } from '@/components/users/UserTable';
import { UserDialog } from '@/components/users/UserDialog';
import { ResetPasswordDialog } from '@/components/users/ResetPasswordDialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Search, UserPlus } from 'lucide-react';
import type { User } from '@/types/auth.types';
import { USER_ROLES, type UserRole } from '@/config/permissions';
import { userApi } from '@/api/user.api';

// ─── Component ────────────────────────────────────────────────────────────────

export default function Users() {
  const [users, setUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // Search & Filter State
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  // Pagination State (Simple implementation)
  const [page, setPage] = useState(1);
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [totalPages, setTotalPages] = useState(1);

  // Dialog State
  const [isUserDialogOpen, setIsUserDialogOpen] = useState(false);
  const [isResetDialogOpen, setIsResetDialogOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);

  // ─── Data Fetching ──────────────────────────────────────────────────────────

  const fetchUsers = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await userApi.getUsers({
        page,
        limit: 10,
        search: searchTerm || undefined,
        role: roleFilter,
        isActive: statusFilter,
      });
      setUsers(data.data);
      setTotalPages(data.totalPages);
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Failed to fetch users');
    } finally {
      setIsLoading(false);
    }
  }, [page, searchTerm, roleFilter, statusFilter]);

  // Debounce search
  useEffect(() => {
    const handler = setTimeout(() => {
      fetchUsers();
    }, 300);
    return () => clearTimeout(handler);
  }, [fetchUsers]);

  // ─── Handlers ───────────────────────────────────────────────────────────────

  const handleAddUserClick = () => {
    setSelectedUser(null);
    setIsUserDialogOpen(true);
  };

  const handleEditClick = (user: User) => {
    setSelectedUser(user);
    setIsUserDialogOpen(true);
  };

  const handleResetPasswordClick = (user: User) => {
    setSelectedUser(user);
    setIsResetDialogOpen(true);
  };

  const handleToggleStatus = async (user: User) => {
    try {
      await userApi.updateUser(user.id, { isActive: !user.isActive });
      fetchUsers(); // Refresh the list
    } catch (err: any) {
      alert(err?.response?.data?.message || 'Failed to update user status');
    }
  };

  const handleDelete = async (user: User) => {
    if (window.confirm(`Are you sure you want to delete ${user.firstName} ${user.lastName}?`)) {
      try {
        await userApi.deleteUser(user.id);
        fetchUsers(); // Refresh the list
      } catch (err: any) {
        alert(err?.response?.data?.message || 'Failed to delete user');
      }
    }
  };

  const handleSaveUser = async (data: Partial<User> & { password?: string }) => {
    if (selectedUser) {
      await userApi.updateUser(selectedUser.id, data);
    } else {
      await userApi.createUser(data);
    }
    fetchUsers(); // Refresh the list
  };

  const handleResetPasswordSubmit = async (newPassword: string) => {
    if (selectedUser) {
      await userApi.resetPassword(selectedUser.id, newPassword);
      // In a real app, show a toast notification here
      alert('Password reset successfully');
    }
  };

  // ─── Render ─────────────────────────────────────────────────────────────────

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700 ease-out">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <PageHeader
          title="User Management"
          description="Manage team members, roles, and access."
        />
        <Button onClick={handleAddUserClick}>
          <UserPlus className="mr-2 h-4 w-4" />
          Add User
        </Button>
      </div>

      {/* Filters Toolbar */}
      <div className="flex flex-col sm:flex-row gap-4 bg-card p-4 rounded-xl border shadow-sm">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search users..."
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setPage(1); // Reset page on search
            }}
            className="pl-9 w-full sm:max-w-md"
          />
        </div>
        
        <div className="flex items-center gap-2">
          <Select 
            value={roleFilter} 
            onValueChange={(val) => { setRoleFilter(val); setPage(1); }}
          >
            <SelectTrigger className="w-[150px]">
              <SelectValue placeholder="Role" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Roles</SelectItem>
              <SelectItem value={USER_ROLES.ADMIN}>Admin</SelectItem>
              <SelectItem value={USER_ROLES.SALES_MANAGER}>Sales Manager</SelectItem>
              <SelectItem value={USER_ROLES.SALES_AGENT}>Sales Agent</SelectItem>
            </SelectContent>
          </Select>

          <Select 
            value={statusFilter} 
            onValueChange={(val) => { setStatusFilter(val); setPage(1); }}
          >
            <SelectTrigger className="w-[150px]">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="active">Active</SelectItem>
              <SelectItem value="inactive">Inactive</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {error && (
        <div className="rounded-md bg-destructive/10 p-4 text-sm text-destructive">
          {error}
        </div>
      )}

      {/* Table Area */}
      <UserTable 
        users={users}
        isLoading={isLoading}
        onEdit={handleEditClick}
        onResetPassword={handleResetPasswordClick}
        onToggleStatus={handleToggleStatus}
        onDelete={handleDelete}
      />

      {/* Dialogs */}
      <UserDialog 
        open={isUserDialogOpen}
        onOpenChange={setIsUserDialogOpen}
        user={selectedUser}
        onSubmit={handleSaveUser}
      />

      <ResetPasswordDialog
        open={isResetDialogOpen}
        onOpenChange={setIsResetDialogOpen}
        user={selectedUser}
        onSubmit={handleResetPasswordSubmit}
      />
    </div>
  );
}
