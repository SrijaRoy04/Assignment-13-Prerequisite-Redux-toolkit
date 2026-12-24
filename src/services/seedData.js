import { STORAGE_KEY } from '../utils/constants';
import { pad2 } from '../utils/dateUtils';

export const SEED_SUBJECTS = [
  {
    subjectId: 'SUB-CS301',
    subjectName: 'Data Structures & Algorithms',
    subjectCode: 'CS301',
    department: 'Computer Science',
    semester: '3',
    assignedSection: 'A',
    credits: 4,
    faculty: 'Dr. Ananya Sharma',
  },
  {
    subjectId: 'SUB-CS302',
    subjectName: 'Database Management Systems',
    subjectCode: 'CS302',
    department: 'Computer Science',
    semester: '3',
    assignedSection: 'A',
    credits: 4,
    faculty: 'Prof. Vikram Rao',
  },
  {
    subjectId: 'SUB-CS501',
    subjectName: 'Operating Systems',
    subjectCode: 'CS501',
    department: 'Computer Science',
    semester: '5',
    assignedSection: 'A',
    credits: 4,
    faculty: 'Dr. Meera Nair',
  },
  {
    subjectId: 'SUB-CS502',
    subjectName: 'Computer Networks',
    subjectCode: 'CS502',
    department: 'Computer Science',
    semester: '5',
    assignedSection: 'B',
    credits: 3,
    faculty: 'Prof. Rohan Desai',
  },
  {
    subjectId: 'SUB-IT501',
    subjectName: 'Web Engineering & APIs',
    subjectCode: 'IT501',
    department: 'Information Technology',
    semester: '5',
    assignedSection: 'A',
    credits: 4,
    faculty: 'Dr. Priya Menon',
  },
  {
    subjectId: 'SUB-IT502',
    subjectName: 'Cloud Computing',
    subjectCode: 'IT502',
    department: 'Information Technology',
    semester: '5',
    assignedSection: 'A',
    credits: 3,
    faculty: 'Prof. Arjun Kapoor',
  },
  {
    subjectId: 'SUB-EC301',
    subjectName: 'Digital Signal Processing',
    subjectCode: 'EC301',
    department: 'Electronics',
    semester: '3',
    assignedSection: 'A',
    credits: 4,
    faculty: 'Dr. Kavita Iyer',
  },
  {
    subjectId: 'SUB-ME501',
    subjectName: 'Thermodynamics & Heat Transfer',
    subjectCode: 'ME501',
    department: 'Mechanical',
    semester: '5',
    assignedSection: 'B',
    credits: 4,
    faculty: 'Prof. Siddharth Joshi',
  },
];

export const SEED_STUDENTS = [
  // CS Sem 3 Sec A (6 students)
  {
    studentId: 'CS24A001',
    fullName: 'Aarav Mehta',
    department: 'Computer Science',
    semester: '3',
    section: 'A',
    email: 'aarav.mehta@attendiq.edu',
    phone: '+91 98201 11201',
    enrolledDate: '2024-08-01',
    isDeleted: false,
    deletedAt: null,
  },
  {
    studentId: 'CS24A002',
    fullName: 'Diya Patel',
    department: 'Computer Science',
    semester: '3',
    section: 'A',
    email: 'diya.patel@attendiq.edu',
    phone: '+91 98201 11202',
    enrolledDate: '2024-08-01',
    isDeleted: false,
    deletedAt: null,
  },
  {
    studentId: 'CS24A003',
    fullName: 'Kabir Verma',
    department: 'Computer Science',
    semester: '3',
    section: 'A',
    email: 'kabir.verma@attendiq.edu',
    phone: '+91 98201 11203',
    enrolledDate: '2024-08-01',
    isDeleted: false,
    deletedAt: null,
  },
  {
    studentId: 'CS24A004',
    fullName: 'Anika Kulkarni',
    department: 'Computer Science',
    semester: '3',
    section: 'A',
    email: 'anika.kulkarni@attendiq.edu',
    phone: '+91 98201 11204',
    enrolledDate: '2024-08-01',
    isDeleted: false,
    deletedAt: null,
  },
  {
    studentId: 'CS24A005',
    fullName: 'Rohan Banerjee',
    department: 'Computer Science',
    semester: '3',
    section: 'A',
    email: 'rohan.banerjee@attendiq.edu',
    phone: '+91 98201 11205',
    enrolledDate: '2024-08-01',
    isDeleted: false,
    deletedAt: null,
  },
  {
    studentId: 'CS24A006',
    fullName: 'Sneha Reddy',
    department: 'Computer Science',
    semester: '3',
    section: 'A',
    email: 'sneha.reddy@attendiq.edu',
    phone: '+91 98201 11206',
    enrolledDate: '2024-08-01',
    isDeleted: false,
    deletedAt: null,
  },
  // CS Sem 5 Sec A (5 students)
  {
    studentId: 'CS23A011',
    fullName: 'Ishaan Gupta',
    department: 'Computer Science',
    semester: '5',
    section: 'A',
    email: 'ishaan.gupta@attendiq.edu',
    phone: '+91 98201 22101',
    enrolledDate: '2023-08-01',
    isDeleted: false,
    deletedAt: null,
  },
  {
    studentId: 'CS23A012',
    fullName: 'Meera Krishnan',
    department: 'Computer Science',
    semester: '5',
    section: 'A',
    email: 'meera.krishnan@attendiq.edu',
    phone: '+91 98201 22102',
    enrolledDate: '2023-08-01',
    isDeleted: false,
    deletedAt: null,
  },
  {
    studentId: 'CS23A013',
    fullName: 'Vivaan Malhotra',
    department: 'Computer Science',
    semester: '5',
    section: 'A',
    email: 'vivaan.malhotra@attendiq.edu',
    phone: '+91 98201 22103',
    enrolledDate: '2023-08-01',
    isDeleted: false,
    deletedAt: null,
  },
  {
    studentId: 'CS23A014',
    fullName: 'Tanya Choudhary',
    department: 'Computer Science',
    semester: '5',
    section: 'A',
    email: 'tanya.choudhary@attendiq.edu',
    phone: '+91 98201 22104',
    enrolledDate: '2023-08-01',
    isDeleted: false,
    deletedAt: null,
  },
  {
    studentId: 'CS23A015',
    fullName: 'Devansh Bhat',
    department: 'Computer Science',
    semester: '5',
    section: 'A',
    email: 'devansh.bhat@attendiq.edu',
    phone: '+91 98201 22105',
    enrolledDate: '2023-08-01',
    isDeleted: false,
    deletedAt: null,
  },
  // CS Sem 5 Sec B (2 students)
  {
    studentId: 'CS23B021',
    fullName: 'Aditi Sen',
    department: 'Computer Science',
    semester: '5',
    section: 'B',
    email: 'aditi.sen@attendiq.edu',
    phone: '+91 98201 22201',
    enrolledDate: '2023-08-01',
    isDeleted: false,
    deletedAt: null,
  },
  {
    studentId: 'CS23B022',
    fullName: 'Karan Thakur',
    department: 'Computer Science',
    semester: '5',
    section: 'B',
    email: 'karan.thakur@attendiq.edu',
    phone: '+91 98201 22202',
    enrolledDate: '2023-08-01',
    isDeleted: false,
    deletedAt: null,
  },
  // IT Sem 5 Sec A (4 students)
  {
    studentId: 'IT23A001',
    fullName: 'Nisha Agarwal',
    department: 'Information Technology',
    semester: '5',
    section: 'A',
    email: 'nisha.agarwal@attendiq.edu',
    phone: '+91 98201 33101',
    enrolledDate: '2023-08-01',
    isDeleted: false,
    deletedAt: null,
  },
  {
    studentId: 'IT23A002',
    fullName: 'Pranav Joshi',
    department: 'Information Technology',
    semester: '5',
    section: 'A',
    email: 'pranav.joshi@attendiq.edu',
    phone: '+91 98201 33102',
    enrolledDate: '2023-08-01',
    isDeleted: false,
    deletedAt: null,
  },
  {
    studentId: 'IT23A003',
    fullName: 'Riya Chatterjee',
    department: 'Information Technology',
    semester: '5',
    section: 'A',
    email: 'riya.chatterjee@attendiq.edu',
    phone: '+91 98201 33103',
    enrolledDate: '2023-08-01',
    isDeleted: false,
    deletedAt: null,
  },
  {
    studentId: 'IT23A004',
    fullName: 'Siddharth Mishra',
    department: 'Information Technology',
    semester: '5',
    section: 'A',
    email: 'siddharth.mishra@attendiq.edu',
    phone: '+91 98201 33104',
    enrolledDate: '2023-08-01',
    isDeleted: false,
    deletedAt: null,
  },
  // Electronics Sem 3 Sec A (2 students)
  {
    studentId: 'EC24A001',
    fullName: 'Harshvardhan Pillai',
    department: 'Electronics',
    semester: '3',
    section: 'A',
    email: 'harsh.pillai@attendiq.edu',
    phone: '+91 98201 44101',
    enrolledDate: '2024-08-01',
    isDeleted: false,
    deletedAt: null,
  },
  {
    studentId: 'EC24A002',
    fullName: 'Simran Kaur',
    department: 'Electronics',
    semester: '3',
    section: 'A',
    email: 'simran.kaur@attendiq.edu',
    phone: '+91 98201 44102',
    enrolledDate: '2024-08-01',
    isDeleted: false,
    deletedAt: null,
  },
  // Mechanical Sem 5 Sec B (2 students)
  {
    studentId: 'ME23B001',
    fullName: 'Arjun Deshmukh',
    department: 'Mechanical',
    semester: '5',
    section: 'B',
    email: 'arjun.deshmukh@attendiq.edu',
    phone: '+91 98201 55101',
    enrolledDate: '2023-08-01',
    isDeleted: false,
    deletedAt: null,
  },
  {
    studentId: 'ME23B002',
    fullName: 'Pooja Tiwari',
    department: 'Mechanical',
    semester: '5',
    section: 'B',
    email: 'pooja.tiwari@attendiq.edu',
    phone: '+91 98201 55102',
    enrolledDate: '2023-08-01',
    isDeleted: false,
    deletedAt: null,
  },
];

// Explicit per-student status patterns across 10 sessions (Nov + Dec 2026)
// so charts, low-attendance alerts (<45%), PL, and E statuses look authentic.
const SESSION_DATES = [
  '2026-10-15',
  '2026-10-22',
  '2026-11-05',
  '2026-11-12',
  '2026-11-19',
  '2026-11-26',
  '2026-12-03',
  '2026-12-10',
  '2026-12-17',
  '2026-12-23',
];

const STUDENT_PATTERNS = {
  CS24A001: ['P', 'P', 'P', 'P', 'P', 'P', 'P', 'P', 'E', 'P'], // 100%
  CS24A002: ['P', 'P', 'P', 'A', 'P', 'P', 'P', 'P', 'P', 'P'], // 90%
  CS24A003: ['A', 'A', 'P', 'A', 'A', 'A', 'P', 'A', 'A', 'P'], // 30% (Critical!)
  CS24A004: ['P', 'P', 'E', 'P', 'A', 'P', 'P', 'E', 'P', 'P'], // 90% (with E)
  CS24A005: ['A', 'P', 'A', 'A', 'P', 'A', 'A', 'A', 'P', 'A'], // 30% (Critical!)
  CS24A006: ['P', 'P', 'P', 'P', 'A', 'P', 'P', 'A', 'P', 'P'], // 80%

  CS23A011: ['P', 'P', 'PL', 'PL', 'PL', 'P', 'P', 'PL', 'P', 'P'], // 100% (PL excluded)
  CS23A012: ['P', 'P', 'P', 'P', 'E', 'P', 'P', 'P', 'P', 'P'], // 100%
  CS23A013: ['A', 'A', 'A', 'P', 'A', 'P', 'A', 'P', 'A', 'P'], // 40% (Low <45%!)
  CS23A014: ['P', 'P', 'P', 'PL', 'PL', 'P', 'A', 'P', 'P', 'P'], // 87.5% (PL)
  CS23A015: ['P', 'A', 'P', 'P', 'A', 'P', 'P', 'A', 'P', 'P'], // 70%

  CS23B021: ['P', 'P', 'P', 'P', 'P', 'A', 'P', 'P', 'P', 'P'], // 90%
  CS23B022: ['A', 'P', 'A', 'A', 'P', 'A', 'P', 'A', 'A', 'P'], // 40% (Low <45%!)

  IT23A001: ['P', 'P', 'P', 'E', 'P', 'P', 'P', 'PL', 'P', 'P'], // 100%
  IT23A002: ['P', 'P', 'A', 'P', 'P', 'A', 'P', 'P', 'A', 'P'], // 70%
  IT23A003: ['PL', 'PL', 'PL', 'PL', 'P', 'P', 'P', 'P', 'A', 'P'], // 83.3%
  IT23A004: ['A', 'A', 'A', 'A', 'P', 'A', 'A', 'P', 'A', 'A'], // 20% (Critical!)

  EC24A001: ['P', 'P', 'P', 'A', 'P', 'P', 'P', 'P', 'P', 'E'], // 90%
  EC24A002: ['P', 'A', 'P', 'P', 'P', 'A', 'P', 'P', 'A', 'P'], // 70%

  ME23B001: ['P', 'P', 'P', 'P', 'A', 'P', 'E', 'P', 'P', 'P'], // 90%
  ME23B002: ['A', 'A', 'P', 'A', 'A', 'P', 'A', 'A', 'P', 'P'], // 40% (Low <45%!)
};

function generateSeedAttendance() {
  const records = [];
  let seq = 1;

  for (const subject of SEED_SUBJECTS) {
    const classStudents = SEED_STUDENTS.filter(
      (s) =>
        s.department === subject.department &&
        s.semester === subject.semester &&
        s.section === subject.assignedSection
    );

    SESSION_DATES.forEach((date, idx) => {
      // Shift day slightly per secondary subject so reports have rich date variety
      let effectiveDate = date;
      if (subject.subjectCode.endsWith('2')) {
        const [y, m, d] = date.split('-').map(Number);
        effectiveDate = `${y}-${pad2(m)}-${pad2(Math.min(d + 1, 24))}`;
      }

      classStudents.forEach((student) => {
        const pattern = STUDENT_PATTERNS[student.studentId] || ['P'];
        const rawStatus = pattern[(idx + (subject.subjectCode.endsWith('2') ? 1 : 0)) % pattern.length];
        records.push({
          id: `ATT-${String(seq++).padStart(4, '0')}`,
          studentId: student.studentId,
          subjectId: subject.subjectId,
          department: student.department,
          semester: student.semester,
          section: student.section,
          date: effectiveDate,
          status: rawStatus,
          remarks:
            rawStatus === 'PL'
              ? 'Campus placement / internship duty'
              : rawStatus === 'E'
              ? 'University official representation'
              : '',
          updatedAt: `${effectiveDate}T10:30:00.000Z`,
        });
      });
    });
  }

  return records;
}

export const SEED_ATTENDANCE = generateSeedAttendance();

export function getSeedDataset() {
  return {
    students: SEED_STUDENTS.map((s) => ({ ...s })),
    subjects: SEED_SUBJECTS.map((s) => ({ ...s })),
    attendance: SEED_ATTENDANCE.map((r) => ({ ...r })),
  };
}

export function readPersistedCollection(key, fallback) {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    if (parsed && parsed.data && Array.isArray(parsed.data[key])) {
      return parsed.data[key];
    }
    return fallback;
  } catch {
    return fallback;
  }
}
