/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useMemo, useState } from 'react';
import { STARTER_JOBS } from './data/jobs';
import {
  ActiveView,
  CategoryId,
  City,
  EducationLevel,
  ExperienceLevel,
  JobListing,
  JobType,
  Language,
  WorkMode,
} from './types';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { StatsStrip } from './components/StatsStrip';
import { CategoryGrid } from './components/CategoryGrid';
import { JobListSection } from './components/JobListSection';
import { EmployersSection } from './components/EmployersSection';
import { AboutContactSection } from './components/AboutContactSection';
import { Footer } from './components/Footer';
import { JobDetailsView } from './components/JobDetailsView';
import { PostJobView } from './components/PostJobView';
import { AuthView } from './components/AuthView';
import { SeekerDashboard } from './components/SeekerDashboard';
import { EmployerDashboard } from './components/EmployerDashboard';
import { AdminDashboard } from './components/AdminDashboard';
import { useAuth } from './contexts/AuthContext';
import {
  isJobExpired,
  subscribeApprovedJobs,
  toggleSavedJob,
} from './lib/marketplaceService';

export default function App() {
  const [lang, setLang] = useState<Language>('en');
  const [firestoreJobs, setFirestoreJobs] = useState<JobListing[]>([]);
  const [jobsLoaded, setJobsLoaded] = useState(false);

  const {
    firebaseUser,
    userAccount,
    isAdmin,
    needsOnboarding,
    savedJobs,
  } = useAuth();

  const [activeView, setActiveView] = useState<ActiveView>(() => {
    if (
      typeof window !== 'undefined' &&
      window.location.hash.startsWith('#job-')
    ) {
      const id = window.location.hash.replace('#job-', '');
      if (id) return { type: 'job', jobId: id };
    }
    return { type: 'home' };
  });

  // Search & advanced filter state
  const [keyword, setKeyword] = useState('');
  const [selectedCity, setSelectedCity] = useState<City | 'all'>('all');
  const [selectedCategory, setSelectedCategory] = useState<CategoryId | 'all'>(
    'all'
  );
  const [selectedType, setSelectedType] = useState<JobType | 'all'>('all');
  const [selectedWorkMode, setSelectedWorkMode] = useState<WorkMode | 'all'>(
    'all'
  );
  const [selectedExperience, setSelectedExperience] = useState<
    ExperienceLevel | 'all'
  >('all');
  const [selectedEducation, setSelectedEducation] = useState<
    EducationLevel | 'all'
  >('all');
  const [minSalary, setMinSalary] = useState(0);
  const [featuredOnly, setFeaturedOnly] = useState(false);

  useEffect(() => {
    const unsub = subscribeApprovedJobs((jobs) => {
      setFirestoreJobs(jobs);
      setJobsLoaded(true);
    });
    return unsub;
  }, []);

  // Redirect automatically to onboarding if authenticated user has no profile yet
  useEffect(() => {
    if (needsOnboarding && activeView.type !== 'auth') {
      setActiveView({ type: 'auth' });
    }
  }, [needsOnboarding, activeView.type]);

  // Use live Firestore jobs when available; show starter jobs seamlessly if Firestore is not seeded yet
  const allJobs = useMemo(() => {
    const base =
      firestoreJobs.length > 0 || jobsLoaded
        ? firestoreJobs.length > 0
          ? firestoreJobs
          : STARTER_JOBS
        : STARTER_JOBS;

    return [...base].sort((a, b) => {
      if (a.featured !== b.featured) return a.featured ? -1 : 1;
      return 0;
    });
  }, [firestoreJobs, jobsLoaded]);

  const activePublicJobs = useMemo(
    () =>
      allJobs.filter(
        (j) => j.status === 'active' && !isJobExpired(j.deadline)
      ),
    [allJobs]
  );

  const savedJobIds = useMemo(
    () => new Set(savedJobs.map((s) => s.jobId)),
    [savedJobs]
  );

  const filteredJobs = useMemo(() => {
    const q = keyword.trim().toLowerCase();
    return activePublicJobs.filter((job) => {
      if (selectedCity !== 'all' && job.city !== selectedCity) return false;
      if (selectedCategory !== 'all' && job.category !== selectedCategory)
        return false;
      if (selectedType !== 'all' && job.jobType !== selectedType) return false;
      if (selectedWorkMode !== 'all' && job.workMode !== selectedWorkMode)
        return false;
      if (
        selectedExperience !== 'all' &&
        job.experienceLevel !== selectedExperience
      )
        return false;
      if (
        selectedEducation !== 'all' &&
        job.educationLevel !== selectedEducation
      )
        return false;
      if (minSalary > 0 && job.salaryMax < minSalary) return false;
      if (featuredOnly && !job.featured) return false;

      if (q) {
        const searchable = [
          job.title,
          job.titleSo,
          job.companyName,
          job.city,
          job.description,
          job.descriptionSo,
        ]
          .join(' ')
          .toLowerCase();
        if (!searchable.includes(q)) return false;
      }

      return true;
    });
  }, [
    activePublicJobs,
    keyword,
    selectedCity,
    selectedCategory,
    selectedType,
    selectedWorkMode,
    selectedExperience,
    selectedEducation,
    minSalary,
    featuredOnly,
  ]);

  const scrollToElement = (id: string) => {
    setTimeout(() => {
      const el = document.getElementById(id);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 30);
  };

  const handleNavigateHome = (sectionId?: string) => {
    setActiveView({ type: 'home' });
    if (window.location.hash.startsWith('#job-')) {
      history.replaceState(null, '', window.location.pathname);
    }
    if (sectionId) {
      scrollToElement(sectionId);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleSelectJob = (jobId: string) => {
    setActiveView({ type: 'job', jobId });
    history.replaceState(null, '', `#job-${jobId}`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenPostJob = (selectedPlan?: string, editJobId?: string) => {
    setActiveView({ type: 'post-job', selectedPlan, editJobId });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenAuth = () => {
    setActiveView({ type: 'auth' });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenDashboard = () => {
    if (!firebaseUser || !userAccount) {
      handleOpenAuth();
      return;
    }
    if (userAccount.accountType === 'employer') {
      setActiveView({ type: 'employer-dashboard' });
    } else {
      setActiveView({ type: 'seeker-dashboard' });
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenAdmin = () => {
    if (!isAdmin) return;
    setActiveView({ type: 'admin-dashboard' });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleToggleSave = async (jobId: string) => {
    if (!firebaseUser) {
      handleOpenAuth();
      return;
    }
    await toggleSavedJob(firebaseUser.uid, jobId, savedJobIds.has(jobId));
  };

  const handleResetFilters = () => {
    setKeyword('');
    setSelectedCity('all');
    setSelectedCategory('all');
    setSelectedType('all');
    setSelectedWorkMode('all');
    setSelectedExperience('all');
    setSelectedEducation('all');
    setMinSalary(0);
    setFeaturedOnly(false);
  };

  const selectedJob =
    activeView.type === 'job'
      ? allJobs.find((j) => j.id === activeView.jobId) ?? allJobs[0]
      : null;

  const relatedJobs = useMemo(() => {
    if (!selectedJob) return [];
    return activePublicJobs
      .filter(
        (j) =>
          j.id !== selectedJob.id &&
          (j.category === selectedJob.category || j.city === selectedJob.city)
      )
      .slice(0, 3);
  }, [selectedJob, activePublicJobs]);

  const editJob =
    activeView.type === 'post-job' && activeView.editJobId
      ? allJobs.find((j) => j.id === activeView.editJobId) ?? null
      : null;

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#0B1F3A]">
      <Header
        lang={lang}
        onChangeLang={setLang}
        onNavigateHome={handleNavigateHome}
        onOpenPostJob={() => handleOpenPostJob()}
        onOpenAuth={handleOpenAuth}
        onOpenDashboard={handleOpenDashboard}
        onOpenAdmin={handleOpenAdmin}
      />

      {activeView.type === 'auth' ? (
        <AuthView
          lang={lang}
          onChangeLang={setLang}
          onBack={() => handleNavigateHome()}
          onAuthComplete={(role) => {
            setActiveView({
              type:
                role === 'employer'
                  ? 'employer-dashboard'
                  : 'seeker-dashboard',
            });
          }}
        />
      ) : activeView.type === 'seeker-dashboard' ? (
        <SeekerDashboard
          lang={lang}
          allJobs={allJobs}
          onBack={() => handleNavigateHome('jobs')}
          onSelectJob={handleSelectJob}
        />
      ) : activeView.type === 'employer-dashboard' ? (
        <EmployerDashboard
          lang={lang}
          onBack={() => handleNavigateHome('jobs')}
          onPostJob={() => handleOpenPostJob()}
          onEditJob={(jobId) => handleOpenPostJob(undefined, jobId)}
          onSelectJob={handleSelectJob}
        />
      ) : activeView.type === 'admin-dashboard' ? (
        <AdminDashboard
          lang={lang}
          onBack={() => handleNavigateHome('jobs')}
          onEditJob={(jobId) => handleOpenPostJob(undefined, jobId)}
          onSelectJob={handleSelectJob}
        />
      ) : activeView.type === 'job' && selectedJob ? (
        <JobDetailsView
          job={selectedJob}
          relatedJobs={relatedJobs}
          lang={lang}
          isSaved={savedJobIds.has(selectedJob.id)}
          savedJobIds={savedJobIds}
          onChangeLang={setLang}
          onBack={() => handleNavigateHome('jobs')}
          onToggleSave={(id) => void handleToggleSave(id)}
          onSelectJob={handleSelectJob}
          onOpenAuth={handleOpenAuth}
          onOpenDashboard={handleOpenDashboard}
        />
      ) : activeView.type === 'post-job' ? (
        <PostJobView
          lang={lang}
          onChangeLang={setLang}
          selectedPlan={activeView.selectedPlan}
          editJob={editJob}
          onBack={() =>
            userAccount?.accountType === 'employer'
              ? handleOpenDashboard()
              : handleNavigateHome('jobs')
          }
          onOpenAuth={handleOpenAuth}
          onViewPublishedJob={handleSelectJob}
        />
      ) : (
        <main className="flex-1">
          <Hero
            lang={lang}
            onChangeLang={setLang}
            keyword={keyword}
            onKeywordChange={setKeyword}
            city={selectedCity}
            onCityChange={setSelectedCity}
            onSearchSubmit={() => scrollToElement('jobs')}
            onQuickCityClick={(c) => {
              setSelectedCity(c);
              scrollToElement('jobs');
            }}
            onOpenAuth={handleOpenAuth}
            onOpenDashboard={handleOpenDashboard}
            onOpenAdmin={handleOpenAdmin}
          />

          <StatsStrip lang={lang} activeJobsCount={activePublicJobs.length} />

          <CategoryGrid
            lang={lang}
            jobs={activePublicJobs}
            selectedCategory={selectedCategory}
            onSelectCategory={(cat) => {
              setSelectedCategory(cat);
              scrollToElement('jobs');
            }}
          />

          <JobListSection
            lang={lang}
            jobs={filteredJobs}
            totalJobs={activePublicJobs.length}
            selectedCategory={selectedCategory}
            onCategoryChange={setSelectedCategory}
            selectedCity={selectedCity}
            onCityChange={setSelectedCity}
            selectedType={selectedType}
            onTypeChange={setSelectedType}
            selectedWorkMode={selectedWorkMode}
            onWorkModeChange={setSelectedWorkMode}
            selectedExperience={selectedExperience}
            onExperienceChange={setSelectedExperience}
            selectedEducation={selectedEducation}
            onEducationChange={setSelectedEducation}
            minSalary={minSalary}
            onMinSalaryChange={setMinSalary}
            featuredOnly={featuredOnly}
            onFeaturedOnlyChange={setFeaturedOnly}
            keyword={keyword}
            savedJobIds={savedJobIds}
            onToggleSave={(id) => void handleToggleSave(id)}
            onResetFilters={handleResetFilters}
            onSelectJob={handleSelectJob}
          />

          <EmployersSection
            lang={lang}
            onSelectPlan={(planId) => handleOpenPostJob(planId)}
          />

          <AboutContactSection lang={lang} />
        </main>
      )}

      <Footer
        lang={lang}
        onNavigateHome={handleNavigateHome}
        onOpenPostJob={() => handleOpenPostJob()}
      />
    </div>
  );
}
