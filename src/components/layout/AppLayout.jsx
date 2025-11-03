import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { Briefcase, Users, ClipboardList, LayoutDashboard, LogOut, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/AuthContext';
import { cn } from '@/lib/utils';
import { useState, useEffect } from 'react';
import { GlobalSearch } from '@/components/GlobalSearch'; // ADD THIS

function getNavigation(user) {
  if (user?.role === 'hr') {
    return [
      { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
      { name: 'Jobs', href: '/jobs', icon: Briefcase },
      { name: 'Candidates', href: '/candidates', icon: Users },
      { name: 'Assessments', href: '/assessments', icon: ClipboardList },
    ];
  }
  return [
    { name: 'Jobs', href: '/careers', icon: Briefcase },
  ];
}

export function AppLayout() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false); // ADD THIS

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  const navigation = getNavigation(user);

  // ADD THIS: Keyboard shortcut handler
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <>
      <div className="min-h-screen bg-muted/30">
        {/* Header */}
        <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
          <div className="container flex h-16 items-center justify-between px-4">
            <div className="flex items-center gap-2 min-w-0">
              <div className="h-9 w-9 rounded-md bg-primary/10 text-primary flex items-center justify-center shrink-0">
                <Briefcase className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <h1 className="text-base sm:text-xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent truncate">
                  TalentFlow
                </h1>
                <p className="text-[10px] sm:text-xs text-muted-foreground truncate">Hiring Platform</p>
              </div>
            </div>

            <div className="flex items-center gap-2 sm:gap-4">
              {/* ADD THIS: Global Search Button */}
              {user?.role === 'hr' && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setSearchOpen(true)}
                  className="relative hidden md:flex items-center gap-2 w-[240px] justify-start"
                >
                  <Search className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm text-muted-foreground">Search...</span>
                  <kbd className="pointer-events-none absolute right-2 hidden h-5 select-none items-center gap-1 rounded border bg-muted px-1.5 font-mono text-[10px] font-medium opacity-100 sm:flex">
                    <span className="text-xs">ctrl+</span>K
                  </kbd>
                </Button>
              )}
              
              <nav className="hidden lg:flex gap-1">
                {navigation.map((item) => (
                  <NavLink
                    key={item.name}
                    to={item.href}
                    end={item.href === '/dashboard'}
                    className={({ isActive }) =>
                      cn(
                        'flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors',
                        isActive
                          ? 'bg-primary text-primary-foreground'
                          : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                      )
                    }
                  >
                    <item.icon className="h-4 w-4" />
                    {item.name}
                  </NavLink>
                ))}
              </nav>
              
              <div className="hidden md:flex items-center gap-2 border-l pl-4">
                {user ? (
                  <>
                    <span className="text-sm text-muted-foreground">{user.email}</span>
                    <Button variant="ghost" size="sm" onClick={handleLogout}>
                      <LogOut className="h-4 w-4" />
                    </Button>
                  </>
                ) : (
                  <span className="inline-block h-9 w-24" aria-hidden="true"></span>
                )}
              </div>
              
              <Button variant="outline" size="sm" className="md:hidden" onClick={() => setMobileOpen(v => !v)} aria-label="Toggle menu">
                ☰
              </Button>
            </div>
          </div>
          {/* Mobile menu code stays the same */}
          {mobileOpen && (
            <div className="md:hidden border-t bg-background">
              <div className="container px-4 py-2 flex flex-col gap-2">
                <nav className="flex flex-col">
                  {navigation.map((item) => (
                    <NavLink
                      key={item.name}
                      to={item.href}
                      onClick={() => setMobileOpen(false)}
                      className={({ isActive }) =>
                        cn(
                          'flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium',
                          isActive ? 'bg-muted text-foreground' : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                        )
                      }
                    >
                      <item.icon className="h-4 w-4" />
                      {item.name}
                    </NavLink>
                  ))}
                </nav>
                {user ? (
                  <div className="flex items-center justify-between pt-2 border-t">
                    <span className="text-sm text-muted-foreground truncate">{user.email}</span>
                    <Button variant="ghost" size="sm" onClick={handleLogout}>
                      <LogOut className="h-4 w-4" />
                    </Button>
                  </div>
                ) : null}
              </div>
            </div>
          )}
        </header>

        {/* Main Content */}
        <main className="container py-8 px-4">
          <Outlet />
        </main>
      </div>

      {/* ADD THIS: Global Search Modal */}
      <GlobalSearch open={searchOpen} onOpenChange={setSearchOpen} />
    </>
  );
}