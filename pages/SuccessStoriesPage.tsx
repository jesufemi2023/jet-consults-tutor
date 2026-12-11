import React from 'react';
import { useNavigate } from 'react-router-dom';
import PageMeta from '../components/PageMeta';
import SuccessStories from '../components/SuccessStories';
import { IntroLessonPrefill } from '../types';

interface SuccessStoriesPageProps {
  onBookIntro: (prefill?: IntroLessonPrefill) => void;
}

const SuccessStoriesPage: React.FC<SuccessStoriesPageProps> = ({ onBookIntro }) => {
  const navigate = useNavigate();

  return (
    <>
      <PageMeta
        title="Success Stories"
        description="Read verified student and parent experiences with Jet Tutor by Jet Consults Academy across STEM, Mathematics, Science, and Coding."
        path="/success-stories"
      />

      <div className="bg-white min-h-screen pt-20 sm:pt-24">
        <SuccessStories
          onBack={() => navigate('/')}
          onEnroll={() => navigate('/register')}
          onBookIntro={() => onBookIntro()}
        />
      </div>
    </>
  );
};

export default SuccessStoriesPage;
