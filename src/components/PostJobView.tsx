import { FormEvent, useEffect, useState } from 'react';
import { ArrowLeft, CheckCircle2 } from 'lucide-react';
import {
  CategoryId,
  City,
  EducationLevel,
  ExperienceLevel,
  JobListing,
  JobType,
  Language,
  WorkMode,
} from '../types';
import {
  CATEGORY_LIST,
  CITIES,
  EDUCATION_LEVELS,
  EXPERIENCE_LEVELS,
  JOB_TYPES,
  WORK_MODES,
  getCopy,
} from '../data/translations';
import { SITE_CONTACT } from '../config/contact';
import { useAuth } from '../contexts/AuthContext';
import { createOrUpdateJob } from '../lib/marketplaceService';

interface PostJobViewProps {
  lang: Language;
  onChangeLang: (lang: Language) => void;
  selectedPlan?: string;
  editJob?: JobListing | null;
  onBack: () => void;
  onOpenAuth: () => void;
  onViewPublishedJob: (jobId: string) => void;
}

export function PostJobView({
  lang,
  onChangeLang,
  selectedPlan,
  editJob,
  onBack,
  onOpenAuth,
  onViewPublishedJob,
}: PostJobViewProps) {
  const t = getCopy(lang);
  const { firebaseUser, userAccount, companyProfile, isAdmin } = useAuth();

  const [company, setCompany] = useState('');
  const [title, setTitle] = useState('');
  const [titleSo, setTitleSo] = useState('');
  const [category, setCategory] = useState<CategoryId>('it');
  const [jobType, setJobType] = useState<JobType>('Full-time');
  const [workMode, setWorkMode] = useState<WorkMode>('on-site');
  const [experienceLevel, setExperienceLevel] =
    useState<ExperienceLevel>('entry');
  const [educationLevel, setEducationLevel] =
    useState<EducationLevel>('bachelor');
  const [city, setCity] = useState<City>('Mogadishu');
  const [salaryMin, setSalaryMin] = useState('700');
  const [salaryMax, setSalaryMax] = useState('1100');
  const [salary, setSalary] = useState('$700 – $1,100 / mo');
  const [deadline, setDeadline] = useState('2027-01-15');
  const [description, setDescription] = useState('');
  const [requirementsText, setRequirementsText] = useState('');
  const [whatsapp, setWhatsapp] = useState<string>(SITE_CONTACT.whatsappNumber);
  const [email, setEmail] = useState<string>(SITE_CONTACT.email);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [publishedId, setPublishedId] = useState<string | null>(null);

  useEffect(() => {
    if (editJob) {
      setCompany(editJob.companyName);
      setTitle(editJob.title);
      setTitleSo(editJob.titleSo);
      setCategory(editJob.category);
      setJobType(editJob.jobType);
      setWorkMode(editJob.workMode);
      setExperienceLevel(editJob.experienceLevel);
      setEducationLevel(editJob.educationLevel);
      setCity(editJob.city);
      setSalaryMin(String(editJob.salaryMin));
      setSalaryMax(String(editJob.salaryMax));
      setSalary(editJob.salaryDisplay);
      setDeadline(editJob.deadline);
      setDescription(editJob.description);
      setRequirementsText(editJob.requirements.join('\n'));
      setWhatsapp(editJob.whatsapp || SITE_CONTACT.whatsappNumber);
      setEmail(editJob.email || SITE_CONTACT.email);
    } else if (companyProfile) {
      setCompany(companyProfile.name);
      setCity(companyProfile.city);
    }
  }, [editJob, companyProfile]);

  const canPost = Boolean(
    firebaseUser &&
      userAccount &&
      (userAccount.accountType === 'employer' || isAdmin)
  );

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!firebaseUser || !canPost) return;
    setError('');

    if (
      company.trim().length < 2 ||
      title.trim().length < 3 ||
      !salary.trim() ||
      description.trim().length < 10
    ) {
      setError(t.postJob.errorRequired);
      return;
    }

    if (!whatsapp.trim() && !email.trim()) {
      setError(t.postJob.errorContact);
      return;
    }

    const parsedReqs = requirementsText
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);

    const minNum = Math.max(0, Number(salaryMin) || 0);
    const maxNum = Math.max(minNum, Number(salaryMax) || minNum);

    setSubmitting(true);
    try {
      const id = await createOrUpdateJob({
        existingJobId: editJob?.id,
        employerId: editJob?.employerId || firebaseUser.uid,
        isAdminUser: isAdmin,
        companyName: company.trim(),
        companyVerified: Boolean(companyProfile?.verified),
        companyLogo: companyProfile?.logoDataUrl || '',
        title: title.trim(),
        titleSo: (titleSo || title).trim(),
        category,
        city,
        workMode,
        jobType,
        experienceLevel,
        educationLevel,
        salaryMin: minNum,
        salaryMax: maxNum,
        salaryDisplay: salary.trim(),
        description: description.trim(),
        requirements: parsedReqs,
        howToApply:
          whatsapp.trim() && email.trim()
            ? `Apply online with your PDF CV, or reach us on WhatsApp (${whatsapp.trim()}) / ${email.trim()}.`
            : whatsapp.trim()
            ? `Apply online or send your CV via WhatsApp to ${whatsapp.trim()}.`
            : `Apply online or send your CV to ${email.trim()}.`,
        whatsapp: whatsapp.trim(),
        email: email.trim(),
        deadline: deadline || '2027-01-15',
        featured: editJob ? editJob.featured : isAdmin && selectedPlan === 'featured',
        approvalStatus: editJob
          ? editJob.approvalStatus
          : isAdmin
          ? 'approved'
          : 'pending',
      });
      setPublishedId(id);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to save job listing.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const resetForm = () => {
    setTitle('');
    setTitleSo('');
    setSalaryMin('700');
    setSalaryMax('1100');
    setSalary('$700 – $1,100 / mo');
    setDescription('');
    setRequirementsText('');
    setWhatsapp(SITE_CONTACT.whatsappNumber);
    setEmail(SITE_CONTACT.email);
    setError('');
    setPublishedId(null);
  };

  return (
    <main className="bg-[#F8FAFC] min-h-[75vh] py-8 sm:py-12">
      <div className="max-w-3xl mx-auto px-4 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 min-h-[44px] px-3 -ml-3 text-sm font-semibold text-[#2C6EC0] hover:text-[#0B1F3A] rounded-lg transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>{t.postJob.backToJobs}</span>
          </button>

          <div
            role="group"
            aria-label="Language toggle"
            className="inline-flex items-center p-1 bg-white border border-slate-200 rounded-lg"
          >
            <button
              type="button"
              onClick={() => onChangeLang('en')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                lang === 'en'
                  ? 'bg-[#4189DD] text-white'
                  : 'text-slate-600 hover:text-[#0B1F3A]'
              }`}
            >
              English
            </button>
            <button
              type="button"
              onClick={() => onChangeLang('so')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                lang === 'so'
                  ? 'bg-[#4189DD] text-white'
                  : 'text-slate-600 hover:text-[#0B1F3A]'
              }`}
            >
              Af-Soomaali
            </button>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/90 p-6 sm:p-8 lg:p-10">
          {!canPost ? (
            <div className="py-8 text-center max-w-md mx-auto">
              <h1 className="font-display text-2xl font-bold text-[#0B1F3A]">
                {t.postJob.heading}
              </h1>
              <p className="mt-3 text-sm sm:text-base text-slate-600 leading-relaxed">
                {t.postJob.signInRequired}
              </p>
              <button
                type="button"
                onClick={onOpenAuth}
                className="mt-6 min-h-[46px] px-6 py-2.5 bg-[#F5B700] hover:bg-[#DF9F00] text-[#0B1F3A] text-sm font-semibold rounded-xl cursor-pointer"
              >
                {t.postJob.signInBtn}
              </button>
            </div>
          ) : publishedId ? (
            <div className="py-8 text-center max-w-md mx-auto">
              <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-[#15803D] flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-7 h-7" aria-hidden="true" />
              </div>
              <h1 className="mt-4 font-display text-2xl font-bold text-[#0B1F3A]">
                {t.postJob.successTitle}
              </h1>
              <p className="mt-2 text-sm sm:text-base text-slate-600 leading-relaxed">
                {isAdmin ? t.postJob.successDescLive : t.postJob.successDescPending}
              </p>
              <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => onViewPublishedJob(publishedId)}
                  className="w-full sm:w-auto min-h-[46px] px-5 py-2.5 bg-[#F5B700] hover:bg-[#DF9F00] text-[#0B1F3A] text-sm font-semibold rounded-xl transition-colors cursor-pointer"
                >
                  {t.postJob.viewPostedBtn}
                </button>
                {!editJob && (
                  <button
                    type="button"
                    onClick={resetForm}
                    className="w-full sm:w-auto min-h-[46px] px-5 py-2.5 bg-white border border-slate-200 hover:border-slate-300 text-[#0B1F3A] text-sm font-semibold rounded-xl transition-colors cursor-pointer"
                  >
                    {t.postJob.postAnotherBtn}
                  </button>
                )}
              </div>
            </div>
          ) : (
            <>
              <div>
                <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#0B1F3A]">
                  {editJob ? t.postJob.editHeading : t.postJob.heading}
                </h1>
                <p className="mt-2 text-sm sm:text-base text-slate-600 leading-relaxed">
                  {t.postJob.subheading}
                </p>
                {selectedPlan && !editJob && (
                  <p className="mt-3 text-xs sm:text-sm font-semibold text-[#2C6EC0]">
                    {t.postJob.selectedPlanPrefix}{' '}
                    <span className="capitalize">{selectedPlan}</span>
                  </p>
                )}
              </div>

              <form onSubmit={handleSubmit} className="mt-7 space-y-5" noValidate>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="job-company"
                      className="block text-sm font-semibold text-[#0B1F3A] mb-1.5"
                    >
                      {t.postJob.companyLabel} *
                    </label>
                    <input
                      id="job-company"
                      type="text"
                      required
                      value={company}
                      onChange={(e) => setCompany(e.target.value)}
                      placeholder={t.postJob.companyPlaceholder}
                      className="w-full min-h-[46px] px-3.5 py-2.5 text-sm text-[#0B1F3A] bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#4189DD]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="job-title"
                      className="block text-sm font-semibold text-[#0B1F3A] mb-1.5"
                    >
                      {t.postJob.titleLabel} *
                    </label>
                    <input
                      id="job-title"
                      type="text"
                      required
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder={t.postJob.titlePlaceholder}
                      className="w-full min-h-[46px] px-3.5 py-2.5 text-sm text-[#0B1F3A] bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#4189DD]"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="job-title-so"
                    className="block text-sm font-semibold text-[#0B1F3A] mb-1.5"
                  >
                    {t.postJob.titleSoLabel}
                  </label>
                  <input
                    id="job-title-so"
                    type="text"
                    value={titleSo}
                    onChange={(e) => setTitleSo(e.target.value)}
                    placeholder={t.postJob.titleSoPlaceholder}
                    className="w-full min-h-[46px] px-3.5 py-2.5 text-sm text-[#0B1F3A] bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#4189DD]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label
                      htmlFor="job-category"
                      className="block text-sm font-semibold text-[#0B1F3A] mb-1.5"
                    >
                      {t.postJob.categoryLabel}
                    </label>
                    <select
                      id="job-category"
                      value={category}
                      onChange={(e) => setCategory(e.target.value as CategoryId)}
                      className="w-full min-h-[46px] px-3.5 py-2.5 text-sm text-[#0B1F3A] bg-slate-50 border border-slate-200 rounded-xl"
                    >
                      {CATEGORY_LIST.map((cat) => (
                        <option key={cat} value={cat}>
                          {t.categories.names[cat]}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="job-type"
                      className="block text-sm font-semibold text-[#0B1F3A] mb-1.5"
                    >
                      {t.postJob.typeLabel}
                    </label>
                    <select
                      id="job-type"
                      value={jobType}
                      onChange={(e) => setJobType(e.target.value as JobType)}
                      className="w-full min-h-[46px] px-3.5 py-2.5 text-sm text-[#0B1F3A] bg-slate-50 border border-slate-200 rounded-xl"
                    >
                      {JOB_TYPES.map((type) => (
                        <option key={type} value={type}>
                          {t.jobs.types[type]}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="job-city"
                      className="block text-sm font-semibold text-[#0B1F3A] mb-1.5"
                    >
                      {t.postJob.cityLabel}
                    </label>
                    <select
                      id="job-city"
                      value={city}
                      onChange={(e) => setCity(e.target.value as City)}
                      className="w-full min-h-[46px] px-3.5 py-2.5 text-sm text-[#0B1F3A] bg-slate-50 border border-slate-200 rounded-xl"
                    >
                      {CITIES.map((c) => (
                        <option key={c} value={c}>
                          {t.jobs.cities[c]}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-[#0B1F3A] mb-1.5">
                      {t.postJob.workModeLabel}
                    </label>
                    <select
                      value={workMode}
                      onChange={(e) => setWorkMode(e.target.value as WorkMode)}
                      className="w-full min-h-[46px] px-3.5 py-2.5 text-sm text-[#0B1F3A] bg-slate-50 border border-slate-200 rounded-xl"
                    >
                      {WORK_MODES.map((m) => (
                        <option key={m} value={m}>
                          {t.jobs.workModes[m]}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-[#0B1F3A] mb-1.5">
                      {t.postJob.experienceLabel}
                    </label>
                    <select
                      value={experienceLevel}
                      onChange={(e) =>
                        setExperienceLevel(e.target.value as ExperienceLevel)
                      }
                      className="w-full min-h-[46px] px-3.5 py-2.5 text-sm text-[#0B1F3A] bg-slate-50 border border-slate-200 rounded-xl"
                    >
                      {EXPERIENCE_LEVELS.map((exp) => (
                        <option key={exp} value={exp}>
                          {t.jobs.experienceLevels[exp]}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-[#0B1F3A] mb-1.5">
                      {t.postJob.educationLabel}
                    </label>
                    <select
                      value={educationLevel}
                      onChange={(e) =>
                        setEducationLevel(e.target.value as EducationLevel)
                      }
                      className="w-full min-h-[46px] px-3.5 py-2.5 text-sm text-[#0B1F3A] bg-slate-50 border border-slate-200 rounded-xl"
                    >
                      {EDUCATION_LEVELS.map((edu) => (
                        <option key={edu} value={edu}>
                          {t.jobs.educationLevels[edu]}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-[#0B1F3A] mb-1.5">
                      {t.postJob.salaryMinLabel}
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={salaryMin}
                      onChange={(e) => setSalaryMin(e.target.value)}
                      className="w-full min-h-[46px] px-3.5 py-2.5 text-sm text-[#0B1F3A] bg-slate-50 border border-slate-200 rounded-xl"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-[#0B1F3A] mb-1.5">
                      {t.postJob.salaryMaxLabel}
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={salaryMax}
                      onChange={(e) => setSalaryMax(e.target.value)}
                      className="w-full min-h-[46px] px-3.5 py-2.5 text-sm text-[#0B1F3A] bg-slate-50 border border-slate-200 rounded-xl"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="job-deadline"
                      className="block text-sm font-semibold text-[#0B1F3A] mb-1.5"
                    >
                      {t.postJob.deadlineLabel}
                    </label>
                    <input
                      id="job-deadline"
                      type="date"
                      value={deadline}
                      onChange={(e) => setDeadline(e.target.value)}
                      className="w-full min-h-[46px] px-3.5 py-2.5 text-sm text-[#0B1F3A] bg-slate-50 border border-slate-200 rounded-xl"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="job-salary"
                    className="block text-sm font-semibold text-[#0B1F3A] mb-1.5"
                  >
                    {t.postJob.salaryLabel} *
                  </label>
                  <input
                    id="job-salary"
                    type="text"
                    required
                    value={salary}
                    onChange={(e) => setSalary(e.target.value)}
                    placeholder={t.postJob.salaryPlaceholder}
                    className="w-full min-h-[46px] px-3.5 py-2.5 text-sm text-[#0B1F3A] bg-slate-50 border border-slate-200 rounded-xl"
                  />
                </div>

                <div>
                  <label
                    htmlFor="job-description"
                    className="block text-sm font-semibold text-[#0B1F3A] mb-1.5"
                  >
                    {t.postJob.descriptionLabel} *
                  </label>
                  <textarea
                    id="job-description"
                    rows={4}
                    required
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder={t.postJob.descriptionPlaceholder}
                    className="w-full px-3.5 py-3 text-sm text-[#0B1F3A] bg-slate-50 border border-slate-200 rounded-xl"
                  />
                </div>

                <div>
                  <label
                    htmlFor="job-requirements"
                    className="block text-sm font-semibold text-[#0B1F3A] mb-1.5"
                  >
                    {t.postJob.requirementsLabel}
                  </label>
                  <textarea
                    id="job-requirements"
                    rows={3}
                    value={requirementsText}
                    onChange={(e) => setRequirementsText(e.target.value)}
                    placeholder={t.postJob.requirementsPlaceholder}
                    className="w-full px-3.5 py-3 text-sm text-[#0B1F3A] bg-slate-50 border border-slate-200 rounded-xl"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="job-whatsapp"
                      className="block text-sm font-semibold text-[#0B1F3A] mb-1.5"
                    >
                      {t.postJob.whatsappLabel}
                    </label>
                    <input
                      id="job-whatsapp"
                      type="tel"
                      value={whatsapp}
                      onChange={(e) => setWhatsapp(e.target.value)}
                      placeholder={t.postJob.whatsappPlaceholder}
                      className="w-full min-h-[46px] px-3.5 py-2.5 text-sm text-[#0B1F3A] bg-slate-50 border border-slate-200 rounded-xl"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="job-email"
                      className="block text-sm font-semibold text-[#0B1F3A] mb-1.5"
                    >
                      {t.postJob.emailLabel}
                    </label>
                    <input
                      id="job-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder={t.postJob.emailPlaceholder}
                      className="w-full min-h-[46px] px-3.5 py-2.5 text-sm text-[#0B1F3A] bg-slate-50 border border-slate-200 rounded-xl"
                    />
                  </div>
                </div>

                {error && (
                  <p role="alert" className="text-sm font-medium text-red-700 bg-red-50 border border-red-200 rounded-xl px-4 py-3">
                    {error}
                  </p>
                )}

                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full sm:w-auto min-h-[48px] px-7 py-3 bg-[#F5B700] hover:bg-[#DF9F00] disabled:opacity-60 active:scale-[0.99] text-[#0B1F3A] text-sm sm:text-base font-semibold rounded-xl transition-all cursor-pointer"
                  >
                    {editJob ? t.postJob.saveChangesBtn : t.postJob.submitBtn}
                  </button>
                </div>
              </form>
            </>
          )}
        </div>
      </div>
    </main>
  );
}
