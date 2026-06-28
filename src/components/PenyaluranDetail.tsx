/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Citizen } from '../types';
import SignatureCanvas from './SignatureCanvas';
import { ArrowLeft, Check, AlertCircle, FileText, Camera, Shield, HelpCircle, Trash2, Calendar, MapPin } from 'lucide-react';

interface PenyaluranDetailProps {
  citizen: Citizen;
  role: 'admin' | 'petugas';
  onBack: () => void;
  onSave: (updatedCitizen: Citizen) => void;
}

const PRESET_MOCK_PHOTOS = [
  {
    name: 'Penyaluran Beras & Sembako',
    url: 'https://images.unsplash.com/photo-1593113598332-cd288d649433?auto=format&fit=crop&q=80&w=400'
  },
  {
    name: 'Serah Terima Tunai',
    url: 'https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&q=80&w=400'
  },
  {
    name: 'Bantuan Lansia',
    url: 'https://images.unsplash.com/photo-1516627145497-ae6968895b74?auto=format&fit=crop&q=80&w=400'
  }
];

export default function PenyaluranDetail({ citizen, role, onBack, onSave }: PenyaluranDetailProps) {
  // Form states
  const [nama, setNama] = useState('');
  const [nik, setNik] = useState('');
  const [alamat, setAlamat] = useState('');
  const [jenisBantuan, setJenisBantuan] = useState('');
  const [jumlahBantuan, setJumlahBantuan] = useState('');
  
  const [statusPenyaluran, setStatusPenyaluran] = useState<'Tersalurkan' | 'Tidak Tersalurkan' | 'Proses'>('Proses');
  const [tanggalPenerimaan, setTanggalPenerimaan] = useState('');
  const [lokasiPenyaluran, setLokasiPenyaluran] = useState('');
  const [catatan, setCatatan] = useState('');
  
  const [fotoBukti, setFotoBukti] = useState<string | null>(null);
  const [tandaTangan, setTandaTangan] = useState<string | null>(null);

  const [saveSuccess, setSaveSuccess] = useState(false);

  // Sync state with selected citizen
  useEffect(() => {
    if (citizen) {
      setNama(citizen.nama);
      setNik(citizen.nik);
      setAlamat(citizen.alamat);
      setJenisBantuan(citizen.jenisBantuan);
      setStatusPenyaluran(citizen.statusPenyaluran);
      setTanggalPenerimaan(citizen.tanggalPenerimaan || new Date().toISOString().split('T')[0]);
      setJumlahBantuan(citizen.jumlahBantuan);
      setLokasiPenyaluran(citizen.lokasiPenyaluran || '');
      setCatatan(citizen.catatan || '');
      setFotoBukti(citizen.fotoBukti);
      setTandaTangan(citizen.tandaTangan);
      setSaveSuccess(false);
    }
  }, [citizen]);

  // Handle Photo File Upload
  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFotoBukti(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  // Submit Handler
  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const updatedCitizen: Citizen = {
      ...citizen,
      // If Admin, save these editable fields. If Petugas, keep them as is (since they are read-only)
      nama: role === 'admin' ? nama : citizen.nama,
      nik: role === 'admin' ? nik : citizen.nik,
      alamat: role === 'admin' ? alamat : citizen.alamat,
      jenisBantuan: role === 'admin' ? jenisBantuan : citizen.jenisBantuan,
      jumlahBantuan: role === 'admin' ? jumlahBantuan : citizen.jumlahBantuan,
      
      // Both can edit these fields
      statusPenyaluran,
      tanggalPenerimaan: statusPenyaluran === 'Proses' ? '' : tanggalPenerimaan,
      lokasiPenyaluran,
      catatan,
      fotoBukti,
      tandaTangan
    };

    onSave(updatedCitizen);
    setSaveSuccess(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setTimeout(() => setSaveSuccess(false), 3000);
  };

  return (
    <div className="space-y-6">
      {/* Back navigation */}
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 text-xs font-semibold text-slate-600 hover:text-slate-900 bg-white hover:bg-slate-50 border border-slate-200 px-3.5 py-2 rounded-xl transition-all shadow-sm"
        >
          <ArrowLeft className="w-4 h-4" />
          Kembali ke Data Penerima
        </button>
        <span className="text-xs text-slate-400 font-mono">
          ID Dokumen: <span className="font-semibold text-slate-600">DINSOS-ASSIST-{citizen.id}</span>
        </span>
      </div>

      {saveSuccess && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 p-4 rounded-xl flex items-center gap-3 shadow-sm animate-fade-in">
          <Check className="w-5 h-5 text-emerald-600 flex-shrink-0" />
          <div className="text-xs">
            <span className="font-bold block">Perubahan Berhasil Disimpan!</span>
            Data status penyaluran bantuan sosial untuk <strong>{citizen.nama}</strong> telah terupdate di sistem.
          </div>
        </div>
      )}

      {/* Main Container */}
      <form onSubmit={handleFormSubmit} className="space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* LEFT/MID COLUMN: Citizen data fields */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
              <div className="border-b border-slate-100 pb-3 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <FileText className="w-5 h-5 text-slate-500" />
                  <h3 className="text-sm font-semibold text-slate-900">Data Penerima & Kriteria Bantuan</h3>
                </div>
                <span className={`text-[10px] uppercase tracking-wider font-mono px-2 py-0.5 rounded border ${
                  role === 'admin' ? 'bg-amber-50 text-amber-700 border-amber-200' : 'bg-slate-100 text-slate-600 border-slate-200'
                }`}>
                  Peran: {role}
                </span>
              </div>

              {/* Grid Fields */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                
                {/* Nama Warga */}
                <div>
                  <label className="block text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-1">
                    Nama Lengkap Warga
                  </label>
                  {role === 'admin' ? (
                    <input
                      type="text"
                      value={nama}
                      onChange={(e) => setNama(e.target.value)}
                      className="w-full px-3 py-2 text-xs text-slate-900 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                    />
                  ) : (
                    <div className="px-3 py-2 bg-slate-50 border border-slate-100 text-xs text-slate-800 font-medium rounded-lg flex items-center justify-between select-all">
                      <span>{citizen.nama}</span>
                      <Shield className="w-3.5 h-3.5 text-slate-400" title="Terkunci untuk Petugas" />
                    </div>
                  )}
                </div>

                {/* NIK */}
                <div>
                  <label className="block text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-1">
                    NIK (Nomor Induk Kependudukan)
                  </label>
                  {role === 'admin' ? (
                    <input
                      type="text"
                      maxLength={16}
                      value={nik}
                      onChange={(e) => setNik(e.target.value.replace(/\D/g, ''))}
                      className="w-full px-3 py-2 text-xs font-mono text-slate-900 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                    />
                  ) : (
                    <div className="px-3 py-2 bg-slate-50 border border-slate-100 text-xs font-mono text-slate-800 rounded-lg flex items-center justify-between select-all">
                      <span>{citizen.nik}</span>
                      <Shield className="w-3.5 h-3.5 text-slate-400" title="Terkunci untuk Petugas" />
                    </div>
                  )}
                </div>

                {/* Jenis Bantuan */}
                <div>
                  <label className="block text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-1">
                    Program Bantuan Sosial
                  </label>
                  {role === 'admin' ? (
                    <select
                      value={jenisBantuan}
                      onChange={(e) => setJenisBantuan(e.target.value)}
                      className="w-full px-3 py-2 text-xs text-slate-900 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                    >
                      <option value="PKH (Program Keluarga Harapan)">PKH (Keluarga Harapan)</option>
                      <option value="BPNT (Bantuan Pangan Non Tunai)">BPNT (Pangan Non-Tunai)</option>
                      <option value="BLT BBM (Bantuan Langsung Tunai)">BLT BBM (Tunai BBM)</option>
                      <option value="BST (Bantuan Sosial Tunai)">BST (Sosial Tunai)</option>
                      <option value="Sembako Mandiri">Sembako Mandiri</option>
                    </select>
                  ) : (
                    <div className="px-3 py-2 bg-slate-50 border border-slate-100 text-xs text-slate-800 rounded-lg flex items-center justify-between">
                      <span className="font-semibold text-slate-700">{citizen.jenisBantuan}</span>
                      <Shield className="w-3.5 h-3.5 text-slate-400" title="Terkunci untuk Petugas" />
                    </div>
                  )}
                </div>

                {/* Jumlah Bantuan */}
                <div>
                  <label className="block text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-1">
                    Nominal / Nilai Paket Bantuan
                  </label>
                  {role === 'admin' ? (
                    <input
                      type="text"
                      value={jumlahBantuan}
                      onChange={(e) => setJumlahBantuan(e.target.value)}
                      className="w-full px-3 py-2 text-xs font-mono text-slate-900 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                    />
                  ) : (
                    <div className="px-3 py-2 bg-slate-50 border border-slate-100 text-xs font-mono text-emerald-700 font-semibold rounded-lg flex items-center justify-between">
                      <span>{citizen.jumlahBantuan}</span>
                      <Shield className="w-3.5 h-3.5 text-slate-400" title="Terkunci untuk Petugas" />
                    </div>
                  )}
                </div>

                {/* Alamat Lengkap - fullwidth on sm */}
                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-1">
                    Alamat Lengkap Warga
                  </label>
                  {role === 'admin' ? (
                    <textarea
                      rows={2}
                      value={alamat}
                      onChange={(e) => setAlamat(e.target.value)}
                      className="w-full px-3 py-2 text-xs text-slate-900 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                    />
                  ) : (
                    <div className="px-3 py-2 bg-slate-50 border border-slate-100 text-xs text-slate-800 rounded-lg flex items-start justify-between">
                      <span className="leading-relaxed">{citizen.alamat}</span>
                      <Shield className="w-3.5 h-3.5 text-slate-400 mt-0.5 flex-shrink-0" title="Terkunci untuk Petugas" />
                    </div>
                  )}
                </div>

              </div>
            </div>

            {/* Field-level distribution details (EDITABLE BY BOTH ROLES) */}
            <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
              <div className="border-b border-slate-100 pb-3 flex items-center gap-2">
                <MapPin className="w-5 h-5 text-emerald-600" />
                <h3 className="text-sm font-semibold text-slate-900">Rincian Progress Penyaluran Lapangan</h3>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                
                {/* Status Penyaluran */}
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                    STATUS PENYALURAN *
                  </label>
                  <select
                    value={statusPenyaluran}
                    onChange={(e) => setStatusPenyaluran(e.target.value as any)}
                    className="w-full px-3 py-2 bg-slate-50 text-xs text-slate-800 font-semibold rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 cursor-pointer"
                  >
                    <option value="Proses">Sedang Proses</option>
                    <option value="Tersalurkan">Tersalurkan</option>
                    <option value="Tidak Tersalurkan">Tidak Tersalurkan</option>
                  </select>
                </div>

                {/* Tanggal Penenerimaan */}
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1 flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-slate-400" /> TANGGAL SERAH TERIMA
                  </label>
                  <input
                    type="date"
                    value={tanggalPenerimaan}
                    disabled={statusPenyaluran === 'Proses'}
                    onChange={(e) => setTanggalPenerimaan(e.target.value)}
                    className="w-full px-3 py-1.5 bg-slate-50 text-xs text-slate-800 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 disabled:bg-slate-100 disabled:text-slate-400 disabled:cursor-not-allowed"
                  />
                </div>

                {/* Lokasi Penyaluran */}
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                    LOKASI SPESIFIK POS
                  </label>
                  <input
                    type="text"
                    value={lokasiPenyaluran}
                    onChange={(e) => setLokasiPenyaluran(e.target.value)}
                    placeholder="Contoh: Kantor Pos Karet"
                    className="w-full px-3 py-2 bg-slate-50 text-xs text-slate-800 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                  />
                </div>

              </div>

              {/* Catatan Penyaluran */}
              <div>
                <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                  CATATAN LAPANGAN / DOKUMENTASI FISIK
                </label>
                <textarea
                  rows={2}
                  value={catatan}
                  onChange={(e) => setCatatan(e.target.value)}
                  placeholder="Isi dengan keterangan jika penerima diwakili atau terdapat kondisi khusus..."
                  className="w-full px-3 py-2 bg-slate-50 text-xs text-slate-800 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                />
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN: Foto Bukti & Tanda Tangan */}
          <div className="space-y-6">
            
            {/* 1. Foto Bukti Penyaluran */}
            <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
              <div className="flex justify-between items-center border-b border-slate-100 pb-2">
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                  <Camera className="w-4 h-4 text-emerald-600" />
                  Foto Bukti Penyaluran
                </label>
                {/* Admin can clear the picture */}
                {role === 'admin' && fotoBukti && (
                  <button
                    type="button"
                    onClick={() => setFotoBukti(null)}
                    title="Hapus foto bukti"
                    className="p-1 text-rose-600 hover:bg-rose-50 rounded-lg border border-rose-100 transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {fotoBukti ? (
                <div className="relative border border-slate-200 rounded-xl overflow-hidden bg-slate-100 group">
                  <img
                    src={fotoBukti}
                    alt="Bukti Penyaluran"
                    className="w-full h-48 object-cover"
                    referrerPolicy="no-referrer"
                  />
                  
                  {/* Petugas can also overwrite/upload new photo by clicking a button inside or clear */}
                  <div className="absolute inset-0 bg-slate-900/40 opacity-0 group-hover:opacity-100 flex items-center justify-center gap-2 transition-opacity">
                    <label className="cursor-pointer px-3 py-1.5 bg-white hover:bg-slate-50 text-slate-900 text-[11px] font-medium rounded-lg shadow-md transition-colors">
                      Ubah Foto
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handlePhotoUpload}
                        className="hidden"
                      />
                    </label>
                    {role === 'petugas' && (
                      <button
                        type="button"
                        onClick={() => setFotoBukti(null)}
                        className="px-3 py-1.5 bg-rose-600 hover:bg-rose-700 text-white text-[11px] font-medium rounded-lg shadow-md transition-colors"
                      >
                        Hapus
                      </button>
                    )}
                  </div>
                </div>
              ) : (
                <div className="border-2 border-dashed border-slate-200 rounded-xl p-5 text-center bg-slate-50 hover:bg-slate-100/50 transition-colors">
                  <Camera className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                  <p className="text-xs text-slate-500 font-medium mb-2">Belum ada foto bukti fisik</p>
                  
                  {/* File selector input */}
                  <label className="cursor-pointer inline-flex items-center gap-1 px-3 py-1.5 bg-slate-200 hover:bg-slate-300 text-slate-800 text-[11px] font-medium rounded-lg transition-colors shadow-sm mb-3">
                    Unggah File Foto
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handlePhotoUpload}
                      className="hidden"
                    />
                  </label>

                  {/* Preset quick test images for ease of use in preview */}
                  <div className="border-t border-slate-200/60 pt-3">
                    <span className="block text-[10px] text-slate-400 font-semibold uppercase tracking-wider mb-1.5">
                      Atau Gunakan Mock Lapangan:
                    </span>
                    <div className="flex flex-wrap gap-1.5 justify-center">
                      {PRESET_MOCK_PHOTOS.map((pic, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => setFotoBukti(pic.url)}
                          className="px-2 py-1 bg-white hover:bg-emerald-50 border border-slate-200 hover:border-emerald-300 text-slate-600 hover:text-emerald-700 text-[9px] rounded font-medium transition-all"
                        >
                          {pic.name.split(' ')[1]}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* 2. Tanda Tangan Digital */}
            <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
              <div className="flex justify-between items-center border-b border-slate-100 pb-2">
                <span className="text-xs font-semibold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                  <Check className="w-4 h-4 text-emerald-600" />
                  Verifikasi Penandatangan
                </span>
                {role === 'admin' && tandaTangan && (
                  <button
                    type="button"
                    onClick={() => setTandaTangan(null)}
                    title="Hapus tanda tangan"
                    className="p-1 text-rose-600 hover:bg-rose-50 rounded-lg border border-rose-100 transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {/* Signature Canvas Pad */}
              <SignatureCanvas
                initialValue={tandaTangan}
                onChange={setTandaTangan}
                readOnly={false} /* Allow editing/drawing for both in detail page */
              />
            </div>

          </div>
        </div>

        {/* BOTTOM FORM ACTION SUBMIT - STRICT ATUREN:
            - ADMIN: Must have a prominent green button at the bottom labeled "Simpan Perubahan".
            - PETUGAS: Needs to be able to save distribution changes too, let's provide a primary blue or green fungsional button.
        */}
        <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5 text-xs text-slate-500">
            <Shield className="w-5 h-5 text-slate-400" />
            <div>
              <span className="font-semibold text-slate-700 block">Autentikasi Peran</span>
              Tindakan penyaluran direkam atas nama akun Anda.
            </div>
          </div>
          
          <button
            type="submit"
            id="save-distribution-btn"
            className="px-6 py-2.5 text-xs font-semibold text-white rounded-xl shadow-sm transition-transform hover:scale-[1.02] cursor-pointer min-w-[180px] text-center bg-emerald-600 hover:bg-emerald-700 focus:ring-4 focus:ring-emerald-500/20"
          >
            {role === 'admin' ? 'Simpan Perubahan' : 'Simpan Bukti Penyaluran'}
          </button>
        </div>
      </form>
    </div>
  );
}
