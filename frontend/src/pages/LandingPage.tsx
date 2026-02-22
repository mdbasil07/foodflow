import React from 'react';
import Header from '../components/Header';
import HeroSection from '../components/HeroSection';
import HowItWorks from '../components/HowItWorks';
import FindNGO from '../components/FindNGO';
import DonationForm from '../components/DonationForm';
import ImpactDashboard from '../components/ImpactDashboard';
import SuccessStories from '../components/SuccessStories';
import EcoCalculator from '../components/EcoCalculator';
import ContactSection from '../components/ContactSection';
import Footer from '../components/Footer';

function LandingPage() {
    return (
        <div className="min-h-screen bg-white">
            <Header />
            <HeroSection />
            <HowItWorks />
            <FindNGO />
            <DonationForm />
            <ImpactDashboard />
            <SuccessStories />
            <EcoCalculator />
            <ContactSection />
            <Footer />
        </div>
    );
}

export default LandingPage;
