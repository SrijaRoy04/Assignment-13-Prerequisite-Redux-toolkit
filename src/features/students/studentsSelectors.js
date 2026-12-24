import { createSelector } from '@reduxjs/toolkit';

export const selectStudentsState = (state) => state.students;
export const selectAllStudents = (state) => state.students.items;
export const selectStudentsLoading = (state) => state.students.loading;
export const selectStudentsSaving = (state) => state.students.saving;
export const selectStudentsError = (state) => state.students.error;

export const selectActiveStudents = createSelector([selectAllStudents], (students) =>
  students.filter((s) => !s.isDeleted)
);

export const selectArchivedStudents = createSelector([selectAllStudents], (students) =>
  students.filter((s) => s.isDeleted)
);

export const selectStudentByIdMap = createSelector([selectAllStudents], (students) => {
  const map = {};
  for (const student of students) {
    map[student.studentId] = student;
  }
  return map;
});

export const selectStudentFilters = (state) => ({
  search: state.filters.studentSearch,
  department: state.filters.studentDepartment,
  semester: state.filters.studentSemester,
  section: state.filters.studentSection,
  showArchived: state.filters.showArchivedStudents,
});

export const selectFilteredStudents = createSelector(
  [
    selectAllStudents,
    (state) => state.filters.studentSearch,
    (state) => state.filters.studentDepartment,
    (state) => state.filters.studentSemester,
    (state) => state.filters.studentSection,
    (state) => state.filters.showArchivedStudents,
  ],
  (students, search, department, semester, section, showArchived) => {
    const query = String(search || '').trim().toLowerCase();
    return students.filter((student) => {
      if (!showArchived && student.isDeleted) return false;
      if (department && student.department !== department) return false;
      if (semester && String(student.semester) !== String(semester)) return false;
      if (section && student.section !== section) return false;
      if (query) {
        const matchesId = student.studentId.toLowerCase().includes(query);
        const matchesName = student.fullName.toLowerCase().includes(query);
        const matchesEmail = String(student.email || '').toLowerCase().includes(query);
        if (!matchesId && !matchesName && !matchesEmail) return false;
      }
      return true;
    });
  }
);

export const makeSelectStudentsForClass = () =>
  createSelector(
    [
      selectActiveStudents,
      (_, department) => department,
      (__, semester) => semester,
      (___, section) => section,
    ],
    (students, department, semester, section) => {
      if (!department || !semester || !section) return [];
      return students
        .filter(
          (s) =>
            s.department === department &&
            String(s.semester) === String(semester) &&
            s.section === section
        )
        .sort((a, b) => a.studentId.localeCompare(b.studentId));
    }
  );

export const selectStudentsForClass = createSelector(
  [
    selectActiveStudents,
    (_, classInfo) => classInfo?.department || '',
    (_, classInfo) => classInfo?.semester || '',
    (_, classInfo) => classInfo?.section || '',
  ],
  (students, department, semester, section) => {
    if (!department || !semester || !section) return [];
    return students
      .filter(
        (s) =>
          s.department === department &&
          String(s.semester) === String(semester) &&
          s.section === section
      )
      .sort((a, b) => a.studentId.localeCompare(b.studentId));
  }
);

export const selectStudentCountsByDepartment = createSelector(
  [selectActiveStudents],
  (students) => {
    const counts = {};
    for (const s of students) {
      counts[s.department] = (counts[s.department] || 0) + 1;
    }
    return counts;
  }
);
