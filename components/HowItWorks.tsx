import React from 'react';
import { MessageCircle, CalendarClock, Video, TrendingUp } from 'lucide-react';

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
      'Your child joins a live 60-minute introductory session on Google Meet so we can assess their foundation and ensure a great tutor match.',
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
    <section id="how-it-works" className="py-16 sm:py-24 bg-slate-50 px-4 sm:px-6 scroll-mt-20">
      <div className="max-w-7xl mx-auto">
        <div className="max-w-3xl mb-14 sm:mb-16">
          <p className="text-indigo-700 font-bold tracking-[0.14em] uppercase text-base sm:text-lg mb-4">
            How Jet Tutor Works
          </p>
          <h2 className="text-3xl sm:text-5xl font-extrabold text-slate-900 leading-[1.15] tracking-tight text-balance">
            From your first message to confident weekly progress
          </h2>
          <p className="mt-5 text-lg sm:text-xl text-slate-700 font-medium leading-relaxed">
            A straightforward four-step process built around busy international family schedules.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {steps.map((step) => {
            const Icon = step.icon;
            return (
              <div
                key={step.number}
                className="bg-white rounded-[2rem] p-7 border border-slate-200 flex flex-col justify-between hover:border-indigo-200 hover:shadow-lg transition-all"
              >
                <div>
                  <div className="flex items-center justify-between mb-6">
                    <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                      <Icon className="w-6 h-6" />
                    </div>
                    <span className="text-lg font-black text-slate-500 tabular-nums">
                      {step.number}
                    </span>
                  </div>
                  <h3 className="text-xl font-extrabold text-slate-900 mb-3 leading-snug">
                    {step.title}
                  </h3>
                  <p className="text-slate-700 text-[17px] sm:text-lg leading-relaxed font-medium">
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
