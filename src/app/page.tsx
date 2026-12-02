
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { HeroSection } from "@/components/sections/HeroSection";
import { AboutSection } from "@/components/sections/AboutSection";
import { ProjectsSection } from "@/components/sections/ProjectsSection";
import { SkillsSection } from "@/components/sections/SkillsSection";
import { CertificatesSection } from "@/components/sections/CertificatesSection";
import { ContactSection } from "@/components/sections/ContactSection";

import {
  getIntroCards,
  getProjects,
  getSkills,
  getCertificates,
} from "@/lib/supabase/queries";

export default async function Home() {
  const [introCards, projects, skills, certificates] =
    await Promise.all([
      getIntroCards(),
      getProjects(),
      getSkills(),
      getCertificates(),
    ]);

  return (
    <>
      <Navbar />

      <main>
        <HeroSection />
        <AboutSection introCards={introCards} />
        <ProjectsSection projects={projects} />
        <SkillsSection skills={skills} />
        <CertificatesSection certificates={certificates} />
        <ContactSection />
      </main>

      <Footer />
    </>
  );
}
