import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Loader2, Trash2 } from 'lucide-react';

interface Props {
  open: boolean;
  title: string;
  description?: string;
  confirmLabel?: string;
  loading?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export default function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = 'Delete',
  loading = false,
  onConfirm,
  onCancel,
}: Props) {
  useEffect(() => {
    if (!open) return;
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCancel();
    };
    document.addEventListener('keydown', handleEscape);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = '';
    };
  }, [open, onCancel]);

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.15 }}
          className='fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-sm'
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) onCancel();
          }}
        >
          <motion.div
            role='alertdialog'
            aria-modal='true'
            aria-labelledby='confirm-title'
            aria-describedby='confirm-desc'
            initial={{ opacity: 0, scale: 0.95, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 8 }}
            transition={{ type: 'spring', stiffness: 380, damping: 28 }}
            className='w-full max-w-sm rounded-3xl bg-white p-6 shadow-xl'
          >
            <div className='mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-500'>
              <Trash2 size={22} />
            </div>
            <h2 id='confirm-title' className='text-center text-lg font-bold text-slate-900'>
              {title}
            </h2>
            {description && (
              <p id='confirm-desc' className='mt-1 text-center text-sm text-slate-500'>
                {description}
              </p>
            )}
            <div className='mt-6 flex gap-3'>
              <button
                type='button'
                onClick={onCancel}
                autoFocus
                className='flex-1 cursor-pointer rounded-xl border border-slate-200 py-2.5 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-50'
              >
                Cancel
              </button>
              <button
                type='button'
                onClick={onConfirm}
                disabled={loading}
                className='flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl bg-red-500 py-2.5 text-sm font-medium text-white transition-colors hover:bg-red-600 disabled:cursor-not-allowed disabled:opacity-60'
              >
                {loading && <Loader2 size={16} className='animate-spin' />}
                {confirmLabel}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
