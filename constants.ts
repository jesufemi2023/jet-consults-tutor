export const BRANDING = {
  name: "Jet Consults",
  subtitle: "Academy",
  logoUrl: "https://res.cloudinary.com/djs7wpey6/image/upload/v1777916343/download_wbrbfc.png",
};

export const CONTACT = {
  whatsappNumber: import.meta.env.VITE_WHATSAPP_NUMBER || "2347060734773",
  whatsappDisplay: import.meta.env.VITE_WHATSAPP_DISPLAY_NUMBER || "+234 706 073 4773",
  email: import.meta.env.VITE_ADMIN_EMAIL || "consultsjet@gmail.com",
};

export const TARGET_COUNTRIES = [
  "United Kingdom",
  "United States",
  "Canada",
  "Nigeria",
  "Other (Europe / International)",
] as const;

export const GRADE_OPTIONS = [
  "Ages 4-8 (Early Literacy)",
  "Grade 1",
  "Grade 2",
  "Grade 3",
  "Grade 4",
  "Grade 5",
  "Grade 6",
  "Grade 7",
  "Grade 8",
  "Grade 9",
  "Grade 10",
  "Grade 11",
  "Grade 12",
] as const;
