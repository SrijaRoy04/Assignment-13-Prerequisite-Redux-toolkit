import { describe, it, expect } from 'vitest';
import reducer, {
  addStudent,
  updateStudent,
  deleteStudent,
  restoreStudent,
} from '../../features/students/studentsSlice';

const initial = {
  items: [
    {
      studentId: 'CS24A001',
      fullName: 'Aarav Mehta',
      department: 'Computer Science',
      semester: '3',
      section: 'A',
      email: 'aarav@attendiq.edu',
      isDeleted: false,
      deletedAt: null,
    },
  ],
  loading: false,
  saving: false,
  error: null,
  lastFetchedAt: null,
};

describe('studentsSlice reducers', () => {
  it('adds a new student with normalized ID and email', () => {
    const next = reducer(
      initial,
      addStudent({
        studentId: 'cs24a002',
        fullName: 'Diya Patel',
        department: 'Computer Science',
        semester: 3,
        section: 'A',
        email: 'DIYA@ATTENDIQ.EDU',
      })
    );
    expect(next.items).toHaveLength(2);
    expect(next.items[1].studentId).toBe('CS24A002');
    expect(next.items[1].email).toBe('diya@attendiq.edu');
    expect(next.items[1].semester).toBe('3');
    expect(next.error).toBeNull();
  });

  it('prevents duplicate student IDs case-insensitively', () => {
    const next = reducer(
      initial,
      addStudent({
        studentId: 'cs24a001',
        fullName: 'Duplicate Name',
        department: 'Computer Science',
        semester: '3',
        section: 'A',
        email: 'dup@attendiq.edu',
      })
    );
    expect(next.items).toHaveLength(1);
    expect(next.error).toMatch(/already exists/i);
  });

  it('updates an existing student record', () => {
    const next = reducer(
      initial,
      updateStudent({
        studentId: 'CS24A001',
        fullName: 'Aarav S. Mehta',
        section: 'B',
      })
    );
    expect(next.items[0].fullName).toBe('Aarav S. Mehta');
    expect(next.items[0].section).toBe('B');
    expect(next.error).toBeNull();
  });

  it('soft-deletes a student to preserve historical attendance integrity', () => {
    const next = reducer(initial, deleteStudent('CS24A001'));
    expect(next.items).toHaveLength(1);
    expect(next.items[0].isDeleted).toBe(true);
    expect(next.items[0].deletedAt).toBeTruthy();
  });

  it('restores a soft-deleted student', () => {
    const deleted = reducer(initial, deleteStudent('CS24A001'));
    const restored = reducer(deleted, restoreStudent('CS24A001'));
    expect(restored.items[0].isDeleted).toBe(false);
    expect(restored.items[0].deletedAt).toBeNull();
  });
});
