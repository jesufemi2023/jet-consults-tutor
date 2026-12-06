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
  const serviceId = import.meta.env.VITE_EMAILJS_SERVICE_ID;
  const adminTemplateId = import.meta.env.VITE_EMAILJS_TEMPLATE_ID_REGISTER;
  const parentTemplateId = import.meta.env.VITE_EMAILJS_TEMPLATE_ID_PARENT_CONFIRM;
  const publicKey = import.meta.env.VITE_EMAILJS_PUBLIC_KEY;
  const adminEmail = CONTACT.email;

  if (!serviceId || !publicKey) {
    console.warn("EmailJS credentials are not configured in environment variables.");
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
        publicKey
      );
      adminSent = true;
    } catch (error) {
      console.error("Failed to send admin registration notification:", error);
    }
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
        publicKey
      );
    } catch (error) {
      console.error("Failed to send parent confirmation email:", error);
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
  const serviceId = import.meta.env.VITE_EMAILJS_SERVICE_ID;
  const templateId = import.meta.env.VITE_EMAILJS_TEMPLATE_ID_BOOKING;
  const publicKey = import.meta.env.VITE_EMAILJS_PUBLIC_KEY;
  const adminEmail = import.meta.env.VITE_ADMIN_EMAIL || 'consultsjet@gmail.com';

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
      publicKey
    );
    return true;
  } catch (error) {
    console.error("Failed to send booking email:", error);
    return false;
  }
};
