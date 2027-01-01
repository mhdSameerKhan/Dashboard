import { LogOut, Settings } from 'lucide-react';
import { useNavigate } from 'react-router';
import { UserAvatar } from '@/components/shared/UserAvatar';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { ROUTES } from '@/config/constants';
import { useAuth } from '@/hooks/useAuth';
import { usePermissions } from '@/hooks/usePermissions';
import { fullName, getInitials } from '@/lib/utils';

export function UserMenu() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { roleLabel, can } = usePermissions();
  if (!user) return null;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={`Your account, ${getInitials(fullName(user))}`}
        render={<Button variant="ghost" size="icon-lg" className="ml-1 rounded-full" />}
      >
        <UserAvatar name={fullName(user)} src={user.avatarUrl} />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-60">
        <DropdownMenuGroup>
          <DropdownMenuLabel className="px-2 py-1.5">
            <span className="text-foreground block truncate text-sm">{fullName(user)}</span>
            <span className="mt-0.5 block truncate font-normal">{user.email}</span>
            <span className="mt-0.5 block font-normal">{roleLabel}</span>
          </DropdownMenuLabel>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        {can('settings:view') && (
          <DropdownMenuItem onClick={() => navigate(ROUTES.SETTINGS)}>
            <Settings /> Settings
          </DropdownMenuItem>
        )}
        <DropdownMenuItem onClick={logout}>
          <LogOut /> Sign out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
