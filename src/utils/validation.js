import { normalizeDateString } from './dateUtils';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function isValidEmail(email) {
  return EMAIL_REGEX.test(String(email || '').trim());
}

export function validateStudentForm(values, existingStudents = [], editingStudentId = null) {
  const errors = {};
  const studentId = String(values.studentId || '').trim();
  const fullName = String(values.fullName || '').trim();
  const department = String(values.department || '').trim();
  const semester = String(values.semester || '').trim();
  const section = String(values.section || '').trim();
  const email = String(values.email || '').trim();

  if (!studentId) {
    errors.studentId = 'Student ID is required.';
  } else if (studentId.length < 3) {
    errors.studentId = 'Student ID must be at least 3 characters.';
  } else {
    const duplicate = existingStudents.find(
      (s) =>
        s.studentId.toLowerCase() === studentId.toLowerCase() &&
        s.studentId !== editingStudentId
    );
    if (duplicate) {
      errors.studentId = duplicate.isDeleted
        ? `Student ID "${studentId}" belongs to an archived student record.`
        : `Student ID "${studentId}" already exists.`;
    }
  }

  if (!fullName) {
    errors.fullName = 'Full name is required.';
  } else if (fullName.length < 2) {
    errors.fullName = 'Full name must be at least 2 characters.';
  }

  if (!department) errors.department = 'Department is required.';
  if (!semester) errors.semester = 'Semester is required.';
  if (!section) errors.section = 'Section is required.';

  if (!email) {
    errors.email = 'Email address is required.';
  } else if (!isValidEmail(email)) {
    errors.email = 'Please enter a valid email address.';
  }

  return errors;
}

export function validateSubjectForm(values, existingSubjects = [], editingSubjectId = null) {
  const errors = {};
  const subjectName = String(values.subjectName || '').trim();
  const subjectCode = String(values.subjectCode || '').trim();
  const department = String(values.department || '').trim();
  const semester = String(values.semester || '').trim();
  const assignedSection = String(values.assignedSection || '').trim();

  if (!subjectName) {
    errors.subjectName = 'Subject name is required.';
  } else if (subjectName.length < 3) {
    errors.subjectName = 'Subject name must be at least 3 characters.';
  }

  if (!subjectCode) {
    errors.subjectCode = 'Subject code is required.';
  } else {
    const duplicate = existingSubjects.find(
      (s) =>
        s.subjectCode.toLowerCase() === subjectCode.toLowerCase() &&
        s.subjectId !== editingSubjectId
    );
    if (duplicate) {
      errors.subjectCode = `Subject code "${subjectCode}" already exists.`;
    }
  }

  if (!department) errors.department = 'Department is required.';
  if (!semester) errors.semester = 'Semester is required.';
  if (!assignedSection) errors.assignedSection = 'Assigned section is required.';

  return errors;
}

export function validateAttendanceRecordKey(record) {
  const date = normalizeDateString(record?.date);
  return Boolean(record?.studentId && record?.subjectId && date);
}

export function buildAttendanceKey(studentId, subjectId, date) {
  return `${String(studentId).trim()}__${String(subjectId).trim()}__${normalizeDateString(date)}`;
}
