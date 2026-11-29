import { useEffect, useRef, useState } from 'react';
import { Bell, Menu, Search } from 'lucide-react';
import type { Notification } from '../../hooks/useNotifications';

interface Props {
  search: string;
  onSearchChange: (value: string) => void;
  notifications: Notification[];
  onClearNotifications: () => void;
  onOpenMenu: () => void;
}

export default function Header({
  search,
  onSearchChange,
  notifications,
  onClearNotifications,
  onOpenMenu,
}: Props) {
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [open]);
  return (
    <header className='mb-8 flex items-center gap-3'>
      <button
        onClick={onOpenMenu}
        aria-label='Open menu'
        className='cursor-pointer rounded-xl border border-slate-200 bg-white p-2 text-slate-600 transition-colors hover:bg-slate-50 md:hidden'
      >
        <Menu size={22} />
      </button>
      <div className='relative flex-1 sm:max-w-sm'>
        <Search
          size={18}
          className='pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400'
        />
        <input
          type='search'
          placeholder='Search tasks...'
          aria-label='Search tasks'
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          className='w-full rounded-xl border border-slate-200 bg-white py-2 pl-10 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500'
        />
      </div>
      <div ref={menuRef} className='relative ml-auto'>
        <button
          onClick={() => setOpen((prev) => !prev)}
          aria-label='Notifications'
          aria-expanded={open}
          className='relative cursor-pointer rounded-xl border border-slate-200 bg-white p-2 text-slate-500 transition-colors hover:text-indigo-600'
        >
          <Bell size={20} />
          {notifications.length > 0 && (
            <span className='absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white'>
              {notifications.length}
            </span>
          )}
        </button>
        {open && (
          <div className='absolute right-0 z-50 mt-2 w-[calc(100vw-2rem)] max-w-80 rounded-2xl border border-slate-200 bg-white p-4 shadow-xl'>
            <div className='mb-3 flex items-center justify-between border-b border-slate-100 pb-2'>
              <h3 className='text-sm font-bold text-slate-800'>Notifications</h3>
              {notifications.length > 0 && (
                <button
                  onClick={onClearNotifications}
                  className='cursor-pointer text-xs text-indigo-600 hover:underline'
                >
                  Clear
                </button>
              )}
            </div>
            {notifications.length === 0 ? (
              <p className='py-4 text-center text-xs text-slate-400'>No new notifications</p>
            ) : (
              <ul className='max-h-60 space-y-2 overflow-y-auto'>
                {notifications.map((note) => (
                  <li
                    key={note.id}
                    className='rounded-xl border border-slate-100 bg-slate-50 p-2.5 text-xs text-slate-600'
                  >
                    {note.text}
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>
    </header>
  );
}
