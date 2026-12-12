import React from 'react';
import { BookOpen, Heart, Atom, Users, ShieldCheck, Award } from 'lucide-react';
import SectionHeader from './ui/SectionHeader';
import { BRANDING } from '../constants';

const features = [
  {
    title: 'School Curriculum & Syllabus Alignment',
    description:
      "We align our lessons with each student's school curriculum and syllabus to reinforce classroom learning, fill knowledge gaps, and help students achieve mastery of the topics they are taught in school.",
    icon: BookOpen,
  },
  {
    title: 'Values & Character',
    description:
      'Our aim is to raise responsible, disciplined, and principled individuals who are ready to make a positive impact on society.',
    icon: Heart,
  },
  {
    title: 'STEM Foundation',
    description:
      'Struggling with the basics? We build from scratch. Our coaching focuses on Math, Physics, Chemistry, and Coding essentials.',
    icon: Atom,
  },
  {
    title: 'Guidance & Counseling',
    description:
      'Personalized support for students experiencing difficulties. We provide a safe space for academic and personal growth.',
    icon: Users,
  },
  {
    title: 'Character & Discipline',
    description:
      'One of our core values is building strong personal character. We mentor students in accountability, focus, and consistent study habits alongside academic excellence.',
    icon: ShieldCheck,
  },
  {
    title: 'Result-Oriented Guarantee',
    description:
      "If an assigned teacher isn't performing, parents can request an immediate replacement. However, we rarely face such issues, as our professional teachers are highly disciplined, well-mannered, and committed to high ethical standards.",
    icon: Award,
  },
];

const Features: React.FC = () => {
  return (
    <section id="values" className="py-16 sm:py-24 bg-slate-50 border-b border-slate-200/80 scroll-mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-12 sm:mb-14">
          <SectionHeader
            kicker={`The ${BRANDING.name} Identity`}
            title="Our Values & Teaching Approach"
            description="Our goal is to strengthen understanding, fill knowledge gaps, and ensure every student develops the knowledge, confidence, character, and skills needed to excel academically."
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature, idx) => {
            const Icon = feature.icon;
            return (
              <div
                key={feature.title}
                className="bg-white p-7 rounded-2xl border border-slate-200/90 hover:border-slate-300 transition-colors flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-4 mb-5">
                    <div className="w-11 h-11 rounded-xl bg-indigo-50 text-indigo-700 flex items-center justify-center shrink-0">
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="text-sm font-bold text-slate-400 tabular-nums">
                      0{idx + 1}
                    </span>
                  </div>
                  <h3 className="text-xl font-bold text-slate-900 mb-2.5 leading-snug">
                    {feature.title}
                  </h3>
                  <p className="text-slate-700 text-base leading-relaxed font-medium">
                    {feature.description}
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

export default Features;