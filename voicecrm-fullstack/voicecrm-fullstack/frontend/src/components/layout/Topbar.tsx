import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, LogOut, Menu, Search, Settings as SettingsIcon, User as UserIcon } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useDebounce } from '@/hooks/useDebounce';
import { useClickOutside } from '@/hooks/useClickOutside';
import { Avatar } from '@/components/ui/primitives';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { formatRelativeTime } from '@/utils/format';
import * as notificationService from '@/services/notificationService';
import * as searchService from '@/services/searchService';
import type { AppNotification } from '@/types';
import type { SearchResult } from '@/services/searchService';

export function Topbar({ onOpenMobileNav }: { onOpenMobileNav: () => void }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [query, setQuery] = useState('');
  const debouncedQuery = useDebounce(query, 250);
  const [results, setResults] = useState<SearchResult[]>([]);
  const [searchOpen, setSearchOpen] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);
  useClickOutside(searchRef, () => setSearchOpen(false), searchOpen);

  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [notifOpen, setNotifOpen] = useState(false);
  const notifRef = useRef<HTMLDivElement>(null);
  useClickOutside(notifRef, () => setNotifOpen(false), notifOpen);

  const [profileOpen, setProfileOpen] = useState(false);
  const profileRef = useRef<HTMLDivElement>(null);
  useClickOutside(profileRef, () => setProfileOpen(false), profileOpen);

  useEffect(() => {
    notificationService.listNotifications().then(setNotifications);
  }, []);

  useEffect(() => {
    if (!debouncedQuery) {
      setResults([]);
      return;
    }
    searchService.globalSearch(debouncedQuery).then(setResults);
  }, [debouncedQuery]);

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <header className="sticky top-0 z-30 flex items-center gap-3 border-b border-ink-100 bg-white/90 px-4 py-3 backdrop-blur">
      <button onClick={onOpenMobileNav} className="rounded-md p-1.5 text-ink-500 hover:bg-ink-100 lg:hidden">
        <Menu className="h-5 w-5" />
      </button>

      {/* Global search */}
      <div ref={searchRef} className="relative flex-1 max-w-md">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
        <input
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setSearchOpen(true);
          }}
          onFocus={() => setSearchOpen(true)}
          placeholder="Search customers, calls, campaigns, agents…"
          className="w-full rounded-lg border border-ink-200 bg-ink-50/60 py-2 pl-9 pr-3 text-sm text-ink-800 placeholder:text-ink-400 focus:border-signal-400 focus:bg-white"
        />
        {searchOpen && query && (
          <div className="absolute left-0 right-0 z-30 mt-1.5 max-h-80 overflow-y-auto rounded-xl border border-ink-100 bg-white p-1.5 shadow-popover scrollbar-thin">
            {results.length === 0 ? (
              <p className="px-3 py-6 text-center text-sm text-ink-400">No results for "{query}"</p>
            ) : (
              results.map((r) => (
                <button
                  key={`${r.type}-${r.id}`}
                  onClick={() => {
                    navigate(r.href);
                    setSearchOpen(false);
                    setQuery('');
                  }}
                  className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left hover:bg-ink-50"
                >
                  <div>
                    <p className="text-sm font-medium text-ink-800">{r.title}</p>
                    <p className="text-xs text-ink-400">{r.subtitle}</p>
                  </div>
                  <span className="rounded-full bg-ink-100 px-2 py-0.5 text-[10px] font-medium text-ink-500">{r.type}</span>
                </button>
              ))
            )}
          </div>
        )}
      </div>

      <div className="ml-auto flex items-center gap-1.5">
        {/* Notifications */}
        <div ref={notifRef} className="relative">
          <button
            onClick={() => setNotifOpen((o) => !o)}
            className="relative rounded-lg p-2 text-ink-500 hover:bg-ink-100"
            aria-label="Notifications"
          >
            <Bell className="h-[18px] w-[18px]" />
            {unreadCount > 0 && (
              <span className="absolute right-1.5 top-1.5 flex h-2 w-2 rounded-full bg-danger-500" />
            )}
          </button>
          {notifOpen && (
            <div className="absolute right-0 z-30 mt-2 w-80 rounded-xl border border-ink-100 bg-white shadow-popover">
              <div className="flex items-center justify-between border-b border-ink-100 px-4 py-3">
                <p className="font-display text-sm font-semibold text-ink-800">Notifications</p>
                <button
                  onClick={() => notificationService.markAllNotificationsRead().then(() => setNotifications((n) => n.map((x) => ({ ...x, read: true }))))}
                  className="text-xs font-medium text-signal-600 hover:underline"
                >
                  Mark all read
                </button>
              </div>
              <div className="max-h-80 overflow-y-auto scrollbar-thin">
                {notifications.map((n) => (
                  <div key={n.id} className="flex gap-2.5 border-b border-ink-50 px-4 py-3 last:border-0">
                    <span className={`mt-1 h-1.5 w-1.5 shrink-0 rounded-full ${n.read ? 'bg-transparent' : 'bg-signal-500'}`} />
                    <div>
                      <p className="text-sm font-medium text-ink-800">{n.title}</p>
                      <p className="text-xs text-ink-500">{n.description}</p>
                      <p className="mt-1 text-[11px] text-ink-400">{formatRelativeTime(n.createdAt)}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Profile */}
        <div ref={profileRef} className="relative">
          <button onClick={() => setProfileOpen((o) => !o)} className="flex items-center gap-2 rounded-lg p-1 pr-2 hover:bg-ink-100">
            <Avatar name={user?.fullName ?? 'User'} size={30} />
            <span className="hidden text-sm font-medium text-ink-700 md:block">{user?.fullName?.split(' ')[0]}</span>
          </button>
          {profileOpen && (
            <div className="absolute right-0 z-30 mt-2 w-56 rounded-xl border border-ink-100 bg-white p-1.5 shadow-popover">
              <div className="border-b border-ink-50 px-3 py-2.5">
                <p className="text-sm font-medium text-ink-800">{user?.fullName}</p>
                <p className="truncate text-xs text-ink-400">{user?.email}</p>
                <StatusBadge status="Active" className="mt-1.5" />
              </div>
              <button
                onClick={() => {
                  navigate('/settings');
                  setProfileOpen(false);
                }}
                className="mt-1 flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm text-ink-600 hover:bg-ink-50"
              >
                <UserIcon className="h-4 w-4" /> Profile settings
              </button>
              <button
                onClick={() => {
                  navigate('/settings');
                  setProfileOpen(false);
                }}
                className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm text-ink-600 hover:bg-ink-50"
              >
                <SettingsIcon className="h-4 w-4" /> Company settings
              </button>
              <button
                onClick={() => {
                  logout();
                  navigate('/login');
                }}
                className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm text-danger-600 hover:bg-danger-50"
              >
                <LogOut className="h-4 w-4" /> Log out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
