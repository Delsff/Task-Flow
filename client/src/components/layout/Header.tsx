import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useAnimationControls, useReducedMotion } from 'framer-motion';
import { Bell, BellOff, Menu, Search } from 'lucide-react';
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
  const bellControls = useAnimationControls();
  const prevCount = useRef(notifications.length);
  const reduceMotion = useReducedMotion();
  const count = notifications.length;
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
  useEffect(() => {
    if (!reduceMotion && count > prevCount.current) {
      bellControls.start({
        rotate: [0, -18, 16, -12, 8, -4, 0],
        transition: { duration: 0.7, ease: 'easeInOut' },
      });
    }
    prevCount.current = count;
  }, [count, reduceMotion, bellControls]);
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
          className='w-full rounded-xl border border-slate-200 bg-white py-2 pl-10 pr-4 text-sm transition-shadow focus:outline-none focus:ring-2 focus:ring-indigo-500'
        />
      </div>
      <div ref={menuRef} className='relative ml-auto'>
        <motion.button
          onClick={() => setOpen((prev) => !prev)}
          aria-label='Notifications'
          aria-expanded={open}
          aria-haspopup='true'
          whileHover={reduceMotion ? undefined : { scale: 1.06 }}
          whileTap={reduceMotion ? undefined : { scale: 0.92 }}
          transition={{ type: 'spring', stiffness: 400, damping: 20 }}
          className={`relative cursor-pointer rounded-xl border p-2 shadow-sm transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
            open
              ? 'border-indigo-200 bg-indigo-50 text-indigo-600'
              : 'border-slate-200 bg-white text-slate-500 hover:text-indigo-600'
          }`}
        >
          <motion.span animate={bellControls} className='block origin-top'>
            <Bell size={20} />
          </motion.span>
          <AnimatePresence initial={false}>
            {count > 0 && (
              <motion.span
                key={count}
                initial={{ scale: 0.4, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.4, opacity: 0 }}
                transition={{ type: 'spring', stiffness: 500, damping: 18 }}
                className='absolute -right-1.5 -top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white ring-2 ring-white'
              >
                {count > 9 ? '9+' : count}
              </motion.span>
            )}
          </AnimatePresence>
        </motion.button>
        <AnimatePresence>
          {open && (
            <motion.div
              initial={{ opacity: 0, y: -8, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.96 }}
              transition={{ type: 'spring', stiffness: 380, damping: 28 }}
              style={{ transformOrigin: 'top right' }}
              className='absolute right-0 z-50 mt-2 w-[calc(100vw-2rem)] max-w-80 rounded-2xl border border-slate-200 bg-white p-4 shadow-xl shadow-slate-200/60'
            >
              <div className='mb-3 flex items-center justify-between border-b border-slate-100 pb-2'>
                <h3 className='text-sm font-bold text-slate-800'>
                  Notifications
                  {count > 0 && (
                    <span className='ml-2 rounded-full bg-indigo-50 px-2 py-0.5 text-[11px] font-semibold text-indigo-600'>
                      {count}
                    </span>
                  )}
                </h3>
                {count > 0 && (
                  <button
                    onClick={onClearNotifications}
                    className='cursor-pointer rounded-md px-2 py-1 text-xs font-medium text-indigo-600 transition-colors hover:bg-indigo-50'
                  >
                    Clear all
                  </button>
                )}
              </div>
              {count === 0 ? (
                <motion.div
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  className='flex flex-col items-center gap-2 py-6 text-slate-400'
                >
                  <BellOff size={28} strokeWidth={1.5} />
                  <p className='text-xs'>You're all caught up</p>
                </motion.div>
              ) : (
                <ul className='max-h-60 space-y-2 overflow-y-auto pr-0.5'>
                  <AnimatePresence initial={false} mode='popLayout'>
                    {notifications.map((note, i) => (
                      <motion.li
                        key={note.id}
                        layout
                        initial={{ opacity: 0, x: 24 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -24 }}
                        transition={{
                          type: 'spring',
                          stiffness: 350,
                          damping: 28,
                          delay: Math.min(i * 0.03, 0.2),
                        }}
                        className='rounded-xl border border-slate-100 bg-slate-50 p-2.5 text-xs text-slate-600 transition-colors hover:border-indigo-100 hover:bg-indigo-50/50'
                      >
                        {note.text}
                      </motion.li>
                    ))}
                  </AnimatePresence>
                </ul>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </header>
  );
}
