import React, { useState } from 'react';
import { AlertCircle, ArrowLeft, Calendar, Check, CheckCircle2, Clock, Info } from 'lucide-react';
import { supabase } from '../services/supabase';
import { sendBookingEmail } from '../services/emailService';
import { normalizeWhatsappNumber } from '../constants';
import { trackEvent } from '../services/analytics';
import SectionHeader from './ui/SectionHeader';

const getTodayLocalIso = () => {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

const BookingCalendar: React.FC<{ onBack: () => void; embedded?: boolean }> = ({
  onBack,
  embedded = false,
}) => {
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedTime, setSelectedTime] = useState('');
  const [isConfirmed, setIsConfirmed] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [bookingData, setBookingData] = useState({ name: '', email: '', phone: '' });
  const todayIso = getTodayLocalIso();

  const handleConfirm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDate || !selectedTime) {
      setError('Please select both a date and a time for your consultation in Step 1.');
      return;
    }

    if (selectedDate < todayIso) {
      setError('Please choose today or a future date for your consultation.');
      return;
    }

    const phoneDigits = bookingData.phone.replace(/\D/g, '');
    if (phoneDigits.length < 7) {
      setError('Please enter a valid phone or WhatsApp number with country code.');
      return;
    }

    const normalizedDigits = normalizeWhatsappNumber(bookingData.phone);
    const cleanedPhone =
      normalizedDigits && !normalizedDigits.startsWith('0')
        ? `+${normalizedDigits}`
        : bookingData.phone.trim();

    if (!supabase) {
      setError('Supabase is not configured. Please add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to your env.');
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      const { error: submitError } = await supabase.from('bookings').insert([
        {
          parent_name: bookingData.name.trim(),
          email: bookingData.email.trim(),
          phone: cleanedPhone,
          booking_date: selectedDate,
          booking_time: selectedTime,
        },
      ]);

      if (submitError) throw submitError;

      await sendBookingEmail({
        name: bookingData.name.trim(),
        email: bookingData.email.trim(),
        phone: cleanedPhone,
        date: selectedDate,
        time: selectedTime,
      });

      trackEvent('consultation_booking_submit');
      setIsConfirmed(true);
    } catch (err: any) {
      console.error('Error saving booking:', err);
      setError(err.message || 'Failed to submit booking. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const formatDateString = (dateString: string) => {
    if (!dateString) return '';
    const [year, month, day] = dateString.split('-').map(Number);
    if (!year || !month || !day) return dateString;
    const date = new Date(year, month - 1, day);
    return date.toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const formatTimeString = (timeString: string) => {
    if (!timeString) return '';
    const [hours, minutes] = timeString.split(':');
    const h = parseInt(hours, 10);
    const ampm = h >= 12 ? 'PM' : 'AM';
    const numH = h % 12 || 12;
    return `${numH}:${minutes} ${ampm}`;
  };

  if (isConfirmed) {
    return (
      <div className="max-w-2xl mx-auto bg-white p-7 sm:p-12 rounded-2xl sm:rounded-3xl border border-slate-200/90 text-center animate-in fade-in zoom-in-95">
        <div className="w-16 h-16 bg-emerald-50 border border-emerald-200 text-emerald-600 rounded-2xl flex items-center justify-center mx-auto mb-6">
          <Check className="w-8 h-8 stroke-[2.5]" />
        </div>
        <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 mb-3 tracking-tight">
          Consultation Requested
        </h2>
        <p className="text-base sm:text-lg text-slate-700 font-medium mb-8 leading-relaxed max-w-lg mx-auto">
          Thank you, <strong className="text-slate-900">{bookingData.name}</strong>. We&apos;ve received your consultation request for{' '}
          <strong className="text-indigo-700 tabular-nums">
            {formatDateString(selectedDate)} at {formatTimeString(selectedTime)}
          </strong>
          . Our academic team will reach out by email or WhatsApp to confirm your call.
        </p>
        <button
          type="button"
          onClick={onBack}
          className="jt-btn-dark w-full sm:w-auto min-h-[50px]"
        >
          Back to Homepage
        </button>
      </div>
    );
  }

  return (
    <div className={embedded ? 'pt-4 pb-8' : 'max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-20'}>
      {/* Header Section */}
      <div className={embedded ? 'max-w-3xl mb-10' : 'max-w-3xl mb-12'}>
        {!embedded && (
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 text-sm font-bold text-indigo-700 hover:text-indigo-900 transition-colors mb-6"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Homepage</span>
          </button>
        )}

        <SectionHeader
          as={embedded ? 'h2' : 'h1'}
          kicker="Schedule a Consultation"
          title="Book Your Direct Consultation"
          description="Select a convenient date and time to speak with our academic counselors about how we can support your child in STEM, Mathematics, Coding, Languages, and character development."
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
        {/* Left Column: Date and Time Selection */}
        <div className="lg:col-span-6 space-y-6">
          <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200/90">
            <div className="flex items-center gap-3 mb-6">
              <span className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-700 flex items-center justify-center font-bold text-sm tabular-nums shrink-0">
                01
              </span>
              <h3 className="text-xl font-bold text-slate-900">When should we call?</h3>
            </div>

            <div className="space-y-5">
              <div>
                <label htmlFor="booking-date" className="flex items-center gap-2 text-sm font-bold text-slate-800 mb-1.5">
                  <Calendar className="w-4 h-4 text-indigo-700" />
                  <span>Select Date *</span>
                </label>
                <input
                  id="booking-date"
                  type="date"
                  required
                  min={todayIso}
                  value={selectedDate}
                  onChange={(e) => {
                    setSelectedDate(e.target.value);
                    if (error) setError(null);
                  }}
                  className="jt-input font-semibold tabular-nums cursor-pointer"
                />
              </div>

              <div>
                <label htmlFor="booking-time" className="flex items-center gap-2 text-sm font-bold text-slate-800 mb-1.5">
                  <Clock className="w-4 h-4 text-indigo-700" />
                  <span>Select Time *</span>
                </label>
                <input
                  id="booking-time"
                  type="time"
                  required
                  value={selectedTime}
                  onChange={(e) => {
                    setSelectedTime(e.target.value);
                    if (error) setError(null);
                  }}
                  className="jt-input font-semibold tabular-nums cursor-pointer"
                />
              </div>

              <div className="p-4 bg-slate-50 border border-slate-200/80 rounded-xl flex items-start gap-3">
                <Info className="w-4 h-4 text-indigo-700 mt-0.5 shrink-0" />
                <p className="text-sm sm:text-base text-slate-700 font-medium leading-relaxed">
                  We are available Monday to Sunday. All consultation times are coordinated around your local timezone.
                </p>
              </div>
            </div>
          </div>

          {/* Consultation Context Card */}
          <div className="hidden lg:flex bg-slate-900 rounded-2xl p-8 overflow-hidden relative text-white items-end min-h-[240px] border border-slate-800">
            <img
              src="/images/about-mentorship.webp"
              alt="Live online tutoring consultation"
              loading="lazy"
              decoding="async"
              referrerPolicy="no-referrer"
              className="absolute inset-0 w-full h-full object-cover opacity-35"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/95 via-slate-950/65 to-slate-950/25" />
            <div className="relative z-10 space-y-2">
              <p className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-300">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>Free Consultation</span>
              </p>
              <h4 className="text-xl font-bold leading-snug">
                Speak directly with our educators
              </h4>
              <p className="text-slate-200 text-sm sm:text-base leading-relaxed max-w-md">
                No sales scripts—speak with Jet Tutor educators about your child&apos;s goals.
              </p>
            </div>
          </div>
        </div>

        {/* Right Column: Contact Details */}
        <div className="lg:col-span-6">
          <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200/90">
            <div className="flex items-center gap-3 mb-6">
              <span className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-700 flex items-center justify-center font-bold text-sm tabular-nums shrink-0">
                02
              </span>
              <h3 className="text-xl font-bold text-slate-900">Your Details</h3>
            </div>

            {selectedDate && selectedTime ? (
              <div className="mb-6 px-5 py-4 bg-slate-900 rounded-xl flex items-center justify-between gap-4 text-white">
                <div>
                  <p className="text-xs font-bold text-indigo-200 uppercase tracking-wider mb-0.5">
                    Selected Call Slot
                  </p>
                  <p className="text-base sm:text-lg font-bold tabular-nums">
                    {formatDateString(selectedDate)} at {formatTimeString(selectedTime)}
                  </p>
                </div>
                <Calendar className="w-5 h-5 text-indigo-300 shrink-0" />
              </div>
            ) : (
              <div className="mb-6 px-4 py-3.5 bg-indigo-50/70 border border-indigo-200/80 rounded-xl text-sm font-medium text-indigo-900">
                Choose a preferred date and time in Step 01 to pair with your contact details.
              </div>
            )}

            <form onSubmit={handleConfirm} className="space-y-4">
              <div>
                <label htmlFor="booking-name" className="block text-sm font-bold text-slate-800 mb-1.5">
                  Parent Full Name *
                </label>
                <input
                  id="booking-name"
                  required
                  type="text"
                  className="jt-input"
                  placeholder="e.g. Sarah Johnson"
                  value={bookingData.name}
                  onChange={(e) => setBookingData({ ...bookingData, name: e.target.value })}
                />
              </div>

              <div>
                <label htmlFor="booking-email" className="block text-sm font-bold text-slate-800 mb-1.5">
                  Email Address *
                </label>
                <input
                  id="booking-email"
                  required
                  type="email"
                  className="jt-input"
                  placeholder="parent@example.com"
                  value={bookingData.email}
                  onChange={(e) => setBookingData({ ...bookingData, email: e.target.value })}
                />
              </div>

              <div>
                <label htmlFor="booking-phone" className="block text-sm font-bold text-slate-800 mb-1.5">
                  Phone / WhatsApp Number (with Country Code) *
                </label>
                <input
                  id="booking-phone"
                  required
                  type="tel"
                  className="jt-input"
                  placeholder="+44 7700 900077 / +49 151 23456789"
                  value={bookingData.phone}
                  onChange={(e) => setBookingData({ ...bookingData, phone: e.target.value })}
                />
              </div>

              {error && (
                <div
                  role="alert"
                  className="p-3.5 bg-red-50 text-red-700 rounded-xl border border-red-200 text-sm font-semibold flex items-start gap-2.5"
                >
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={isSubmitting}
                className="jt-btn-primary w-full min-h-[50px] mt-2 disabled:opacity-50"
              >
                {isSubmitting ? (
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  'Confirm Consultation'
                )}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BookingCalendar;
