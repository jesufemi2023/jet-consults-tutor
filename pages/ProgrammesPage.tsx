import React from 'react';
import { useNavigate } from 'react-router-dom';
import PageMeta from '../components/PageMeta';
import ProgramsSection from '../components/ProgramsSection';
import FormatComparison from '../components/FormatComparison';
import IntroLessonOffer from '../components/IntroLessonOffer';
import { IntroLessonPrefill } from '../types';

interface ProgrammesPageProps {
  onBookIntro: (prefill?: IntroLessonPrefill) => void;
  onEnrollProgramme: (regKey: string) => void;
}

const ProgrammesPage: React.FC<ProgrammesPageProps> = ({
  onBookIntro,
  onEnrollProgramme,
}) => {
  const navigate = useNavigate();

  return (
    <>
      <PageMeta
        title="Programmes & Tuition"
        description="Explore Jet Tutor by Jet Consults Academy online programmes in STEM, Mathematics, Science, Coding, Early Literacy (Pre-K–Grade 2), and Languages with 1-on-1 and small-group classes."
        path="/programmes"
      />

      <div className="pt-24 sm:pt-28">
        <ProgramsSection
          onBookIntro={onBookIntro}
          onEnrollProgramme={onEnrollProgramme}
        />

        <FormatComparison onBookIntro={(prefill) => onBookIntro(prefill)} />

        <IntroLessonOffer
          onBookIntro={() => onBookIntro()}
          onBookCall={() => navigate('/contact')}
        />
      </div>
    </>
  );
};

export default ProgrammesPage;
