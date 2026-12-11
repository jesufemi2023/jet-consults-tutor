import React, { useState, useEffect, useCallback } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight, ShieldCheck } from 'lucide-react';
import { testimonials, getYouTubeId, isYouTubeShort } from '../data/testimonials';
import SectionHeader from './ui/SectionHeader';

const SuccessStoriesSlider: React.FC<{ onViewAll: () => void }> = ({ onViewAll }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [visibleCount, setVisibleCount] = useState(1);
  const [isAnimating, setIsAnimating] = useState(false);
  const touchStart = React.useRef<number | null>(null);
  const touchEnd = React.useRef<number | null>(null);

  const minSwipeDistance = 50;

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 1024) setVisibleCount(3);
      else if (window.innerWidth >= 768) setVisibleCount(2);
      else setVisibleCount(1);
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const maxIndex = Math.max(0, testimonials.length - visibleCount);

  const next = useCallback(() => {
    if (isAnimating) return;
    setIsAnimating(true);
    setCurrentIndex((prev) => (prev >= maxIndex ? 0 : prev + 1));
    setTimeout(() => setIsAnimating(false), 350);
  }, [isAnimating, maxIndex]);

  const prev = useCallback(() => {
    if (isAnimating) return;
    setIsAnimating(true);
    setCurrentIndex((prev) => (prev <= 0 ? maxIndex : prev - 1));
    setTimeout(() => setIsAnimating(false), 350);
  }, [isAnimating, maxIndex]);

  useEffect(() => {
    const visibleTestimonials = testimonials.slice(currentIndex, currentIndex + visibleCount);
    const hasVideo = visibleTestimonials.some((t) => t.type === 'video');
    if (hasVideo) return;

    const timer = setInterval(next, 6000);
    return () => clearInterval(timer);
  }, [next, currentIndex, visibleCount]);

  const onTouchStart = (e: React.TouchEvent) => {
    touchEnd.current = null;
    touchStart.current = e.targetTouches[0].clientX;
  };

  const onTouchMove = (e: React.TouchEvent) => {
    touchEnd.current = e.targetTouches[0].clientX;
  };

  const onTouchEnd = () => {
    if (!touchStart.current || !touchEnd.current) return;
    const distance = touchStart.current - touchEnd.current;
    if (Math.abs(distance) < minSwipeDistance) return;
    if (distance > 0) next();
    else prev();
  };

  return (
    <section className="py-16 sm:py-24 bg-white overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row justify-between md:items-end mb-12 gap-6">
          <SectionHeader
            kicker="Parent & Student Stories"
            title="Academic confidence built through structure and character"
            description="Verified parent and student reflections across STEM, Mathematics, Science, and Coding."
          />

          <div className="flex items-center gap-3 shrink-0">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={prev}
                aria-label="Previous story"
                className="w-11 h-11 rounded-xl bg-white text-slate-700 hover:bg-slate-50 hover:text-slate-950 transition-colors flex items-center justify-center border border-slate-300"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={next}
                aria-label="Next story"
                className="w-11 h-11 rounded-xl bg-white text-slate-700 hover:bg-slate-50 hover:text-slate-950 transition-colors flex items-center justify-center border border-slate-300"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>

            <button
              type="button"
              onClick={onViewAll}
              className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2 text-indigo-700 hover:text-indigo-900 font-bold text-base transition-colors whitespace-nowrap"
            >
              <span>View All Stories</span>
              <ArrowRight className="w-4 h-4 shrink-0" />
            </button>
          </div>
        </div>

        <div
          className="relative overflow-hidden -mx-3 touch-pan-y"
          onTouchStart={onTouchStart}
          onTouchMove={onTouchMove}
          onTouchEnd={onTouchEnd}
        >
          <div
            className="flex transition-transform duration-300 ease-out"
            style={{ transform: `translateX(-${currentIndex * (100 / visibleCount)}%)` }}
          >
            {testimonials.map((story) => {
              const ytId = story.type === 'video' && story.videoUrl ? getYouTubeId(story.videoUrl) : null;
              const isShort = story.type === 'video' && story.videoUrl ? isYouTubeShort(story.videoUrl) : false;

              return (
                <div
                  key={story.id}
                  className="w-full shrink-0 px-3"
                  style={{ width: `${100 / visibleCount}%` }}
                >
                  <article className="bg-slate-50 rounded-2xl border border-slate-200 p-6 sm:p-7 flex flex-col justify-between h-full min-h-[360px]">
                    <div>
                      <div className="mb-4">
                        <h3 className="text-xl font-bold text-slate-900">{story.name}</h3>
                        <p className="text-sm sm:text-base font-semibold text-slate-600 mt-1">
                          {story.grade}
                          <span className="mx-1.5 text-slate-400" aria-hidden="true">·</span>
                          {story.subject}
                        </p>
                        <p className="text-sm sm:text-base font-bold text-emerald-700 mt-1.5">
                          Outcome: {story.improvement}
                        </p>
                      </div>

                      {story.type === 'text' ? (
                        <blockquote className="text-base sm:text-[17px] font-medium text-slate-800 leading-relaxed mb-6">
                          &ldquo;{story.quote}&rdquo;
                        </blockquote>
                      ) : (
                        <div
                          className={`relative rounded-xl overflow-hidden mb-5 bg-slate-900 border border-slate-200 ${
                            isShort ? 'aspect-video w-full' : 'aspect-video w-full'
                          }`}
                        >
                          {ytId ? (
                            <iframe
                              className="w-full h-full absolute inset-0"
                              src={`https://www.youtube.com/embed/${ytId}`}
                              title={`${story.name} Testimonial`}
                              loading="lazy"
                              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                              allowFullScreen
                            />
                          ) : (
                            <video
                              controls
                              className="w-full h-full object-cover absolute inset-0"
                              poster={story.videoPoster}
                            >
                              <source src={story.videoUrl} type="video/mp4" />
                              Your browser does not support the video tag.
                            </video>
                          )}
                        </div>
                      )}
                    </div>

                    <div className="pt-4 border-t border-slate-200/80 flex items-center gap-2 text-indigo-700">
                      <ShieldCheck className="w-4 h-4 shrink-0" />
                      <span className="text-sm sm:text-base font-semibold text-slate-800">
                        {story.characterFocus}
                      </span>
                    </div>
                  </article>
                </div>
              );
            })}
          </div>

          <div className="flex justify-center mt-4 gap-1">
            {Array.from({ length: maxIndex + 1 }).map((_, i) => (
              <button
                key={i}
                type="button"
                aria-label={`Show testimonial group ${i + 1}`}
                aria-pressed={currentIndex === i}
                onClick={() => setCurrentIndex(i)}
                className="min-w-[36px] min-h-[44px] inline-flex items-center justify-center rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-700"
              >
                <span
                  aria-hidden="true"
                  className={`h-2 rounded-full transition-all duration-200 ${
                    currentIndex === i ? 'w-7 bg-indigo-700' : 'w-2 bg-slate-300 hover:bg-slate-400'
                  }`}
                />
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default SuccessStoriesSlider;