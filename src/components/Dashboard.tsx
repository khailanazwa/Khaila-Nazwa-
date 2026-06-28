/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Citizen, MetricType } from '../types';
import { getDashboardMetrics } from '../data';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { Users, CheckCircle, AlertTriangle, FileSpreadsheet, Eye, ArrowRight, Download, Info, Search, Filter } from 'lucide-react';

interface DashboardProps {
  citizens: Citizen[];
  role: 'admin' | 'petugas';
  onSelectCitizen: (id: string) => void;
}

export default function Dashboard({ citizens, role, onSelectCitizen }: DashboardProps) {
  const [selectedMetric, setSelectedMetric] = useState<MetricType>('total');
  const [searchTerm, setSearchTerm] = useState('');
  const [programFilter, setProgramFilter] = useState('all');
  const [isExporting, setIsExporting] = useState(false);
  const [showToast, setShowToast] = useState(false);

  const metrics = getDashboardMetrics(citizens);

  // Filter citizens based on clicked metric for the read-only view, with search & program filter
  const getFilteredCitizens = (): Citizen[] => {
    let list: Citizen[] = [];
    switch (selectedMetric) {
      case 'tersalurkan':
        list = citizens.filter((c) => c.statusPenyaluran === 'Tersalurkan');
        break;
      case 'tidak_tersalurkan':
        list = citizens.filter((c) => c.statusPenyaluran === 'Tidak Tersalurkan');
        break;
      case 'total':
      default:
        list = citizens;
        break;
    }

    if (searchTerm.trim() !== '') {
      const term = searchTerm.toLowerCase();
      list = list.filter(
        (c) =>
          c.nama.toLowerCase().includes(term) ||
          c.nik.includes(term) ||
          c.alamat.toLowerCase().includes(term)
      );
    }

    if (programFilter !== 'all') {
      list = list.filter((c) => c.jenisBantuan.toLowerCase().includes(programFilter.toLowerCase()));
    }

    return list;
  };

  const filteredList = getFilteredCitizens();

  // Distribution chart data
  const chartData = [
    { name: 'PKH', jumlah: citizens.filter((c) => c.jenisBantuan.includes('PKH')).length * 30 + 120 },
    { name: 'BPNT', jumlah: citizens.filter((c) => c.jenisBantuan.includes('BPNT')).length * 30 + 110 },
    { name: 'BLT BBM', jumlah: citizens.filter((c) => c.jenisBantuan.includes('BLT')).length * 35 + 85 },
    { name: 'BST', jumlah: citizens.filter((c) => c.jenisBantuan.includes('BST')).length * 30 + 75 },
    { name: 'Sembako', jumlah: citizens.filter((c) => c.jenisBantuan.includes('Sembako')).length * 10 + 60 },
  ];

  const handleExport = () => {
    setIsExporting(true);
    setTimeout(() => {
      setIsExporting(false);
      setShowToast(true);
      setTimeout(() => setShowToast(false), 4000);

      // Simulate download
      const content = `NIK,Nama,Jenis Bantuan,Status Penyaluran,Tanggal Penerimaan,Lokasi\n` + 
        citizens.map(c => `"${c.nik}","${c.nama}","${c.jenisBantuan}","${c.statusPenyaluran}","${c.tanggalPenerimaan}","${c.lokasiPenyaluran}"`).join('\n');
      const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.setAttribute("href", url);
      link.setAttribute("download", `Laporan_Penyaluran_Dinsos_${new Date().toISOString().split('T')[0]}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }, 1500);
  };

  const getMetricTitle = () => {
    switch (selectedMetric) {
      case 'tersalurkan': return 'Tersalurkan';
      case 'tidak_tersalurkan': return 'Tidak Tersalurkan';
      case 'total': return 'Seluruh Penerima';
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Welcome banner */}
      <div className="bg-gradient-to-r from-emerald-800 to-emerald-950 text-white rounded-2xl p-6 shadow-md border border-emerald-700/50">
        <div className="md:flex md:justify-between md:items-center">
          <div>
            <h1 className="text-2xl font-bold tracking-tight font-sans">Dashboard Utama</h1>
            <p className="text-emerald-100 text-sm mt-1 max-w-xl">
              Sistem Digital Bukti Serah Terima dan Verifikasi Bantuan. Anda masuk sebagai{' '}
              <span className="font-semibold text-emerald-300 capitalize px-2 py-0.5 bg-emerald-900/60 rounded border border-emerald-700/40">
                {role}
              </span>
            </p>
          </div>
          <div className="mt-4 md:mt-0 text-xs font-mono text-emerald-200 bg-emerald-950/40 p-2.5 rounded-lg border border-emerald-800/40">
            <div>Waktu Sistem: 2026-06-24</div>
            <div>Kelola Data Real-time & Valid</div>
          </div>
        </div>
      </div>

      {/* Toast alert */}
      {showToast && (
        <div id="toast-success" className="fixed bottom-4 right-4 z-50 flex items-center gap-3 bg-emerald-900 border border-emerald-700 text-emerald-100 px-4 py-3 rounded-xl shadow-lg transition-all duration-300 transform translate-y-0 animate-bounce">
          <CheckCircle className="w-5 h-5 text-emerald-400 flex-shrink-0" />
          <div className="text-sm font-medium">Laporan berhasil digenerate dan diunduh ke komputer Anda!</div>
        </div>
      )}

      {/* Three major metric cards with beautiful green focus */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-xs font-bold text-slate-500 uppercase tracking-wider">
            Ringkasan Penyaluran Bantuan (Klik kartu untuk melihat rincian warga)
          </h2>
          <span className="text-xs text-slate-400 flex items-center gap-1 font-mono">
            <Info className="w-3.5 h-3.5" /> Klik metrik untuk memfilter tabel di bawah
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {/* TOTAL CARD */}
          <button
            id="metric-card-total"
            onClick={() => setSelectedMetric('total')}
            className={`text-left p-6 rounded-2xl border transition-all duration-300 relative overflow-hidden group ${
              selectedMetric === 'total'
                ? 'bg-slate-900 border-emerald-600 text-white shadow-md ring-1 ring-emerald-600'
                : 'bg-white border-slate-200 text-slate-900 hover:border-slate-300 hover:shadow-sm'
            }`}
          >
            <div className="flex justify-between items-start">
              <div>
                <p className={`text-xs font-medium uppercase tracking-wider ${selectedMetric === 'total' ? 'text-emerald-300' : 'text-slate-500'}`}>
                  Total Penerima
                </p>
                <h3 className="text-4xl font-semibold mt-2 tracking-tight font-sans">
                  {metrics.total}
                </h3>
              </div>
              <div className={`p-3 rounded-xl ${selectedMetric === 'total' ? 'bg-emerald-600/20 text-emerald-400' : 'bg-slate-100 text-slate-600 group-hover:bg-slate-200 transition-colors'}`}>
                <Users className="w-6 h-6" />
              </div>
            </div>
            <div className="mt-4 flex items-center justify-between text-xs">
              <span className={selectedMetric === 'total' ? 'text-emerald-300' : 'text-slate-500'}>
                Seluruh program bantuan
              </span>
              <span className={`font-mono flex items-center gap-1 font-medium ${selectedMetric === 'total' ? 'text-emerald-400' : 'text-emerald-600'}`}>
                Lihat Data <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
              </span>
            </div>
          </button>

          {/* TERSALURKAN CARD */}
          <button
            id="metric-card-tersalurkan"
            onClick={() => setSelectedMetric('tersalurkan')}
            className={`text-left p-6 rounded-2xl border transition-all duration-300 relative overflow-hidden group ${
              selectedMetric === 'tersalurkan'
                ? 'bg-slate-900 border-emerald-500 text-white shadow-md ring-1 ring-emerald-500'
                : 'bg-white border-slate-200 text-slate-900 hover:border-slate-300 hover:shadow-sm'
            }`}
          >
            <div className="flex justify-between items-start">
              <div>
                <p className={`text-xs font-medium uppercase tracking-wider ${selectedMetric === 'tersalurkan' ? 'text-emerald-300' : 'text-slate-500'}`}>
                  Tersalurkan
                </p>
                <h3 className="text-4xl font-semibold mt-2 tracking-tight font-sans text-emerald-500">
                  {metrics.tersalurkan}
                </h3>
              </div>
              <div className={`p-3 rounded-xl ${selectedMetric === 'tersalurkan' ? 'bg-emerald-600/20 text-emerald-400' : 'bg-emerald-50/80 text-emerald-600 group-hover:bg-emerald-100/80 transition-colors'}`}>
                <CheckCircle className="w-6 h-6" />
              </div>
            </div>
            <div className="mt-4 flex items-center justify-between text-xs">
              <span className={selectedMetric === 'tersalurkan' ? 'text-emerald-300' : 'text-slate-500'}>
                Telah bertanda tangan & bukti foto
              </span>
              <span className={`font-mono flex items-center gap-1 font-medium ${selectedMetric === 'tersalurkan' ? 'text-emerald-400' : 'text-emerald-600'}`}>
                Lihat Data <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
              </span>
            </div>
          </button>

          {/* TIDAK TERSALURKAN CARD */}
          <button
            id="metric-card-tidak"
            onClick={() => setSelectedMetric('tidak_tersalurkan')}
            className={`text-left p-6 rounded-2xl border transition-all duration-300 relative overflow-hidden group ${
              selectedMetric === 'tidak_tersalurkan'
                ? 'bg-slate-900 border-emerald-500 text-white shadow-md ring-1 ring-emerald-500'
                : 'bg-white border-slate-200 text-slate-900 hover:border-slate-300 hover:shadow-sm'
            }`}
          >
            <div className="flex justify-between items-start">
              <div>
                <p className={`text-xs font-medium uppercase tracking-wider ${selectedMetric === 'tidak_tersalurkan' ? 'text-rose-300' : 'text-slate-500'}`}>
                  Tidak Tersalurkan
                </p>
                <h3 className="text-4xl font-semibold mt-2 tracking-tight font-sans text-rose-500">
                  {metrics.tidakTersalurkan}
                </h3>
              </div>
              <div className={`p-3 rounded-xl ${selectedMetric === 'tidak_tersalurkan' ? 'bg-emerald-600/20 text-emerald-400' : 'bg-rose-50/80 text-rose-600 group-hover:bg-rose-100/80 transition-colors'}`}>
                <AlertTriangle className="w-6 h-6" />
              </div>
            </div>
            <div className="mt-4 flex items-center justify-between text-xs">
              <span className={selectedMetric === 'tidak_tersalurkan' ? 'text-rose-300' : 'text-slate-500'}>
                Keluarga luar kota / berhalangan
              </span>
              <span className={`font-mono flex items-center gap-1 font-medium ${selectedMetric === 'tidak_tersalurkan' ? 'text-emerald-400' : 'text-emerald-600'}`}>
                Lihat Data <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
              </span>
            </div>
          </button>
        </div>
      </div>

      {/* Admin specific secondary feature: Export report */}
      {role === 'admin' && (
        <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="flex items-start gap-2.5">
            <div className="p-2 bg-emerald-100 text-emerald-700 rounded-lg">
              <FileSpreadsheet className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-sm font-semibold text-slate-900">Ekspor Laporan Lengkap (.CSV)</h4>
              <p className="text-xs text-slate-500">Mendownload data seluruh {metrics.total} penerima beserta status dan catatan penyaluran.</p>
            </div>
          </div>
          <button
            id="export-report-btn"
            onClick={handleExport}
            disabled={isExporting}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 disabled:bg-emerald-400 text-white text-xs font-medium rounded-xl transition-colors shadow-sm self-end sm:self-auto min-w-[150px]"
          >
            {isExporting ? (
              <>
                <svg className="animate-spin h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                Memproses...
              </>
            ) : (
              <>
                <Download className="w-4 h-4" />
                Export Full Report
              </>
            )}
          </button>
        </div>
      )}

      {/* Distribution Chart and program info */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Chart Column */}
        <div className="lg:col-span-2 bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
          <h3 className="text-sm font-semibold text-slate-900 mb-4 flex items-center gap-2">
            <span>Grafik Distribusi Jenis Bantuan Sosial</span>
            <span className="text-xs font-normal text-slate-400">(Estimasi total kuota penyaluran)</span>
          </h3>
          <div className="w-full h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" stroke="#64748b" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis stroke="#64748b" fontSize={11} tickLine={false} axisLine={false} />
                <Tooltip
                  cursor={{ fill: '#f8fafc' }}
                  contentStyle={{ background: '#0f172a', border: 'none', borderRadius: '8px', color: '#fff', fontSize: '12px' }}
                />
                <Bar dataKey="jumlah" radius={[4, 4, 0, 0]} barSize={36}>
                  {chartData.map((entry, index) => (
                    <Cell 
                      key={`cell-${index}`} 
                      fill={
                        index === 0 ? '#10b981' : // emerald-500
                        index === 1 ? '#059669' : // emerald-600
                        index === 2 ? '#34d399' : // emerald-400
                        index === 3 ? '#94a3b8' : // slate-400
                        '#cbd5e1'                 // slate-300
                      } 
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Info Column */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-semibold text-slate-900 mb-3">Informasi Program Bantuan</h3>
            <div className="space-y-3 text-xs">
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                <span className="font-semibold text-slate-900 block mb-0.5">PKH (Prog. Keluarga Harapan)</span>
                <span className="text-slate-500">Bantuan tunai bersyarat untuk kesehatan dan pendidikan keluarga miskin.</span>
              </div>
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                <span className="font-semibold text-slate-900 block mb-0.5">BPNT (Bantuan Pangan Non-Tunai)</span>
                <span className="text-slate-500">E-voucher pangan untuk beras, telur, dan gizi pokok di e-warong resmi.</span>
              </div>
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                <span className="font-semibold text-slate-900 block mb-0.5">BLT & BST</span>
                <span className="text-slate-500">Bantuan Langsung Tunai kompensasi energi (BBM) dan bantuan sosial tunai.</span>
              </div>
            </div>
          </div>
          <div className="mt-4 pt-4 border-t border-slate-100 text-[11px] text-slate-400 flex items-center justify-end font-mono">
            <span>v2.1-Prod</span>
          </div>
        </div>
      </div>

      {/* METRIC DETAILS TABLE - ALWAYS READ-ONLY FOR BOTH ADMIN AND PETUGAS */}
      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
        <div className="bg-slate-50 px-6 py-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div>
            <div className="flex items-center gap-2">
              <span className={`w-2.5 h-2.5 rounded-full ${
                selectedMetric === 'total' ? 'bg-emerald-600' :
                selectedMetric === 'tersalurkan' ? 'bg-emerald-500' : 'bg-rose-500'
              }`} />
              <h3 className="text-sm font-semibold text-slate-900">
                Rincian Data Metrik: {getMetricTitle()}
              </h3>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Menampilkan {filteredList.length} dari estimasi {
                selectedMetric === 'total' ? metrics.total :
                selectedMetric === 'tersalurkan' ? metrics.tersalurkan : metrics.tidakTersalurkan
              } warga terdata.
            </p>
          </div>
          <span className="text-[11px] font-semibold text-slate-500 bg-amber-50 border border-amber-200 text-amber-700 px-2.5 py-1 rounded-full flex items-center gap-1 self-start sm:self-auto font-sans">
            <Eye className="w-3 h-3" /> Mode Lihat Saja (Read-Only)
          </span>
        </div>

        {/* Search & Filter bar for selected KPI */}
        <div className="bg-slate-50/50 px-6 py-3 border-b border-slate-200 flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-slate-400">
              <Search className="w-4 h-4" />
            </span>
            <input
              type="text"
              placeholder="Cari warga berdasarkan nama, NIK, atau alamat..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-4 py-1.5 bg-white border border-slate-200 rounded-xl text-xs placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 transition-all shadow-sm"
            />
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-500 font-medium whitespace-nowrap flex items-center gap-1">
              <Filter className="w-3.5 h-3.5" /> Program:
            </span>
            <select
              value={programFilter}
              onChange={(e) => setProgramFilter(e.target.value)}
              className="bg-white border border-slate-200 rounded-xl px-3 py-1.5 text-xs text-slate-700 focus:outline-none focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 transition-all shadow-sm cursor-pointer"
            >
              <option value="all">Semua Program Bantuan</option>
              <option value="pkh">PKH</option>
              <option value="bpnt">BPNT</option>
              <option value="blt">BLT BBM / BST</option>
              <option value="sembako">Sembako</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/70 border-b border-slate-200 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                <th className="py-3 px-6">Nama Warga</th>
                <th className="py-3 px-6">NIK</th>
                <th className="py-3 px-6">Program Bantuan</th>
                <th className="py-3 px-6">Status</th>
                <th className="py-3 px-6">Tanggal Terima</th>
                <th className="py-3 px-6">Alamat</th>
                <th className="py-3 px-6 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs text-slate-600">
              {filteredList.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-10 px-6 text-center text-slate-400">
                    <div className="flex flex-col items-center justify-center gap-1">
                      <Users className="w-8 h-8 text-slate-300" />
                      <p className="font-medium text-slate-500">Tidak ada data warga ditemukan</p>
                      <p className="text-[11px] text-slate-400">Coba ubah kata kunci pencarian atau filter program Anda.</p>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredList.map((c) => (
                  <tr key={c.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="py-3.5 px-6 font-medium text-slate-900">{c.nama}</td>
                    <td className="py-3.5 px-6 font-mono text-[11px] text-slate-500">{c.nik}</td>
                    <td className="py-3.5 px-6">
                      <span className="px-2 py-0.5 bg-slate-100 rounded text-slate-700 font-medium">
                        {c.jenisBantuan.split(' ')[0]}
                      </span>
                    </td>
                    <td className="py-3.5 px-6">
                      <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-semibold ${
                        c.statusPenyaluran === 'Tersalurkan' ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' :
                        c.statusPenyaluran === 'Tidak Tersalurkan' ? 'bg-rose-50 text-rose-700 border border-rose-100' :
                        'bg-amber-50 text-amber-700 border border-amber-100'
                      }`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${
                          c.statusPenyaluran === 'Tersalurkan' ? 'bg-emerald-500' :
                          c.statusPenyaluran === 'Tidak Tersalurkan' ? 'bg-rose-500' :
                          'bg-amber-500'
                        }`} />
                        {c.statusPenyaluran}
                      </span>
                    </td>
                    <td className="py-3.5 px-6 font-mono text-[11px] text-slate-400">
                      {c.tanggalPenerimaan || '-'}
                    </td>
                    <td className="py-3.5 px-6 max-w-xs truncate text-slate-400" title={c.alamat}>
                      {c.alamat}
                    </td>
                    <td className="py-3.5 px-6 text-right">
                      <button
                        type="button"
                        onClick={() => onSelectCitizen(c.id)}
                        className="inline-flex items-center gap-1.5 px-3 py-1 bg-slate-100 text-slate-700 hover:bg-emerald-600 hover:text-white rounded-lg text-xs font-medium transition-all"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        Detail Penyaluran
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
