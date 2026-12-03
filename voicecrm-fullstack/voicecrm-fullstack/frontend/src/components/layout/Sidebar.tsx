import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  BarChart3,
  Bot,
  CalendarClock,
  ChevronsLeft,
  LayoutDashboard,
  Megaphone,
  Phone,
  Plug,
  Settings,
  Users,
  X,
} from 'lucide-react';
import { cn } from '@/utils/cn';
import { Waveform } from '@/components/domain/Waveform';

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/customers', label: 'Customers', icon: Users },
  { to: '/agents', label: 'AI Agents', icon: Bot },
  { to: '/campaigns', label: 'Campaigns', icon: Megaphone },
  { to: '/calls', label: 'Calls', icon: Phone },
  { to: '/follow-ups', label: 'Follow-ups', icon: CalendarClock },
  { to: '/analytics', label: 'Analytics', icon: BarChart3 },
  { to: '/crm-integrations', label: 'CRM Integrations', icon: Plug },
  { to: '/settings', label: 'Settings', icon: Settings },
];

interface SidebarProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export function Sidebar({ collapsed, onToggleCollapse, mobileOpen, onCloseMobile }: SidebarProps) {
  const content = (
    <div className="flex h-full flex-col">
      <div className={cn('flex items-center gap-2.5 px-4 py-5', collapsed && 'justify-center px-2')}>
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-signal-600">
          <Waveform active color="bg-white" height={14} className="scale-90" />
        </div>
        {!collapsed && (
          <span className="font-display text-[15px] font-semibold tracking-tight text-ink-900">
            VoiceCRM <span className="text-signal-600">AI</span>
          </span>
        )}
        <button onClick={onCloseMobile} className="ml-auto rounded-md p-1 text-ink-400 hover:bg-ink-100 lg:hidden">
          <X className="h-4 w-4" />
        </button>
      </div>

      <nav className="flex-1 space-y-0.5 overflow-y-auto px-2.5 py-2 scrollbar-thin">
        {NAV_ITEMS.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            onClick={onCloseMobile}
            className={({ isActive }) =>
              cn(
                'flex items-center gap-3 rounded-lg px-2.5 py-2 text-sm font-medium transition-colors',
                collapsed && 'justify-center px-0',
                isActive ? 'bg-signal-50 text-signal-700' : 'text-ink-500 hover:bg-ink-100 hover:text-ink-800'
              )
            }
            title={collapsed ? item.label : undefined}
          >
            <item.icon className="h-[18px] w-[18px] shrink-0" />
            {!collapsed && <span>{item.label}</span>}
          </NavLink>
        ))}
      </nav>

      <button
        onClick={onToggleCollapse}
        className={cn(
          'mx-2.5 mb-3 hidden items-center gap-2 rounded-lg px-2.5 py-2 text-xs font-medium text-ink-400 hover:bg-ink-100 hover:text-ink-700 lg:flex',
          collapsed && 'justify-center px-0'
        )}
      >
        <ChevronsLeft className={cn('h-4 w-4 transition-transform', collapsed && 'rotate-180')} />
        {!collapsed && 'Collapse'}
      </button>
    </div>
  );

  return (
    <>
      {/* Desktop sidebar */}
      <aside
        className={cn(
          'hidden shrink-0 border-r border-ink-100 bg-white transition-[width] duration-200 lg:block',
          collapsed ? 'w-[68px]' : 'w-64'
        )}
      >
        {content}
      </aside>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-ink-950/40" onClick={onCloseMobile} />
          <aside className="absolute inset-y-0 left-0 w-72 bg-white shadow-popover">{content}</aside>
        </div>
      )}
    </>
  );
}
