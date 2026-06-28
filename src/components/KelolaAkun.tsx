/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { StaffAccount } from '../types';
import { Users, ShieldAlert, Key, Plus, Edit2, Trash2, X, Check, Mail, Phone, Shield } from 'lucide-react';

interface KelolaAkunProps {
  staffAccounts: StaffAccount[];
  role: 'admin' | 'petugas';
  onAddStaff: (staff: Omit<StaffAccount, 'id'>) => void;
  onUpdateStaff: (staff: StaffAccount) => void;
  onDeleteStaff: (id: string) => void;
}

export default function KelolaAkun({
  staffAccounts,
  role,
  onAddStaff,
  onUpdateStaff,
  onDeleteStaff
}: KelolaAkunProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingStaff, setEditingStaff] = useState<StaffAccount | null>(null);
  
  // Form states
  const [nama, setNama] = useState('');
  const [username, setUsername] = useState('');
  const [staffRole, setStaffRole] = useState<'admin' | 'petugas'>('petugas');
  const [status, setStatus] = useState<'Aktif' | 'Nonaktif'>('Aktif');
  const [email, setEmail] = useState('');
  const [telepon, setTelepon] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const resetForm = () => {
    setNama('');
    setUsername('');
    setStaffRole('petugas');
    setStatus('Aktif');
    setEmail('');
    setTelepon('');
    setErrorMsg('');
    setEditingStaff(null);
  };

  const handleOpenAdd = () => {
    resetForm();
    setIsModalOpen(true);
  };

  const handleOpenEdit = (staff: StaffAccount) => {
    setEditingStaff(staff);
    setNama(staff.nama);
    setUsername(staff.username);
    setStaffRole(staff.role);
    setStatus(staff.status);
    setEmail(staff.email);
    setTelepon(staff.telepon);
    setErrorMsg('');
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nama.trim() || !username.trim() || !email.trim()) {
      setErrorMsg('Semua kolom bertanda bintang (*) wajib diisi!');
      return;
    }

    if (editingStaff) {
      onUpdateStaff({
        ...editingStaff,
        nama,
        username,
        role: staffRole,
        status,
        email,
        telepon
      });
    } else {
      // Check username collision
      if (staffAccounts.some(s => s.username === username.toLowerCase())) {
        setErrorMsg('Username sudah terdaftar! Gunakan username lain.');
        return;
      }
      onAddStaff({
        nama,
        username: username.toLowerCase().trim(),
        role: staffRole,
        status,
        email,
        telepon
      });
    }

    setIsModalOpen(false);
    resetForm();
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-xl font-bold text-slate-900 tracking-tight">Kelola Akun Staf Lapangan</h2>
        <p className="text-xs text-slate-500 mt-0.5">Konfigurasi hak akses petugas lapangan dan administrator Dinas Sosial.</p>
      </div>

      {/* Strict Role Alert Banner */}
      {role === 'petugas' ? (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex items-start gap-3">
          <ShieldAlert className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
          <div className="text-xs text-amber-800 leading-relaxed">
            <span className="font-semibold block">Akses Terbatas (Mode Lihat Saja)</span>
            Sebagai <strong>Petugas Lapangan</strong>, Anda hanya diperbolehkan melihat daftar nama staf aktif demi keperluan koordinasi. Opsi penambahan, modifikasi, dan penghapusan akun dinonaktifkan. Silakan hubungi Administrator untuk perubahan akun.
          </div>
        </div>
      ) : (
        <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 flex items-start gap-3">
          <Key className="w-5 h-5 text-emerald-600 flex-shrink-0 mt-0.5" />
          <div className="text-xs text-emerald-800 leading-relaxed">
            <span className="font-semibold block">Mode Kontrol Penuh (Administrator)</span>
            Anda memiliki izin penuh untuk mengelola kredensial staf, mengubah status keanggotaan, atau mencabut hak akses petugas yang berhalangan hadir.
          </div>
        </div>
      )}

      {/* Main Account Table Card */}
      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
        <div className="p-4 bg-slate-50 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="flex items-center gap-2">
            <Users className="w-4 h-4 text-slate-500" />
            <h3 className="text-xs font-semibold text-slate-700 uppercase tracking-wider">Daftar Akun Pengguna</h3>
          </div>
          {role === 'admin' && (
            <button
              type="button"
              id="add-staff-btn"
              onClick={handleOpenAdd}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-medium rounded-xl transition-all shadow-sm"
            >
              <Plus className="w-3.5 h-3.5" />
              Tambah Akun Baru
            </button>
          )}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/50 border-b border-slate-200 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                <th className="py-3 px-6">Nama & Username</th>
                <th className="py-3 px-6">Role Akses</th>
                <th className="py-3 px-6">E-mail</th>
                <th className="py-3 px-6">No. Telepon</th>
                <th className="py-3 px-6">Status Akun</th>
                {role === 'admin' && <th className="py-3 px-6 text-right">Aksi</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs text-slate-600">
              {staffAccounts.map((staff) => (
                <tr key={staff.id} className="hover:bg-slate-50/50 transition-colors">
                  <td className="py-3.5 px-6">
                    <span className="block font-semibold text-slate-900">{staff.nama}</span>
                    <span className="block text-[11px] font-mono text-slate-400 mt-0.5">@{staff.username}</span>
                  </td>
                  <td className="py-3.5 px-6">
                    <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-semibold ${
                      staff.role === 'admin' ? 'bg-indigo-50 text-indigo-700 border border-indigo-100' : 'bg-slate-100 text-slate-700 border border-slate-200'
                    }`}>
                      <Shield className="w-3 h-3" />
                      {staff.role === 'admin' ? 'ADMINISTRATOR' : 'PETUGAS LAPANGAN'}
                    </span>
                  </td>
                  <td className="py-3.5 px-6">
                    <span className="flex items-center gap-1 text-slate-500">
                      <Mail className="w-3.5 h-3.5 text-slate-300" />
                      {staff.email}
                    </span>
                  </td>
                  <td className="py-3.5 px-6">
                    <span className="flex items-center gap-1 text-slate-500 font-mono text-[11px]">
                      <Phone className="w-3.5 h-3.5 text-slate-300" />
                      {staff.telepon}
                    </span>
                  </td>
                  <td className="py-3.5 px-6">
                    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold ${
                      staff.status === 'Aktif' ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' : 'bg-rose-50 text-rose-700 border border-rose-100'
                    }`}>
                      {staff.status}
                    </span>
                  </td>
                  
                  {/* Action controls - ONLY visible if Admin */}
                  {role === 'admin' && (
                    <td className="py-3.5 px-6 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          id={`edit-staff-${staff.id}`}
                          onClick={() => handleOpenEdit(staff)}
                          className="p-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-600 rounded-lg transition-colors border border-emerald-100"
                          title="Ubah Akses Staff"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          id={`delete-staff-${staff.id}`}
                          disabled={staff.username === 'admin1'} /* Prevent deleting self seed admin */
                          onClick={() => {
                            if (confirm(`Apakah Anda yakin ingin menghapus staf ${staff.nama}?`)) {
                              onDeleteStaff(staff.id);
                            }
                          }}
                          className={`p-1.5 rounded-lg transition-colors border ${
                            staff.username === 'admin1' 
                              ? 'bg-slate-50 text-slate-300 border-slate-100 cursor-not-allowed'
                              : 'bg-rose-50 hover:bg-rose-100 text-rose-600 hover:text-rose-800 border-rose-100'
                          }`}
                          title="Hapus Staff"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* STAFF CREATE / EDIT MODAL (Admin Only) */}
      {role === 'admin' && isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl border border-slate-100 overflow-hidden transform transition-all">
            <div className="bg-slate-900 text-white px-6 py-4 flex justify-between items-center">
              <div>
                <h3 className="text-sm font-semibold tracking-tight">
                  {editingStaff ? 'Ubah Akun Pengguna' : 'Tambah Pengguna Baru'}
                </h3>
                <p className="text-[10px] text-slate-300">Konfigurasi otorisasi dan hak akses Dinsos</p>
              </div>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="p-1 hover:bg-slate-800 rounded-lg text-slate-400 hover:text-white transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              {errorMsg && (
                <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-rose-700 text-xs flex items-center gap-2 font-medium">
                  <ShieldAlert className="w-4 h-4 flex-shrink-0" />
                  {errorMsg}
                </div>
              )}

              {/* Nama */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  NAMA LENGKAP STAF *
                </label>
                <input
                  type="text"
                  placeholder="Contoh: Andi Wijaya, S.Sos"
                  value={nama}
                  onChange={(e) => setNama(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                />
              </div>

              {/* Username */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  USERNAME LOGIN *
                </label>
                <input
                  type="text"
                  disabled={!!editingStaff}
                  placeholder="Contoh: petugas12"
                  value={username}
                  onChange={(e) => setUsername(e.target.value.replace(/\s+/g, ''))}
                  className="w-full px-3 py-2 text-xs font-mono rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 disabled:bg-slate-100 disabled:text-slate-400"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                {/* Role */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    ROLE AKSES
                  </label>
                  <select
                    value={staffRole}
                    onChange={(e) => setStaffRole(e.target.value as any)}
                    className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                  >
                    <option value="petugas">Petugas Lapangan</option>
                    <option value="admin">Administrator</option>
                  </select>
                </div>

                {/* Status */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    STATUS AKUN
                  </label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as any)}
                    className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                  >
                    <option value="Aktif">Aktif</option>
                    <option value="Nonaktif">Nonaktif</option>
                  </select>
                </div>
              </div>

              {/* Email */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  ALAMAT EMAIL *
                </label>
                <input
                  type="email"
                  placeholder="Contoh: staff@dinsos.go.id"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                />
              </div>

              {/* Telepon */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  NOMOR TELEPON / WA
                </label>
                <input
                  type="text"
                  placeholder="Contoh: 0812xxxxxxxx"
                  value={telepon}
                  onChange={(e) => setTelepon(e.target.value.replace(/\D/g, ''))}
                  className="w-full px-3 py-2 text-xs font-mono rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                />
              </div>

              {/* Footer */}
              <div className="pt-4 border-t border-slate-100 flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-medium rounded-xl transition-colors"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-medium rounded-xl transition-colors shadow-sm"
                >
                  Simpan Akun
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
