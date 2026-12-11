import React from 'react';
import PageMeta from '../components/PageMeta';
import PartnershipSection from '../components/PartnershipSection';

const PartnershipsPage: React.FC = () => {
  return (
    <>
      <PageMeta
        title="Partnerships"
        description="Partner with Jet Tutor by Jet Consults Academy. Explore prospective school partnerships, student referral partnerships, and educational programme collaborations."
        path="/partnerships"
      />

      <div className="pt-20 sm:pt-24">
        <PartnershipSection />
      </div>
    </>
  );
};

export default PartnershipsPage;
