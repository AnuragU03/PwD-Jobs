
'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Briefcase, Building2, User, Bot, LayoutDashboard, LogIn, LogOut, UserPlus } from 'lucide-react';
import { Button } from '@/components/ui/button';

export function Header() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userType, setUserType] = useState<string | null>(null);
  const router = useRouter();

  useEffect(() => {
    // This effect runs on the client after hydration
    const loggedIn = sessionStorage.getItem('isLoggedIn') === 'true';
    const type = sessionStorage.getItem('user_type');
    setIsLoggedIn(loggedIn);
    setUserType(type);

    // Optional: Add a storage event listener to sync across tabs
    const handleStorageChange = () => {
        const loggedIn = sessionStorage.getItem('isLoggedIn') === 'true';
        const type = sessionStorage.getItem('user_type');
        setIsLoggedIn(loggedIn);
        setUserType(type);
    };

    window.addEventListener('storage', handleStorageChange);
    return () => {
        window.removeEventListener('storage', handleStorageChange);
    };
  }, []);

  const handleLogout = () => {
    sessionStorage.removeItem('isLoggedIn');
    sessionStorage.removeItem('user_type');
    sessionStorage.removeItem('userProfile');
    sessionStorage.removeItem('employerProfile');
    setIsLoggedIn(false);
    setUserType(null);
    router.push('/');
    // We need to manually trigger a re-render or state update for other components
    // A simple way is to reload the page or use a more robust state management
    window.dispatchEvent(new Event('storage'));
  };

  return (
    <header className="bg-card/80 backdrop-blur-sm border-b sticky top-0 z-40">
      <div className="container mx-auto flex h-16 items-center justify-between px-4 md:px-6">
        <Link href="/" className="flex items-center gap-2">
          <Bot className="h-7 w-7 text-primary" />
          <span className="font-headline text-2xl font-bold text-primary">
            AccessMatch AI
          </span>
        </Link>
        <nav className="flex items-center gap-2 md:gap-4">
          {isLoggedIn ? (
            <>
              {userType === 'candidate' && (
                <Link href="/candidate/dashboard" className="flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
                  <LayoutDashboard className="w-5 h-5" />
                  <span className="hidden md:inline">Dashboard</span>
                </Link>
              )}
              {userType === 'employer' && (
                <Link href="/employer/dashboard" className="flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
                  <Building2 className="w-5 h-5" />
                  <span className="hidden md:inline">Dashboard</span>
                </Link>
              )}
              <Button variant="ghost" onClick={handleLogout} className="text-sm font-medium">
                <LogOut className="w-5 h-5" />
                <span className="hidden md:inline">Logout</span>
              </Button>
            </>
          ) : (
            <>
                <Link href="/login" passHref>
                    <Button variant="ghost" className="text-sm font-medium">
                        <LogIn className="w-5 h-5" />
                        <span className="hidden md:inline">Login</span>
                    </Button>
                </Link>
                <Link href="/login?register=true" passHref>
                    <Button className="text-sm font-medium">
                        <UserPlus className="w-5 h-5" />
                        <span className="hidden md:inline">Register</span>
                    </Button>
                </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
