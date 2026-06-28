/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Citizen } from '../types';
import { Plus, Search, Edit2, Trash2, X, AlertCircle, Filter, Eye } from 'lucide-react';

interface DataPenerimaProps {
  citizens: Citizen[];
  role: 'admin' | 'petugas';
  onAddCitizen: (citizen: Omit<Citizen, 'id'>) => void;
  onUpdateCitizen: (citizen: Citizen) => void;
  onDeleteCitizen: (id: string) => void;
  onSelectCitizen: (id: string) => void;
}

export default function DataPenerima({
  citizens,
  role,
  onAddCitizen,
  onUpdateCitizen,
  onDeleteCitizen,
  onSelectCitizen
}: DataPenerimaProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [bantuanFilter, setBantuanFilter] = useState<string>('all');

  // Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCitizen, setEditingCitizen] = useState<Citizen | null>(null);

  // Delete confirm state
  const [citizenToDelete, setCitizenToDelete] = useState<Citizen | null>(null);

  // Form state
  const [formNik, setFormNik] = useState('');
  const [formNama, setFormNama] = useState('');
  const [formAlamat, setFormAlamat] = useState('');
  const [formJenisBantuan, setFormJenisBantuan] = useState('PKH (Program Keluarga Harapan)');
  const [formStatusPenyaluran, setFormStatusPenyaluran] = useState<'Tersalurkan' | 'Tidak Tersalurkan' | 'Proses'>('Proses');
  const [formJumlahBantuan, setFormJumlahBantuan] = useState('Rp 600.000');
  const [formLokasiPenyaluran, setFormLokasiPenyaluran] = useState('');
  const [formCatatan, setFormCatatan] = useState('');
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  // Reset Form
  const resetForm = () => {
    setFormNik('');
    setFormNama('');
    setFormAlamat('');
    setFormJenisBantuan('PKH (Program Keluarga Harapan)');
    setFormStatusPenyaluran('Proses');
    setFormJumlahBantuan('Rp 600.000');
    setFormLokasiPenyaluran('');
    setFormCatatan('');
    setFormErrors({});
    setEditingCitizen(null);
  };

  const openAddModal = () => {
    resetForm();
    setIsModalOpen(true);
  };

  const openEditModal = (citizen: Citizen) => {
    setEditingCitizen(citizen);
    setFormNik(citizen.nik);
    setFormNama(citizen.nama);
    setFormAlamat(citizen.alamat);
    setFormJenisBantuan(citizen.jenisBantuan);
    setFormStatusPenyaluran(citizen.statusPenyaluran);
    setFormJumlahBantuan(citizen.jumlahBantuan);
    setFormLokasiPenyaluran(citizen.lokasiPenyaluran);
    setFormCatatan(citizen.catatan || '');
    setFormErrors({});
    setIsModalOpen(true);
  };

  // Handle Form Submit
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // Validation
    const errors: Record<string, string> = {};
    if (!formNik || formNik.length !== 16 || !/^\d+$/.test(formNik)) {
      errors.nik = 'NIK harus berupa 16 digit angka!';
    }
    if (!formNama.trim()) {
      errors.nama = 'Nama warga wajib diisi!';
    }
    if (!formAlamat.trim()) {
      errors.alamat = 'Alamat warga wajib diisi!';
    }
    if (!formLokasiPenyaluran.trim()) {
      errors.lokasiPenyaluran = 'Lokasi penyaluran wajib diisi!';
    }

    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }

    if (editingCitizen) {
      onUpdateCitizen({
        ...editingCitizen,
        nik: formNik,
        nama: formNama,
        alamat: formAlamat,
        jenisBantuan: formJenisBantuan,
        statusPenyaluran: formStatusPenyaluran,
        jumlahBantuan: formJumlahBantuan,
        lokasiPenyaluran: formLokasiPenyaluran,
        catatan: formCatatan
      });
    } else {
      onAddCitizen({
        nik: formNik,
        nama: formNama,
        alamat: formAlamat,
        jenisBantuan: formJenisBantuan,
        statusPenyaluran: formStatusPenyaluran,
        tanggalPenerimaan: formStatusPenyaluran === 'Proses' ? '' : new Date().toISOString().split('T')[0],
        jumlahBantuan: formJumlahBantuan,
        lokasiPenyaluran: formLokasiPenyaluran,
        fotoBukti: null,
        tandaTangan: null,
        catatan: formCatatan
      });
    }

    setIsModalOpen(false);
    resetForm();
  };

  const confirmDelete = (citizen: Citizen) => {
    setCitizenToDelete(citizen);
  };

  const handleDelete = () => {
    if (citizenToDelete) {
      onDeleteCitizen(citizenToDelete.id);
      setCitizenToDelete(null);
    }
  };

  // Filter citizens list
  const filteredCitizens = citizens.filter((citizen) => {
    const matchesSearch =
      citizen.nama.toLowerCase().includes(searchTerm.toLowerCase()) ||
      citizen.nik.includes(searchTerm);

    const matchesStatus = statusFilter === 'all' || citizen.statusPenyaluran === statusFilter;

    const matchesBantuan =
      bantuanFilter === 'all' || citizen.jenisBantuan.toLowerCase().includes(bantuanFilter.toLowerCase());

    return matchesSearch && matchesStatus && matchesBantuan;
  });

  return (
    <div className="space-y-6 relative">
      {/* Header and statistics overview */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight">Daftar Penerima Bantuan Sosial</h2>
          <p className="text-xs text-slate-500 mt-0.5">Kelola data warga penerima manfaat Dinsos secara terstruktur.</p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-500 bg-slate-100 px-3 py-1.5 rounded-lg border border-slate-200">
            Terfilter: <strong>{filteredCitizens.length}</strong> warga
          </span>
        </div>
      </div>

      {/* Filter and Search Box */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm grid grid-cols-1 md:grid-cols-4 gap-3 items-center">
        <div className="md:col-span-2 relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
          <input
            id="search-citizen-input"
            type="text"
            placeholder="Cari berdasarkan nama atau NIK..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-slate-50 hover:bg-slate-100/50 focus:bg-white text-xs text-slate-800 rounded-xl border border-slate-200 focus:border-emerald-500 focus:outline-none transition-all placeholder:text-slate-400"
          />
        </div>

        <div>
          <select
            id="filter-status-select"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full px-3 py-2 bg-slate-50 text-xs text-slate-700 rounded-xl border border-slate-200 focus:border-emerald-500 focus:outline-none transition-all cursor-pointer"
          >
            <option value="all">Semua Status Penyaluran</option>
            <option value="Tersalurkan">Tersalurkan</option>
            <option value="Tidak Tersalurkan">Tidak Tersalurkan</option>
            <option value="Proses">Sedang Proses</option>
          </select>
        </div>

        <div>
          <select
            id="filter-bantuan-select"
            value={bantuanFilter}
            onChange={(e) => setBantuanFilter(e.target.value)}
            className="w-full px-3 py-2 bg-slate-50 text-xs text-slate-700 rounded-xl border border-slate-200 focus:border-emerald-500 focus:outline-none transition-all cursor-pointer"
          >
            <option value="all">Semua Jenis Bantuan</option>
            <option value="pkh">PKH</option>
            <option value="bpnt">BPNT</option>
            <option value="blt">BLT BBM</option>
            <option value="bst">BST</option>
            <option value="sembako">Sembako</option>
          </select>
        </div>
      </div>

      {/* Table Card */}
      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden relative">
        <div className="overflow-x-auto min-h-[300px]">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                <th className="py-3 px-6">NIK / Nama Warga</th>
                <th className="py-3 px-6">Alamat Tinggal</th>
                <th className="py-3 px-6">Program & Jumlah</th>
                <th className="py-3 px-6">Status Penyaluran</th>
                <th className="py-3 px-6">Tanggal Update</th>
                <th className="py-3 px-6 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs text-slate-600">
              {filteredCitizens.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-400">
                    <AlertCircle className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                    Tidak ada data warga ditemukan yang cocok dengan kriteria pencarian.
                  </td>
                </tr>
              ) : (
                filteredCitizens.map((citizen) => (
                  <tr key={citizen.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="py-3.5 px-6">
                      <span className="block font-medium text-slate-900">{citizen.nama}</span>
                      <span className="block text-[11px] font-mono text-slate-400 mt-0.5">{citizen.nik}</span>
                    </td>
                    <td className="py-3.5 px-6 max-w-xs">
                      <span className="block truncate text-slate-500" title={citizen.alamat}>{citizen.alamat}</span>
                    </td>
                    <td className="py-3.5 px-6">
                      <span className="block font-medium text-slate-800 text-[11px]">{citizen.jenisBantuan.split(' ')[0]}</span>
                      <span className="block text-[10px] text-emerald-600 font-semibold font-mono mt-0.5">{citizen.jumlahBantuan}</span>
                    </td>
                    <td className="py-3.5 px-6">
                      <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-semibold ${
                        citizen.statusPenyaluran === 'Tersalurkan' ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' :
                        citizen.statusPenyaluran === 'Tidak Tersalurkan' ? 'bg-rose-50 text-rose-700 border border-rose-100' :
                        'bg-amber-50 text-amber-700 border border-amber-100'
                      }`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${
                          citizen.statusPenyaluran === 'Tersalurkan' ? 'bg-emerald-500' :
                          citizen.statusPenyaluran === 'Tidak Tersalurkan' ? 'bg-rose-500' :
                          'bg-amber-500'
                        }`} />
                        {citizen.statusPenyaluran}
                      </span>
                    </td>
                    <td className="py-3.5 px-6 font-mono text-[11px] text-slate-400">
                      {citizen.tanggalPenerimaan || '-'}
                    </td>
                    <td className="py-3.5 px-6 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        {/* Detail Penyaluran view button (For both roles) */}
                        <button
                          type="button"
                          title="Detail Penyaluran & Bukti"
                          onClick={() => onSelectCitizen(citizen.id)}
                          className="p-1.5 bg-slate-100 hover:bg-slate-200 text-slate-600 hover:text-slate-900 rounded-lg transition-colors"
                        >
                          <Eye className="w-4 h-4" />
                        </button>

                        {/* STRICT ATUREN: ADMIN ONLY CAN SEE EDIT & DELETE PENCIL/TRASH BUTTONS */}
                        {role === 'admin' ? (
                          <>
                            <button
                              type="button"
                              title="Ubah Data Warga"
                              id={`edit-citizen-${citizen.id}`}
                              onClick={() => openEditModal(citizen)}
                              className="p-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-600 hover:text-emerald-800 rounded-lg transition-colors border border-emerald-100"
                            >
                              <Edit2 className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              title="Hapus Data Warga"
                              id={`delete-citizen-${citizen.id}`}
                              onClick={() => confirmDelete(citizen)}
                              className="p-1.5 bg-rose-50 hover:bg-rose-100 text-rose-600 hover:text-rose-800 rounded-lg transition-colors border border-rose-100"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </>
                        ) : (
                          // For field officer (petugas), do NOT output any edit/delete buttons in the rows!
                          <span className="text-[10px] text-slate-400 px-2 py-1 bg-slate-50 rounded border border-slate-100 font-mono select-none">
                            Terkunci
                          </span>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* STRICT ATUREN: Wajib menyediakan tombol "Tambah Data Warga" berupa tombol FAB bulat dengan ikon "+" di pojok bawah tabel */}
        <div className="absolute bottom-5 right-5 z-10">
          <button
            type="button"
            id="fab-tambah-warga"
            onClick={openAddModal}
            title="Tambah Data Warga Baru"
            className="w-12 h-12 bg-emerald-600 hover:bg-emerald-700 text-white rounded-full flex items-center justify-center shadow-lg transition-transform hover:scale-110 focus:outline-none focus:ring-4 focus:ring-emerald-500/30"
          >
            <Plus className="w-6 h-6" />
          </button>
        </div>
      </div>

      {/* FAB Label Indicator for users */}
      <div className="text-right text-xs text-slate-400 pr-16 -mt-3 italic">
        * Gunakan tombol hijau bulat (+) di atas untuk mendaftarkan warga baru.
      </div>

      {/* ADD / EDIT MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-xl shadow-2xl border border-slate-100 overflow-hidden transform transition-all">
            <div className="bg-slate-900 text-white px-6 py-4 flex justify-between items-center">
              <div>
                <h3 className="text-base font-semibold tracking-tight">
                  {editingCitizen ? 'Edit Data Warga Penerima' : 'Tambah Data Warga Baru'}
                </h3>
                <p className="text-[11px] text-slate-300">Pendaftaran bantuan sosial Dinas Sosial Dinsos</p>
              </div>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="p-1 hover:bg-slate-800 rounded-lg text-slate-400 hover:text-white transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[75vh] overflow-y-auto">
              {/* NIK Field */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1 uppercase tracking-wider">
                  Nomor Induk Kependudukan (NIK) *
                </label>
                <input
                  type="text"
                  maxLength={16}
                  placeholder="Contoh: 317101xxxxxxxxxx"
                  value={formNik}
                  onChange={(e) => setFormNik(e.target.value.replace(/\D/g, ''))}
                  className={`w-full px-3 py-2 text-xs rounded-lg border ${
                    formErrors.nik ? 'border-rose-500 bg-rose-50/50' : 'border-slate-200'
                  } focus:outline-none focus:ring-2 focus:ring-emerald-500/20`}
                />
                {formErrors.nik && <p className="text-rose-600 text-[10px] mt-1 font-medium">{formErrors.nik}</p>}
              </div>

              {/* Nama Field */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1 uppercase tracking-wider">
                  Nama Lengkap Warga *
                </label>
                <input
                  type="text"
                  placeholder="Nama lengkap sesuai KTP"
                  value={formNama}
                  onChange={(e) => setFormNama(e.target.value)}
                  className={`w-full px-3 py-2 text-xs rounded-lg border ${
                    formErrors.nama ? 'border-rose-500 bg-rose-50/50' : 'border-slate-200'
                  } focus:outline-none focus:ring-2 focus:ring-emerald-500/20`}
                />
                {formErrors.nama && <p className="text-rose-600 text-[10px] mt-1 font-medium">{formErrors.nama}</p>}
              </div>

              {/* Alamat Field */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1 uppercase tracking-wider">
                  Alamat Lengkap Domisili *
                </label>
                <textarea
                  rows={2}
                  placeholder="Jl. Raya No. XX, Kelurahan, Kecamatan"
                  value={formAlamat}
                  onChange={(e) => setFormAlamat(e.target.value)}
                  className={`w-full px-3 py-2 text-xs rounded-lg border ${
                    formErrors.alamat ? 'border-rose-500 bg-rose-50/50' : 'border-slate-200'
                  } focus:outline-none focus:ring-2 focus:ring-emerald-500/20`}
                />
                {formErrors.alamat && <p className="text-rose-600 text-[10px] mt-1 font-medium">{formErrors.alamat}</p>}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Jenis Bantuan */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1 uppercase tracking-wider">
                    Jenis Bantuan Sosial
                  </label>
                  <select
                    value={formJenisBantuan}
                    onChange={(e) => setFormJenisBantuan(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                  >
                    <option value="PKH (Program Keluarga Harapan)">PKH (Keluarga Harapan)</option>
                    <option value="BPNT (Bantuan Pangan Non Tunai)">BPNT (Pangan Non-Tunai)</option>
                    <option value="BLT BBM (Bantuan Langsung Tunai)">BLT BBM (Tunai BBM)</option>
                    <option value="BST (Bantuan Sosial Tunai)">BST (Sosial Tunai)</option>
                    <option value="Sembako Mandiri">Sembako Mandiri</option>
                  </select>
                </div>

                {/* Jumlah Bantuan */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1 uppercase tracking-wider">
                    Jumlah Nominal Bantuan
                  </label>
                  <input
                    type="text"
                    value={formJumlahBantuan}
                    onChange={(e) => setFormJumlahBantuan(e.target.value)}
                    placeholder="Contoh: Rp 600.000"
                    className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Status Penyaluran */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1 uppercase tracking-wider">
                    Status Penyaluran Awal
                  </label>
                  <select
                    value={formStatusPenyaluran}
                    onChange={(e) => setFormStatusPenyaluran(e.target.value as any)}
                    className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                  >
                    <option value="Proses">Sedang Proses</option>
                    <option value="Tersalurkan">Tersalurkan</option>
                    <option value="Tidak Tersalurkan">Tidak Tersalurkan</option>
                  </select>
                </div>

                {/* Lokasi Penyaluran */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1 uppercase tracking-wider">
                    Lokasi Penyaluran *
                  </label>
                  <input
                    type="text"
                    placeholder="Contoh: Kantor Kelurahan Karet"
                    value={formLokasiPenyaluran}
                    onChange={(e) => setFormLokasiPenyaluran(e.target.value)}
                    className={`w-full px-3 py-2 text-xs rounded-lg border ${
                      formErrors.lokasiPenyaluran ? 'border-rose-500 bg-rose-50/50' : 'border-slate-200'
                    } focus:outline-none focus:ring-2 focus:ring-emerald-500/20`}
                  />
                  {formErrors.lokasiPenyaluran && <p className="text-rose-600 text-[10px] mt-1 font-medium">{formErrors.lokasiPenyaluran}</p>}
                </div>
              </div>

              {/* Catatan Field */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1 uppercase tracking-wider">
                  Catatan Tambahan
                </label>
                <textarea
                  rows={2}
                  placeholder="Keterangan kondisi fisik penerima atau kendala lapangan..."
                  value={formCatatan}
                  onChange={(e) => setFormCatatan(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                />
              </div>

              {/* Modal footer */}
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
                  {editingCitizen ? 'Simpan Perubahan' : 'Daftarkan Warga'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DELETE CONFIRMATION MODAL (Admin Only capability) */}
      {citizenToDelete && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-sm shadow-2xl border border-slate-100 p-6 space-y-4">
            <div className="flex items-center gap-3 text-rose-600">
              <div className="p-2.5 bg-rose-50 rounded-xl">
                <Trash2 className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-slate-900">Konfirmasi Hapus Data</h3>
                <p className="text-[10px] text-slate-400">Tindakan ini tidak dapat dibatalkan</p>
              </div>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed">
              Apakah Anda yakin ingin menghapus data warga bernama <strong>{citizenToDelete.nama}</strong> (NIK: {citizenToDelete.nik}) dari sistem?
            </p>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setCitizenToDelete(null)}
                className="px-4 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-medium rounded-lg transition-colors"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleDelete}
                className="px-4 py-1.5 bg-rose-600 hover:bg-rose-700 text-white text-xs font-medium rounded-lg transition-colors shadow-sm"
              >
                Hapus Permanen
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
