// ---------------------------------------------------------------------------
// Mock data for the Établissement El Farsi frontend prototype.
// Replace these with API calls when the backend is connected.
// ---------------------------------------------------------------------------

export const classes = [
  { id: 1, name: 'Grade 1 – A', level: 'Primary', teacher: 'Fatima Zahra', students: 24, room: 'R-101', capacity: 28 },
  { id: 2, name: 'Grade 3 – B', level: 'Primary', teacher: 'Omar Idrissi', students: 26, room: 'R-103', capacity: 28 },
  { id: 3, name: 'Grade 6 – A', level: 'Primary', teacher: 'Salma Bennani', students: 22, room: 'R-105', capacity: 26 },
  { id: 4, name: 'Grade 8 – C', level: 'Middle', teacher: 'Karim Haddad', students: 28, room: 'R-202', capacity: 30 },
  { id: 5, name: 'Grade 10 – A', level: 'Secondary', teacher: 'Nadia Chraibi', students: 25, room: 'R-301', capacity: 30 },
  { id: 6, name: 'Grade 12 – B', level: 'Secondary', teacher: 'Yassine Amrani', students: 19, room: 'R-304', capacity: 26 },
]

export const students = [
  { id: 'STU-1042', name: 'Youssef Alami', class: 'Grade 10 – A', level: 'Secondary', attendance: 96, average: 15.8, status: 'Active', parent: 'Nadia Alami', email: 'y.alami@student.ecole.ma', phone: '+212 612-345-678', joined: '2023-09-01', color: 'bg-blue-500' },
  { id: 'STU-1043', name: 'Amina Idrissi', class: 'Grade 10 – A', level: 'Secondary', attendance: 98, average: 17.2, status: 'Active', parent: 'Laila Idrissi', email: 'a.idrissi@student.ecole.ma', phone: '+212 611-222-334', joined: '2023-09-01', color: 'bg-pink-500' },
  { id: 'STU-1044', name: 'Bilal Chenna', class: 'Grade 10 – A', level: 'Secondary', attendance: 84, average: 11.4, status: 'At risk', parent: 'Hassan Chenna', email: 'b.chenna@student.ecole.ma', phone: '+212 660-111-987', joined: '2024-01-15', color: 'bg-violet-500' },
  { id: 'STU-1045', name: 'Sofia Mansouri', class: 'Grade 8 – C', level: 'Middle', attendance: 92, average: 14.6, status: 'Active', parent: 'Rachid Mansouri', email: 's.mansouri@student.ecole.ma', phone: '+212 633-444-120', joined: '2022-09-01', color: 'bg-emerald-500' },
  { id: 'STU-1046', name: 'Omar Tazi', class: 'Grade 8 – C', level: 'Middle', attendance: 89, average: 12.9, status: 'Active', parent: 'Salma Tazi', email: 'o.tazi@student.ecole.ma', phone: '+212 699-888-210', joined: '2022-09-01', color: 'bg-amber-500' },
  { id: 'STU-1047', name: 'Lina Bennani', class: 'Grade 6 – A', level: 'Primary', attendance: 99, average: 18.1, status: 'Active', parent: 'Karim Bennani', email: 'l.bennani@student.ecole.ma', phone: '+212 655-777-300', joined: '2021-09-01', color: 'bg-rose-500' },
  { id: 'STU-1048', name: 'Adam El Fassi', class: 'Grade 6 – A', level: 'Primary', attendance: 78, average: 10.8, status: 'At risk', parent: 'Nadia El Fassi', email: 'a.elfassi@student.ecole.ma', phone: '+212 644-555-019', joined: '2021-09-01', color: 'bg-cyan-500' },
  { id: 'STU-1049', name: 'Hana Idrissi', class: 'Grade 3 – B', level: 'Primary', attendance: 95, average: 16.4, status: 'Active', parent: 'Omar Idrissi', email: 'h.idrissi@student.ecole.ma', phone: '+212 677-333-221', joined: '2024-09-01', color: 'bg-indigo-500' },
  { id: 'STU-1050', name: 'Zakaria Amrani', class: 'Grade 12 – B', level: 'Secondary', attendance: 91, average: 13.7, status: 'Active', parent: 'Yassine Amrani', email: 'z.amrani@student.ecole.ma', phone: '+212 600-999-888', joined: '2020-09-01', color: 'bg-teal-500' },
]

export const teachers = [
  { id: 'EMP-018', name: 'Karim Haddad', subject: 'Mathematics', email: 'k.haddad@ecole.ma', phone: '+212 612-100-200', classes: 4, students: 96, experience: '12 years', status: 'Active', color: 'bg-emerald-500' },
  { id: 'EMP-021', name: 'Fatima Zahra', subject: 'French Language', email: 'f.zahra@ecole.ma', phone: '+212 613-100-201', classes: 3, students: 72, experience: '8 years', status: 'Active', color: 'bg-rose-500' },
  { id: 'EMP-023', name: 'Omar Idrissi', subject: 'Science', email: 'o.idrissi@ecole.ma', phone: '+212 614-100-202', classes: 4, students: 88, experience: '15 years', status: 'Active', color: 'bg-blue-500' },
  { id: 'EMP-027', name: 'Salma Bennani', subject: 'Arabic Language', email: 's.bennani@ecole.ma', phone: '+212 615-100-203', classes: 3, students: 68, experience: '6 years', status: 'Active', color: 'bg-violet-500' },
  { id: 'EMP-030', name: 'Nadia Chraibi', subject: 'Physics', email: 'n.chraibi@ecole.ma', phone: '+212 616-100-204', classes: 2, students: 50, experience: '10 years', status: 'On leave', color: 'bg-amber-500' },
  { id: 'EMP-034', name: 'Yassine Amrani', subject: 'History & Geography', email: 'y.amrani@ecole.ma', phone: '+212 617-100-205', classes: 3, students: 61, experience: '9 years', status: 'Active', color: 'bg-cyan-500' },
]

export const subjects = [
  { id: 1, name: 'Mathematics', code: 'MATH', teacher: 'Karim Haddad', color: '#6366f1' },
  { id: 2, name: 'French', code: 'FREN', teacher: 'Fatima Zahra', color: '#ec4899' },
  { id: 3, name: 'Science', code: 'SCIE', teacher: 'Omar Idrissi', color: '#10b981' },
  { id: 4, name: 'Arabic', code: 'ARAB', teacher: 'Salma Bennani', color: '#f59e0b' },
  { id: 5, name: 'Physics', code: 'PHYS', teacher: 'Nadia Chraibi', color: '#06b6d4' },
  { id: 6, name: 'History', code: 'HIST', teacher: 'Yassine Amrani', color: '#8b5cf6' },
]

export const attendanceByDay = [
  { day: 'Mon', present: 232, absent: 9, late: 5 },
  { day: 'Tue', present: 238, absent: 5, late: 3 },
  { day: 'Wed', present: 229, absent: 11, late: 6 },
  { day: 'Thu', present: 235, absent: 7, late: 4 },
  { day: 'Fri', present: 226, absent: 12, late: 7 },
]

export const enrollmentTrend = [
  { month: 'Sep', students: 218 },
  { month: 'Oct', students: 226 },
  { month: 'Nov', students: 231 },
  { month: 'Dec', students: 229 },
  { month: 'Jan', students: 238 },
  { month: 'Feb', students: 242 },
  { month: 'Mar', students: 244 },
  { month: 'Apr', students: 248 },
]

export const gradeDistribution = [
  { name: 'Excellent (16–20)', value: 28, color: '#6366f1' },
  { name: 'Good (14–16)', value: 35, color: '#10b981' },
  { name: 'Average (10–14)', value: 27, color: '#f59e0b' },
  { name: 'Needs work (<10)', value: 10, color: '#ef4444' },
]

export const invoices = [
  { id: 'INV-2026-0142', student: 'Youssef Alami', class: 'Grade 10 – A', amount: 1250, due: '2026-03-15', paid: '2026-03-10', status: 'Paid', method: 'Bank transfer' },
  { id: 'INV-2026-0143', student: 'Amina Idrissi', class: 'Grade 10 – A', amount: 1250, due: '2026-03-15', paid: '2026-03-12', status: 'Paid', method: 'Card' },
  { id: 'INV-2026-0144', student: 'Bilal Chenna', class: 'Grade 10 – A', amount: 1250, due: '2026-03-15', paid: null, status: 'Overdue', method: '—' },
  { id: 'INV-2026-0145', student: 'Sofia Mansouri', class: 'Grade 8 – C', amount: 1100, due: '2026-03-20', paid: null, status: 'Pending', method: '—' },
  { id: 'INV-2026-0146', student: 'Omar Tazi', class: 'Grade 8 – C', amount: 1100, due: '2026-03-20', paid: '2026-03-18', status: 'Paid', method: 'Cash' },
  { id: 'INV-2026-0147', student: 'Lina Bennani', class: 'Grade 6 – A', amount: 950, due: '2026-03-25', paid: null, status: 'Pending', method: '—' },
  { id: 'INV-2026-0148', student: 'Adam El Fassi', class: 'Grade 6 – A', amount: 950, due: '2026-03-25', paid: null, status: 'Overdue', method: '—' },
]

export const grades = [
  { student: 'Youssef Alami', math: 16, french: 14, science: 17, arabic: 15, physics: 16, history: 14, average: 15.8, trend: 'up' },
  { student: 'Amina Idrissi', math: 18, french: 17, science: 16, arabic: 18, physics: 17, history: 17, average: 17.2, trend: 'up' },
  { student: 'Bilal Chenna', math: 9, french: 11, science: 10, arabic: 12, physics: 8, history: 12, average: 11.4, trend: 'down' },
  { student: 'Sofia Mansouri', math: 14, french: 15, science: 16, arabic: 13, physics: 14, history: 15, average: 14.6, trend: 'up' },
  { student: 'Omar Tazi', math: 12, french: 13, science: 14, arabic: 11, physics: 12, history: 13, average: 12.9, trend: 'flat' },
]

export const timetable = [
  { time: '08:00 – 09:00', monday: 'Mathematics', tuesday: 'French', wednesday: 'Science', thursday: 'Physics', friday: 'History' },
  { time: '09:00 – 10:00', monday: 'Science', tuesday: 'Mathematics', wednesday: 'Arabic', thursday: 'French', friday: 'Mathematics' },
  { time: '10:00 – 10:30', monday: 'Break', tuesday: 'Break', wednesday: 'Break', thursday: 'Break', friday: 'Break' },
  { time: '10:30 – 11:30', monday: 'French', tuesday: 'Science', wednesday: 'Mathematics', thursday: 'Arabic', friday: 'Science' },
  { time: '11:30 – 12:30', monday: 'Physics', tuesday: 'History', wednesday: 'French', thursday: 'Mathematics', friday: 'Arabic' },
  { time: '12:30 – 13:30', monday: 'Arabic', tuesday: 'Physics', wednesday: 'History', thursday: 'Science', friday: 'Free' },
]

export const events = [
  { id: 'EVT-001', title: 'Parent–Teacher Meeting', date: '2026-03-28', time: '09:00', type: 'Meeting', location: 'School auditorium', description: 'Term 2 parent–teacher meeting.' },
  { id: 'EVT-002', title: 'Spring Break', date: '2026-03-30', time: 'All day', type: 'Holiday', location: '—', description: 'School closed through April 3.' },
  { id: 'EVT-003', title: 'Second Term Finals', date: '2026-04-02', time: '08:00', type: 'Exam', location: 'All classrooms', description: 'Final exams for all grade levels.' },
  { id: 'EVT-004', title: 'Science Fair', date: '2026-04-10', time: '10:00', type: 'Event', location: 'Main hall', description: 'Student science projects and presentations.' },
  { id: 'EVT-005', title: 'Staff Meeting', date: '2026-04-14', time: '15:00', type: 'Meeting', location: 'Conference room', description: 'Monthly faculty meeting.' },
]

export const announcements = [
  { id: 1, title: 'Parent–Teacher Meeting – Term 2', category: 'Event', date: '2026-03-28', author: 'Administration', excerpt: 'We invite all parents to the second term meeting. Please confirm your attendance through the portal.', pinned: true },
  { id: 2, title: 'Mid-term Exams Schedule Published', category: 'Academic', date: '2026-03-22', author: 'Academic Office', excerpt: 'The mid-term exam timetable for all grade levels is now available in the academic calendar.', pinned: false },
  { id: 3, title: 'Spring Break – March 30 to April 3', category: 'Holiday', date: '2026-03-18', author: 'Administration', excerpt: 'The school will be closed for spring break. Classes resume on Monday, April 6.', pinned: false },
  { id: 4, title: 'New Digital Library Access', category: 'News', date: '2026-03-15', author: 'Library', excerpt: 'Students can now access over 5,000 digital books and resources using their school accounts.', pinned: false },
]

export const messages = [
  { id: 1, from: 'Nadia Chraibi', role: 'Teacher', subject: 'Bilal’s physics grade', preview: 'Dear Mr. Chenna, I wanted to discuss Bilal’s recent performance in physics...', time: '10:42 AM', unread: true, color: 'bg-amber-500' },
  { id: 2, from: 'Administration', role: 'School', subject: 'Fee payment reminder', preview: 'This is a friendly reminder that invoice INV-2026-0144 is now overdue...', time: 'Yesterday', unread: true, color: 'bg-brand-600' },
  { id: 3, from: 'Karim Haddad', role: 'Teacher', subject: 'Parent meeting confirmation', preview: 'Thank you for confirming. I look forward to discussing Youssef’s progress...', time: 'Mar 18', unread: false, color: 'bg-emerald-600' },
  { id: 4, from: 'Salma Bennani', role: 'Teacher', subject: 'Arabic club participation', preview: 'We would be delighted to have your child join the Arabic club...', time: 'Mar 15', unread: false, color: 'bg-violet-600' },
]

export const activities = [
  { id: 1, text: 'New student <b>Amina Idrissi</b> enrolled in Grade 10 – A', time: '12 min ago', type: 'student' },
  { id: 2, text: 'Payment of <b>1,250 MAD</b> received from Youssef Alami', time: '1 hour ago', type: 'payment' },
  { id: 3, text: 'Attendance marked for <b>Grade 8 – C</b>', time: '3 hours ago', type: 'attendance' },
  { id: 4, text: 'New announcement <b>Parent–Teacher Meeting</b> published', time: 'Yesterday', type: 'announcement' },
  { id: 5, text: 'Grade entry completed for <b>Mid-term Mathematics</b>', time: 'Yesterday', type: 'grade' },
]

export const stats = {
  totalStudents: 248,
  totalTeachers: 32,
  totalClasses: 18,
  attendanceRate: 94.2,
  revenueThisMonth: 186400,
  pendingInvoices: 14,
  atRiskStudents: 9,
}

// Student monitoring records -------------------------------------------------
// Each record captures one difficulty, health issue, absence, behaviour concern
// or excellence note, plus the follow-up history for that situation.
export const trackingRecords = [
  {
    id: 'TRK-001', studentId: 'STU-1044', student: 'Bilal Chenna', category: 'Difficulty',
    title: 'Mathematics below target', detail: 'Scored 9/20 in the mid-term mathematics exam. Fractions and algebra need reinforcement before the final term.',
    severity: 'High', status: 'Open', date: '2026-03-22', owner: 'Karim Haddad',
    nextStep: 'Weekly remedial session every Tuesday at 13:00.', nextDate: '2026-04-02',
    updates: [
      { date: '2026-03-22', author: 'Karim Haddad', note: 'Spoke with Bilal about the exam result. He is motivated but lacks practice time.' },
      { date: '2026-03-25', author: 'Nadia Chraibi', note: 'Parent informed by phone. Agreed to a weekly tutoring session.' },
    ],
  },
  {
    id: 'TRK-002', studentId: 'STU-1044', student: 'Bilal Chenna', category: 'Absence',
    title: 'Repeated absences', detail: 'Four absences in the last two weeks, mostly on Monday mornings.',
    severity: 'High', status: 'Monitoring', date: '2026-03-20', owner: 'Amira Benali',
    nextStep: 'Call the family again on Monday if another absence occurs.', nextDate: '2026-03-30',
    updates: [
      { date: '2026-03-20', author: 'Amira Benali', note: 'Left a voicemail for the family and sent a portal notification.' },
      { date: '2026-03-24', author: 'Amira Benali', note: 'Parent confirmed a temporary transport problem.' },
    ],
  },
  {
    id: 'TRK-003', studentId: 'STU-1048', student: 'Adam El Fassi', category: 'Health',
    title: 'Frequent headaches', detail: 'Reported headaches during morning classes three times this month. Family has been contacted.',
    severity: 'Medium', status: 'Monitoring', date: '2026-03-18', owner: 'Nadia Chraibi',
    nextStep: 'Check in every morning and allow water breaks.', nextDate: '2026-03-31',
    updates: [
      { date: '2026-03-18', author: 'Nadia Chraibi', note: 'Adam visited the infirmary and rested for 20 minutes.' },
      { date: '2026-03-21', author: 'Amira Benali', note: 'Parent will arrange a medical appointment during the break.' },
    ],
  },
  {
    id: 'TRK-004', studentId: 'STU-1048', student: 'Adam El Fassi', category: 'Difficulty',
    title: 'Reading support needed', detail: 'Reading fluency is below grade level. Needs daily guided reading practice.',
    severity: 'Medium', status: 'Open', date: '2026-03-14', owner: 'Salma Bennani',
    nextStep: 'Start paired reading with a class buddy three times a week.', nextDate: '2026-04-01',
    updates: [
      { date: '2026-03-14', author: 'Salma Bennani', note: 'Completed a reading assessment. Comprehension is stronger than fluency.' },
    ],
  },
  {
    id: 'TRK-005', studentId: 'STU-1046', student: 'Omar Tazi', category: 'Behaviour',
    title: 'Classroom disruption', detail: 'Talking during independent work and distracting classmates in science.',
    severity: 'Low', status: 'Monitoring', date: '2026-03-19', owner: 'Omar Idrissi',
    nextStep: 'Use a seating plan and a daily behaviour check-in.', nextDate: '2026-03-28',
    updates: [
      { date: '2026-03-19', author: 'Omar Idrissi', note: 'Discussed expectations privately. Omar apologised and agreed to try.' },
      { date: '2026-03-23', author: 'Omar Idrissi', note: 'Improved focus during the second half of the week.' },
    ],
  },
  {
    id: 'TRK-006', studentId: 'STU-1042', student: 'Youssef Alami', category: 'Health',
    title: 'Seasonal allergy', detail: 'Mild allergy symptoms in spring. Medication is kept with the school nurse.',
    severity: 'Low', status: 'Resolved', date: '2026-03-05', owner: 'School nurse',
    nextStep: 'No action needed unless symptoms return.', nextDate: '',
    updates: [
      { date: '2026-03-05', author: 'School nurse', note: 'Family provided the care plan and medication.' },
      { date: '2026-03-12', author: 'School nurse', note: 'Symptoms settled. Record kept for reference.' },
    ],
  },
  {
    id: 'TRK-007', studentId: 'STU-1043', student: 'Amina Idrissi', category: 'Excellence',
    title: 'Outstanding academic results', detail: 'Highest average in Grade 10 – A with 17.2/20. Strong progress in mathematics and Arabic.',
    severity: 'Positive', status: 'Ongoing', date: '2026-03-10', owner: 'Karim Haddad',
    nextStep: 'Nominate Amina for the end-of-term achievement certificate.', nextDate: '2026-04-10',
    updates: [
      { date: '2026-03-10', author: 'Karim Haddad', note: 'Shared the result with Amina and encouraged her to join the maths olympiad.' },
    ],
  },
  {
    id: 'TRK-008', studentId: 'STU-1047', student: 'Lina Bennani', category: 'Excellence',
    title: 'Top of Grade 6 – A', detail: 'Excellent progress in all subjects with an average of 18.1/20 and near-perfect attendance.',
    severity: 'Positive', status: 'Ongoing', date: '2026-03-08', owner: 'Salma Bennani',
    nextStep: 'Invite Lina to present her reading project at the science fair.', nextDate: '2026-04-10',
    updates: [
      { date: '2026-03-08', author: 'Salma Bennani', note: 'Lina is a positive role model for the class.' },
    ],
  },
  {
    id: 'TRK-009', studentId: 'STU-1045', student: 'Sofia Mansouri', category: 'Difficulty',
    title: 'Science project support', detail: 'Needed help organising the lab report and understanding the experiment variables.',
    severity: 'Low', status: 'Resolved', date: '2026-03-02', owner: 'Omar Idrissi',
    nextStep: 'Continue checking in after each lab session.', nextDate: '',
    updates: [
      { date: '2026-03-02', author: 'Omar Idrissi', note: 'Worked through the lab report structure together.' },
      { date: '2026-03-16', author: 'Omar Idrissi', note: 'Sofia submitted a complete report and no longer needs targeted support.' },
    ],
  },
  {
    id: 'TRK-010', studentId: 'STU-1049', student: 'Hana Idrissi', category: 'Excellence',
    title: 'Excellent progress in primary', detail: 'Very strong progress in reading and mathematics, with 95% attendance.',
    severity: 'Positive', status: 'Ongoing', date: '2026-03-11', owner: 'Fatima Zahra',
    nextStep: 'Share progress with the family at the next meeting.', nextDate: '2026-03-28',
    updates: [
      { date: '2026-03-11', author: 'Fatima Zahra', note: 'Hana has become a confident reader and helps classmates.' },
    ],
  },
]
