export type TestimonialType = 'text' | 'video';

export interface Testimonial {
  id: string;
  type: TestimonialType;
  name: string;
  grade: string;
  subject: string;
  improvement: string;
  characterFocus: string;
  quote?: string;
  videoUrl?: string;
  videoPoster?: string;
}

export function getYouTubeId(url: string): string | null {
  if (!url) return null;
  const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=|shorts\/)([^#&?]*).*/;
  const match = url.match(regExp);
  return (match && match[2].length === 11) ? match[2] : null;
}

export function isYouTubeShort(url: string): boolean {
  return url?.includes('shorts/') || false;
}

export const testimonials: Testimonial[] = [
  {
    id: "2",
    type: 'video',
    name: "Elizabeth's Mother",
    grade: "Grade 11",
    subject: "Mathematics",
    improvement: "Foundational Gap Closed",
    videoUrl: "https://www.youtube.com/shorts/CG7AeHG7MPs",
    videoPoster: "/images/about-mentorship.webp",
    characterFocus: "Academic Confidence & Strong Character"
  },
  {
    id: "4",
    type: 'video',
    name: "Fayotomi's Mother.",
    grade: "Grade 10",
    subject: "Chemistry, Physics, Mathematics, Coding",
    improvement: "B to A+",
    videoUrl: "https://www.youtube.com/shorts/ewqOsjcmeEc",
    videoPoster: "/images/about-mentorship.webp",
    characterFocus: "Hard Work, Persistence, Academic Excellence & Discipline"
  },
  {
    id: "1",
    type: 'text',
    name: "Tobi",
    grade: "Grade 11",
    subject: "Mathematics & Physics",
    improvement: "C+ to A",
    quote: "Jet Tutor didn't just help me solve equations; they taught me the discipline to approach every mathematics problem with a clear plan, and now I tackle challenging topics independently.",
    characterFocus: "Self-Discipline & Consistency"
  },
  {
    id: "3",
    type: 'text',
    name: "Daniel K.",
    grade: "Grade 12",
    subject: "Computer Science",
    improvement: "Strong Coding Confidence",
    quote: "Beyond coding, my mentor taught me the importance of using tech for community impact. We built an app for a local food bank together.",
    characterFocus: "Social Responsibility"
  }
];
