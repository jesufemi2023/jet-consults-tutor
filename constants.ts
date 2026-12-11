export const BRANDING = {
  name: "Jet Tutor",
  subtitle: "by Jet Consults Academy",
  fullName: "Jet Tutor by Jet Consults Academy",
  logoUrl: "https://res.cloudinary.com/djs7wpey6/image/upload/v1777916343/download_wbrbfc.png",
};

export function normalizeWhatsappNumber(rawPhone: string, country?: string): string {
  const trimmed = (rawPhone || '').trim();
  if (!trimmed) return '';

  let digits = trimmed.replace(/\D/g, '');
  if (!digits) return '';

  // Strip international dialing prefix 00 (e.g. 00234... or 0044...)
  if (digits.startsWith('00')) {
    digits = digits.slice(2);
  }

  // Strip accidental trunk 0 after country code (e.g. +234 0706... -> 234706..., +44 07700... -> 447700...)
  if (digits.startsWith('2340') && digits.length === 14) {
    digits = '234' + digits.slice(4);
  } else if (digits.startsWith('440') && digits.length === 13) {
    digits = '44' + digits.slice(3);
  }

  // Handle local numbers starting with trunk 0
  if (digits.startsWith('0')) {
    if (country === 'Nigeria') {
      return '234' + digits.slice(1);
    }
    if (country === 'United Kingdom' && !/^0(?:70|[89][01])\d{8}$/.test(digits)) {
      return '44' + digits.slice(1);
    }
    if (country === 'Germany') {
      return '49' + digits.slice(1);
    }
    if (country === 'France') {
      return '33' + digits.slice(1);
    }
    if (country === 'Netherlands') {
      return '31' + digits.slice(1);
    }
    if (country === 'Ireland') {
      return '353' + digits.slice(1);
    }
    // 11-digit Nigerian mobile prefixes (070x, 080x, 081x, 090x, 091x)
    if (/^0[789][01]\d{8}$/.test(digits)) {
      return '234' + digits.slice(1);
    }
    if (/^07\d{9}$/.test(digits)) {
      return '44' + digits.slice(1);
    }
    return digits;
  }

  // Handle US/Canada 10-digit local numbers without country code 1
  if ((country === 'United States' || country === 'Canada') && digits.length === 10 && !digits.startsWith('1')) {
    return '1' + digits;
  }

  return digits;
}

export const CONTACT = {
  whatsappNumber:
    normalizeWhatsappNumber(import.meta.env.VITE_WHATSAPP_NUMBER || "2347060734773", "Nigeria") ||
    "2347060734773",
  whatsappDisplay: import.meta.env.VITE_WHATSAPP_DISPLAY_NUMBER || "+234 706 073 4773",
  email: import.meta.env.VITE_ADMIN_EMAIL || "consultsjet@gmail.com",
};

export const TARGET_COUNTRIES = [
  "United Kingdom",
  "Germany",
  "France",
  "Netherlands",
  "Ireland",
  "Spain",
  "Italy",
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

export const PARTNERSHIP_ORG_TYPES = [
  "Private School",
  "Educational Consultant",
  "Learning Centre",
  "Homeschooling Community",
  "Educational Organisation",
  "Other",
] as const;
