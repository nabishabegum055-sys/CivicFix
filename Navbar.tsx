import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useNotifications } from '../context/NotificationContext';
import {
  ShieldAlert,
  PlusCircle,
  MapPin,
  Compass,
  Bell,
  User as UserIcon,
  LogOut,
  LayoutDashboard,
  Sparkles,
  ChevronDown,
  Layers,
  Award,
  Menu,
  X,
  RefreshCw,
} from 'lucide-react';
import { seedApi } from '../services/api';
import { useToast } from '../context/ToastContext';

export function Navbar() {
  const { user, isAuthenticated, logout, demoLoginAs } = useAuth();
  const { unreadCount } = useNotifications();
  const navigate = useNavigate();
  const location = useLocation();
  const toast = useToast();

  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isDemoMenuOpen, setIsDemoMenuOpen] = useState(false);
  const [isResetting, setIsResetting] = useState(false);

  const isActive = (path: string) => location.pathname === path;

  const handleResetData = async () => {
    try {
      setIsResetting(true);
      await seedApi.reset();
      toast.success('Demo sample data reset successfully!');
      window.location.reload();
    } catch (err) {
      toast.error('Failed to reset demo data.');
    } finally {
      setIsResetting(false);
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Brand Logo */}
          <div className="flex items-center gap-6">
            <Link to="/" className="flex items-center gap-2.5 group">
              <div className="w-10 h-10 rounded-xl bg-emerald-600 flex items-center justify-center text-white shadow-md shadow-emerald-600/20 group-hover:scale-105 transition-transform">
                <ShieldAlert className="w-6 h-6" />
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="font-extrabold text-lg text-slate-900 tracking-tight">CivicFix</span>
                  <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800 uppercase tracking-wider">
                    AI
                  </span>
                </div>
                <p className="text-[10px] text-slate-500 font-medium hidden sm:block -mt-1">
                  Smart Municipal Resolution
                </p>
              </div>
            </Link>

            {/* Desktop Navigation Links */}
            <nav className="hidden md:flex items-center gap-1">
              <Link
                to="/issues"
                className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-1.5 ${
                  isActive('/issues') ? 'text-emerald-700 bg-emerald-50' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                }`}
              >
                <Compass className="w-4 h-4" />
                Explore Issues
              </Link>
              <Link
                to="/map"
                className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-1.5 ${
                  isActive('/map') ? 'text-emerald-700 bg-emerald-50' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                }`}
              >
                <MapPin className="w-4 h-4" />
                Issue Map
              </Link>

              {/* Role-Specific Dashboard Link */}
              {isAuthenticated && user?.role === 'citizen' && (
                <Link
                  to="/dashboard"
                  className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-1.5 ${
                    isActive('/dashboard') ? 'text-emerald-700 bg-emerald-50' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                  }`}
                >
                  <LayoutDashboard className="w-4 h-4" />
                  My Dashboard
                </Link>
              )}

              {isAuthenticated && user?.role === 'admin' && (
                <Link
                  to="/admin"
                  className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-1.5 ${
                    isActive('/admin') || location.pathname.startsWith('/admin') ? 'text-purple-700 bg-purple-50' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                  }`}
                >
                  <Layers className="w-4 h-4 text-purple-600" />
                  Admin Console
                </Link>
              )}

              {isAuthenticated && user?.role === 'officer' && (
                <Link
                  to="/officer"
                  className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-1.5 ${
                    isActive('/officer') ? 'text-blue-700 bg-blue-50' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                  }`}
                >
                  <ShieldAlert className="w-4 h-4 text-blue-600" />
                  Field Officer Desk
                </Link>
              )}
            </nav>
          </div>

          {/* Right Section: Actions, Notifications, Role Switcher */}
          <div className="flex items-center gap-3">
            {/* Quick Demo Role Switcher (Hackathon Essential) */}
            <div className="relative">
              <button
                onClick={() => setIsDemoMenuOpen(!isDemoMenuOpen)}
                className="hidden lg:flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-slate-50 text-xs font-semibold text-slate-700 hover:bg-slate-100 transition-colors"
                title="Switch Demo Role"
              >
                <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                <span>
                  {user ? `Role: ${user.role.toUpperCase()}` : 'Demo Switcher'}
                </span>
                <ChevronDown className="w-3 h-3 text-slate-400" />
              </button>

              {isDemoMenuOpen && (
                <div className="absolute right-0 mt-2 w-56 rounded-xl bg-white shadow-xl border border-slate-100 p-2 z-50 animate-in fade-in slide-in-from-top-2">
                  <div className="px-2 py-1.5 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                    Quick Role Switch (Demo)
                  </div>
                  <button
                    onClick={() => {
                      demoLoginAs('citizen');
                      setIsDemoMenuOpen(false);
                      navigate('/dashboard');
                    }}
                    className="w-full text-left px-2.5 py-2 rounded-lg text-xs font-medium text-slate-700 hover:bg-emerald-50 hover:text-emerald-800 flex items-center justify-between"
                  >
                    <span>👤 Citizen Account</span>
                    <span className="text-[10px] text-emerald-600 font-semibold bg-emerald-100 px-1.5 py-0.5 rounded">Aarav</span>
                  </button>
                  <button
                    onClick={() => {
                      demoLoginAs('admin');
                      setIsDemoMenuOpen(false);
                      navigate('/admin');
                    }}
                    className="w-full text-left px-2.5 py-2 rounded-lg text-xs font-medium text-slate-700 hover:bg-purple-50 hover:text-purple-800 flex items-center justify-between"
                  >
                    <span>🏛️ Municipal Admin</span>
                    <span className="text-[10px] text-purple-600 font-semibold bg-purple-100 px-1.5 py-0.5 rounded">Sarah</span>
                  </button>
                  <button
                    onClick={() => {
                      demoLoginAs('officer');
                      setIsDemoMenuOpen(false);
                      navigate('/officer');
                    }}
                    className="w-full text-left px-2.5 py-2 rounded-lg text-xs font-medium text-slate-700 hover:bg-blue-50 hover:text-blue-800 flex items-center justify-between"
                  >
                    <span>👷 Field Officer</span>
                    <span className="text-[10px] text-blue-600 font-semibold bg-blue-100 px-1.5 py-0.5 rounded">Rajesh</span>
                  </button>

                  <div className="border-t border-slate-100 my-1 pt-1">
                    <button
                      onClick={handleResetData}
                      disabled={isResetting}
                      className="w-full text-left px-2.5 py-1.5 rounded-lg text-[11px] font-medium text-slate-500 hover:bg-slate-50 flex items-center gap-1.5"
                    >
                      <RefreshCw className={`w-3 h-3 ${isResetting ? 'animate-spin text-emerald-600' : ''}`} />
                      Reset Demo Sample Data
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Report an Issue CTA */}
            <Link
              to="/report"
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-emerald-600 text-white font-medium text-sm shadow-sm hover:bg-emerald-700 active:scale-95 transition-all"
            >
              <PlusCircle className="w-4 h-4" />
              <span className="hidden sm:inline">Report an Issue</span>
              <span className="sm:hidden">Report</span>
            </Link>

            {isAuthenticated ? (
              <>
                {/* Notification Bell */}
                <Link
                  to="/notifications"
                  className="relative p-2 rounded-xl text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors"
                  title="Notifications"
                >
                  <Bell className="w-5 h-5" />
                  {unreadCount > 0 && (
                    <span className="absolute top-1.5 right-1.5 w-4 h-4 rounded-full bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center animate-pulse">
                      {unreadCount > 9 ? '9+' : unreadCount}
                    </span>
                  )}
                </Link>

                {/* Profile Dropdown */}
                <div className="relative">
                  <button
                    onClick={() => setIsProfileOpen(!isProfileOpen)}
                    className="flex items-center gap-2 p-1.5 rounded-xl border border-slate-200 hover:bg-slate-50 transition-colors"
                  >
                    <img
                      src={user?.avatar || `https://api.dicebear.com/7.x/bottts/svg?seed=${user?.name}`}
                      alt={user?.name}
                      className="w-7 h-7 rounded-lg object-cover bg-slate-100"
                    />
                    <span className="text-xs font-semibold text-slate-800 hidden md:block max-w-[100px] truncate">
                      {user?.name.split(' ')[0]}
                    </span>
                    <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                  </button>

                  {isProfileOpen && (
                    <div className="absolute right-0 mt-2 w-64 rounded-2xl bg-white shadow-2xl border border-slate-100 p-2 z-50">
                      <div className="p-3 border-b border-slate-100">
                        <div className="font-bold text-sm text-slate-900">{user?.name}</div>
                        <div className="text-xs text-slate-500 truncate">{user?.email}</div>
                        <div className="mt-2 flex items-center justify-between">
                          <span
                            className={`inline-flex items-center px-2 py-0.5 rounded text-[11px] font-bold uppercase tracking-wider ${
                              user?.role === 'admin'
                                ? 'bg-purple-100 text-purple-800'
                                : user?.role === 'officer'
                                ? 'bg-blue-100 text-blue-800'
                                : 'bg-emerald-100 text-emerald-800'
                            }`}
                          >
                            {user?.role}
                          </span>
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-600 bg-amber-50 px-2 py-0.5 rounded-md">
                            <Award className="w-3.5 h-3.5" />
                            {user?.points || 0} pts
                          </span>
                        </div>
                      </div>

                      <div className="py-1">
                        {user?.role === 'citizen' && (
                          <Link
                            to="/dashboard"
                            onClick={() => setIsProfileOpen(false)}
                            className="flex items-center gap-2 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 rounded-lg"
                          >
                            <LayoutDashboard className="w-4 h-4 text-slate-400" />
                            Citizen Dashboard
                          </Link>
                        )}
                        {user?.role === 'admin' && (
                          <Link
                            to="/admin"
                            onClick={() => setIsProfileOpen(false)}
                            className="flex items-center gap-2 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 rounded-lg"
                          >
                            <Layers className="w-4 h-4 text-purple-500" />
                            Admin Console
                          </Link>
                        )}
                        {user?.role === 'officer' && (
                          <Link
                            to="/officer"
                            onClick={() => setIsProfileOpen(false)}
                            className="flex items-center gap-2 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 rounded-lg"
                          >
                            <ShieldAlert className="w-4 h-4 text-blue-500" />
                            Officer Tasks
                          </Link>
                        )}
                        <Link
                          to="/my-issues"
                          onClick={() => setIsProfileOpen(false)}
                          className="flex items-center gap-2 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 rounded-lg"
                        >
                          <Compass className="w-4 h-4 text-slate-400" />
                          My Reported Issues
                        </Link>
                        <Link
                          to="/profile"
                          onClick={() => setIsProfileOpen(false)}
                          className="flex items-center gap-2 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 rounded-lg"
                        >
                          <UserIcon className="w-4 h-4 text-slate-400" />
                          Profile & Badges
                        </Link>
                      </div>

                      <div className="border-t border-slate-100 pt-1">
                        <button
                          onClick={() => {
                            setIsProfileOpen(false);
                            logout();
                            navigate('/');
                          }}
                          className="w-full flex items-center gap-2 px-3 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                        >
                          <LogOut className="w-4 h-4" />
                          Sign Out
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  to="/login"
                  className="px-3 py-1.5 text-sm font-medium text-slate-700 hover:text-slate-900 rounded-lg hover:bg-slate-100 transition-colors"
                >
                  Log In
                </Link>
                <Link
                  to="/register"
                  className="hidden sm:inline-flex px-3.5 py-1.5 text-sm font-medium text-emerald-700 bg-emerald-50 hover:bg-emerald-100 rounded-lg transition-colors border border-emerald-200"
                >
                  Register
                </Link>
              </div>
            )}

            {/* Mobile Menu Button */}
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="md:hidden p-2 rounded-xl text-slate-600 hover:bg-slate-100"
            >
              {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {isMenuOpen && (
        <div className="md:hidden border-t border-slate-200 bg-white px-4 pt-2 pb-4 space-y-2">
          <Link
            to="/issues"
            onClick={() => setIsMenuOpen(false)}
            className="block px-3 py-2 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Explore Issues
          </Link>
          <Link
            to="/map"
            onClick={() => setIsMenuOpen(false)}
            className="block px-3 py-2 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Live Issue Map
          </Link>
          {isAuthenticated && (
            <>
              <Link
                to={user?.role === 'admin' ? '/admin' : user?.role === 'officer' ? '/officer' : '/dashboard'}
                onClick={() => setIsMenuOpen(false)}
                className="block px-3 py-2 rounded-lg text-sm font-medium text-emerald-700 bg-emerald-50"
              >
                Dashboard ({user?.role})
              </Link>
              <Link
                to="/my-issues"
                onClick={() => setIsMenuOpen(false)}
                className="block px-3 py-2 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                My Reported Complaints
              </Link>
              <Link
                to="/notifications"
                onClick={() => setIsMenuOpen(false)}
                className="block px-3 py-2 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Notifications ({unreadCount})
              </Link>
            </>
          )}
        </div>
      )}
    </header>
  );
}
