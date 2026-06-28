/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Citizen {
  id: string;
  nik: string;
  nama: string;
  alamat: string;
  jenisBantuan: string; // e.g. "PKH", "BPNT", "BLT BBM", "Sembako"
  statusPenyaluran: 'Tersalurkan' | 'Tidak Tersalurkan' | 'Proses';
  tanggalPenerimaan: string;
  jumlahBantuan: string; // e.g. "Rp 600.000" or similar
  lokasiPenyaluran: string;
  fotoBukti: string | null; // Data URL or placeholder
  tandaTangan: string | null; // Data URL of signature canvas
  catatan?: string;
}

export interface StaffAccount {
  id: string;
  nama: string;
  username: string;
  role: 'admin' | 'petugas';
  status: 'Aktif' | 'Nonaktif';
  email: string;
  telepon: string;
}

export type MetricType = 'total' | 'tersalurkan' | 'tidak_tersalurkan';
