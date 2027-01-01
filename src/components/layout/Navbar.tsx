import { useState } from 'react';
import { Menu, Moon, PanelLeft, Sun } from 'lucide-react';
import { useLocation } from 'react-router';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { IS_DEMO } from '@/config/constants';
import { isActivePath, NAVIGATION } from '@/config/navigation';
import { useTheme } from '@/hooks/useTheme';
import { ActivityMenu } from './ActivityMenu';
import { NavList } from './NavList';
import { Brand } from './Sidebar';
import { UserMenu } from './UserMenu';

function MobileMenu() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <Sheet open={isOpen} onOpenChange={setIsOpen}>
      <SheetTrigger
        aria-label="Open the menu"
        render={<Button variant="ghost" size="icon-lg" className="-ml-2 lg:hidden" />}
      >
        <Menu />
      </SheetTrigger>
      <SheetContent side="left" className="w-72 gap-0">
        <SheetTitle className="sr-only">Menu</SheetTitle>
        <div className="flex h-15 shrink-0 items-center border-b px-4">
          <Brand />
        </div>
        <NavList onNavigate={() => setIsOpen(false)} />
      </SheetContent>
    </Sheet>
  );
}

function Breadcrumb() {
  const { pathname } = useLocation();

  for (const group of NAVIGATION) {
    const item = group.items.find(({ path }) => isActivePath(path, pathname));
    if (item) {
      return (
        <p className="text-muted-foreground truncate text-sm">
          <span className="hidden sm:inline">{group.label} / </span>
          <span className="text-foreground">{item.label}</span>
        </p>
      );
    }
  }
  return null;
}

interface NavbarProps {
  isCollapsed: boolean;
  onToggleSidebar: () => void;
}

export function Navbar({ isCollapsed, onToggleSidebar }: NavbarProps) {
  const { resolvedTheme, setTheme } = useTheme();
  const isDark = resolvedTheme === 'dark';

  return (
    <header className="bg-card/90 sticky top-0 z-30 flex h-15 items-center gap-1 border-b px-4 backdrop-blur-md sm:gap-2 sm:px-6">
      <MobileMenu />
      <Button
        variant="ghost"
        size="icon-lg"
        className="text-muted-foreground -ml-2 hidden lg:inline-flex"
        aria-label={isCollapsed ? 'Make the menu wider' : 'Make the menu smaller'}
        onClick={onToggleSidebar}
      >
        <PanelLeft />
      </Button>
      <Breadcrumb />

      <div className="ml-auto flex items-center sm:gap-1">
        {IS_DEMO && (
          <Badge variant="secondary" className="mr-1 font-normal">
            Sample data
          </Badge>
        )}
        <Button
          variant="ghost"
          size="icon-lg"
          aria-label={isDark ? 'Use the light theme' : 'Use the dark theme'}
          onClick={() => setTheme(isDark ? 'light' : 'dark')}
        >
          {isDark ? <Sun /> : <Moon />}
        </Button>
        <ActivityMenu />
        <UserMenu />
      </div>
    </header>
  );
}
