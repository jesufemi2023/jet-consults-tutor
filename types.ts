
export enum Subject {
  MATHS = 'Mathematics',
  PHYSICS = 'Physics',
  CHEMISTRY = 'Chemistry',
  CODING = 'Coding/Computer Science',
  BIOLOGY = 'Biology',
  ENGLISH = 'English Prep',
  LITERACY = 'Early Literacy (Reading & Writing)',
  YORUBA = 'Yoruba Language',
  IGBO = 'Igbo Language'
}

export enum GradeLevel {
  AGE_4_8 = 'Age 4-8 (Early Literacy)',
  GRADE_1 = 'Grade 1',
  GRADE_2 = 'Grade 2',
  GRADE_3 = 'Grade 3',
  GRADE_4 = 'Grade 4',
  GRADE_5 = 'Grade 5',
  GRADE_6 = 'Grade 6',
  GRADE_7 = 'Grade 7',
  GRADE_8 = 'Grade 8',
  GRADE_9 = 'Grade 9',
  GRADE_10 = 'Grade 10',
  GRADE_11 = 'Grade 11',
  GRADE_12 = 'Grade 12'
}

export type LearningFormat =
  | 'One-on-One Tutoring'
  | 'Small-Group Tutoring (3–5 students)';

export type EnquiryStatus =
  | 'New'
  | 'Contacted'
  | 'Trial Scheduled'
  | 'Converted'
  | 'Closed';

export interface IntroLessonPrefill {
  programme?: string;
  learningFormat?: LearningFormat;
  parentName?: string;
  parentEmail?: string;
  childGrade?: string;
  learningGoals?: string;
}

export interface EnquiryRecord {
  id: string;
  parent_name: string;
  parent_email: string | null;
  country: string;
  child_grade: string;
  programme: string;
  learning_format: string;
  learning_goals: string | null;
  source: string;
  enquiry_status: EnquiryStatus;
  notes: string | null;
  created_at: string;
}

export type PartnershipStatus =
  | 'New'
  | 'Reviewing'
  | 'Contacted'
  | 'Active'
  | 'Closed';

export interface PartnershipEnquiryRecord {
  id: string;
  contact_name: string;
  organisation_name: string;
  email: string;
  phone: string;
  organisation_type: string;
  enquiry_details: string;
  partnership_status: PartnershipStatus;
  notes: string | null;
  source: string;
  created_at: string;
}

export interface Student {
  id: string;
  name: string;
  grade: GradeLevel;
  schoolName: string;
  strugglingSubjects: Subject[];
}

export interface ConsultationRequest {
  parentName: string;
  email: string;
  studentName: string;
  schoolName: string;
  grade: string;
  subject: Subject;
  description: string;
  location: string;
}

export interface TutoringPlan {
  summary: string;
  recommendations: string[];
  estimatedDuration: string;
  monthlyFee: string;
}

export interface BookingSlot {
  id: string;
  time: string;
  available: boolean;
}

export interface DailyAvailability {
  date: string;
  dayName: string;
  slots: BookingSlot[];
}
