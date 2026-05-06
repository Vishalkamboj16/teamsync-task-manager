import {
  Link,
  useLocation,
} from 'react-router-dom';

import {
  useState,
} from 'react';

import { motion } from 'framer-motion';

import {
  LayoutDashboard,
  FolderKanban,
  CheckSquare,
  LogOut,
  Users,
  ShieldCheck,
  UserPlus,
} from 'lucide-react';

import { cn } from '../lib/utils';

export default function Navbar({
  user,
  onLogout,
}) {
  const location =
    useLocation();

  const [loading, setLoading] =
    useState(false);

  // =====================================
  // NAV ITEMS
  // =====================================

  const navItems = [
    {
      name: 'Dashboard',
      path: '/',
      icon: LayoutDashboard,
    },

    {
      name: 'Teams',
      path: '/teams',
      icon: Users,
    },

    {
      name: 'Projects',
      path: '/projects',
      icon: FolderKanban,
    },

    {
      name: 'Tasks',
      path: '/tasks',
      icon: CheckSquare,
    },
  ];

  // ADMIN ONLY
  if (user?.isTeamAdmin) {
    navItems.push({
      name: 'Requests',
      path: '/pending-requests',
      icon: UserPlus,
    });
  }

  // =====================================
  // LOGOUT
  // =====================================

  const handleLogout =
    async () => {
      try {
        setLoading(true);

        await fetch(
          '/api/auth/logout',
          {
            method: 'POST',

            credentials:
              'include',
          }
        );

        onLogout();
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

  return (
    <aside className="w-72 bg-white/80 backdrop-blur-xl border-r border-slate-200/50 flex flex-col h-screen sticky top-0 z-40">
      {/* LOGO */}
      <div className="p-8 pb-10 flex items-center gap-3">
        <div className="relative group">
          <div className="w-10 h-10 bg-slate-900 rounded-xl flex items-center justify-center transition-transform group-hover:rotate-12 duration-300">
            <div className="w-4 h-4 bg-primary rounded-sm shadow-[0_0_15px_rgba(79,70,229,0.5)]"></div>
          </div>

          <div className="absolute -inset-1 bg-primary/20 blur-lg rounded-xl opacity-0 group-hover:opacity-100 transition-opacity"></div>
        </div>

        <div className="flex flex-col">
          <span className="font-display font-black text-xl tracking-tight text-slate-900 leading-none">
            TEAMSYNC
          </span>

          <span className="text-[10px] font-bold text-primary tracking-[0.2em] uppercase mt-1 opacity-80">
            Workspace OS
          </span>
        </div>
      </div>

      {/* NAVIGATION */}
      <nav className="flex-1 px-4 space-y-2 overflow-y-auto">
        <div className="px-4 mb-4">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
            Main Menu
          </span>
        </div>

        {navItems.map((item) => {
          const Icon = item.icon;

          const isActive =
            location.pathname ===
              item.path ||
            location.pathname.startsWith(
              item.path + '/'
            );

          return (
            <Link
              key={item.path}
              to={item.path}
              className={cn(
                'flex items-center px-4 py-3 rounded-2xl font-medium transition-all group relative overflow-hidden',
                isActive
                  ? 'bg-primary text-white shadow-lg shadow-primary/25 translate-x-1'
                  : 'text-slate-500 hover:bg-slate-100/60 hover:text-slate-900'
              )}
            >
              {/* ACTIVE BACKGROUND */}
              {isActive && (
                <motion.div
                  layoutId="activeNav"
                  className="absolute inset-0 bg-primary z-0"
                  transition={{
                    type: 'spring',
                    bounce: 0.2,
                    duration: 0.6,
                  }}
                />
              )}

              {/* ICON */}
              <Icon
                className={cn(
                  'w-5 h-5 mr-3 relative z-10 transition-transform duration-300',
                  isActive
                    ? 'text-white'
                    : 'text-slate-400 group-hover:scale-110'
                )}
              />

              {/* LABEL */}
              <span className="relative z-10 font-semibold">
                {item.name}
              </span>
            </Link>
          );
        })}
      </nav>

      {/* USER PROFILE */}
      <div className="p-6 border-t border-slate-100/50">
        <div className="p-4 bg-slate-900/5 hover:bg-slate-900/10 transition-colors rounded-3xl border border-transparent hover:border-slate-200">
          {/* TOP */}
          <div className="flex items-center">
            {/* AVATAR */}
            <div className="relative">
              <div className="w-11 h-11 rounded-2xl bg-slate-900 text-white flex items-center justify-center font-black mr-3 overflow-hidden shadow-md text-sm">
                {user?.name
                  ?.charAt(0)
                  ?.toUpperCase() ||
                  'U'}

                <div className="absolute inset-0 bg-gradient-to-br from-primary/20 to-transparent opacity-50"></div>
              </div>

              <div className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 bg-emerald-500 border-2 border-white rounded-full"></div>
            </div>

            {/* USER INFO */}
            <div className="flex flex-col min-w-0 flex-1">
              <span className="text-sm font-black text-slate-900 truncate tracking-tight">
                {user?.name ||
                  'User'}
              </span>

              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                {user?.email}
              </span>
            </div>

            {/* LOGOUT */}
            <button
              type="button"
              onClick={
                handleLogout
              }
              disabled={loading}
              className="p-2 text-slate-400 hover:text-rose-500 hover:bg-rose-50 rounded-xl transition-all"
              title="Logout"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>

          {/* ROLE BADGE */}
          <div className="mt-4 flex items-center justify-between">
            <div
              className={cn(
                'inline-flex items-center gap-2 px-3 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest',
                user?.isTeamAdmin
                  ? 'bg-primary/10 text-primary'
                  : 'bg-slate-100 text-slate-500'
              )}
            >
              {user?.isTeamAdmin ? (
                <>
                  <ShieldCheck className="w-3.5 h-3.5" />

                  TEAM ADMIN
                </>
              ) : (
                <>
                  <Users className="w-3.5 h-3.5" />

                  MEMBER
                </>
              )}
            </div>

            <span className="text-[10px] font-bold text-emerald-500 uppercase tracking-widest">
              ONLINE
            </span>
          </div>
        </div>
      </div>
    </aside>
  );
}