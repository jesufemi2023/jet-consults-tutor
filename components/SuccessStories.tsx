import React from 'react';
import { ArrowRight, CheckCircle2, Quote } from 'lucide-react';
import SectionHeader from './ui/SectionHeader';
import { testimonials, getYouTubeId, isYouTubeShort } from '../data/testimonials';

const SuccessStories: React.FC<{
  onBack: () => void;
  onEnroll: () => void;
  onBookIntro?: () => void;
}> = ({ onEnroll, onBookIntro }) => {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20">
      <div className="mb-12 sm:mb-14">
        <SectionHeader
          as="h1"
          kicker="Student & Parent Experiences"
          title="Real Results. Real Character."
          description="See how our holistic approach to STEM and academic tutoring strengthens school understanding and builds disciplined, confident learners."
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
        {testimonials.map((story) => {
          const ytId = story.type === 'video' && story.videoUrl ? getYouTubeId(story.videoUrl) : null;
          const isShort = story.type === 'video' && story.videoUrl ? isYouTubeShort(story.videoUrl) : false;

          return (
            <article
              key={story.id}
              className="bg-white rounded-2xl border border-slate-200/90 hover:border-slate-300 transition-colors p-6 sm:p-8 flex flex-col justify-between"
            >
              <div>
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2 mb-5">
                  <div>
                    <h2 className="text-xl font-bold text-slate-900 leading-snug">
                      {story.name}
                    </h2>
                    <p className="text-sm sm:text-base font-medium text-slate-600 mt-0.5">
                      {story.grade}
                      <span className="mx-1.5 text-slate-400" aria-hidden="true">·</span>
                      {story.subject}
                    </p>
                  </div>
                  <p className="text-sm font-bold text-emerald-700 shrink-0">
                    Outcome: {story.improvement}
                  </p>
                </div>

                {story.type === 'text' ? (
                  <blockquote className="pt-5 border-t border-slate-100 mb-6 flex items-start gap-3">
                    <Quote className="w-5 h-5 text-indigo-600 shrink-0 mt-1" />
                    <p className="text-base sm:text-[17px] text-slate-800 font-medium leading-relaxed">
                      {story.quote}
                    </p>
                  </blockquote>
                ) : (
                  <div
                    className={`relative rounded-xl overflow-hidden mb-6 bg-slate-900 border border-slate-200 ${
                      isShort ? 'aspect-[9/16] max-w-[260px] mx-auto w-full' : 'aspect-video w-full'
                    }`}
                  >
                    {ytId ? (
                      <iframe
                        className="w-full h-full absolute top-0 left-0"
                        src={`https://www.youtube.com/embed/${ytId}`}
                        title={`${story.name} Testimonial`}
                        loading="lazy"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                      />
                    ) : (
                      <video
                        controls
                        className="w-full h-full object-cover absolute top-0 left-0"
                        poster={story.videoPoster}
                      >
                        <source src={story.videoUrl} type="video/mp4" />
                        Your browser does not support the video tag.
                      </video>
                    )}
                  </div>
                )}
              </div>

              <div className="pt-4 border-t border-slate-200/80 flex items-center gap-2.5 text-sm font-semibold text-slate-700">
                <CheckCircle2 className="w-4 h-4 text-indigo-700 shrink-0" />
                <span>Character Focus: {story.characterFocus}</span>
              </div>
            </article>
          );
        })}
      </div>

      {/* Conversion Banner */}
      <div className="mt-16 sm:mt-20 rounded-3xl bg-slate-900 p-8 sm:p-14 text-center text-white">
        <div className="max-w-2xl mx-auto space-y-5">
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight leading-tight">
            Ready to support your child&apos;s academic progress?
          </h2>
          <p className="text-base sm:text-lg text-slate-200 font-normal leading-relaxed">
            Book a complimentary 60-minute introductory lesson or register directly for monthly 1-on-1 or small-group tutoring.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-2">
            {onBookIntro && (
              <button
                type="button"
                onClick={onBookIntro}
                className="w-full sm:w-auto min-h-[50px] px-7 py-3.5 bg-white text-slate-900 rounded-xl font-bold text-base hover:bg-indigo-50 transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap"
              >
                <span>Book a Free Lesson</span>
                <ArrowRight className="w-4 h-4 shrink-0" />
              </button>
            )}
            <button
              type="button"
              onClick={onEnroll}
              className="w-full sm:w-auto min-h-[50px] px-7 py-3.5 bg-slate-800 text-white border border-slate-700 rounded-xl font-bold text-base hover:bg-slate-700 transition-colors inline-flex items-center justify-center whitespace-nowrap"
            >
              Enroll Now
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SuccessStories;