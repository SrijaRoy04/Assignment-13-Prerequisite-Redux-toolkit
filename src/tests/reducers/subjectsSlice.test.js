import { describe, it, expect } from 'vitest';
import reducer, {
  addSubject,
  updateSubject,
  deleteSubject,
} from '../../features/subjects/subjectsSlice';

const initial = {
  items: [
    {
      subjectId: 'SUB-CS301',
      subjectName: 'Data Structures',
      subjectCode: 'CS301',
      department: 'Computer Science',
      semester: '3',
      assignedSection: 'A',
      credits: 4,
      faculty: 'Dr. Sharma',
    },
  ],
  loading: false,
  saving: false,
  error: null,
  lastFetchedAt: null,
};

describe('subjectsSlice reducers', () => {
  it('adds a new subject with uppercased subjectCode', () => {
    const next = reducer(
      initial,
      addSubject({
        subjectName: 'Operating Systems',
        subjectCode: 'cs501',
        department: 'Computer Science',
        semester: 5,
        assignedSection: 'A',
      })
    );
    expect(next.items).toHaveLength(2);
    expect(next.items[1].subjectCode).toBe('CS501');
    expect(next.items[1].subjectId).toBe('SUB-CS501');
  });

  it('prevents duplicate subject codes', () => {
    const next = reducer(
      initial,
      addSubject({
        subjectName: 'Duplicate DS',
        subjectCode: 'cs301',
        department: 'Computer Science',
        semester: '3',
        assignedSection: 'B',
      })
    );
    expect(next.items).toHaveLength(1);
    expect(next.error).toMatch(/already exists/i);
  });

  it('updates subject details and rejects conflicting subjectCode', () => {
    const withTwo = reducer(
      initial,
      addSubject({
        subjectName: 'DBMS',
        subjectCode: 'CS302',
        department: 'Computer Science',
        semester: '3',
        assignedSection: 'A',
      })
    );

    const conflict = reducer(
      withTwo,
      updateSubject({
        subjectId: 'SUB-CS302',
        subjectCode: 'CS301',
      })
    );
    expect(conflict.error).toMatch(/already exists/i);

    const valid = reducer(
      withTwo,
      updateSubject({
        subjectId: 'SUB-CS302',
        subjectName: 'Advanced DBMS',
      })
    );
    expect(valid.items[1].subjectName).toBe('Advanced DBMS');
    expect(valid.error).toBeNull();
  });

  it('deletes a subject by ID', () => {
    const next = reducer(initial, deleteSubject('SUB-CS301'));
    expect(next.items).toHaveLength(0);
  });
});
