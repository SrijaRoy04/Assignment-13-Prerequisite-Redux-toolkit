import { mockAxiosRequest } from './api';
import { SEED_STUDENTS, readPersistedCollection } from './seedData';

export const studentService = {
  async fetchStudents() {
    return mockAxiosRequest({
      method: 'GET',
      url: '/students',
      delayMs: 260,
      handler: () => readPersistedCollection('students', SEED_STUDENTS),
    });
  },

  async createStudent(student) {
    return mockAxiosRequest({
      method: 'POST',
      url: '/students',
      data: student,
      delayMs: 180,
      handler: () => ({
        ...student,
        enrolledDate: student.enrolledDate || new Date().toISOString().slice(0, 10),
        isDeleted: false,
        deletedAt: null,
      }),
    });
  },

  async updateStudent(student) {
    return mockAxiosRequest({
      method: 'PUT',
      url: `/students/${student.studentId}`,
      data: student,
      delayMs: 160,
      handler: () => ({ ...student }),
    });
  },

  async deleteStudent(studentId) {
    return mockAxiosRequest({
      method: 'DELETE',
      url: `/students/${studentId}`,
      delayMs: 160,
      handler: () => ({
        studentId,
        deletedAt: new Date().toISOString(),
      }),
    });
  },
};
