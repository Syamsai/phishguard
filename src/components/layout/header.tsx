import { Menu, Sun, Moon, LogOut, User } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '@/stores/authStore';
import { useUiStore } from '@/stores/uiStore';
import { Button } from '@/components/ui/button';

export function Header() {
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);
  const { theme, toggleTheme, setSidebarOpen, sidebarOpen } = useUiStore();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-4 border-b bg-background/95 px-4 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <Button
        variant="ghost"
        size="icon"
        className="lg:hidden"
        onClick={() => setSidebarOpen(!sidebarOpen)}
      >
        <Menu className="h-5 w-5" />
      </Button>

      <div className="flex-1" />

      <Button variant="ghost" size="icon" onClick={toggleTheme} title="Toggle theme">
        {theme === 'dark' ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
      </Button>

      <div className="flex items-center gap-2 rounded-md border px-3 py-1.5">
        <User className="h-4 w-4 text-muted-foreground" />
        <span className="hidden text-sm font-medium sm:inline">{user?.name}</span>
        <span className="text-xs text-muted-foreground capitalize">({user?.role?.toLowerCase()})</span>
      </div>

      <Button variant="ghost" size="icon" onClick={handleLogout} title="Sign out">
        <LogOut className="h-5 w-5" />
      </Button>
    </header>
  );
}
