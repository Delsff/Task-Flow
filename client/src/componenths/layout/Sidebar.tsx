import { LayoutDashboard, Calendar, CheckSquare, Settings, LogOut, X } from 'lucide-react';

export type Tab = 'dashboard' | 'today' | 'completed' | 'settings';

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'today', label: "Today's Tasks", icon: Calendar },
  { id: 'completed', label: 'Completed', icon: CheckSquare },
  { id: 'settings', label: 'Settings', icon: Settings },
] as const;

interface Props {
  activeTab: Tab;
  open: boolean;
  onClose: () => void;
  onChange: (tab: Tab) => void;
  onLogout: () => void;
}

function SidebarContent({ activeTab, onChange, onLogout, onClose }: Omit<Props, 'open'>) {
  return (
    <>
      <div>
        <div className='mb-10 flex items-center justify-between'>
          <div className='flex items-center gap-3'>
            <div className='rounded-xl bg-indigo-600 p-2 text-white'>
              <CheckSquare size={24} />
            </div>
            <span className='text-xl font-bold text-slate-900'>TaskFlow</span>
          </div>
          <button
            onClick={onClose}
            aria-label='Close menu'
            className='cursor-pointer p-2 text-slate-400 hover:text-slate-600 md:hidden'
          >
            <X size={24} />
          </button>
        </div>
        <nav className='space-y-2'>
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => onChange(id)}
              aria-current={activeTab === id ? 'page' : undefined}
              className={`flex w-full cursor-pointer items-center gap-3 rounded-xl px-4 py-3 font-semibold transition-colors ${
                activeTab === id
                  ? 'bg-indigo-50 text-indigo-600'
                  : 'text-slate-500 hover:bg-slate-50'
              }`}
            >
              <Icon size={20} />
              {label}
            </button>
          ))}
        </nav>
      </div>
      <button
        onClick={onLogout}
        className='flex cursor-pointer items-center gap-3 px-4 font-medium text-slate-400 transition-colors hover:text-red-500'
      >
        <LogOut size={20} />
        Sign Out
      </button>
    </>
  );
}

export default function SideBar(props: Props) {
  const { open, onClose } = props;
  const content = <SidebarContent {...props} />;
  return (
    <>
      <aside className='hidden w-64 shrink-0 flex-col justify-between border-r border-slate-200 bg-white p-6 md:flex'>
        {content}
      </aside>
      {open && (
        <div
          onClick={onClose}
          className='fixed inset-0 z-40 bg-slate-900/40 backdrop-blur-sm md:hidden'
        />
      )}
      <aside
        className={`fixed bottom-0 left-0 top-0 z-50 flex w-72 flex-col justify-between border-r border-slate-200 bg-white p-6 transition-transform duration-300 md:hidden ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {content}
      </aside>
    </>
  );
}
