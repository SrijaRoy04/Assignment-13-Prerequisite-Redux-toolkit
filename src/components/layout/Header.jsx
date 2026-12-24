import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  Menu,
  Search,
  Bell,
  CalendarDays,
  AlertTriangle,
  Settings,
  BarChart3,
  ChevronDown,
  ShieldCheck,
} from 'lucide-react';
import { formatHeaderDate } from '../../utils/dateUtils';
import { setStudentSearch } from '../../features/filters/filtersSlice';
import {
  selectAttendanceActivityLog,
  selectDashboardStats,
} from '../../features/attendance/attendanceSelectors';

export default function Header({ onOpenMobileMenu }) {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [searchValue, setSearchValue] = useState('');
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const notifRef = useRef(null);
  const profileRef = useRef(null);

  const { adminName, adminRole, academicTerm } = useSelector((state) => state.preferences);
  const { studentsBelowThreshold, threshold } = useSelector(selectDashboardStats);
  const activityLog = useSelector(selectAttendanceActivityLog);

  useEffect(() => {
    function handleClickOutside(event) {
      if (notifRef.current && !notifRef.current.contains(event.target)) {
        setNotifOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setProfileOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleGlobalSearch = (e) => {
    e.preventDefault();
    dispatch(setStudentSearch(searchValue));
    navigate('/students');
  };

  const initials = (adminName || 'AD')
    .split(' ')
    .filter(Boolean)
    .map((p) => p[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  return (
    <header className="sticky top-0 z-30 h-16 bg-white/95 backdrop-blur-sm border-b border-slate-200/80 px-4 sm:px-6 flex items-center justify-between gap-4">
      <div className="flex items-center gap-3 min-w-0 flex-1">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          className="p-2 -ml-2 rounded-xl text-slate-600 hover:bg-slate-100 lg:hidden"
          aria-label="Open navigation menu"
        >
          <Menu className="h-5 w-5" />
        </button>

        {/* Global student search */}
        <form onSubmit={handleGlobalSearch} className="hidden sm:flex items-center relative max-w-md w-full">
          <Search className="h-4 w-4 text-slate-400 absolute left-3.5 pointer-events-none" />
          <input
            type="text"
            value={searchValue}
            onChange={(e) => setSearchValue(e.target.value)}
            placeholder="Search student by ID or name..."
            className="w-full pl-10 pr-4 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl text-slate-800 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 transition-all"
          />
        </form>

        <div className="hidden xl:flex items-center gap-2 text-xs font-medium text-slate-500 ml-2 whitespace-nowrap">
          <CalendarDays className="h-4 w-4 text-indigo-500" />
          <span>{formatHeaderDate()}</span>
          <span className="text-slate-300">•</span>
          <span className="px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 font-semibold">
            {academicTerm}
          </span>
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        {/* Notifications dropdown */}
        <div className="relative" ref={notifRef}>
          <button
            type="button"
            onClick={() => {
              setNotifOpen((prev) => !prev);
              setProfileOpen(false);
            }}
            className="relative p-2 rounded-xl text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-colors"
            aria-label="Notifications"
          >
            <Bell className="h-5 w-5" />
            {studentsBelowThreshold > 0 && (
              <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-rose-500 ring-2 ring-white" />
            )}
          </button>

          {notifOpen && (
            <div className="absolute right-0 mt-2 w-80 bg-white rounded-2xl border border-slate-200 shadow-xl overflow-hidden animate-fade-in">
              <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between">
                <span className="text-sm font-bold text-slate-900">Notifications</span>
                <span className="text-[11px] font-semibold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-full">
                  {activityLog.length} events
                </span>
              </div>

              {studentsBelowThreshold > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setNotifOpen(false);
                    navigate('/low-attendance');
                  }}
                  className="w-full text-left px-4 py-3 bg-rose-50/70 hover:bg-rose-50 border-b border-rose-100 flex items-start gap-2.5 transition-colors"
                >
                  <AlertTriangle className="h-4 w-4 text-rose-600 mt-0.5 shrink-0" />
                  <div>
                    <p className="text-xs font-semibold text-rose-800">
                      {studentsBelowThreshold} student{studentsBelowThreshold > 1 ? 's' : ''} below {threshold}%
                    </p>
                    <p className="text-[11px] text-rose-600 mt-0.5">
                      Click to review low attendance monitoring.
                    </p>
                  </div>
                </button>
              )}

              <div className="max-h-64 overflow-y-auto divide-y divide-slate-100">
                {activityLog.slice(0, 6).map((evt) => (
                  <div key={evt.id} className="px-4 py-2.5 hover:bg-slate-50/70">
                    <p className="text-xs font-semibold text-slate-800">{evt.title}</p>
                    <p className="text-[11px] text-slate-500 mt-0.5 leading-snug">
                      {evt.description}
                    </p>
                  </div>
                ))}
                {activityLog.length === 0 && (
                  <p className="px-4 py-6 text-xs text-center text-slate-400">
                    No recent activity logged.
                  </p>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Profile menu */}
        <div className="relative" ref={profileRef}>
          <button
            type="button"
            onClick={() => {
              setProfileOpen((prev) => !prev);
              setNotifOpen(false);
            }}
            className="flex items-center gap-2.5 pl-1.5 pr-2.5 py-1.5 rounded-xl hover:bg-slate-100 transition-colors"
          >
            <div className="h-8 w-8 rounded-xl bg-gradient-to-br from-slate-800 to-indigo-700 text-white text-xs font-bold flex items-center justify-center shadow-xs">
              {initials}
            </div>
            <div className="hidden md:block text-left leading-tight">
              <p className="text-xs font-semibold text-slate-900 truncate max-w-[140px]">
                {adminName}
              </p>
              <p className="text-[11px] text-slate-500 truncate max-w-[140px]">
                {adminRole}
              </p>
            </div>
            <ChevronDown className="h-4 w-4 text-slate-400 hidden md:block" />
          </button>

          {profileOpen && (
            <div className="absolute right-0 mt-2 w-56 bg-white rounded-2xl border border-slate-200 shadow-xl py-1.5 animate-fade-in">
              <div className="px-3.5 py-2 border-b border-slate-100 mb-1">
                <p className="text-xs font-bold text-slate-900 truncate">{adminName}</p>
                <p className="text-[11px] text-slate-500 flex items-center gap-1 mt-0.5">
                  <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
                  {adminRole}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setProfileOpen(false);
                  navigate('/reports');
                }}
                className="w-full flex items-center gap-2.5 px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
              >
                <BarChart3 className="h-4 w-4 text-slate-400" />
                Attendance Reports
              </button>
              <button
                type="button"
                onClick={() => {
                  setProfileOpen(false);
                  navigate('/settings');
                }}
                className="w-full flex items-center gap-2.5 px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
              >
                <Settings className="h-4 w-4 text-slate-400" />
                System Settings
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
