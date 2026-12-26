import { RotateCcw, X } from 'lucide-react';

interface ResetConfirmModalProps {
  open: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

/**
 * نافذة تأكيد أنيقة لإعادة ضبط المغامرة دون استخدام window.confirm
 */
export function ResetConfirmModal({
  open,
  onCancel,
  onConfirm,
}: ResetConfirmModalProps) {
  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="reset-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1B2A38]/55 backdrop-blur-xs"
    >
      <div className="w-full max-w-md bg-white border border-[#E4DFD3] rounded-2xl p-6 space-y-5 shadow-xl animate-pop-celebrate">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="w-10 h-10 rounded-xl bg-[#FEF2F2] text-[#DC2626] flex items-center justify-center shrink-0">
              <RotateCcw className="w-5 h-5" aria-hidden="true" />
            </span>
            <div>
              <h2
                id="reset-modal-title"
                className="font-display font-extrabold text-lg text-[#1B2A38]"
              >
                بدء مغامرة جديدة؟
              </h2>
              <p className="text-xs text-[#526273] mt-0.5">
                سيتم مسح التقدم والنجوم المحفوظة والعودة لشاشة الإعداد.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onCancel}
            aria-label="إغلاق"
            className="w-9 h-9 rounded-lg flex items-center justify-center text-[#526273] hover:bg-[#F3EFE4] transition-colors"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="flex flex-col-reverse sm:flex-row items-center justify-end gap-2.5 pt-2">
          <button
            type="button"
            onClick={onCancel}
            className="w-full sm:w-auto min-h-[42px] px-5 py-2 rounded-xl border border-[#E4DFD3] bg-[#FCFBF7] text-sm font-bold text-[#1B2A38] hover:bg-[#F3EFE4] transition-colors whitespace-nowrap"
          >
            إلغاء والبقاء في الرحلة
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="w-full sm:w-auto min-h-[42px] px-5 py-2 rounded-xl bg-[#DC2626] text-white text-sm font-bold hover:bg-[#B91C1C] transition-colors whitespace-nowrap"
          >
            نعم، ابدأ من جديد
          </button>
        </div>
      </div>
    </div>
  );
}
