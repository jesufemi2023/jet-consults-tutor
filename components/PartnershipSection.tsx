import React, { useRef, useState } from 'react';
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  GraduationCap,
  Handshake,
  Mail,
  Send,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { BRANDING, CONTACT, PARTNERSHIP_ORG_TYPES, normalizeWhatsappNumber } from '../constants';
import { supabase } from '../services/supabase';
import { sendPartnershipEmail } from '../services/emailService';
import { trackEvent } from '../services/analytics';

const OPPORTUNITY_TRACKS = [
  {
    title: 'School and Institutional Partnerships',
    description:
      'Supplement classroom teaching with structured live online instruction in STEM, Mathematics, Science, Coding, and Early Literacy (Pre-K–Grade 2) aligned to your school’s curriculum and timetable.',
    highlights: [
      'Live Google Meet instruction in small groups (3–5 students) or 1-on-1',
      'Aligned to UK, European, North American, and international curricula',
    ],
    icon: GraduationCap,
  },
  {
    title: 'Student Referral Partnerships',
    description:
      'Work alongside our admissions team to connect families seeking dependable academic support or coding instruction with structured, teacher-led tutoring.',
    highlights: [
      'Direct admissions coordination for referred families',
      'Complimentary 60-minute introductory lesson for prospective students',
    ],
    icon: Users,
  },
  {
    title: 'Educational Programme Collaborations',
    description:
      'Co-organise focused STEM, coding, mathematics, or early literacy cohorts and academic enrichment sessions for learning centres, homeschooling communities, and educational organisations.',
    highlights: [
      'Flexible cohort scheduling across UK, European, US, and Canadian timezones',
      'Dedicated academic coordination from Jet Tutor by Jet Consults Academy',
    ],
    icon: Handshake,
  },
];

const AUDIENCE_TAGS = [
  'Private Schools',
  'Educational Consultants',
  'Learning Centres',
  'Homeschooling Communities',
  'Educational Organisations',
];

const isValidEmail = (email: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());

const PartnershipSection: React.FC = () => {
  const nameInputRef = useRef<HTMLInputElement | null>(null);
  const formContainerRef = useRef<HTMLDivElement | null>(null);

  const [contactName, setContactName] = useState('');
  const [organisationName, setOrganisationName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [organisationType, setOrganisationType] = useState<string>(PARTNERSHIP_ORG_TYPES[0]);
  const [enquiryDetails, setEnquiryDetails] = useState('');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const handleExploreClick = () => {
    formContainerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    setTimeout(() => {
      nameInputRef.current?.focus();
    }, 350);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!contactName.trim()) {
      setValidationError('Please enter your full name.');
      return;
    }
    if (!organisationName.trim()) {
      setValidationError('Please enter your school or organisation name.');
      return;
    }
    if (!isValidEmail(email)) {
      setValidationError('Please enter a valid work or organisation email address.');
      return;
    }

    const rawDigits = phone.replace(/\D/g, '');
    if (rawDigits.length < 7) {
      setValidationError('Please enter a valid phone number including country code (e.g. +44, +49, +1).');
      return;
    }

    const normalizedDigits = normalizeWhatsappNumber(phone);
    const cleanedPhone =
      normalizedDigits && !normalizedDigits.startsWith('0')
        ? `+${normalizedDigits}`
        : phone.trim();

    if (enquiryDetails.trim().length < 10) {
      setValidationError('Please share a brief overview of your partnership enquiry (at least 10 characters).');
      return;
    }

    if (!supabase) {
      setValidationError('Admissions database is not configured. Please reach out directly via email.');
      return;
    }

    setValidationError(null);
    setIsSubmitting(true);

    try {
      const { error: dbError } = await supabase
        .from('partnership_enquiries')
        .insert([
          {
            contact_name: contactName.trim(),
            organisation_name: organisationName.trim(),
            email: email.trim(),
            phone: cleanedPhone,
            organisation_type: organisationType,
            enquiry_details: enquiryDetails.trim(),
            source: 'website_partnership_section',
            partnership_status: 'New',
          },
        ]);

      if (dbError) {
        throw dbError;
      }

      void sendPartnershipEmail({
        contactName: contactName.trim(),
        organisationName: organisationName.trim(),
        email: email.trim(),
        phone: cleanedPhone,
        organisationType,
        enquiryDetails: enquiryDetails.trim(),
      });

      trackEvent('partnership_enquiry_submit', {
        organisation_type: organisationType,
      });

      setSubmitted(true);
    } catch (err: any) {
      console.error('Error submitting partnership enquiry:', err);
      setValidationError(
        err?.message || 'Unable to submit your partnership enquiry right now. Please try again or email us directly.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const resetForm = () => {
    setContactName('');
    setOrganisationName('');
    setEmail('');
    setPhone('');
    setOrganisationType(PARTNERSHIP_ORG_TYPES[0]);
    setEnquiryDetails('');
    setValidationError(null);
    setSubmitted(false);
  };

  return (
    <section
      id="partners"
      className="py-20 sm:py-28 bg-slate-50 px-4 sm:px-6 scroll-mt-20 relative overflow-hidden"
    >
      <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-slate-200 to-transparent" />
      <div className="max-w-7xl mx-auto relative z-10">
        {/* Header Row */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-12 sm:mb-14">
          <div className="max-w-3xl">
            <p className="text-indigo-700 font-bold tracking-[0.14em] uppercase text-base sm:text-lg mb-4 flex items-center">
              <span className="w-10 h-px bg-indigo-600 mr-4" />
              Institutional &amp; Education Collaborations
            </p>
            <h2 className="text-3xl sm:text-5xl font-extrabold text-slate-900 leading-[1.15] tracking-tight text-balance">
              Partner with Jet Tutor –{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-blue-600">
                Expand Learning Opportunities.
              </span>
            </h2>
            <p className="mt-5 text-lg sm:text-xl text-slate-700 font-medium leading-relaxed">
              {BRANDING.fullName} welcomes prospective partnerships with schools, educational consultants, learning centres, homeschooling communities, and educational organisations looking to expand access to structured, live online STEM, Mathematics, Science, Coding, and Early Literacy instruction.
            </p>
          </div>

          <div className="shrink-0">
            <button
              type="button"
              onClick={handleExploreClick}
              className="w-full sm:w-auto px-8 py-4 sm:py-5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-2xl font-extrabold text-base sm:text-lg transition-all duration-200 shadow-xl shadow-indigo-200 inline-flex items-center justify-center gap-3 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
            >
              <span>Explore Partnership Opportunities</span>
              <ArrowRight className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Target Audience Strip */}
        <div className="bg-white border border-slate-200/80 rounded-2xl p-5 sm:p-6 mb-10 sm:mb-12 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3 text-slate-900 font-extrabold text-base sm:text-lg shrink-0">
            <Building2 className="w-5 h-5 text-indigo-600 shrink-0" />
            <span>Designed for:</span>
          </div>
          <div className="flex flex-wrap gap-2.5">
            {AUDIENCE_TAGS.map((tag) => (
              <span
                key={tag}
                className="px-4 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 text-base font-bold"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>

        {/* Three Partnership Opportunities */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-8 mb-14 sm:mb-16">
          {OPPORTUNITY_TRACKS.map((track) => {
            const Icon = track.icon;
            return (
              <div
                key={track.title}
                className="bg-white rounded-[2rem] p-8 border border-slate-200/80 hover:border-indigo-200 hover:shadow-xl hover:shadow-indigo-100/40 transition-all duration-300 flex flex-col justify-between"
              >
                <div>
                  <div className="w-14 h-14 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center mb-6">
                    <Icon className="w-7 h-7" />
                  </div>
                  <h3 className="text-2xl font-extrabold text-slate-900 mb-3 leading-snug">
                    {track.title}
                  </h3>
                  <p className="text-slate-700 text-[17px] sm:text-lg leading-relaxed font-medium mb-6">
                    {track.description}
                  </p>
                </div>

                <ul className="space-y-3 pt-5 border-t border-slate-100">
                  {track.highlights.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2.5 text-base text-slate-800 font-medium leading-snug"
                    >
                      <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>

        {/* Partnership Enquiry Form Card */}
        <div
          ref={formContainerRef}
          id="partnership-enquiry-form"
          className="bg-white rounded-[2.5rem] sm:rounded-[3rem] border border-slate-200/80 shadow-xl shadow-slate-200/40 overflow-hidden grid grid-cols-1 lg:grid-cols-12"
        >
          {/* Left Context Column */}
          <div className="lg:col-span-5 bg-slate-900 text-white p-8 sm:p-12 flex flex-col justify-between">
            <div>
              <p className="text-base font-bold uppercase tracking-[0.14em] text-indigo-200 mb-4">
                Start a Conversation
              </p>
              <h3 className="text-3xl sm:text-4xl font-extrabold tracking-tight leading-tight mb-5">
                Discuss a partnership with our academic leadership team.
              </h3>
              <p className="text-slate-200 text-lg leading-relaxed font-medium mb-8">
                Tell us about your school, students, or educational programme goals. We review every enquiry directly and follow up by email or phone to explore how Jet Tutor can support your learners.
              </p>

              <div className="space-y-4 border-t border-slate-800 pt-6">
                <div className="flex items-start gap-3">
                  <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0 mt-1" />
                  <p className="text-base text-slate-200 leading-relaxed">
                    Structured live lessons via Google Meet for Grades 1–12 and Early Literacy (Pre-K–Grade 2).
                  </p>
                </div>
                <div className="flex items-start gap-3">
                  <Mail className="w-5 h-5 text-indigo-300 shrink-0 mt-1" />
                  <p className="text-base text-slate-200 leading-relaxed">
                    Direct enquiries:{' '}
                    <a
                      href={`mailto:${CONTACT.email}?subject=${encodeURIComponent('Partnership Enquiry - Jet Tutor')}`}
                      className="text-white font-bold underline decoration-indigo-400 underline-offset-4 hover:text-indigo-200"
                    >
                      {CONTACT.email}
                    </a>
                  </p>
                </div>
              </div>
            </div>

            <p className="text-base text-slate-400 mt-10 pt-6 border-t border-slate-800">
              {BRANDING.fullName}
            </p>
          </div>

          {/* Right Form Column */}
          <div className="lg:col-span-7 p-8 sm:p-12">
            {submitted ? (
              <div className="h-full flex flex-col items-center justify-center text-center py-8 space-y-6 animate-in fade-in zoom-in-95">
                <div className="w-16 h-16 bg-emerald-50 border border-emerald-200 text-emerald-600 rounded-2xl flex items-center justify-center">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <div className="space-y-3 max-w-lg">
                  <h4 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
                    Partnership Enquiry Received
                  </h4>
                  <p className="text-slate-700 text-lg leading-relaxed">
                    Thank you, <strong className="text-slate-900">{contactName}</strong>. Your enquiry for{' '}
                    <strong className="text-slate-900">{organisationName}</strong> ({organisationType}) has been logged securely. Our team will respond to <strong className="text-slate-900">{email}</strong>.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={resetForm}
                  className="px-7 py-3.5 bg-slate-900 hover:bg-indigo-600 text-white rounded-2xl font-bold text-base transition-colors"
                >
                  Submit Another Enquiry
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5" noValidate>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label htmlFor="partner-contact-name" className="block text-base font-bold text-slate-800 mb-2">
                      Full Name *
                    </label>
                    <input
                      ref={nameInputRef}
                      id="partner-contact-name"
                      type="text"
                      required
                      value={contactName}
                      onChange={(e) => setContactName(e.target.value)}
                      placeholder="e.g. Dr. Hannah Williams"
                      className="w-full px-4 py-3.5 rounded-xl border border-slate-300 bg-slate-50 focus:bg-white focus:ring-2 focus:ring-indigo-600 focus:border-transparent outline-none text-slate-900 placeholder:text-slate-500 font-medium text-base sm:text-lg"
                    />
                  </div>
                  <div>
                    <label htmlFor="partner-organisation-name" className="block text-base font-bold text-slate-800 mb-2">
                      Organisation Name *
                    </label>
                    <input
                      id="partner-organisation-name"
                      type="text"
                      required
                      value={organisationName}
                      onChange={(e) => setOrganisationName(e.target.value)}
                      placeholder="School, centre, or organisation"
                      className="w-full px-4 py-3.5 rounded-xl border border-slate-300 bg-slate-50 focus:bg-white focus:ring-2 focus:ring-indigo-600 focus:border-transparent outline-none text-slate-900 placeholder:text-slate-500 font-medium text-base sm:text-lg"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label htmlFor="partner-email" className="block text-base font-bold text-slate-800 mb-2">
                      Email Address *
                    </label>
                    <input
                      id="partner-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@organisation.org"
                      className="w-full px-4 py-3.5 rounded-xl border border-slate-300 bg-slate-50 focus:bg-white focus:ring-2 focus:ring-indigo-600 focus:border-transparent outline-none text-slate-900 placeholder:text-slate-500 font-medium text-base sm:text-lg"
                    />
                  </div>
                  <div>
                    <label htmlFor="partner-phone" className="block text-base font-bold text-slate-800 mb-2">
                      Phone Number (with Country Code) *
                    </label>
                    <input
                      id="partner-phone"
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+44 7700 900077 / +49 151 23456789"
                      className="w-full px-4 py-3.5 rounded-xl border border-slate-300 bg-slate-50 focus:bg-white focus:ring-2 focus:ring-indigo-600 focus:border-transparent outline-none text-slate-900 placeholder:text-slate-500 font-medium text-base sm:text-lg"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="partner-org-type" className="block text-base font-bold text-slate-800 mb-2">
                    Organisation Type *
                  </label>
                  <select
                    id="partner-org-type"
                    value={organisationType}
                    onChange={(e) => setOrganisationType(e.target.value)}
                    className="w-full px-4 py-3.5 rounded-xl border border-slate-300 bg-slate-50 focus:bg-white focus:ring-2 focus:ring-indigo-600 focus:border-transparent outline-none text-slate-900 font-medium text-base sm:text-lg cursor-pointer"
                  >
                    {PARTNERSHIP_ORG_TYPES.map((type) => (
                      <option key={type} value={type}>
                        {type}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="partner-details" className="block text-base font-bold text-slate-800 mb-2">
                    Enquiry Details *
                  </label>
                  <textarea
                    id="partner-details"
                    rows={4}
                    required
                    value={enquiryDetails}
                    onChange={(e) => setEnquiryDetails(e.target.value)}
                    placeholder="Share your preferred partnership type (school partnership, student referrals, or programme collaboration), student grade levels, subjects, and region..."
                    className="w-full px-4 py-3.5 rounded-xl border border-slate-300 bg-slate-50 focus:bg-white focus:ring-2 focus:ring-indigo-600 focus:border-transparent outline-none text-slate-900 placeholder:text-slate-500 font-medium text-base sm:text-lg resize-none"
                  />
                </div>

                {validationError && (
                  <div
                    role="alert"
                    className="p-4 bg-red-50 border border-red-200 text-red-700 rounded-xl text-base font-medium"
                  >
                    {validationError}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-4 px-6 bg-indigo-600 hover:bg-indigo-700 text-white rounded-2xl font-extrabold text-lg tracking-wide shadow-lg shadow-indigo-200 transition-all flex items-center justify-center gap-2.5 disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
                >
                  {isSubmitting ? (
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : (
                    <Send className="w-5 h-5" />
                  )}
                  <span>{isSubmitting ? 'Submitting Enquiry...' : 'Submit Partnership Enquiry'}</span>
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

export default PartnershipSection;
