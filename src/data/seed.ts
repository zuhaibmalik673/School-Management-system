import type {
  Announcement,
  AttendanceRecord,
  AttendanceStatus,
  EventType,
  FeeRecord,
  Gender,
  GradeRecord,
  Message,
  SchoolClass,
  SchoolEvent,
  Student,
  Teacher,
} from "../types";

export const SEED_CLASSES: SchoolClass[] = [
  { id: "c1", name: "Grade 9", section: "A", room: "R-201", classTeacherId: "t1", capacity: 30 },
  { id: "c2", name: "Grade 10", section: "A", room: "R-203", classTeacherId: "t2", capacity: 30 },
  { id: "c3", name: "Grade 10", section: "B", room: "R-204", classTeacherId: "t3", capacity: 30 },
  { id: "c4", name: "Grade 11", section: "A", room: "R-301", classTeacherId: "t4", capacity: 25 },
];

const STUDENT_NAMES: [string, string, Gender][][] = [
  [
    ["Ahmed", "Khan", "male"],
    ["Fatima", "Ali", "female"],
    ["Ali", "Raza", "male"],
    ["Ayesha", "Malik", "female"],
    ["Hassan", "Shah", "male"],
    ["Zainab", "Ahmed", "female"],
    ["Bilal", "Hussain", "male"],
    ["Maryam", "Siddiqui", "female"],
    ["Usman", "Tariq", "male"],
    ["Hina", "Akhtar", "female"],
    ["Omar", "Farooq", "male"],
    ["Sana", "Javed", "female"],
  ],
  [
    ["Hamza", "Iqbal", "male"],
    ["Areeba", "Naz", "female"],
    ["Fahad", "Mirza", "male"],
    ["Rabia", "Qureshi", "female"],
    ["Salman", "Butt", "male"],
    ["Khadija", "Zafar", "female"],
    ["Taimoor", "Sheikh", "male"],
    ["Mahira", "Khan", "female"],
    ["Zeeshan", "Chaudhry", "male"],
    ["Iqra", "Naseem", "female"],
    ["Rizwan", "Akram", "male"],
    ["Anaya", "Riaz", "female"],
  ],
  [
    ["Adnan", "Saeed", "male"],
    ["Mahnoor", "Faisal", "female"],
    ["Shahzaib", "Gill", "male"],
    ["Laiba", "Yousaf", "female"],
    ["Noman", "Aslam", "male"],
    ["Amna", "Rafiq", "female"],
    ["Danish", "Mehmood", "male"],
    ["Eman", "Hashmi", "female"],
    ["Waqar", "Zia", "male"],
    ["Nimra", "Tahir", "female"],
    ["Faisal", "Nawaz", "male"],
    ["Shiza", "Arif", "female"],
  ],
  [
    ["Kashif", "Anwar", "male"],
    ["Mariam", "Qadir", "female"],
    ["Imran", "Yasin", "male"],
    ["Aiza", "Baig", "female"],
    ["Saad", "Rashid", "male"],
    ["Hafsa", "Karim", "female"],
  ],
];

const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"];

function random<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function daysAgo(n: number): string {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d.toISOString().slice(0, 10);
}

function daysAhead(n: number): string {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return d.toISOString().slice(0, 10);
}

let studentId = 0;
export const SEED_STUDENTS: Student[] = STUDENT_NAMES.flatMap((group, ci) =>
  group.map(([firstName, lastName, gender], i) => {
    studentId += 1;
    const id = `s${studentId}`;
    return {
      id,
      rollNumber: `${ci + 9}-${String(i + 1).padStart(2, "0")}`,
      firstName,
      lastName,
      gender,
      dob: daysAgo(4200 + studentId * 13),
      email: `${firstName.toLowerCase()}.${lastName.toLowerCase()}@school.edu`,
      phone: `+92 3${String(100000000 + studentId * 7317).slice(0, 9)}`,
      address: `${12 + i * 4} Main Street, Block ${String.fromCharCode(65 + ci)}`,
      guardianName: `${gender === "male" ? "Mr." : "Mrs."} ${lastName}`,
      guardianPhone: `+92 3${String(500000000 + studentId * 3921).slice(0, 9)}`,
      bloodGroup: random(BLOOD_GROUPS),
      classId: `c${ci + 1}`,
      enrollmentDate: daysAgo(300 + studentId * 7),
      status: "active",
      password: "student123",
    };
  })
);

export const SEED_TEACHERS: Teacher[] = [
  { id: "t1", firstName: "Muhammad", lastName: "Ibrahim", email: "m.ibrahim@school.edu", phone: "+92 300 1112233", subject: "Mathematics", qualification: "M.Sc. Mathematics", experience: 12, joinDate: daysAgo(2200), salary: 85000, status: "active" },
  { id: "t2", firstName: "Sadia", lastName: "Yousuf", email: "s.yousuf@school.edu", phone: "+92 301 2223344", subject: "Physics", qualification: "M.Phil Physics", experience: 9, joinDate: daysAgo(1800), salary: 90000, status: "active" },
  { id: "t3", firstName: "Kamran", lastName: "Ashraf", email: "k.ashraf@school.edu", phone: "+92 302 3334455", subject: "Chemistry", qualification: "M.Sc. Chemistry", experience: 15, joinDate: daysAgo(3200), salary: 88000, status: "active" },
  { id: "t4", firstName: "Nadia", lastName: "Hussain", email: "n.hussain@school.edu", phone: "+92 303 4445566", subject: "English", qualification: "M.A. English", experience: 7, joinDate: daysAgo(1400), salary: 75000, status: "active" },
  { id: "t5", firstName: "Furqan", lastName: "Saleem", email: "f.saleem@school.edu", phone: "+92 304 5556677", subject: "Computer Science", qualification: "BS Computer Science", experience: 5, joinDate: daysAgo(900), salary: 70000, status: "active" },
  { id: "t6", firstName: "Rabia", lastName: "Noor", email: "r.noor@school.edu", phone: "+92 305 6667788", subject: "Biology", qualification: "M.Sc. Botany", experience: 11, joinDate: daysAgo(2500), salary: 82000, status: "inactive" },
];

function buildAttendance(): AttendanceRecord[] {
  const records: AttendanceRecord[] = [];
  const dates: string[] = [];
  const d = new Date();
  while (dates.length < 14) {
    const day = d.getDay();
    if (day !== 0 && day !== 6) dates.push(d.toISOString().slice(0, 10));
    d.setDate(d.getDate() - 1);
  }
  dates.reverse();
  for (const student of SEED_STUDENTS) {
    for (const date of dates) {
      const r = Math.random();
      let status: AttendanceStatus = "present";
      if (r > 0.93) status = "absent";
      else if (r > 0.88) status = "late";
      else if (r > 0.85) status = "leave";
      records.push({ id: `${student.id}-${date}`, studentId: student.id, date, status });
    }
  }
  return records;
}
export const SEED_ATTENDANCE: AttendanceRecord[] = buildAttendance();

const GRADE_SUBJECTS = ["Mathematics", "English", "Physics", "Chemistry", "Computer Science"];
function buildGrades(): GradeRecord[] {
  const records: GradeRecord[] = [];
  for (const student of SEED_STUDENTS) {
    GRADE_SUBJECTS.forEach((subject, si) => {
      records.push({
        id: `${student.id}-${subject}-t1`,
        studentId: student.id,
        subject,
        score: Math.min(100, Math.max(45, 65 + ((student.id.charCodeAt(1) + si * 7) % 33))),
        maxScore: 100,
        term: "Term 1",
        year: "2025",
      });
    });
  }
  return records;
}
export const SEED_GRADES: GradeRecord[] = buildGrades();

export const SEED_FEES: FeeRecord[] = [
  { id: "f1", studentId: "s1", title: "Tuition Fee — Q3", amount: 15000, dueDate: daysAhead(5), status: "pending" },
  { id: "f2", studentId: "s2", title: "Tuition Fee — Q3", amount: 15000, dueDate: daysAgo(3), status: "overdue" },
  { id: "f3", studentId: "s3", title: "Tuition Fee — Q3", amount: 15000, dueDate: daysAgo(2), status: "paid", paidDate: daysAgo(1), method: "Bank Transfer" },
  { id: "f4", studentId: "s4", title: "Tuition Fee — Q3", amount: 15000, dueDate: daysAgo(10), status: "paid", paidDate: daysAgo(8), method: "Cash" },
  { id: "f5", studentId: "s5", title: "Transport Fee", amount: 6000, dueDate: daysAhead(10), status: "pending" },
  { id: "f6", studentId: "s6", title: "Tuition Fee — Q3", amount: 15000, dueDate: daysAgo(1), status: "paid", paidDate: daysAgo(1), method: "Card" },
  { id: "f7", studentId: "s7", title: "Exam Fee", amount: 2500, dueDate: daysAhead(2), status: "pending" },
  { id: "f8", studentId: "s8", title: "Tuition Fee — Q3", amount: 15000, dueDate: daysAgo(6), status: "overdue" },
  { id: "f9", studentId: "s9", title: "Tuition Fee — Q3", amount: 15000, dueDate: daysAgo(4), status: "paid", paidDate: daysAgo(2), method: "Bank Transfer" },
  { id: "f10", studentId: "s10", title: "Transport Fee", amount: 6000, dueDate: daysAhead(7), status: "pending" },
];

export const SEED_EVENTS: SchoolEvent[] = [
  { id: "e1", title: "Mid-Term Examinations", date: daysAhead(12), type: "exam" as EventType, description: "Mid-term exams for all grades. Timetable will be shared by the examination cell." },
  { id: "e2", title: "Independence Day Ceremony", date: daysAhead(6), type: "event" as EventType, description: "Flag hoisting ceremony and cultural performances at the main auditorium." },
  { id: "e3", title: "Parent-Teacher Meeting", date: daysAhead(9), type: "meeting" as EventType, description: "Quarterly progress meetings. Parents are requested to confirm slots." },
  { id: "e4", title: "Summer Break", date: daysAhead(45), type: "holiday" as EventType, description: "School will remain closed for summer vacations." },
  { id: "e5", title: "Annual Sports Day", date: daysAhead(20), type: "event" as EventType, description: "Annual athletics meet at the school grounds." },
  { id: "e6", title: "Result Day — Term 1", date: daysAhead(3), type: "result" as EventType, description: "Term 1 result cards will be distributed in respective classrooms." },
];

export const SEED_ANNOUNCEMENTS: Announcement[] = [
  { id: "a1", title: "Mid-Term Exams Start Soon", body: "Mid-term examinations begin on the 12th. Prepare your admit cards and check the timetable on the notice board.", date: daysAhead(10), pinned: true },
  { id: "a2", title: "School Timings Update", body: "From next week, school timings will be 8:00 AM to 2:00 PM for all grades.", date: daysAgo(2) },
  { id: "a3", title: "PTM Rescheduled", body: "The parent-teacher meeting has been rescheduled to the 9th due to the holiday.", date: daysAgo(5) },
  { id: "a4", title: "Library Week", body: "Library week starts Monday. Students are encouraged to join the reading challenge.", date: daysAhead(3) },
];

export const SEED_MESSAGES: Message[] = [
  { id: "m1", senderId: "s3", senderName: "Ali Raza", senderRole: "student", recipientId: "focal", recipientRole: "focal", text: "Assalam o Alaikum! Can I submit my physics assignment tomorrow instead of today?", createdAt: Date.now() - 86400000 * 2, read: true },
  { id: "m2", senderId: "focal", senderName: "Focal Person", senderRole: "focal", recipientId: "s3", recipientRole: "student", text: "Wa Alaikum Assalam! Yes, that's fine. Please make sure it's in by 10 AM.", createdAt: Date.now() - 86400000 * 2 + 3600000, read: true },
  { id: "m3", senderId: "s7", senderName: "Bilal Hussain", senderRole: "student", recipientId: "focal", recipientRole: "focal", text: "Sir, my fee receipt was not issued last month. Can I get a copy?", createdAt: Date.now() - 3600000 * 5, read: false },
  { id: "m4", senderId: "s12", senderName: "Sana Javed", senderRole: "student", recipientId: "focal", recipientRole: "focal", text: "Ma'am, is there any change to the evening bus service?", createdAt: Date.now() - 3600000, read: false },
];
