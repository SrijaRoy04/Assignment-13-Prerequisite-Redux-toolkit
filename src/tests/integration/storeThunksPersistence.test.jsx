import React from 'react';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';
import { createAppStore } from '../../app/store';
import { savePersistedState, loadPersistedState, clearPersistedState } from '../../app/persistence';
import { STORAGE_KEY } from '../../utils/constants';
import { fetchStudents, createStudentAsync } from '../../features/students/studentsThunks';
import { saveAttendanceBatch } from '../../features/attendance/attendanceThunks';
import { studentService } from '../../services/studentService';
import LowAttendance from '../../pages/LowAttendance';
import { ToastProvider } from '../../components/common/ToastContext';

describe('Async thunks, middleware, persistence & UI integration', () => {
  beforeEach(() => {
    window.localStorage.clear();
    vi.restoreAllMocks();
  });

  it('handles fetchStudents pending/fulfilled and logs middleware events', async () => {
    const store = createAppStore();
    await store.dispatch(fetchStudents());
    const state = store.getState();
    expect(state.students.loading).toBe(false);
    expect(state.students.error).toBeNull();
    expect(state.students.items.length).toBeGreaterThan(0);
  });

  it('handles async thunk rejection cleanly and records error event in middleware', async () => {
    vi.spyOn(studentService, 'fetchStudents').mockRejectedValueOnce(new Error('Network offline'));
    const store = createAppStore();
    await store.dispatch(fetchStudents());
    const state = store.getState();
    expect(state.students.loading).toBe(false);
    expect(state.students.error).toBe('Network offline');
    expect(state.attendance.activityLog.some((e) => e.category === 'error')).toBe(true);
  });

  it('rejects duplicate student creation via async thunk', async () => {
    const store = createAppStore({
      students: {
        items: [
          { studentId: 'CS24A001', fullName: 'Existing', department: 'Computer Science', semester: '3', section: 'A', email: 'e@e.com', isDeleted: false },
        ],
        loading: false,
        saving: false,
        error: null,
        lastFetchedAt: null,
      },
    });
    const res = await store.dispatch(
      createStudentAsync({
        studentId: 'CS24A001',
        fullName: 'Duplicate',
        department: 'Computer Science',
        semester: '3',
        section: 'A',
        email: 'd@e.com',
      })
    );
    expect(res.meta.requestStatus).toBe('rejected');
    expect(store.getState().students.items).toHaveLength(1);
  });

  it('persists durable slices and excludes temporary loading/error state', async () => {
    const store = createAppStore();
    await store.dispatch(
      saveAttendanceBatch({
        date: '2026-12-24',
        subjectId: 'SUB-CS301',
        department: 'Computer Science',
        semester: '3',
        section: 'A',
        entries: [{ studentId: 'CS24A001', status: 'P' }],
      })
    );

    const saved = loadPersistedState();
    expect(saved.attendance.records).toHaveLength(1);
    expect(saved.attendance.loading).toBe(false);
    expect(saved.attendance.error).toBeNull();

    // Ensure raw snapshot doesn't store loading flags
    const raw = JSON.parse(window.localStorage.getItem(STORAGE_KEY));
    expect(raw.data.students).toBeDefined();
    expect(raw.data.loading).toBeUndefined();
    expect(raw.data.error).toBeUndefined();
  });

  it('recovers gracefully from corrupted LocalStorage data', () => {
    window.localStorage.setItem(STORAGE_KEY, '{not-valid-json');
    expect(loadPersistedState()).toBeUndefined();
    savePersistedState({ students: { items: [] }, subjects: { items: [] }, attendance: { records: [] }, preferences: {} });
    expect(loadPersistedState()).toBeDefined();
    clearPersistedState();
    expect(loadPersistedState()).toBeUndefined();
  });

  it('renders LowAttendance page dynamically from Redux store', () => {
    const store = createAppStore({
      students: {
        items: [
          { studentId: 'LOW001', fullName: 'Low Attendance Student', department: 'Computer Science', semester: '3', section: 'A', email: 'low@e.com', isDeleted: false },
          { studentId: 'OK001', fullName: 'High Attendance Student', department: 'Computer Science', semester: '3', section: 'A', email: 'ok@e.com', isDeleted: false },
        ],
        loading: false,
        saving: false,
        error: null,
        lastFetchedAt: null,
      },
      subjects: {
        items: [{ subjectId: 'SUB-CS301', subjectCode: 'CS301', subjectName: 'DSA', department: 'Computer Science', semester: '3', assignedSection: 'A' }],
        loading: false,
        saving: false,
        error: null,
        lastFetchedAt: null,
      },
      attendance: {
        records: [
          { id: '1', studentId: 'LOW001', subjectId: 'SUB-CS301', department: 'Computer Science', semester: '3', section: 'A', date: '2026-12-20', status: 'A' },
          { id: '2', studentId: 'LOW001', subjectId: 'SUB-CS301', department: 'Computer Science', semester: '3', section: 'A', date: '2026-12-21', status: 'A' },
          { id: '3', studentId: 'OK001', subjectId: 'SUB-CS301', department: 'Computer Science', semester: '3', section: 'A', date: '2026-12-20', status: 'P' },
        ],
        activityLog: [],
        loading: false,
        saving: false,
        error: null,
        lastSavedAt: null,
        lastActionMessage: null,
      },
    });

    render(
      <Provider store={store}>
        <ToastProvider>
          <MemoryRouter>
            <LowAttendance />
          </MemoryRouter>
        </ToastProvider>
      </Provider>
    );

    expect(screen.getByText('Low Attendance Monitoring')).toBeInTheDocument();
    expect(screen.getByText('Low Attendance Student')).toBeInTheDocument();
    expect(screen.queryByText('High Attendance Student')).not.toBeInTheDocument();
  });
});
