import React from 'react';
import { MessageCircle, CalendarClock, Video, TrendingUp } from 'lucide-react';
import SectionHeader from './ui/SectionHeader';

const steps = [
  {
    number: '01',
    title: 'Request Your Free Intro Lesson',
    description:
      'Choose your child’s grade (Grades 1–12 or Ages 4–8), subject, and preferred format (1-on-1 or small group of 3–5) and send a quick request via WhatsApp.',
    icon: MessageCircle,
  },
  {
    number: '02',
    title: 'Confirm Time in Your Timezone',
    description:
      'Our team replies directly on WhatsApp to agree on a convenient day and time for UK, European, US, or Canadian schedules before anything is booked.',
    icon: CalendarClock,
  },
  {
    number: '03',
    title: 'Attend the 60-Minute Trial',
    description:
      'Your child joins a live 60-minute introductory session on Google Meet so we can align with their school syllabus, spot any knowledge gaps, and ensure a strong tutor match.',
    icon: Video,
  },
  {
    number: '04',
    title: 'Begin 8 Monthly Lessons',
    description:
      'Enrol into your monthly plan of 8 live 60-minute lessons (twice weekly) with clear study structure, homework habits, and steady progress.',
    icon: TrendingUp,
  },
];

const HowItWorks: React.FC = () => {
  return (
    <section id="how-it-works" className="py-16 sm:py-24 bg-slate-50 border-y border-slate-200/80 scroll-mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeader
          kicker="How Jet Tutor Works"
          title="From your first message to confident weekly progress"
          description="A straightforward four-step process built around busy international family schedules."
          className="mb-12 sm:mb-14"
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {steps.map((step) => {
            const Icon = step.icon;
            return (
              <div
                key={step.number}
                className="bg-white rounded-2xl p-7 border border-slate-200/90 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-5">
                    <div className="w-11 h-11 rounded-xl bg-indigo-50 text-indigo-700 flex items-center justify-center">
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="text-base font-extrabold text-slate-500 tabular-nums">
                      {step.number}.
                    </span>
                  </div>
                  <h3 className="text-xl font-bold text-slate-900 mb-3 leading-snug">
                    {step.title}
                  </h3>
                  <p className="text-slate-700 text-base leading-relaxed font-medium">
                    {step.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default HowItWorks;
