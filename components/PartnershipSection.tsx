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
import SectionHeader from './ui/SectionHeader';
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
      'Dedicated academic coordination from Jet Tutor',
    ],
    icon: Handshake,
  },
];

const AUDIENCE_SEGMENTS = [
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
      className="py-14 sm:py-20 bg-slate-50 scroll-mt-20"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header Row */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10 sm:mb-12">
          <SectionHeader
            as="h1"
            kicker="Institutional & Education Collaborations"
            title="Partner with Jet Tutor – Expand Learning Opportunities."
            description={`${BRANDING.name} (${BRANDING.parentOrg}) welcomes prospective partnerships with schools, educational consultants, learning centres, homeschooling communities, and educational organisations looking to expand access to structured, live online STEM, Mathematics, Science, Coding, and Early Literacy instruction.`}
          />

          <div className="shrink-0">
            <button
              type="button"
              onClick={handleExploreClick}
              className="jt-btn-primary w-full sm:w-auto min-h-[50px]"
            >
              <span>Explore Partnership Opportunities</span>
              <ArrowRight className="w-4 h-4 shrink-0" />
            </button>
          </div>
        </div>

        {/* Target Audience Strip */}
        <div className="bg-white border border-slate-200/90 rounded-2xl px-6 py-4 mb-10 flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 text-slate-900 font-bold text-sm sm:text-base shrink-0">
            <Building2 className="w-4 h-4 text-indigo-700 shrink-0" />
            <span>Designed for:</span>
          </div>
          <p className="text-sm sm:text-base font-medium text-slate-700 leading-relaxed">
            {AUDIENCE_SEGMENTS.join(' · ')}
          </p>
        </div>

        {/* Three Partnership Opportunities */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-14 sm:mb-16">
          {OPPORTUNITY_TRACKS.map((track) => {
            const Icon = track.icon;
            return (
              <div
                key={track.title}
                className="bg-white rounded-2xl p-7 border border-slate-200/90 hover:border-slate-300 transition-colors flex flex-col justify-between"
              >
                <div>
                  <div className="w-11 h-11 rounded-xl bg-indigo-50 text-indigo-700 flex items-center justify-center mb-5">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h2 className="text-xl font-bold text-slate-900 mb-2.5 leading-snug">
                    {track.title}
                  </h2>
                  <p className="text-slate-700 text-base leading-relaxed font-medium mb-6">
                    {track.description}
                  </p>
                </div>

                <ul className="space-y-2.5 pt-4 border-t border-slate-200/80">
                  {track.highlights.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2.5 text-sm sm:text-base text-slate-800 font-medium leading-snug"
                    >
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-1" />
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
          className="bg-white rounded-2xl sm:rounded-3xl border border-slate-200/90 overflow-hidden grid grid-cols-1 lg:grid-cols-12"
        >
          {/* Left Context Column */}
          <div className="lg:col-span-5 bg-slate-900 text-white p-7 sm:p-10 flex flex-col justify-between">
            <div>
              <p className="text-xs sm:text-sm font-bold uppercase tracking-[0.12em] text-indigo-200 mb-3">
                Start a Conversation
              </p>
              <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight leading-tight mb-4">
                Discuss a partnership with our academic leadership team.
              </h2>
              <p className="text-slate-300 text-base leading-relaxed font-normal mb-7">
                Tell us about your school, students, or educational programme goals. We review every enquiry directly and follow up by email or phone to explore how Jet Tutor can support your learners.
              </p>

              <div className="space-y-4 border-t border-slate-800 pt-6">
                <div className="flex items-start gap-3">
                  <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                  <p className="text-sm sm:text-base text-slate-200 leading-relaxed">
                    Structured live lessons via Google Meet for Grades 1–12 and Early Literacy (Pre-K–Grade 2).
                  </p>
                </div>
                <div className="flex items-start gap-3">
                  <Mail className="w-5 h-5 text-indigo-300 shrink-0 mt-0.5" />
                  <p className="text-sm sm:text-base text-slate-200 leading-relaxed">
                    Direct enquiries:{' '}
                    <a
                      href={`mailto:${CONTACT.email}?subject=${encodeURIComponent('Partnership Enquiry - Jet Tutor')}`}
                      className="text-white font-semibold underline decoration-indigo-400 underline-offset-4 hover:text-indigo-200 break-all"
                    >
                      {CONTACT.email}
                    </a>
                  </p>
                </div>
              </div>
            </div>

            <p className="text-sm text-slate-400 mt-8 pt-6 border-t border-slate-800">
              {BRANDING.name} · {BRANDING.parentOrg}
            </p>
          </div>

          {/* Right Form Column */}
          <div className="lg:col-span-7 p-7 sm:p-10">
            {submitted ? (
              <div className="h-full flex flex-col items-center justify-center text-center py-8 space-y-5 animate-in fade-in zoom-in-95">
                <div className="w-14 h-14 bg-emerald-50 border border-emerald-200 text-emerald-600 rounded-2xl flex items-center justify-center">
                  <CheckCircle2 className="w-7 h-7" />
                </div>
                <div className="space-y-2.5 max-w-lg">
                  <h3 className="text-2xl font-extrabold text-slate-900">
                    Partnership Enquiry Received
                  </h3>
                  <p className="text-slate-700 text-base leading-relaxed">
                    Thank you, <strong className="text-slate-900">{contactName}</strong>. Your enquiry for{' '}
                    <strong className="text-slate-900">{organisationName}</strong> ({organisationType}) has been logged securely. Our team will respond to <strong className="text-slate-900">{email}</strong>.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={resetForm}
                  className="jt-btn-dark"
                >
                  Submit Another Enquiry
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5" noValidate>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="partner-contact-name" className="block text-sm font-bold text-slate-800 mb-1.5">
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
                      className="jt-input"
                    />
                  </div>
                  <div>
                    <label htmlFor="partner-organisation-name" className="block text-sm font-bold text-slate-800 mb-1.5">
                      Organisation Name *
                    </label>
                    <input
                      id="partner-organisation-name"
                      type="text"
                      required
                      value={organisationName}
                      onChange={(e) => setOrganisationName(e.target.value)}
                      placeholder="School, centre, or organisation"
                      className="jt-input"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="partner-email" className="block text-sm font-bold text-slate-800 mb-1.5">
                      Email Address *
                    </label>
                    <input
                      id="partner-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@organisation.org"
                      className="jt-input"
                    />
                  </div>
                  <div>
                    <label htmlFor="partner-phone" className="block text-sm font-bold text-slate-800 mb-1.5">
                      Phone Number (with Country Code) *
                    </label>
                    <input
                      id="partner-phone"
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+44 7700 900077 / +49 151 23456789"
                      className="jt-input"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="partner-org-type" className="block text-sm font-bold text-slate-800 mb-1.5">
                    Organisation Type *
                  </label>
                  <select
                    id="partner-org-type"
                    value={organisationType}
                    onChange={(e) => setOrganisationType(e.target.value)}
                    className="jt-input cursor-pointer"
                  >
                    {PARTNERSHIP_ORG_TYPES.map((type) => (
                      <option key={type} value={type}>
                        {type}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="partner-details" className="block text-sm font-bold text-slate-800 mb-1.5">
                    Enquiry Details *
                  </label>
                  <textarea
                    id="partner-details"
                    rows={4}
                    required
                    value={enquiryDetails}
                    onChange={(e) => setEnquiryDetails(e.target.value)}
                    placeholder="Share your preferred partnership type (school partnership, student referrals, or programme collaboration), student grade levels, subjects, and region..."
                    className="jt-input resize-none"
                  />
                </div>

                {validationError && (
                  <div
                    role="alert"
                    className="p-3.5 bg-red-50 border border-red-200 text-red-700 rounded-xl text-sm font-semibold"
                  >
                    {validationError}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="jt-btn-primary w-full min-h-[50px] disabled:opacity-60"
                >
                  {isSubmitting ? (
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : (
                    <Send className="w-4 h-4 shrink-0" />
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
