import { NavLink } from 'react-router-dom';
import {
  Shield,
  LayoutDashboard,
  Search,
  History,
  BookOpen,
  Trophy,
  Users,
  Globe,
  FileText,
  ClipboardList,
  GraduationCap,
  ChevronLeft,
} from 'lucide-react';
import { useAuthStore } from '@/stores/authStore';
import { useUiStore } from '@/stores/uiStore';
import { cn } from '@/lib/utils';

const userLinks = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/analyze', icon: Search, label: 'Analyze URL' },
  { to: '/history', icon: History, label: 'History' },
  { to: '/quizzes', icon: BookOpen, label: 'Quizzes' },
  { to: '/leaderboard', icon: Trophy, label: 'Leaderboard' },
];

const adminLinks = [
  { to: '/admin', icon: LayoutDashboard, label: 'Admin Dashboard' },
  { to: '/admin/users', icon: Users, label: 'Users' },
  { to: '/admin/submissions', icon: ClipboardList, label: 'Submissions' },
  { to: '/admin/domains', icon: Globe, label: 'Domain Lists' },
  { to: '/admin/materials', icon: FileText, label: 'Training Materials' },
  { to: '/admin/quizzes', icon: GraduationCap, label: 'Quiz Management' },
  { to: '/admin/audit', icon: ClipboardList, label: 'Audit Log' },
];

export function Sidebar() {
  const user = useAuthStore((s) => s.user);
  const { sidebarOpen, setSidebarOpen } = useUiStore();
  const isAdmin = user?.role === 'ADMIN';

  const links = isAdmin ? [...userLinks, { divider: true } as any, ...adminLinks] : userLinks;

  return (
    <>
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-40 bg-black/50 lg:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r bg-card transition-transform duration-200 lg:static lg:translate-x-0',
          sidebarOpen ? 'translate-x-0' : '-translate-x-full',
        )}
      >
        {/* Logo */}
        <div className="flex h-16 items-center gap-2 border-b px-4">
          <Shield className="h-7 w-7 text-primary" />
          <span className="text-lg font-bold">PhishGuard</span>
          <button
            className="ml-auto rounded-sm p-1 hover:bg-accent lg:hidden"
            onClick={() => setSidebarOpen(false)}
            type="button"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
        </div>

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto px-3 py-4">
          <ul className="space-y-1">
            {links.map((link, i) => {
              if (link.divider) {
                return (
                  <li key={`div-${i}`} className="my-3">
                    <div className="border-t" />
                    <p className="mt-3 px-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      Administration
                    </p>
                  </li>
                );
              }
              const Icon = link.icon;
              return (
                <li key={link.to}>
                  <NavLink
                    to={link.to}
                    end={link.to === '/admin'}
                    className={({ isActive }) =>
                      cn(
                        'flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors',
                        isActive
                          ? 'bg-primary/10 text-primary'
                          : 'text-muted-foreground hover:bg-accent hover:text-foreground',
                      )
                    }
                    onClick={() => {
                      if (window.innerWidth < 1024) setSidebarOpen(false);
                    }}
                  >
                    <Icon className="h-4 w-4" />
                    {link.label}
                  </NavLink>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Footer */}
        <div className="border-t p-4">
          <p className="truncate text-xs text-muted-foreground">{user?.email}</p>
        </div>
      </aside>
    </>
  );
}
