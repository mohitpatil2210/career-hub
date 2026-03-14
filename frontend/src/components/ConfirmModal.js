import React from "react";
import { AlertCircle, X, CheckCircle2 } from "lucide-react";

export default function ConfirmModal({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  confirmText = "Confirm",
  cancelText = "Cancel",
  type = "danger", // danger, warning, info
}) {
  if (!isOpen) return null;

  const typeConfig = {
    danger: {
      icon: <AlertCircle className="text-rose-500" size={24} />,
      btn: "bg-rose-500 hover:bg-rose-600 shadow-rose-500/20",
      bg: "bg-rose-50",
    },
    warning: {
      icon: <AlertCircle className="text-amber-500" size={24} />,
      btn: "bg-amber-500 hover:bg-amber-600 shadow-amber-500/20",
      bg: "bg-amber-50",
    },
    info: {
      icon: <AlertCircle className="text-blue-500" size={24} />,
      btn: "bg-blue-600 hover:bg-blue-700 shadow-blue-500/20",
      bg: "bg-blue-50",
    },
    success: {
      icon: <CheckCircle2 className="text-emerald-500" size={24} />,
      btn: "bg-emerald-600 hover:bg-emerald-700 shadow-emerald-500/20",
      bg: "bg-emerald-50",
    },
  };

  const config = typeConfig[type] || typeConfig.info;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div
        className="bg-white w-full max-w-md rounded-3xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative p-8">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition-all"
          >
            <X size={20} />
          </button>

          <div className="flex flex-col items-center text-center">
            <div
              className={`w-16 h-16 ${config.bg} rounded-2xl flex items-center justify-center mb-6 shadow-inner`}
            >
              {config.icon}
            </div>

            <h3 className="text-xl font-black text-slate-800 mb-2">{title}</h3>
            <p className="text-slate-500 text-sm font-medium leading-relaxed mb-8">
              {message}
            </p>

            <div className="flex w-full gap-3">
              <button
                onClick={onClose}
                className="flex-1 py-3.5 bg-slate-100 hover:bg-slate-200 text-slate-600 font-black text-xs uppercase tracking-widest rounded-2xl transition-all"
              >
                {cancelText}
              </button>
              <button
                onClick={() => {
                  onConfirm();
                  onClose();
                }}
                className={`flex-1 py-3.5 ${config.btn} text-white font-black text-xs uppercase tracking-widest rounded-2xl shadow-lg transition-all transform active:scale-95`}
              >
                {confirmText}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
