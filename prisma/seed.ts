import { PrismaClient, Role, AdmissionStatus, NoticeCategory, TargetAudience, FeeStatus, EventCategory, NotificationChannel, MessageDirection, MessageStatus } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding School AI database...");

  // Clean existing data in dependency order
  await prisma.bookIssue.deleteMany();
  await prisma.libraryBook.deleteMany();
  await prisma.inventoryItem.deleteMany();
  await prisma.vendor.deleteMany();
  await prisma.gatepass.deleteMany();
  await prisma.visitorLog.deleteMany();
  await prisma.studentTransport.deleteMany();
  await prisma.transportRoute.deleteMany();
  await prisma.vehicle.deleteMany();
  await prisma.payrollRecord.deleteMany();
  await prisma.staffLeave.deleteMany();
  await prisma.lessonPlan.deleteMany();
  await prisma.timetableSlot.deleteMany();
  await prisma.demoBooking.deleteMany();
  await prisma.chatbotMessage.deleteMany();
  await prisma.chatbotConversation.deleteMany();
  await prisma.whatsAppMessage.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.attendanceRecord.deleteMany();
  await prisma.pTMSchedule.deleteMany();
  await prisma.event.deleteMany();
  await prisma.payment.deleteMany();
  await prisma.feeRecord.deleteMany();
  await prisma.mark.deleteMany();
  await prisma.examination.deleteMany();
  await prisma.homeworkAttachment.deleteMany();
  await prisma.homework.deleteMany();
  await prisma.notice.deleteMany();
  await prisma.admission.deleteMany();
  await prisma.student.deleteMany();
  await prisma.subject.deleteMany();
  await prisma.class.deleteMany();
  await prisma.parent.deleteMany();
  await prisma.teacher.deleteMany();
  await prisma.user.deleteMany();
  await prisma.school.deleteMany();

  const passwordHash = await bcrypt.hash("Demo@1234", 10);

  // 1. Schools
  const greenfield = await prisma.school.create({
    data: {
      name: "Greenfield International Academy",
      code: "GIA-001",
      slug: "greenfield-international",
      primaryColor: "#84CC16",
      board: "CBSE",
      schoolType: "K-12",
      onboardingCompleted: true,
      onboardingStep: 8,
      tagline: "Shaping Future Innovators with AI-Enabled Learning",
      address: "42 Knowledge Park, Sector 18",
      city: "Bengaluru",
      state: "Karnataka",
      phone: "+91 80 4123 9000",
      email: "admissions@greenfield.edu",
      website: "https://greenfield.edu",
      timings: "Mon-Fri: 8:00 AM - 2:30 PM | Sat: 8:30 AM - 12:30 PM (Activity Day)",
      transportInfo: "22 GPS-tracked AC buses covering Whitefield, Indiranagar, Koramangala, HSR Layout, and Electronic City with live parent tracking and female attendants.",
      admissionProcess: "1. Submit online admission enquiry -> 2. Campus tour & student interaction -> 3. Document verification (Birth Certificate, TC, Report Card) -> 4. Fee payment & enrollment confirmation.",
      academicYear: "2026-2027",
    },
  });

  const oakridge = await prisma.school.create({
    data: {
      name: "Oakridge STEM Public School",
      code: "OSPS-002",
      slug: "oakridge-stem",
      primaryColor: "#10B981",
      board: "IB",
      schoolType: "K-12",
      onboardingCompleted: true,
      onboardingStep: 8,
      tagline: "Excellence in Science, Robotics & Humanities",
      address: "108 Horizon Avenue, Jubilee Hills",
      city: "Hyderabad",
      state: "Telangana",
      phone: "+91 40 2355 8800",
      email: "office@oakridge.edu",
      website: "https://oakridge.edu",
      timings: "Mon-Fri: 8:15 AM - 2:45 PM",
      transportInfo: "15 GPS-enabled buses across West & Central Hyderabad.",
      admissionProcess: "Online enquiry -> Assessment -> Parent interaction -> Enrollment.",
      academicYear: "2026-2027",
    },
  });

  // 2. Users
  await prisma.user.create({
    data: {
      email: "superadmin@edupulse.ai",
      passwordHash,
      name: "Arjun Deshmukh",
      phone: "+91 98100 00001",
      role: Role.SUPER_ADMIN,
    },
  });

  const adminUser = await prisma.user.create({
    data: {
      email: "admin@greenfield.edu",
      passwordHash,
      name: "Meera Nair",
      phone: "+91 98450 11223",
      role: Role.SCHOOL_ADMIN,
      schoolId: greenfield.id,
    },
  });

  await prisma.user.create({
    data: {
      email: "admin@oakridge.edu",
      passwordHash,
      name: "Suresh Reddy",
      phone: "+91 98490 33445",
      role: Role.SCHOOL_ADMIN,
      schoolId: oakridge.id,
    },
  });

  const teacherUser1 = await prisma.user.create({
    data: {
      email: "priya.sharma@greenfield.edu",
      passwordHash,
      name: "Priya Sharma",
      phone: "+91 98451 22334",
      role: Role.TEACHER,
      schoolId: greenfield.id,
    },
  });

  const teacherUser2 = await prisma.user.create({
    data: {
      email: "rahul.verma@greenfield.edu",
      passwordHash,
      name: "Rahul Verma",
      phone: "+91 98451 55667",
      role: Role.TEACHER,
      schoolId: greenfield.id,
    },
  });

  const parentUser1 = await prisma.user.create({
    data: {
      email: "anita.kapoor@parent.com",
      passwordHash,
      name: "Anita Kapoor",
      phone: "+91 99001 77889",
      role: Role.PARENT,
      schoolId: greenfield.id,
    },
  });

  const parentUser2 = await prisma.user.create({
    data: {
      email: "vikram.mehta@parent.com",
      passwordHash,
      name: "Vikram Mehta",
      phone: "+91 99002 44556",
      role: Role.PARENT,
      schoolId: greenfield.id,
    },
  });

  // 3. Teachers & Parents Profiles
  const teacher1 = await prisma.teacher.create({
    data: {
      userId: teacherUser1.id,
      schoolId: greenfield.id,
      employeeId: "TCH-101",
      qualification: "M.Sc. Mathematics, B.Ed.",
      specialization: "Mathematics & Physics",
      phone: "+91 98451 22334",
    },
  });

  const teacher2 = await prisma.teacher.create({
    data: {
      userId: teacherUser2.id,
      schoolId: greenfield.id,
      employeeId: "TCH-102",
      qualification: "M.A. English Literature, B.Ed.",
      specialization: "English & Computer Science",
      phone: "+91 98451 55667",
    },
  });

  const parent1 = await prisma.parent.create({
    data: {
      userId: parentUser1.id,
      schoolId: greenfield.id,
      whatsappNumber: "+919900177889",
      whatsappConsent: true,
      occupation: "Product Architect",
      address: "14 Palm Meadows, Whitefield, Bengaluru",
    },
  });

  const parent2 = await prisma.parent.create({
    data: {
      userId: parentUser2.id,
      schoolId: greenfield.id,
      whatsappNumber: "+919900244556",
      whatsappConsent: true,
      occupation: "Chartered Accountant",
      address: "88 Indiranagar 100ft Road, Bengaluru",
    },
  });

  // 4. Classes
  const grade5B = await prisma.class.create({
    data: {
      schoolId: greenfield.id,
      name: "Grade 5",
      section: "B",
      monthlyFee: 4500,
      annualFee: 12000,
      classTeacherId: teacher2.id,
    },
  });

  const grade8A = await prisma.class.create({
    data: {
      schoolId: greenfield.id,
      name: "Grade 8",
      section: "A",
      monthlyFee: 5500,
      annualFee: 15000,
      classTeacherId: teacher1.id,
    },
  });

  const grade9A = await prisma.class.create({
    data: {
      schoolId: greenfield.id,
      name: "Grade 9",
      section: "A",
      monthlyFee: 6000,
      annualFee: 16500,
      classTeacherId: teacher1.id,
    },
  });

  const grade10A = await prisma.class.create({
    data: {
      schoolId: greenfield.id,
      name: "Grade 10",
      section: "A",
      monthlyFee: 6500,
      annualFee: 18000,
      classTeacherId: teacher2.id,
    },
  });

  await prisma.class.create({
    data: {
      schoolId: oakridge.id,
      name: "Grade 6",
      section: "A",
      monthlyFee: 5000,
      annualFee: 14000,
    },
  });

  // 5. Subjects
  const math8 = await prisma.subject.create({
    data: { schoolId: greenfield.id, classId: grade8A.id, teacherId: teacher1.id, name: "Mathematics", code: "MATH-8A" },
  });
  const sci8 = await prisma.subject.create({
    data: { schoolId: greenfield.id, classId: grade8A.id, teacherId: teacher1.id, name: "Science", code: "SCI-8A" },
  });
  const eng8 = await prisma.subject.create({
    data: { schoolId: greenfield.id, classId: grade8A.id, teacherId: teacher2.id, name: "English", code: "ENG-8A" },
  });
  const cs8 = await prisma.subject.create({
    data: { schoolId: greenfield.id, classId: grade8A.id, teacherId: teacher2.id, name: "Computer Science", code: "CS-8A" },
  });
  const math5 = await prisma.subject.create({
    data: { schoolId: greenfield.id, classId: grade5B.id, teacherId: teacher1.id, name: "Mathematics", code: "MATH-5B" },
  });
  const eng5 = await prisma.subject.create({
    data: { schoolId: greenfield.id, classId: grade5B.id, teacherId: teacher2.id, name: "English", code: "ENG-5B" },
  });
  const math9 = await prisma.subject.create({
    data: { schoolId: greenfield.id, classId: grade9A.id, teacherId: teacher1.id, name: "Mathematics", code: "MATH-9A" },
  });

  // 6. Students
  const aarav = await prisma.student.create({
    data: {
      schoolId: greenfield.id,
      classId: grade8A.id,
      parentId: parent1.id,
      admissionNumber: "GIA-2024-081",
      rollNumber: "08A-01",
      name: "Aarav Kapoor",
      gender: "Male",
      bloodGroup: "O+",
      attendanceRate: 96.2,
    },
  });

  const diya = await prisma.student.create({
    data: {
      schoolId: greenfield.id,
      classId: grade5B.id,
      parentId: parent1.id,
      admissionNumber: "GIA-2025-042",
      rollNumber: "05B-04",
      name: "Diya Kapoor",
      gender: "Female",
      bloodGroup: "O+",
      attendanceRate: 94.8,
    },
  });

  const kabir = await prisma.student.create({
    data: {
      schoolId: greenfield.id,
      classId: grade8A.id,
      parentId: parent2.id,
      admissionNumber: "GIA-2024-089",
      rollNumber: "08A-02",
      name: "Kabir Mehta",
      gender: "Male",
      bloodGroup: "B+",
      attendanceRate: 91.5,
    },
  });

  const sanya = await prisma.student.create({
    data: {
      schoolId: greenfield.id,
      classId: grade9A.id,
      parentId: parent2.id,
      admissionNumber: "GIA-2023-015",
      rollNumber: "09A-07",
      name: "Sanya Mehta",
      gender: "Female",
      bloodGroup: "A+",
      attendanceRate: 97.4,
    },
  });

  await prisma.student.createMany({
    data: [
      { schoolId: greenfield.id, classId: grade8A.id, parentId: parent2.id, admissionNumber: "GIA-2024-093", rollNumber: "08A-03", name: "Rohan Joshi", gender: "Male", bloodGroup: "AB+", attendanceRate: 93.0 },
      { schoolId: greenfield.id, classId: grade10A.id, parentId: parent1.id, admissionNumber: "GIA-2022-011", rollNumber: "10A-05", name: "Ishaan Verma", gender: "Male", bloodGroup: "B+", attendanceRate: 95.1 },
    ],
  });

  // 7. Admissions
  await prisma.admission.createMany({
    data: [
      {
        schoolId: greenfield.id,
        applyingClassId: grade5B.id,
        assignedToId: adminUser.id,
        enquiryCode: "ENQ-2026-101",
        studentName: "Riya Malhotra",
        dateOfBirth: "2016-04-12",
        gender: "Female",
        parentName: "Sanjay Malhotra",
        parentPhone: "+91 98801 11220",
        parentEmail: "sanjay.m@gmail.com",
        previousSchool: "Little Flower Academy",
        notes: "Interested in transport route to Whitefield.",
        status: AdmissionStatus.NEW,
        followUpDate: new Date(Date.now() + 2 * 86400000),
      },
      {
        schoolId: greenfield.id,
        applyingClassId: grade8A.id,
        assignedToId: adminUser.id,
        enquiryCode: "ENQ-2026-102",
        studentName: "Devansh Kulkarni",
        dateOfBirth: "2013-08-22",
        gender: "Male",
        parentName: "Neha Kulkarni",
        parentPhone: "+91 98802 33441",
        parentEmail: "neha.k@outlook.com",
        previousSchool: "National Public School",
        notes: "Scheduled campus tour for Friday 10:30 AM.",
        status: AdmissionStatus.INTERVIEW_SCHEDULED,
        followUpDate: new Date(Date.now() + 1 * 86400000),
      },
      {
        schoolId: greenfield.id,
        applyingClassId: grade9A.id,
        assignedToId: adminUser.id,
        enquiryCode: "ENQ-2026-103",
        studentName: "Ananya Rao",
        dateOfBirth: "2012-01-19",
        gender: "Female",
        parentName: "Prakash Rao",
        parentPhone: "+91 98803 55662",
        parentEmail: "prakash.rao@yahoo.com",
        status: AdmissionStatus.APPROVED,
      },
      {
        schoolId: greenfield.id,
        applyingClassId: grade10A.id,
        assignedToId: adminUser.id,
        enquiryCode: "ENQ-2026-104",
        studentName: "Vivaan Iyer",
        dateOfBirth: "2011-11-03",
        gender: "Male",
        parentName: "Lakshmi Iyer",
        parentPhone: "+91 98804 77883",
        status: AdmissionStatus.CONTACTED,
        followUpDate: new Date(Date.now() + 3 * 86400000),
      },
      {
        schoolId: greenfield.id,
        applyingClassId: grade5B.id,
        assignedToId: adminUser.id,
        enquiryCode: "ENQ-2026-105",
        studentName: "Zoya Khan",
        dateOfBirth: "2016-07-15",
        gender: "Female",
        parentName: "Imran Khan",
        parentPhone: "+91 98805 99004",
        status: AdmissionStatus.ENROLLED,
      },
    ],
  });

  // 8. Homework & Attachments
  const now = new Date();
  const tomorrow = new Date(now.getTime() + 86400000);
  const inTwoDays = new Date(now.getTime() + 2 * 86400000);
  const inThreeDays = new Date(now.getTime() + 3 * 86400000);

  const hw1 = await prisma.homework.create({
    data: {
      schoolId: greenfield.id,
      classId: grade8A.id,
      subjectId: math8.id,
      teacherId: teacher1.id,
      title: "Linear Equations & Word Problems Worksheet",
      description: "Complete Exercise 4.2 (Questions 1 to 12) in your Mathematics notebook. Show all step-by-step substitutions.",
      dueDate: tomorrow,
      publishedAt: now,
    },
  });

  await prisma.homeworkAttachment.create({
    data: {
      homeworkId: hw1.id,
      fileName: "Grade8_Linear_Equations_Practice.pdf",
      fileUrl: "/uploads/demo/Grade8_Linear_Equations_Practice.pdf",
      fileType: "application/pdf",
      fileSize: 245760,
    },
  });

  await prisma.homework.create({
    data: {
      schoolId: greenfield.id,
      classId: grade8A.id,
      subjectId: sci8.id,
      teacherId: teacher1.id,
      title: "Force & Pressure Lab Diagram",
      description: "Draw and label the atmospheric pressure experiment from Chapter 11 and write 5 real-world applications.",
      dueDate: inTwoDays,
      publishedAt: now,
    },
  });

  await prisma.homework.create({
    data: {
      schoolId: greenfield.id,
      classId: grade8A.id,
      subjectId: eng8.id,
      teacherId: teacher2.id,
      title: "Analytical Essay: AI in Modern Classrooms",
      description: "Write a 350-word structured essay with introduction, 2 body paragraphs, and conclusion.",
      dueDate: inThreeDays,
      publishedAt: now,
    },
  });

  await prisma.homework.create({
    data: {
      schoolId: greenfield.id,
      classId: grade5B.id,
      subjectId: math5.id,
      teacherId: teacher1.id,
      title: "Fractions & Decimals Practice Set",
      description: "Solve worksheet problems 1-15 on converting mixed fractions into decimals.",
      dueDate: tomorrow,
      publishedAt: now,
    },
  });

  await prisma.homework.create({
    data: {
      schoolId: greenfield.id,
      classId: grade5B.id,
      subjectId: eng5.id,
      teacherId: teacher2.id,
      title: "Reading Comprehension: The Solar System",
      description: "Read pages 34-37 from the English Reader and answer the 6 comprehension questions.",
      dueDate: inTwoDays,
      publishedAt: now,
    },
  });

  // 9. Examinations & Marks
  const examPastMath = await prisma.examination.create({
    data: {
      schoolId: greenfield.id,
      classId: grade8A.id,
      subjectId: math8.id,
      title: "Mid-Term Mathematics Assessment",
      examType: "MID_TERM",
      examDate: new Date(now.getTime() - 10 * 86400000),
      startTime: "09:00 AM",
      endTime: "11:30 AM",
      room: "Hall A",
      maxMarks: 100,
      passingMarks: 35,
      syllabus: "Chapters 1-5: Rational Numbers, Linear Equations, Quadrilaterals",
      resultsPublished: true,
    },
  });

  const examPastSci = await prisma.examination.create({
    data: {
      schoolId: greenfield.id,
      classId: grade8A.id,
      subjectId: sci8.id,
      title: "Mid-Term Science Assessment",
      examType: "MID_TERM",
      examDate: new Date(now.getTime() - 8 * 86400000),
      startTime: "09:00 AM",
      endTime: "11:30 AM",
      room: "Hall A",
      maxMarks: 100,
      passingMarks: 35,
      syllabus: "Chapters 1-4: Microorganisms, Metals & Non-Metals, Force",
      resultsPublished: true,
    },
  });

  await prisma.examination.create({
    data: {
      schoolId: greenfield.id,
      classId: grade8A.id,
      subjectId: cs8.id,
      title: "Unit Test: Python & Data Structures",
      examType: "UNIT_TEST",
      examDate: new Date(now.getTime() + 7 * 86400000),
      startTime: "10:00 AM",
      endTime: "11:30 AM",
      room: "CS Lab 1",
      maxMarks: 50,
      passingMarks: 18,
      syllabus: "Loops, Lists, Dictionaries, Functions",
      resultsPublished: false,
    },
  });

  await prisma.examination.create({
    data: {
      schoolId: greenfield.id,
      classId: grade5B.id,
      subjectId: math5.id,
      title: "Term 2 Mathematics Evaluation",
      examType: "TERM_EXAM",
      examDate: new Date(now.getTime() + 10 * 86400000),
      startTime: "09:00 AM",
      endTime: "11:00 AM",
      room: "Room 204",
      maxMarks: 100,
      passingMarks: 35,
      syllabus: "Fractions, Decimals, Perimeter & Area",
      resultsPublished: false,
    },
  });

  await prisma.mark.createMany({
    data: [
      { examinationId: examPastMath.id, studentId: aarav.id, enteredById: teacher1.id, marksObtained: 92, grade: "A+", remarks: "Excellent problem-solving accuracy" },
      { examinationId: examPastMath.id, studentId: kabir.id, enteredById: teacher1.id, marksObtained: 78, grade: "B+", remarks: "Good progress; practice word problems" },
      { examinationId: examPastSci.id, studentId: aarav.id, enteredById: teacher1.id, marksObtained: 88, grade: "A", remarks: "Strong conceptual clarity" },
      { examinationId: examPastSci.id, studentId: kabir.id, enteredById: teacher1.id, marksObtained: 84, grade: "A", remarks: "Well-labeled diagrams" },
    ],
  });

  // 10. Fee Records & Payments
  const fee1 = await prisma.feeRecord.create({
    data: {
      schoolId: greenfield.id,
      studentId: aarav.id,
      title: "Term 2 Tuition Fee (Oct-Dec)",
      category: "TUITION",
      amount: 16500,
      paidAmount: 16500,
      dueDate: new Date(now.getTime() - 15 * 86400000),
      status: FeeStatus.PAID,
    },
  });

  await prisma.payment.create({
    data: {
      feeRecordId: fee1.id,
      amount: 16500,
      paymentMethod: "UPI",
      transactionRef: "TXN-GIA-90812",
      notes: "Paid via Parent Portal",
    },
  });

  await prisma.feeRecord.create({
    data: {
      schoolId: greenfield.id,
      studentId: aarav.id,
      title: "Term 3 Tuition & Lab Fee",
      category: "TUITION",
      amount: 18500,
      paidAmount: 0,
      dueDate: new Date(now.getTime() + 12 * 86400000),
      status: FeeStatus.PENDING,
    },
  });

  await prisma.feeRecord.create({
    data: {
      schoolId: greenfield.id,
      studentId: diya.id,
      title: "Term 3 Tuition Fee (Grade 5)",
      category: "TUITION",
      amount: 13500,
      paidAmount: 5000,
      dueDate: new Date(now.getTime() + 5 * 86400000),
      status: FeeStatus.PARTIAL,
    },
  });

  await prisma.feeRecord.create({
    data: {
      schoolId: greenfield.id,
      studentId: kabir.id,
      title: "Term 2 Transport & Tuition Fee",
      category: "TRANSPORT",
      amount: 19500,
      paidAmount: 0,
      dueDate: new Date(now.getTime() - 4 * 86400000),
      status: FeeStatus.OVERDUE,
      reminderSentAt: new Date(now.getTime() - 1 * 86400000),
    },
  });

  await prisma.feeRecord.create({
    data: {
      schoolId: greenfield.id,
      studentId: sanya.id,
      title: "Annual STEM Robotics Lab Fee",
      category: "LAB",
      amount: 8500,
      paidAmount: 8500,
      dueDate: new Date(now.getTime() - 20 * 86400000),
      status: FeeStatus.PAID,
    },
  });

  // 11. Notices
  await prisma.notice.createMany({
    data: [
      {
        schoolId: greenfield.id,
        authorId: adminUser.id,
        title: "Winter Break & New Term Reopening Schedule",
        content: "School will remain closed for Winter Break from Dec 28 to Jan 4. Classes resume on Monday, Jan 5 at 8:00 AM sharp.",
        category: NoticeCategory.HOLIDAY,
        targetAudience: TargetAudience.ALL,
        isPinned: true,
      },
      {
        schoolId: greenfield.id,
        authorId: adminUser.id,
        title: "Parent-Teacher Meeting (PTM) - Term 2 Review",
        content: "Parents of Grades 5 to 10 are invited for the Term 2 PTM on Saturday, Jan 10 from 9:00 AM to 1:00 PM to review Mid-Term report cards.",
        category: NoticeCategory.PTM,
        targetAudience: TargetAudience.PARENTS,
        isPinned: true,
      },
      {
        schoolId: greenfield.id,
        authorId: adminUser.id,
        title: "Grade 8-10 Unit Test Timetable Released",
        content: "The upcoming Unit Test schedule for January has been published in the Examinations portal. Syllabus PDFs are attached per subject.",
        category: NoticeCategory.EXAM,
        targetAudience: TargetAudience.ALL,
        isPinned: false,
      },
      {
        schoolId: greenfield.id,
        authorId: adminUser.id,
        title: "Faculty Curriculum Workshop",
        content: "All teachers are requested to attend the AI-Assisted Pedagogy workshop in Seminar Hall B at 3:00 PM on Wednesday.",
        category: NoticeCategory.GENERAL,
        targetAudience: TargetAudience.TEACHERS,
        isPinned: false,
      },
    ],
  });

  // 12. Events & PTM Schedules
  await prisma.event.createMany({
    data: [
      {
        schoolId: greenfield.id,
        title: "Annual Science & AI Innovation Expo 2027",
        description: "Students showcase robotics, climate tech, and AI prototypes. Parents and guests are welcome.",
        category: EventCategory.ANNUAL_FUNCTION,
        eventDate: new Date(now.getTime() + 18 * 86400000),
        startTime: "10:00 AM",
        endTime: "04:00 PM",
        venue: "Main Auditorium & Innovation Lawn",
        targetAudience: TargetAudience.ALL,
      },
      {
        schoolId: greenfield.id,
        title: "Inter-House Athletics & Sports Meet",
        description: "Track and field finals, relay races, and march past.",
        category: EventCategory.SPORTS,
        eventDate: new Date(now.getTime() + 25 * 86400000),
        startTime: "08:30 AM",
        endTime: "01:30 PM",
        venue: "Greenfield Sports Complex",
        targetAudience: TargetAudience.ALL,
      },
    ],
  });

  await prisma.pTMSchedule.createMany({
    data: [
      {
        schoolId: greenfield.id,
        classId: grade8A.id,
        teacherId: teacher1.id,
        title: "Grade 8-A Mid-Term Performance & Attendance Review",
        description: "One-on-one 15-minute parent slots with Class Teacher Priya Sharma.",
        ptmDate: new Date(now.getTime() + 14 * 86400000),
        startTime: "09:00 AM",
        endTime: "01:00 PM",
        venue: "Room 301 (Grade 8-A)",
        status: "SCHEDULED",
      },
      {
        schoolId: greenfield.id,
        classId: grade5B.id,
        teacherId: teacher2.id,
        title: "Grade 5-B Term 2 Progress Discussion",
        description: "Reviewing reading fluency, math foundations, and co-curricular participation.",
        ptmDate: new Date(now.getTime() + 14 * 86400000),
        startTime: "09:30 AM",
        endTime: "12:30 PM",
        venue: "Room 204 (Grade 5-B)",
        status: "SCHEDULED",
      },
    ],
  });

  // 13. Attendance Records (last 7 days for Grade 8-A and Grade 5-B)
  for (let i = 6; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
    await prisma.attendanceRecord.createMany({
      data: [
        { schoolId: greenfield.id, classId: grade8A.id, date: d, presentCount: 34 - (i % 3), absentCount: 2 + (i % 3), lateCount: i % 2 },
        { schoolId: greenfield.id, classId: grade5B.id, date: d, presentCount: 29 - (i % 2), absentCount: 1 + (i % 2), lateCount: 1 },
      ],
    });
  }

  // 14. WhatsApp Messages & Notifications
  await prisma.whatsAppMessage.createMany({
    data: [
      {
        schoolId: greenfield.id,
        recipientPhone: "+919900177889",
        recipientName: "Anita Kapoor",
        direction: MessageDirection.OUTBOUND,
        templateName: "daily_homework_alert",
        category: "HOMEWORK",
        messageBody: "📚 Greenfield Academy: New Mathematics homework posted for Grade 8-A: 'Linear Equations & Word Problems Worksheet'. Due tomorrow.",
        status: MessageStatus.DEMO_SENT,
        isDemo: true,
      },
      {
        schoolId: greenfield.id,
        recipientPhone: "+919900244556",
        recipientName: "Vikram Mehta",
        direction: MessageDirection.OUTBOUND,
        templateName: "fee_reminder_overdue",
        category: "FEE_REMINDER",
        messageBody: "💳 Fee Reminder: Term 2 Transport & Tuition Fee (₹19,500) for Kabir Mehta is overdue. Please pay via the Parent Portal.",
        status: MessageStatus.DEMO_SENT,
        isDemo: true,
      },
      {
        schoolId: greenfield.id,
        recipientPhone: "+919880111220",
        recipientName: "Sanjay Malhotra",
        direction: MessageDirection.OUTBOUND,
        templateName: "admission_acknowledgement",
        category: "ADMISSION",
        messageBody: "✅ Thank you for your admission enquiry (ENQ-2026-101) for Riya Malhotra at Greenfield International Academy. Our admissions counselor will contact you within 24 hours.",
        status: MessageStatus.DEMO_SENT,
        isDemo: true,
      },
    ],
  });

  await prisma.notification.createMany({
    data: [
      {
        schoolId: greenfield.id,
        recipientId: adminUser.id,
        title: "New Admission Enquiry: Riya Malhotra",
        message: "Parent Sanjay Malhotra submitted an online enquiry for Grade 5.",
        channel: NotificationChannel.IN_APP,
        type: "ADMISSION",
        status: MessageStatus.SENT,
      },
      {
        schoolId: greenfield.id,
        recipientId: parentUser1.id,
        title: "Mid-Term Results Published",
        message: "Mathematics & Science Mid-Term marks for Aarav Kapoor are now available.",
        channel: NotificationChannel.WHATSAPP,
        type: "EXAM_RESULT",
        status: MessageStatus.DEMO_SENT,
      },
      {
        schoolId: greenfield.id,
        recipientId: parentUser2.id,
        title: "Overdue Fee Reminder",
        message: "Term 2 Transport & Tuition Fee for Kabir Mehta is overdue.",
        channel: NotificationChannel.WHATSAPP,
        type: "FEE",
        status: MessageStatus.DEMO_SENT,
      },
    ],
  });

  // 15. Initial AI Chatbot Conversation
  const convo = await prisma.chatbotConversation.create({
    data: {
      schoolId: greenfield.id,
      userId: parentUser1.id,
      channel: "WEB",
      title: "School Timings & Exam Inquiry",
    },
  });

  await prisma.chatbotMessage.createMany({
    data: [
      {
        conversationId: convo.id,
        role: "user",
        content: "What are the school timings and when is the next PTM?",
      },
      {
        conversationId: convo.id,
        role: "assistant",
        content: "Greenfield International Academy operates **Mon-Fri: 8:00 AM - 2:30 PM** and **Sat: 8:30 AM - 12:30 PM (Activity Day)**.\n\nRegarding the next PTM: **Grade 8-A Mid-Term Performance & Attendance Review** and **Grade 5-B Term 2 Progress Discussion** are scheduled in 14 days from 9:00 AM to 1:00 PM in the respective classrooms.",
        sources: ["School Profile", "PTMSchedule"],
      },
    ],
  });

  // 16. Student User Account for Student Portal
  const studentUser = await prisma.user.create({
    data: {
      email: "aarav.kapoor@greenfield.edu",
      passwordHash,
      name: "Aarav Kapoor",
      phone: "+91 99001 77889",
      role: Role.STUDENT,
      schoolId: greenfield.id,
    },
  });
  await prisma.student.update({
    where: { id: aarav.id },
    data: { userId: studentUser.id },
  });

  // 17. Timetable & Lesson Plans
  await prisma.timetableSlot.createMany({
    data: [
      { schoolId: greenfield.id, className: "Grade 8-A", dayOfWeek: "Monday", periodTime: "08:30 - 09:15", subjectName: "Mathematics", teacherName: "Priya Sharma", room: "Room 301" },
      { schoolId: greenfield.id, className: "Grade 8-A", dayOfWeek: "Monday", periodTime: "09:15 - 10:00", subjectName: "Science", teacherName: "Priya Sharma", room: "Physics Lab" },
      { schoolId: greenfield.id, className: "Grade 8-A", dayOfWeek: "Tuesday", periodTime: "08:30 - 09:15", subjectName: "English", teacherName: "Rahul Verma", room: "Room 301" },
      { schoolId: greenfield.id, className: "Grade 8-A", dayOfWeek: "Wednesday", periodTime: "10:15 - 11:00", subjectName: "Computer Science", teacherName: "Rahul Verma", room: "CS Lab 1" },
    ],
  });

  await prisma.lessonPlan.createMany({
    data: [
      { schoolId: greenfield.id, subjectName: "Mathematics", className: "Grade 8-A", teacherName: "Priya Sharma", topic: "Linear Equations in One Variable", objectives: "Model word problems into algebraic equations and verify solutions.", status: "IN_PROGRESS", plannedDate: now },
      { schoolId: greenfield.id, subjectName: "Computer Science", className: "Grade 8-A", teacherName: "Rahul Verma", topic: "Python Functions & Recursion", objectives: "Write modular functions with return values and base cases.", status: "PLANNED", plannedDate: tomorrow },
    ],
  });

  // 18. HR & Payroll
  await prisma.staffLeave.createMany({
    data: [
      { schoolId: greenfield.id, staffName: "Priya Sharma", staffEmail: "priya.sharma@greenfield.edu", leaveType: "CASUAL", fromDate: inTwoDays, toDate: inThreeDays, reason: "Family function", status: "PENDING" },
      { schoolId: greenfield.id, staffName: "Rahul Verma", staffEmail: "rahul.verma@greenfield.edu", leaveType: "MEDICAL", fromDate: new Date(now.getTime() - 5 * 86400000), toDate: new Date(now.getTime() - 4 * 86400000), reason: "Viral fever", status: "APPROVED" },
    ],
  });

  await prisma.payrollRecord.createMany({
    data: [
      { schoolId: greenfield.id, staffName: "Priya Sharma", designation: "Senior PGT Mathematics", month: "December 2026", baseSalary: 68000, allowances: 8500, deductions: 2500, netPay: 74000, status: "PROCESSED" },
      { schoolId: greenfield.id, staffName: "Rahul Verma", designation: "Faculty English & CS", month: "December 2026", baseSalary: 62000, allowances: 7000, deductions: 2200, netPay: 66800, status: "PROCESSED" },
    ],
  });

  // 19. Transport
  const bus1 = await prisma.vehicle.create({
    data: { schoolId: greenfield.id, busNumber: "BUS-04", plateNumber: "KA-01-G-4821", capacity: 42, driverName: "Ramesh Gowda", driverPhone: "+91 98455 10203", gpsStatus: "ONLINE" },
  });
  const route1 = await prisma.transportRoute.create({
    data: { schoolId: greenfield.id, vehicleId: bus1.id, routeName: "Whitefield - ITPL - Knowledge Park", stops: "Palm Meadows -> Hope Farm -> ITPL -> Campus", monthlyFee: 2400 },
  });
  await prisma.studentTransport.create({
    data: { studentId: aarav.id, routeId: route1.id, stopName: "Palm Meadows" },
  });

  // 20. Security (Visitors & Gatepasses)
  await prisma.visitorLog.createMany({
    data: [
      { schoolId: greenfield.id, visitorName: "Sanjay Malhotra", phone: "+91 98801 11220", purpose: "Admission Campus Tour", whomToMeet: "Meera Nair", badgeNumber: "VIS-014" },
      { schoolId: greenfield.id, visitorName: "Kiran Tech Services", phone: "+91 98440 99881", purpose: "Smartboard Calibration", whomToMeet: "IT Dept", badgeNumber: "VIS-015" },
    ],
  });
  await prisma.gatepass.create({
    data: { schoolId: greenfield.id, studentId: aarav.id, pickupPerson: "Anita Kapoor", relation: "Mother", reason: "Dental appointment at 1:30 PM", approvedBy: "Meera Nair", status: "APPROVED" },
  });

  // 21. Library & Inventory
  const book1 = await prisma.libraryBook.create({
    data: { schoolId: greenfield.id, title: "A Brief History of Time", author: "Stephen Hawking", isbn: "978-0553380163", category: "Science", totalCopies: 6, availableCopies: 5 },
  });
  await prisma.libraryBook.create({
    data: { schoolId: greenfield.id, title: "Introduction to Algorithms", author: "Cormen et al.", isbn: "978-0262046305", category: "Computer Science", totalCopies: 4, availableCopies: 4 },
  });
  await prisma.bookIssue.create({
    data: { bookId: book1.id, studentId: aarav.id, dueDate: new Date(now.getTime() + 10 * 86400000), status: "ISSUED" },
  });

  await prisma.inventoryItem.createMany({
    data: [
      { schoolId: greenfield.id, name: "Smart Interactive Panels", category: "IT Hardware", quantity: 24, unit: "units", minStock: 5 },
      { schoolId: greenfield.id, name: "Chemistry Lab Beaker Kits", category: "Science Lab", quantity: 45, unit: "sets", minStock: 15 },
    ],
  });
  await prisma.vendor.create({
    data: { schoolId: greenfield.id, name: "Apex EduTech Supplies", category: "Lab & Smartboards", phone: "+91 80 2233 4455", email: "sales@apexedutech.in" },
  });

  console.log("Database seeded successfully!");
}

main()
  .catch((e) => {
    console.error("Seed error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
