import React from 'react';
import { AlertTriangle } from 'lucide-react';
import Modal from './Modal';

export default function ConfirmDialog({
  isOpen,
  onClose,
  onConfirm,
  title = 'Confirm Action',
  message,
  detail,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  variant = 'danger',
  loading = false,
}) {
  const buttonStyle =
    variant === 'danger'
      ? 'bg-rose-600 hover:bg-rose-700 text-white shadow-sm'
      : variant === 'warning'
      ? 'bg-amber-600 hover:bg-amber-700 text-white shadow-sm'
      : 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm';

  const iconBg =
    variant === 'danger'
      ? 'bg-rose-50 text-rose-600'
      : variant === 'warning'
      ? 'bg-amber-50 text-amber-600'
      : 'bg-indigo-50 text-indigo-600';

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={title}
      maxWidth="max-w-md"
      footer={
        <>
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors disabled:opacity-50"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={loading}
            className={`px-4 py-2 text-sm font-semibold rounded-lg transition-colors disabled:opacity-50 ${buttonStyle}`}
          >
            {loading ? 'Processing...' : confirmLabel}
          </button>
        </>
      }
    >
      <div className="flex items-start gap-3.5">
        <div className={`p-2.5 rounded-xl shrink-0 ${iconBg}`}>
          <AlertTriangle className="h-5 w-5" />
        </div>
        <div className="space-y-2 text-sm text-slate-600">
          <p className="text-slate-800 font-medium leading-relaxed">{message}</p>
          {detail && (
            <p className="text-xs text-slate-500 bg-slate-50 border border-slate-200/70 rounded-lg p-2.5 leading-relaxed">
              {detail}
            </p>
          )}
        </div>
      </div>
    </Modal>
  );
}
