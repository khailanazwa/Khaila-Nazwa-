/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Citizen, StaffAccount } from './types';
import {
  getStoredCitizens,
  saveStoredCitizens,
  getStoredStaff,
  saveStoredStaff
} from './data';
import Login from './components/Login';
import Dashboard from './components/Dashboard';
import DataPenerima from './components/DataPenerima';
import PenyaluranDetail from './components/PenyaluranDetail';
import KelolaAkun from './components/KelolaAkun';
import LogoutModal from './components/LogoutModal';
import {
  LayoutDashboard,
  Users,
  Send,
  UserCheck,
  LogOut,
  Menu,
  X,
  HeartHandshake,
  Landmark
} from 'lucide-react';

export default function App() {
  // State for session
  const [currentUser, setCurrentUser] = useState<StaffAccount | null>(() => {
    const saved = localStorage.getItem('dinsos_current_user');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        return null;
      }
    }
    return null;
  });

  // State for data
  const [citizens, setCitizens] = useState<Citizen[]>(() => getStoredCitizens());
  const [staffAccounts, setStaffAccounts] = useState<StaffAccount[]>(() => getStoredStaff());

  // Navigation and routing
  const [currentTab, setCurrentTab] = useState<'dashboard' | 'penerima' | 'penyaluran' | 'akun'>('dashboard');
  const [selectedCitizenId, setSelectedCitizenId] = useState<string>('1'); // Default to first citizen
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isLogoutModalOpen, setIsLogoutModalOpen] = useState(false);

  // Sync state to local storage on changes
  useEffect(() => {
    saveStoredCitizens(citizens);
  }, [citizens]);

  useEffect(() => {
    saveStoredStaff(staffAccounts);
  }, [staffAccounts]);

  const handleLoginSuccess = (user: StaffAccount) => {
    setCurrentUser(user);
    localStorage.setItem('dinsos_current_user', JSON.stringify(user));
    setCurrentTab('dashboard');
  };

  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem('dinsos_current_user');
    setIsLogoutModalOpen(false);
  };

  // CRUD actions for Citizens (Penerima)
  const handleAddCitizen = (newCitizen: Omit<Citizen, 'id'>) => {
    const id = (Math.max(...citizens.map((c) => parseInt(c.id) || 0)) + 1).toString();
    const citizenWithId: Citizen = {
      ...newCitizen,
      id
    };
    setCitizens((prev) => [citizenWithId, ...prev]);
  };

  const handleUpdateCitizen = (updatedCitizen: Citizen) => {
    setCitizens((prev) =>
      prev.map((c) => (c.id === updatedCitizen.id ? updatedCitizen : c))
    );
  };

  const handleDeleteCitizen = (id: string) => {
    setCitizens((prev) => prev.filter((c) => c.id !== id));
    // If the deleted citizen was selected, default to another one or clear it
    if (selectedCitizenId === id) {
      const remaining = citizens.filter((c) => c.id !== id);
      if (remaining.length > 0) {
        setSelectedCitizenId(remaining[0].id);
      }
    }
  };

  // CRUD actions for Staff Accounts
  const handleAddStaff = (newStaff: Omit<StaffAccount, 'id'>) => {
    const id = 'acc' + (staffAccounts.length + 1);
    const staffWithId: StaffAccount = {
      ...newStaff,
      id
    };
    setStaffAccounts((prev) => [...prev, staffWithId]);
  };

  const handleUpdateStaff = (updatedStaff: StaffAccount) => {
    setStaffAccounts((prev) =>
      prev.map((s) => (s.id === updatedStaff.id ? updatedStaff : s))
    );
    // If updating self, reflect session state
    if (currentUser && currentUser.id === updatedStaff.id) {
      setCurrentUser(updatedStaff);
      localStorage.setItem('dinsos_current_user', JSON.stringify(updatedStaff));
    }
  };

  const handleDeleteStaff = (id: string) => {
    setStaffAccounts((prev) => prev.filter((s) => s.id !== id));
  };

  // Navigate to particular citizen penyaluran detail
  const handleSelectCitizen = (id: string) => {
    setSelectedCitizenId(id);
    setCurrentTab('penyaluran');
    setIsMobileMenuOpen(false);
  };

  // Get selected citizen data
  const selectedCitizen = citizens.find((c) => c.id === selectedCitizenId) || citizens[0];

  // If not logged in, render Login gate screen
  if (!currentUser) {
    return <Login staffAccounts={staffAccounts} onLoginSuccess={handleLoginSuccess} />;
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col md:flex-row text-slate-800">
      
      {/* 1. SIDEBAR NAVIGATION - DESKTOP */}
      <aside className="hidden md:flex flex-col w-64 bg-slate-900 text-white shrink-0 border-r border-slate-800">
        {/* Brand Header */}
        <div className="p-5 border-b border-slate-800 flex items-center gap-3">
          <div className="p-1.5 bg-emerald-600 rounded-lg">
            <HeartHandshake className="w-6 h-6 text-white" />
          </div>
          <div>
            <span className="block font-black text-sm tracking-tight">SI-BANTUAN</span>
            <span className="block text-[10px] font-mono font-medium text-slate-400">SERAH TERIMA & VERIFIKASI</span>
          </div>
        </div>

        {/* User Info Card */}
        <div className="p-4 mx-4 my-4 bg-slate-950/50 border border-slate-800 rounded-xl">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-emerald-600/20 text-emerald-400 flex items-center justify-center font-bold text-sm border border-emerald-800">
              {currentUser.nama.substring(0, 2).toUpperCase()}
            </div>
            <div className="min-w-0 flex-1">
              <span className="block text-xs font-semibold truncate text-slate-100">{currentUser.nama}</span>
              <span className="block text-[10px] font-mono text-emerald-400 uppercase tracking-wider mt-0.5">
                {currentUser.role === 'admin' ? '🛡️ Administrator' : '📋 Petugas Lapangan'}
              </span>
            </div>
          </div>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 px-3 space-y-1">
          <button
            type="button"
            id="nav-dashboard"
            onClick={() => setCurrentTab('dashboard')}
            className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-medium transition-colors ${
              currentTab === 'dashboard'
                ? 'bg-emerald-600 text-white shadow-md'
                : 'text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
          >
            <LayoutDashboard className="w-4 h-4" />
            Dashboard Utama
          </button>

          <button
            type="button"
            id="nav-penerima"
            onClick={() => setCurrentTab('penerima')}
            className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-medium transition-colors ${
              currentTab === 'penerima'
                ? 'bg-emerald-600 text-white shadow-md'
                : 'text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
          >
            <Users className="w-4 h-4" />
            Data Penerima (CRUD)
          </button>

          <button
            type="button"
            id="nav-penyaluran"
            onClick={() => setCurrentTab('penyaluran')}
            className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-medium transition-colors ${
              currentTab === 'penyaluran'
                ? 'bg-emerald-600 text-white shadow-md'
                : 'text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
          >
            <Send className="w-4 h-4" />
            Penyaluran (Detail)
          </button>

          <button
            type="button"
            id="nav-akun"
            onClick={() => setCurrentTab('akun')}
            className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-medium transition-colors ${
              currentTab === 'akun'
                ? 'bg-emerald-600 text-white shadow-md'
                : 'text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
          >
            <UserCheck className="w-4 h-4" />
            Kelola Akun Staf
          </button>
        </nav>

        {/* Logout section */}
        <div className="p-4 border-t border-slate-800">
          <button
            type="button"
            id="nav-logout-btn"
            onClick={() => setIsLogoutModalOpen(true)}
            className="w-full flex items-center gap-3 px-3 py-2 text-rose-400 hover:text-rose-300 hover:bg-rose-950/20 rounded-xl text-xs font-medium transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            Keluar Sistem
          </button>
        </div>
      </aside>

      {/* 2. MOBILE TOP NAVIGATION HEADER */}
      <header className="md:hidden bg-slate-900 text-white p-4 flex justify-between items-center z-20 shrink-0 border-b border-slate-800">
        <div className="flex items-center gap-2.5">
          <div className="p-1 bg-emerald-600 rounded">
            <HeartHandshake className="w-5 h-5 text-white" />
          </div>
          <div>
            <span className="block font-extrabold text-xs tracking-wider">SI-BANTUAN</span>
            <span className="block text-[9px] font-mono text-emerald-400">SERAH TERIMA & VERIFIKASI</span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Quick status role indicator on mobile */}
          <span className="text-[10px] font-mono px-2 py-0.5 bg-slate-800 rounded border border-slate-700 uppercase">
            {currentUser.role}
          </span>
          <button
            type="button"
            id="mobile-menu-toggle"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="p-1.5 hover:bg-slate-800 rounded-lg text-slate-300 hover:text-white transition-colors"
          >
            {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </header>

      {/* 3. MOBILE MENU DRAWER OVERLAY */}
      {isMobileMenuOpen && (
        <div className="md:hidden fixed inset-0 z-30 bg-slate-900/65 backdrop-blur-sm pt-[57px] flex justify-end">
          <div className="w-64 bg-slate-900 text-white flex flex-col h-full shadow-2xl animate-slide-left border-l border-slate-800">
            {/* User Info Card */}
            <div className="p-4 border-b border-slate-800 bg-slate-950/40">
              <span className="block text-xs font-bold truncate">{currentUser.nama}</span>
              <span className="block text-[10px] font-mono text-emerald-400 uppercase mt-0.5">
                {currentUser.role === 'admin' ? '🛡️ Administrator' : '📋 Petugas Lapangan'}
              </span>
            </div>

            {/* Links */}
            <nav className="flex-1 p-3 space-y-1">
              <button
                type="button"
                id="mobile-nav-dashboard"
                onClick={() => {
                  setCurrentTab('dashboard');
                  setIsMobileMenuOpen(false);
                }}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-semibold ${
                  currentTab === 'dashboard' ? 'bg-emerald-600 text-white' : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                }`}
              >
                <LayoutDashboard className="w-4 h-4" />
                Dashboard Utama
              </button>

              <button
                type="button"
                id="mobile-nav-penerima"
                onClick={() => {
                  setCurrentTab('penerima');
                  setIsMobileMenuOpen(false);
                }}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-semibold ${
                  currentTab === 'penerima' ? 'bg-emerald-600 text-white' : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                }`}
              >
                <Users className="w-4 h-4" />
                Data Penerima (CRUD)
              </button>

              <button
                type="button"
                id="mobile-nav-penyaluran"
                onClick={() => {
                  setCurrentTab('penyaluran');
                  setIsMobileMenuOpen(false);
                }}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-semibold ${
                  currentTab === 'penyaluran' ? 'bg-emerald-600 text-white' : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                }`}
              >
                <Send className="w-4 h-4" />
                Penyaluran (Detail)
              </button>

              <button
                type="button"
                id="mobile-nav-akun"
                onClick={() => {
                  setCurrentTab('akun');
                  setIsMobileMenuOpen(false);
                }}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-semibold ${
                  currentTab === 'akun' ? 'bg-emerald-600 text-white' : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                }`}
              >
                <UserCheck className="w-4 h-4" />
                Kelola Akun Staf
              </button>
            </nav>

            {/* Logout */}
            <div className="p-4 border-t border-slate-800">
              <button
                type="button"
                id="mobile-nav-logout-btn"
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  setIsLogoutModalOpen(true);
                }}
                className="w-full flex items-center gap-3 px-3 py-2 text-rose-400 hover:bg-rose-950/20 rounded-xl text-xs font-semibold cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                Keluar Sistem
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 4. MAIN WORKSPACE CONTENT */}
      <main className="flex-1 flex flex-col min-w-0 overflow-y-auto">
        {/* Top Header Panel (desktop view only) */}
        <header className="hidden md:flex items-center justify-between h-14 px-6 bg-white border-b border-slate-200">
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-bold text-slate-500 bg-slate-100 border border-slate-200 px-2.5 py-0.5 rounded-full uppercase tracking-wider">
              Kawasan Kerja Lapangan
            </span>
          </div>


        </header>

        {/* Dynamic Inner Component Body */}
        <div className="p-6 max-w-7xl w-full mx-auto flex-1">
          {currentTab === 'dashboard' && (
            <Dashboard
              citizens={citizens}
              role={currentUser.role}
              onSelectCitizen={handleSelectCitizen}
            />
          )}

          {currentTab === 'penerima' && (
            <DataPenerima
              citizens={citizens}
              role={currentUser.role}
              onAddCitizen={handleAddCitizen}
              onUpdateCitizen={handleUpdateCitizen}
              onDeleteCitizen={handleDeleteCitizen}
              onSelectCitizen={handleSelectCitizen}
            />
          )}

          {currentTab === 'penyaluran' && (
            <PenyaluranDetail
              citizen={selectedCitizen}
              role={currentUser.role}
              onBack={() => setCurrentTab('penerima')}
              onSave={handleUpdateCitizen}
            />
          )}

          {currentTab === 'akun' && (
            <KelolaAkun
              staffAccounts={staffAccounts}
              role={currentUser.role}
              onAddStaff={handleAddStaff}
              onUpdateStaff={handleUpdateStaff}
              onDeleteStaff={handleDeleteStaff}
            />
          )}
        </div>
      </main>

      {/* 5. LOGOUT MODAL POP-UP OVERLAY */}
      <LogoutModal
        isOpen={isLogoutModalOpen}
        onConfirm={handleLogout}
        onCancel={() => setIsLogoutModalOpen(false)}
      />
    </div>
  );
}
