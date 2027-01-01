import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { cn, getInitials } from '@/lib/utils';

interface UserAvatarProps {
  name: string;
  src?: string;
  className?: string;
}

/** A picture, or the initials. Hidden from screen readers, because the name is always beside it. */
export function UserAvatar({ name, src, className }: UserAvatarProps) {
  return (
    <Avatar aria-hidden="true" className={cn('size-8', className)}>
      {src && <AvatarImage src={src} alt="" />}
      <AvatarFallback className="bg-primary/10 text-primary text-xs font-medium">
        {getInitials(name)}
      </AvatarFallback>
    </Avatar>
  );
}
