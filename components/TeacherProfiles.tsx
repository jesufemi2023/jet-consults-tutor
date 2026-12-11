import React, { useEffect, useState } from 'react';
import { ArrowRight, Check, CheckCircle2, FileText, GraduationCap, Info, Quote, X } from 'lucide-react';
import { educators, Educator } from '../data/educators';
import SectionHeader from './ui/SectionHeader';

const FounderProfile: React.FC = () => {
  const [selectedCv, setSelectedCv] = useState<Educator | null>(null);
  const founder = educators[0];

  useEffect(() => {
    if (!selectedCv) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedCv(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedCv]);

  if (!founder) return null;

  return (
    <section id="teachers" className="py-16 sm:py-24 bg-white scroll-mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          {/* Portrait Side */}
          <div className="lg:col-span-5">
            <div className="relative w-full max-w-md mx-auto lg:max-w-none rounded-2xl overflow-hidden border border-slate-200 bg-slate-100 aspect-[4/4.7]">
              <img
                src={founder.image}
                alt={founder.name}
                loading="lazy"
                decoding="async"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover object-top"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/15 to-transparent pointer-events-none" />
              <div className="absolute inset-x-0 bottom-0 p-6">
                <p className="text-xs font-bold uppercase tracking-[0.12em] text-indigo-200 mb-1">
                  {founder.role}
                </p>
                <p className="text-white text-lg font-bold leading-snug">
                  {founder.name}
                </p>
              </div>
            </div>
          </div>

          {/* Content Side */}
          <div className="lg:col-span-7 space-y-6">
            <SectionHeader
              kicker="Meet the Founder"
              title={founder.name}
            />

            <p className="text-base font-semibold text-slate-600">
              {founder.role}
              <span className="mx-2 text-slate-400" aria-hidden="true">·</span>
              {founder.degree}
              <span className="mx-2 text-slate-400" aria-hidden="true">·</span>
              {founder.experience}
            </p>

            <p className="text-base sm:text-lg text-slate-700 leading-relaxed font-medium">
              {founder.bio}
            </p>

            <div className="pt-4 border-t border-slate-200/80">
              <p className="text-xs uppercase tracking-[0.12em] font-bold text-slate-500 mb-2">
                Areas of Expertise
              </p>
              <p className="text-base font-semibold text-slate-900 leading-relaxed">
                {founder.specialties.join(' · ')}
              </p>
            </div>

            <div className="pt-2">
              <button
                type="button"
                onClick={() => setSelectedCv(founder)}
                className="jt-btn-primary w-full sm:w-auto"
              >
                <span>View Full Profile &amp; CV</span>
                <ArrowRight className="w-4 h-4 shrink-0" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* CV Modal */}
      {selectedCv && selectedCv.cv && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="founder-cv-modal-title"
        >
          <div
            className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm transition-opacity"
            onClick={() => setSelectedCv(null)}
          />

          <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto animate-in fade-in zoom-in-95 duration-200 border border-slate-200">
            <button
              type="button"
              onClick={() => setSelectedCv(null)}
              aria-label="Close founder profile and CV"
              className="sticky top-4 float-right mr-4 mt-4 w-11 h-11 bg-slate-100 hover:bg-slate-200 rounded-xl flex items-center justify-center text-slate-700 hover:text-slate-900 transition-colors z-20"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="p-6 sm:p-10 space-y-10 clear-both">
              {/* Header */}
              <div className="flex flex-col sm:flex-row gap-6 items-start pb-8 border-b border-slate-200">
                <img
                  src={selectedCv.image}
                  alt={selectedCv.name}
                  referrerPolicy="no-referrer"
                  className="w-24 h-24 sm:w-32 sm:h-32 rounded-2xl object-cover object-top border border-slate-200 shrink-0"
                />
                <div className="flex-1">
                  <h3 id="founder-cv-modal-title" className="text-2xl sm:text-3xl font-extrabold text-slate-900 mb-1.5 tracking-tight">
                    {selectedCv.name}
                  </h3>
                  <p className="text-indigo-700 font-bold text-base mb-3">
                    {selectedCv.role} <span className="text-slate-400 mx-1.5" aria-hidden="true">·</span> {selectedCv.subject}
                  </p>
                  <p className="text-sm sm:text-base font-medium text-slate-600 leading-relaxed">
                    {selectedCv.specialties.join(' · ')}
                  </p>
                </div>
              </div>

              {/* Professional Summary */}
              <section className="space-y-3">
                <h4 className="text-xs font-bold text-slate-500 uppercase tracking-[0.14em]">
                  Professional Summary
                </h4>
                <div className="bg-slate-50 p-6 rounded-2xl border border-slate-200/80 flex items-start gap-4">
                  <Quote className="w-5 h-5 text-indigo-600 shrink-0 mt-1" />
                  <p className="text-slate-800 leading-relaxed font-medium text-base sm:text-lg">
                    {selectedCv.cv.about}
                  </p>
                </div>
              </section>

              {/* Experience */}
              <section className="space-y-4">
                <h4 className="text-xs font-bold text-slate-500 uppercase tracking-[0.14em]">
                  Experience
                </h4>
                <div className="divide-y divide-slate-200 border border-slate-200 rounded-2xl bg-white">
                  {selectedCv.cv.experience.map((exp, i) => (
                    <div key={i} className="p-6 sm:p-7 space-y-3">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <h5 className="text-lg sm:text-xl font-bold text-slate-900">{exp.role}</h5>
                        <span className="text-sm font-semibold text-slate-500 tabular-nums shrink-0">
                          {exp.duration}
                        </span>
                      </div>
                      <p className="text-sm font-bold text-indigo-700">{exp.company}</p>
                      <ul className="space-y-2 pt-1">
                        {exp.description
                          .split('. ')
                          .filter(Boolean)
                          .map((sentence, idx) => (
                            <li key={idx} className="flex items-start gap-2.5 text-base text-slate-700 font-medium leading-relaxed">
                              <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-1 stroke-[2.5]" />
                              <span>
                                {sentence}
                                {sentence.endsWith('.') ? '' : '.'}
                              </span>
                            </li>
                          ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </section>

              {/* Education */}
              <section className="space-y-4">
                <h4 className="text-xs font-bold text-slate-500 uppercase tracking-[0.14em]">
                  Education
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  {selectedCv.cv.education.map((edu, i) => (
                    <div key={i} className="bg-slate-50 p-6 rounded-2xl border border-slate-200/80 flex flex-col justify-between gap-4">
                      <div>
                        <div className="w-10 h-10 bg-indigo-50 text-indigo-700 rounded-xl flex items-center justify-center mb-4">
                          <GraduationCap className="w-5 h-5" />
                        </div>
                        <h5 className="font-bold text-slate-900 mb-1.5 text-lg leading-snug">{edu.degree}</h5>
                        <p className="text-sm sm:text-base text-slate-600 font-semibold">
                          {edu.institution} <span className="mx-1.5 text-slate-400" aria-hidden="true">·</span> {edu.year}
                        </p>
                      </div>

                      {selectedCv.cv!.certificateUrl && edu.degree.includes('Computer Engineering') && (
                        <div className="space-y-3 pt-3 border-t border-slate-200/80">
                          {selectedCv.cv!.certificateNote && (
                            <div className="flex items-start gap-2 text-sm text-slate-700 font-medium leading-relaxed">
                              <Info className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
                              <p>{selectedCv.cv!.certificateNote}</p>
                            </div>
                          )}
                          <a
                            href={selectedCv.cv!.certificateUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-2 text-sm font-bold text-indigo-700 hover:text-indigo-900 transition-colors"
                          >
                            <FileText className="w-4 h-4 shrink-0" />
                            <span>View Certificate</span>
                          </a>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </section>

              {/* Certifications */}
              {selectedCv.cv.certifications && selectedCv.cv.certifications.length > 0 && (
                <section className="space-y-4">
                  <h4 className="text-xs font-bold text-slate-500 uppercase tracking-[0.14em]">
                    Certifications
                  </h4>
                  <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {selectedCv.cv.certifications.map((cert, i) => (
                      <li
                        key={i}
                        className="flex items-center gap-3 text-slate-800 font-medium text-base bg-slate-50 border border-slate-200/80 px-4 py-3.5 rounded-xl"
                      >
                        <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                        <span>{cert}</span>
                      </li>
                    ))}
                  </ul>
                </section>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

export default FounderProfile;
