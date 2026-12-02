import {
  students, teachers, classes, subjects, invoices, announcements, messages,
  grades, attendanceByDay, timetable, activities, stats, trackingRecords,
} from '../src/data/mockData.js'

export const seedUsers = [
  { email: 'admin@ecole-privee.ma', password: 'demo1234', role: 'admin', name: 'Amira Benali', initials: 'AB', color: 'bg-brand-600' },
  { email: 'teacher@ecole-privee.ma', password: 'demo1234', role: 'teacher', name: 'Karim Haddad', initials: 'KH', color: 'bg-emerald-600' },
  { email: 'student@ecole-privee.ma', password: 'demo1234', role: 'student', name: 'Youssef Alami', initials: 'YA', color: 'bg-amber-500' },
  { email: 'parent@ecole-privee.ma', password: 'demo1234', role: 'parent', name: 'Nadia Alami', initials: 'NA', color: 'bg-rose-500' },
]

export function buildSeedCollections() {
  return {
    students: students.map((s) => ({ ...s })),
    teachers: teachers.map((t) => ({ ...t })),
    classes: classes.map((c, i) => ({ ...c, id: `CLS-${String(i + 1).padStart(3, '0')}`, ref: c.id })),
    subjects: subjects.map((s, i) => ({ ...s, id: `SUB-${String(i + 1).padStart(3, '0')}`, ref: s.id })),
    invoices: invoices.map((i) => ({ ...i })),
    announcements: announcements.map((a) => ({ ...a })),
    messages: messages.map((m) => ({ ...m, body: m.preview, senderId: 'admin', recipientId: 'parent' })),
    grades: grades.map((g, i) => ({ ...g, id: `GRD-${String(i + 1).padStart(3, '0')}`, class: 'Grade 10 – A', term: 'Term 2' })),
    exams: [
      { id: 'EXM-001', name: 'Mid-term Examination', date: 'Mar 12–20, 2026', status: 'Completed', classes: 18, term: 'Term 2' },
      { id: 'EXM-002', name: 'Mathematics Quiz #4', date: 'Mar 18, 2026', status: 'Completed', classes: 6, term: 'Term 2' },
      { id: 'EXM-003', name: 'Second Term Finals', date: 'Apr 2–10, 2026', status: 'Upcoming', classes: 18, term: 'Term 2' },
    ],
    attendance: students.map((s, i) => ({
      id: `ATT-${String(i + 1).padStart(3, '0')}`,
      studentId: s.id,
      student: s.name,
      class: s.class,
      date: '2026-03-24',
      status: i % 7 === 3 ? 'absent' : i % 9 === 5 ? 'late' : 'present',
      markedBy: 'Karim Haddad',
    })),
    timetable: [
      { id: 'TT-10A', class: 'Grade 10 – A', academicYear: '2025–2026', rows: timetable },
      { id: 'TT-8C', class: 'Grade 8 – C', academicYear: '2025–2026', rows: timetable },
    ],
    applications: [
      { id: 'APP-001', name: 'Sara Bennani', email: 'sara.bennani@example.ma', program: 'Grade 9', parent: 'Karim Bennani', phone: '+212 611-222-999', status: 'New', submitted: '2026-03-22', notes: 'Transfer from Lycée Descartes.' },
      { id: 'APP-002', name: 'Mehdi Alaoui', email: 'mehdi.alaoui@example.ma', program: 'Grade 6', parent: 'Laila Alaoui', phone: '+212 633-111-222', status: 'Interview', submitted: '2026-03-20', notes: 'Interview scheduled for March 27.' },
      { id: 'APP-003', name: 'Ines Chakir', email: 'ines.chakir@example.ma', program: 'Grade 11', parent: 'Rachid Chakir', phone: '+212 677-555-444', status: 'Documents', submitted: '2026-03-18', notes: 'Missing birth certificate.' },
      { id: 'APP-004', name: 'Amine Rachidi', email: 'amine.rachidi@example.ma', program: 'Grade 3', parent: 'Salma Rachidi', phone: '+212 655-888-777', status: 'Accepted', submitted: '2026-03-14', notes: 'Ready for enrollment.' },
      { id: 'APP-005', name: 'Nora Idrissi', email: 'nora.idrissi@example.ma', program: 'Grade 8', parent: 'Omar Idrissi', phone: '+212 600-222-111', status: 'Rejected', submitted: '2026-03-10', notes: 'Class capacity reached.' },
    ],
    assignments: [
      { id: 'ASM-001', title: 'Algebra problem set #7', subject: 'Mathematics', class: 'Grade 10 – A', teacher: 'Karim Haddad', due: '2026-03-28', points: 20, status: 'Open', submissions: 18, description: 'Solve exercises 1–12 from chapter 4. Show all working.' },
      { id: 'ASM-002', title: 'Essay: The importance of education', subject: 'French', class: 'Grade 10 – A', teacher: 'Fatima Zahra', due: '2026-03-30', points: 30, status: 'Open', submissions: 12, description: 'Write a 500-word essay in French.' },
      { id: 'ASM-003', title: 'Lab report: photosynthesis', subject: 'Science', class: 'Grade 8 – C', teacher: 'Omar Idrissi', due: '2026-04-02', points: 25, status: 'Open', submissions: 9, description: 'Document your experiment and observations.' },
      { id: 'ASM-004', title: 'History timeline project', subject: 'History', class: 'Grade 12 – B', teacher: 'Yassine Amrani', due: '2026-03-15', points: 40, status: 'Closed', submissions: 19, description: 'Create a timeline of major 20th century events.' },
      { id: 'ASM-005', title: 'Reading comprehension', subject: 'Arabic', class: 'Grade 6 – A', teacher: 'Salma Bennani', due: '2026-04-05', points: 15, status: 'Open', submissions: 4, description: 'Read the passage and answer the questions.' },
    ],
    documents: [
      { id: 'DOC-001', student: 'Youssef Alami', studentId: 'STU-1042', name: 'Birth certificate.pdf', type: 'Identity', size: 245760, uploaded: '2026-03-12', url: null },
      { id: 'DOC-002', student: 'Youssef Alami', studentId: 'STU-1042', name: 'Report card – Term 1.pdf', type: 'Academic', size: 184320, uploaded: '2026-02-08', url: null },
      { id: 'DOC-003', student: 'Amina Idrissi', studentId: 'STU-1043', name: 'Medical record.pdf', type: 'Health', size: 98304, uploaded: '2026-01-22', url: null },
      { id: 'DOC-004', student: 'Bilal Chenna', studentId: 'STU-1044', name: 'Transfer letter.pdf', type: 'Administrative', size: 132000, uploaded: '2025-12-14', url: null },
    ],
    notifications: [
      { id: 'NOT-001', title: 'Bilal Chenna was marked absent', body: 'Attendance for Grade 10 – A was recorded today.', type: 'attendance', read: false, createdAt: '2026-03-24T10:42:00Z' },
      { id: 'NOT-002', title: 'New message from Nadia Chraibi', body: 'Regarding Bilal’s physics grade.', type: 'message', read: false, createdAt: '2026-03-24T09:10:00Z' },
      { id: 'NOT-003', title: 'Invoice INV-2026-0144 is overdue', body: 'Payment of 1,250 MAD is past due.', type: 'payment', read: false, createdAt: '2026-03-23T16:30:00Z' },
      { id: 'NOT-004', title: 'Mid-term exams start in 4 days', body: 'Check the timetable for your classes.', type: 'academic', read: true, createdAt: '2026-03-22T08:00:00Z' },
    ],
    activities: activities.map((a, i) => ({ ...a, id: `ACT-${String(i + 1).padStart(3, '0')}` })),
    tracking: trackingRecords.map((record) => ({ ...record })),
    events: [
      { id: 'EVT-001', title: 'Parent–Teacher Meeting', date: '2026-03-28', time: '09:00', type: 'Meeting', location: 'School auditorium', description: 'Term 2 parent–teacher meeting.' },
      { id: 'EVT-002', title: 'Spring Break', date: '2026-03-30', time: 'All day', type: 'Holiday', location: '—', description: 'School closed through April 3.' },
      { id: 'EVT-003', title: 'Second Term Finals', date: '2026-04-02', time: '08:00', type: 'Exam', location: 'All classrooms', description: 'Final exams for all grade levels.' },
      { id: 'EVT-004', title: 'Science Fair', date: '2026-04-10', time: '10:00', type: 'Event', location: 'Main hall', description: 'Student science projects and presentations.' },
      { id: 'EVT-005', title: 'Staff Meeting', date: '2026-04-14', time: '15:00', type: 'Meeting', location: 'Conference room', description: 'Monthly faculty meeting.' },
    ],
    auditLogs: [
      { id: 'LOG-001', action: 'Logged in', user: 'Amira Benali', role: 'admin', entity: 'auth', time: '2026-03-24T08:12:00Z', ip: '192.168.1.12' },
      { id: 'LOG-002', action: 'Enrolled student', user: 'Amira Benali', role: 'admin', entity: 'STU-1048', time: '2026-03-24T09:40:00Z', ip: '192.168.1.12' },
      { id: 'LOG-003', action: 'Marked attendance', user: 'Karim Haddad', role: 'teacher', entity: 'Grade 10 – A', time: '2026-03-24T10:05:00Z', ip: '192.168.1.31' },
      { id: 'LOG-004', action: 'Updated grades', user: 'Karim Haddad', role: 'teacher', entity: 'Mid-term Mathematics', time: '2026-03-23T14:22:00Z', ip: '192.168.1.31' },
      { id: 'LOG-005', action: 'Created invoice', user: 'Amira Benali', role: 'admin', entity: 'INV-2026-0148', time: '2026-03-22T11:15:00Z', ip: '192.168.1.12' },
    ],
    attendanceStats: attendanceByDay.map((a) => ({ ...a, id: `ATS-${a.day}` })),
    settings: [
      {
        id: 'school',
        name: 'Établissement El Farsi',
        nameArabic: 'مؤسسة الفارسي',
        logo: '/school-logo.jpg',
        registration: 'EP-2020-0148',
        email: 'contact@ecole-privee.ma',
        phone: '+212 5 22 33 44 55',
        address: '12 Avenue des Écoles, Casablanca',
        website: 'www.ecole-privee.ma',
        academicYear: '2025–2026',
        currency: 'MAD',
        primaryColor: '#6366f1',
        language: 'en',
        timezone: 'Africa/Casablanca',
        notificationPrefs: {
          enrollment: true, attendance: true, grades: true, payments: true, messages: false, weeklyReports: false,
        },
      },
    ],
    revenue: [
      { id: 'REV-01', month: 'Sep', amount: 148000 },
      { id: 'REV-02', month: 'Oct', amount: 162000 },
      { id: 'REV-03', month: 'Nov', amount: 155000 },
      { id: 'REV-04', month: 'Dec', amount: 171000 },
      { id: 'REV-05', month: 'Jan', amount: 168000 },
      { id: 'REV-06', month: 'Feb', amount: 179000 },
      { id: 'REV-07', month: 'Mar', amount: 186400 },
    ],
  }
}

export const seedStats = stats
