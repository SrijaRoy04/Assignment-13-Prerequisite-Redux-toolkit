import { mockAxiosRequest } from './api';
import { SEED_ATTENDANCE, readPersistedCollection } from './seedData';
import { normalizeDateString } from '../utils/dateUtils';

export const attendanceService = {
  async fetchAttendanceRecords() {
    return mockAxiosRequest({
      method: 'GET',
      url: '/attendance',
      delayMs: 250,
      handler: () => readPersistedCollection('attendance', SEED_ATTENDANCE),
    });
  },

  async saveAttendanceBatch(payload) {
    return mockAxiosRequest({
      method: 'POST',
      url: '/attendance/batch',
      data: payload,
      delayMs: 280,
      handler: () => {
        const normalizedDate = normalizeDateString(payload.date);
        const nowIso = new Date().toISOString();
        const records = payload.entries.map((entry, index) => ({
          id: entry.id || `ATT-${Date.now()}-${index}`,
          studentId: entry.studentId,
          subjectId: payload.subjectId,
          department: payload.department,
          semester: payload.semester,
          section: payload.section,
          date: normalizedDate,
          status: entry.status,
          remarks: entry.remarks || '',
          updatedAt: nowIso,
        }));
        return {
          date: normalizedDate,
          subjectId: payload.subjectId,
          department: payload.department,
          semester: payload.semester,
          section: payload.section,
          records,
          savedAt: nowIso,
        };
      },
    });
  },

  async updateAttendanceRecord(record) {
    return mockAxiosRequest({
      method: 'PUT',
      url: `/attendance/${record.id}`,
      data: record,
      delayMs: 160,
      handler: () => ({
        ...record,
        date: normalizeDateString(record.date),
        updatedAt: new Date().toISOString(),
      }),
    });
  },
};
