/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { StaffAccount } from '../types';
import { Lock, User, HeartHandshake, Eye, EyeOff, ShieldAlert, Key, Landmark } from 'lucide-react';

interface LoginProps {
  staffAccounts: StaffAccount[];
  onLoginSuccess: (user: StaffAccount) => void;
}

export default function Login({ staffAccounts, onLoginSuccess }: LoginProps) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [infoMsg, setInfoMsg] = useState('');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setInfoMsg('');

    if (!username.trim() || !password.trim()) {
      setErrorMsg('Harap masukkan Username dan Kata Sandi!');
      return;
    }

    // Check staff account matching
    const foundUser = staffAccounts.find(
      (acc) => acc.username === username.toLowerCase().trim()
    );

    if (foundUser) {
      if (foundUser.status === 'Nonaktif') {
        setErrorMsg('Akun Anda dinonaktifkan oleh administrator Dinsos.');
        return;
      }
      // For the sake of prototype, any password works, but let's say it must be at least 4 chars
      if (password.length < 4) {
        setErrorMsg('Kata sandi salah! (Minimal 4 karakter untuk simulasi)');
        return;
      }
      onLoginSuccess(foundUser);
    } else {
      setErrorMsg('Username tidak terdaftar di sistem Dinsos!');
    }
  };

  // Helper buttons to quickly prefill and login with the 2 roles
  const quickLogin = (role: 'petugas' | 'admin') => {
    setErrorMsg('');
    setInfoMsg('');
    const matched = staffAccounts.find((acc) => acc.role === role && acc.status === 'Aktif');
    if (matched) {
      setUsername(matched.username);
      setPassword('dinsos123'); // Preset password
      onLoginSuccess(matched);
    }
  };

  const handleForgotPassword = () => {
    setInfoMsg('Lupa kata sandi? Silakan hubungi Bidang Data dan Informasi (IT) Dinas Sosial untuk mereset kata sandi Anda.');
    setErrorMsg('');
  };

  const handleNoAccount = () => {
    setInfoMsg('Pendaftaran akun baru hanya dapat dilakukan oleh Kepala Seksi atau Administrator Sistem melalui menu Kelola Akun.');
    setErrorMsg('');
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
      
      {/* Background decoration */}
      <div className="absolute top-0 left-0 w-full h-40 bg-gradient-to-b from-slate-200/40 to-transparent pointer-events-none" />
      <div className="absolute -top-12 -left-12 w-64 h-64 rounded-full bg-emerald-100/30 blur-3xl pointer-events-none" />
      <div className="absolute top-1/2 right-0 w-80 h-80 rounded-full bg-emerald-100/20 blur-3xl pointer-events-none" />

      <div className="sm:mx-auto sm:w-full sm:max-w-md z-10">
        
        {/* Emblem Badge and Brand Title */}
        <div className="flex flex-col items-center">
          <div className="w-14 h-14 bg-emerald-600 rounded-2xl flex items-center justify-center shadow-lg shadow-emerald-600/10 mb-4 border border-emerald-500/20">
            <HeartHandshake className="w-8 h-8 text-white" />
          </div>
          <div className="flex items-center gap-1.5 px-3 py-1 bg-emerald-50 border border-emerald-100 rounded-full text-[10px] font-bold text-emerald-700 tracking-wider uppercase">
            <Landmark className="w-3.5 h-3.5" />
            Kementerian Sosial RI
          </div>
          <h2 className="mt-3 text-center text-2xl font-black text-slate-900 tracking-tight font-sans">
            Sistem Digital Bukti Serah Terima dan Verifikasi Bantuan
          </h2>
          <p className="mt-1 text-center text-xs text-slate-500 max-w-sm">
            Portal Pencatatan Penerima, Bukti Serah Terima Foto & Tanda Tangan Digital, dan Verifikasi Lapangan Real-Time
          </p>
        </div>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md z-10">
        <div className="bg-white py-8 px-6 sm:px-10 rounded-3xl border border-slate-200 shadow-xl space-y-6">
          
          <div className="border-b border-slate-100 pb-2 text-center">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-widest">
              Silakan Masuk
            </span>
          </div>

          {errorMsg && (
            <div className="p-3.5 bg-rose-50 border border-rose-200 rounded-xl text-rose-700 text-xs flex items-start gap-2.5 font-medium animate-shake">
              <ShieldAlert className="w-4 h-4 flex-shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {infoMsg && (
            <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-800 text-xs flex items-start gap-2.5 font-medium animate-fade-in">
              <Key className="w-4 h-4 flex-shrink-0 mt-0.5" />
              <span>{infoMsg}</span>
            </div>
          )}

          <form className="space-y-4" onSubmit={handleLogin}>
            
            {/* Username Input */}
            <div>
              <label htmlFor="username-input" className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Username Pegawai
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <User className="h-4 w-4 text-slate-400" />
                </div>
                <input
                  id="username-input"
                  name="username"
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Masukkan username anda"
                  className="block w-full pl-10 pr-3 py-2.5 bg-slate-50 hover:bg-slate-100/50 focus:bg-white text-xs border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all text-slate-800 font-mono"
                />
              </div>
            </div>

            {/* Password Input */}
            <div>
              <div className="flex justify-between items-center mb-1.5">
                <label htmlFor="password-input" className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider">
                  Kata Sandi
                </label>
                <button
                  type="button"
                  id="forgot-password-link"
                  onClick={handleForgotPassword}
                  className="text-[11px] text-emerald-600 hover:text-emerald-800 hover:underline transition-all"
                >
                  Lupa kata sandi?
                </button>
              </div>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Lock className="h-4 w-4 text-slate-400" />
                </div>
                <input
                  id="password-input"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="block w-full pl-10 pr-10 py-2.5 bg-slate-50 hover:bg-slate-100/50 focus:bg-white text-xs border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all text-slate-800 font-mono"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Login button */}
            <div className="pt-2">
              <button
                type="submit"
                id="login-submit-btn"
                className="w-full py-2.5 px-4 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-xl focus:outline-none focus:ring-4 focus:ring-emerald-500/30 transition-transform hover:scale-[1.01] shadow-md shadow-emerald-600/10 cursor-pointer"
              >
                Masuk ke Aplikasi
              </button>
            </div>
          </form>

          {/* No account prompt */}
          <div className="text-center pt-2">
            <button
              type="button"
              id="no-account-link"
              onClick={handleNoAccount}
              className="text-xs text-slate-500 hover:text-slate-700 hover:underline"
            >
              Belum punya akun? <span className="text-emerald-600 font-semibold">Hubungi Admin</span>
            </button>
          </div>

          {/* Quick Simulation Mode triggers (Masuk sebagai Petugas & Masuk sebagai Admin) */}
          <div className="border-t border-slate-100 pt-5 space-y-3">
            <span className="block text-[10px] font-bold text-center text-slate-400 uppercase tracking-widest">
              SIMULASI LOGIN PERAN (CEPAT)
            </span>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                id="quick-login-petugas"
                onClick={() => quickLogin('petugas')}
                className="py-2.5 px-3 bg-zinc-100 hover:bg-zinc-200 border border-zinc-200 rounded-xl text-slate-800 text-xs font-semibold flex flex-col items-center gap-1 transition-all"
              >
                <span className="text-[10px] font-bold text-emerald-600">ROLE 1</span>
                <span>Masuk sebagai Petugas</span>
              </button>
              <button
                type="button"
                id="quick-login-admin"
                onClick={() => quickLogin('admin')}
                className="py-2.5 px-3 bg-emerald-600 hover:bg-emerald-700 rounded-xl text-white text-xs font-semibold flex flex-col items-center gap-1 transition-all"
              >
                <span className="text-[10px] font-bold text-emerald-200">ROLE 2</span>
                <span>Masuk sebagai Admin</span>
              </button>
            </div>
          </div>

        </div>
      </div>

      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center text-[11px] text-slate-400 mt-8 z-10">
        Sistem Digital Bukti Serah Terima dan Verifikasi Bantuan © {new Date().getFullYear()}. All rights reserved.
      </div>
    </div>
  );
}
