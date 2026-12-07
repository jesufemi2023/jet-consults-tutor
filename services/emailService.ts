import emailjs from '@emailjs/browser';
import { CONTACT } from '../constants';

export interface RegistrationEmailPayload {
  parentName: string;
  parentEmail: string;
  parentWhatsapp: string;
  country: string;
  studentName: string;
  grade: string;
  schoolName: string;
  subjects: string[];
  characterFocus?: string;
  totalFee: number;
}

export const sendRegistrationEmail = async (data: RegistrationEmailPayload) => {
  const serviceId = import.meta.env.VITE_EMAILJS_SERVICE_ID?.trim();
  const adminTemplateId = import.meta.env.VITE_EMAILJS_TEMPLATE_ID_REGISTER?.trim();
  const parentTemplateId = import.meta.env.VITE_EMAILJS_TEMPLATE_ID_PARENT_CONFIRM?.trim();
  const publicKey = import.meta.env.VITE_EMAILJS_PUBLIC_KEY?.trim();
  const adminEmail = CONTACT.email.trim();

  if (!serviceId || !publicKey) {
    console.warn("EmailJS credentials are not configured in environment variables (missing VITE_EMAILJS_SERVICE_ID or VITE_EMAILJS_PUBLIC_KEY).");
    return false;
  }

  let adminSent = false;

  if (adminTemplateId) {
    try {
      await emailjs.send(
        serviceId,
        adminTemplateId,
        {
          to_email: adminEmail,
          admin_email: adminEmail,
          parent_name: data.parentName,
          parent_email: data.parentEmail,
          parent_whatsapp: data.parentWhatsapp,
          country: data.country,
          student_name: data.studentName,
          grade: data.grade,
          school_name: data.schoolName,
          subjects: data.subjects.join(', '),
          character_focus: data.characterFocus || 'Not specified',
          total_fee: data.totalFee,
          whatsapp_contact: CONTACT.whatsappDisplay,
          whatsapp_link: `https://wa.me/${CONTACT.whatsappNumber}`,
          reply_to: data.parentEmail,
        },
        { publicKey }
      );
      adminSent = true;
    } catch (error: any) {
      console.error("Failed to send registration email:", error?.status, error?.text || error);
    }
  } else {
    console.warn("VITE_EMAILJS_TEMPLATE_ID_REGISTER is not set.");
  }

  if (parentTemplateId && data.parentEmail) {
    try {
      await emailjs.send(
        serviceId,
        parentTemplateId,
        {
          to_email: data.parentEmail,
          parent_name: data.parentName,
          student_name: data.studentName,
          grade: data.grade,
          school_name: data.schoolName,
          country: data.country,
          subjects: data.subjects.join(', '),
          total_fee: data.totalFee,
          whatsapp_contact: CONTACT.whatsappDisplay,
          whatsapp_link: `https://wa.me/${CONTACT.whatsappNumber}`,
          reply_to: adminEmail,
        },
        { publicKey }
      );
    } catch (error: any) {
      console.error("Failed to send parent confirmation email:", error?.status, error?.text || error);
    }
  }

  return adminSent;
};

export const sendBookingEmail = async (data: {
  name: string;
  email: string;
  phone: string;
  date: string;
  time: string;
}) => {
  const serviceId = import.meta.env.VITE_EMAILJS_SERVICE_ID?.trim();
  const templateId = import.meta.env.VITE_EMAILJS_TEMPLATE_ID_BOOKING?.trim();
  const publicKey = import.meta.env.VITE_EMAILJS_PUBLIC_KEY?.trim();
  const adminEmail = CONTACT.email.trim();

  if (!serviceId || !templateId || !publicKey) {
    console.warn("EmailJS credentials are not configured in environment variables.");
    return false;
  }

  try {
    await emailjs.send(
      serviceId,
      templateId,
      {
        to_email: adminEmail,
        parent_name: data.name,
        parent_email: data.email,
        parent_phone: data.phone,
        booking_date: data.date,
        booking_time: data.time,
        reply_to: data.email,
      },
      { publicKey }
    );
    return true;
  } catch (error: any) {
    console.error("Failed to send booking email:", error?.status, error?.text || error);
    return false;
  }
};

export const sendEnquiryEmail = async (data: {
  parentName: string;
  parentEmail?: string;
  country: string;
  childGrade: string;
  programme: string;
  learningFormat: string;
  learningGoals?: string;
}) => {
  const serviceId = import.meta.env.VITE_EMAILJS_SERVICE_ID?.trim();
  const templateId = import.meta.env.VITE_EMAILJS_TEMPLATE_ID_ENQUIRY?.trim();
  const publicKey = import.meta.env.VITE_EMAILJS_PUBLIC_KEY?.trim();
  const adminEmail = CONTACT.email.trim();

  if (!serviceId || !templateId || !publicKey) {
    return false;
  }

  try {
    await emailjs.send(
      serviceId,
      templateId,
      {
        to_email: adminEmail,
        parent_name: data.parentName,
        parent_email: data.parentEmail || 'Not provided',
        country: data.country,
        child_grade: data.childGrade,
        programme: data.programme,
        learning_format: data.learningFormat,
        learning_goals: data.learningGoals || 'Not specified',
        reply_to: data.parentEmail || adminEmail,
      },
      { publicKey }
    );
    return true;
  } catch (error: any) {
    console.error("Failed to send enquiry alert email:", error?.status, error?.text || error);
    return false;
  }
};

