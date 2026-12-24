import { createSelector } from '@reduxjs/toolkit';

export const selectSubjectsState = (state) => state.subjects;
export const selectAllSubjects = (state) => state.subjects.items;
export const selectSubjectsLoading = (state) => state.subjects.loading;
export const selectSubjectsSaving = (state) => state.subjects.saving;
export const selectSubjectsError = (state) => state.subjects.error;

export const selectSubjectByIdMap = createSelector([selectAllSubjects], (subjects) => {
  const map = {};
  for (const subject of subjects) {
    map[subject.subjectId] = subject;
  }
  return map;
});

export const selectFilteredSubjects = createSelector(
  [
    selectAllSubjects,
    (state) => state.filters.subjectSearch,
    (state) => state.filters.subjectDepartment,
    (state) => state.filters.subjectSemester,
  ],
  (subjects, search, department, semester) => {
    const query = String(search || '').trim().toLowerCase();
    return subjects.filter((subject) => {
      if (department && subject.department !== department) return false;
      if (semester && String(subject.semester) !== String(semester)) return false;
      if (query) {
        const matchesName = subject.subjectName.toLowerCase().includes(query);
        const matchesCode = subject.subjectCode.toLowerCase().includes(query);
        const matchesFaculty = String(subject.faculty || '').toLowerCase().includes(query);
        if (!matchesName && !matchesCode && !matchesFaculty) return false;
      }
      return true;
    });
  }
);

export const selectSubjectsForClass = createSelector(
  [
    selectAllSubjects,
    (_, classInfo) => classInfo?.department || '',
    (_, classInfo) => classInfo?.semester || '',
    (_, classInfo) => classInfo?.section || '',
  ],
  (subjects, department, semester, section) => {
    return subjects.filter((s) => {
      if (department && s.department !== department) return false;
      if (semester && String(s.semester) !== String(semester)) return false;
      if (section && s.assignedSection !== section) return false;
      return true;
    });
  }
);
