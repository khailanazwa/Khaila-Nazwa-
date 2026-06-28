/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { LogOut, AlertCircle } from 'lucide-react';

interface LogoutModalProps {
  isOpen: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export default function LogoutModal({ isOpen, onConfirm, onCancel }: LogoutModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl w-full max-w-sm shadow-2xl border border-slate-100 p-6 space-y-4 animate-fade-in">
        <div className="flex items-center gap-3 text-amber-600">
          <div className="p-2.5 bg-amber-50 rounded-xl">
            <LogOut className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-slate-900">Konfirmasi Keluar</h3>
            <p className="text-[10px] text-slate-400">Sistem Keamanan Dinas Sosial</p>
          </div>
        </div>

        <p className="text-xs text-slate-600 leading-relaxed">
          Apakah anda yakin ingin keluar?
        </p>

        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            id="logout-no-btn"
            onClick={onCancel}
            className="px-4 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-lg transition-colors cursor-pointer"
          >
            Tidak
          </button>
          <button
            type="button"
            id="logout-yes-btn"
            onClick={onConfirm}
            className="px-4 py-1.5 bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold rounded-lg transition-colors shadow-sm cursor-pointer"
          >
            Ya
          </button>
        </div>
      </div>
    </div>
  );
}
