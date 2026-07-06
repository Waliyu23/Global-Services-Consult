import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import PageHero from '@/components/PageHero';
import SectionHeading from '@/components/SectionHeading';
import ScrollReveal from '@/components/ScrollReveal';
import { Check, CloudUpload, X } from 'lucide-react';

const steps = [
  { label: 'Personal Info', number: 1 },
  { label: 'Education', number: 2 },
  { label: 'Service Interest', number: 3 },
  { label: 'Documents', number: 4 },
];

const educationLevels = ['High School', 'Diploma', "Bachelor's Degree", "Master's Degree", 'PhD / Doctorate', 'Other'];
const englishTests = ['Not taken', 'IELTS', 'TOEFL', 'Duolingo', 'Other', 'Native Speaker'];
const serviceOptions = [
  'Scholarship Assistance',
  'University Admissions',
  'Visa Guidance',
  'Career Services / Job Support',
  'Academic Writing / Research',
  'Travel Booking (Flight/Hostel)',
  'Logistics / Shipping',
];
const programLevels = ['Not sure', "Bachelor's Degree", "Master's Degree", 'PhD / Doctorate', 'Diploma / Certificate', 'Professional Training', 'Conference / Fellowship'];
const timeframes = ['As soon as possible', 'Within 3 months', 'Within 6 months', 'Within 1 year', 'More than 1 year'];
const budgetRanges = ['Fully-funded scholarship needed', 'Under $5,000', '$5,000 — $15,000', '$15,000 — $30,000', '$30,000 — $50,000', '$50,000+', 'Not sure'];

interface FileWithPreview {
  file: File;
  name: string;
  size: string;
}

function FileUploadZone({ label, onFiles, files }: { label: string; onFiles: (files: FileWithPreview[]) => void; files: FileWithPreview[] }) {
  const [isDragOver, setIsDragOver] = useState(false);
  const inputRef = useState<HTMLInputElement | null>(null);

  const handleFiles = useCallback((fileList: FileList | null) => {
    if (!fileList) return;
    const newFiles: FileWithPreview[] = Array.from(fileList).map((f) => ({
      file: f,
      name: f.name,
      size: (f.size / (1024 * 1024)).toFixed(2) + ' MB',
    }));
    onFiles(newFiles);
  }, [onFiles]);

  return (
    <div
      onDragOver={(e) => { e.preventDefault(); setIsDragOver(true); }}
      onDragLeave={() => setIsDragOver(false)}
      onDrop={(e) => { e.preventDefault(); setIsDragOver(false); handleFiles(e.dataTransfer.files); }}
      onClick={() => inputRef[1]}
      className={`border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-all duration-300 ${
        isDragOver ? 'border-gsc-blue bg-gsc-light-blue' : 'border-gsc-border-gray hover:border-gsc-blue/50'
      }`}
    >
      <input
        type="file"
        multiple
        accept=".pdf,.jpg,.jpeg,.png"
        className="hidden"
        onChange={(e) => handleFiles(e.target.files)}
        ref={(el) => { (inputRef as unknown as [FileWithPreview[], (el: HTMLInputElement | null) => void])[1](el); }}
      />
      <CloudUpload className="w-10 h-10 text-gsc-medium-gray mx-auto mb-3" />
      <p className="text-sm text-gsc-medium-gray font-inter">{label}</p>
      <p className="text-xs text-gsc-medium-gray/70 font-inter mt-1">or click to browse (PDF, JPG, PNG, max 5MB)</p>

      {files.length > 0 && (
        <div className="mt-4 space-y-2">
          {files.map((f, i) => (
            <div key={i} className="flex items-center justify-between bg-gsc-light-blue rounded-lg px-3 py-2">
              <div className="flex items-center gap-2 overflow-hidden">
                <span className="text-xs font-inter text-gsc-dark-gray truncate">{f.name}</span>
                <span className="text-xs text-gsc-medium-gray font-inter shrink-0">({f.size})</span>
              </div>
              <button
                type="button"
                onClick={(e) => { e.stopPropagation(); onFiles(files.filter((_, idx) => idx !== i)); }}
                className="text-gsc-medium-gray hover:text-red-500 transition-colors shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function Apply() {
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState<Record<string, any>>({
    fullName: '', email: '', phone: '', dob: '', nationality: '', residence: '',
    educationLevel: '', fieldOfStudy: '', institution: '', graduationYear: '', gpa: '', englishTest: '', testScore: '',
    interestedServices: [] as string[], destination: '', programLevel: '', timeframe: '', budget: '', additionalMessage: '',
    passportFiles: [] as FileWithPreview[], cvFiles: [] as FileWithPreview[], transcriptFiles: [] as FileWithPreview[],
    termsAccepted: false,
  });
  const [stepErrors, setStepErrors] = useState<Record<string, string>>({});
  const [submitStatus, setSubmitStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');

  const updateField = (field: string, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (stepErrors[field]) {
      setStepErrors((prev) => { const n = { ...prev }; delete n[field]; return n; });
    }
  };

  const toggleService = (service: string) => {
    const current = formData.interestedServices as string[];
    if (current.includes(service)) {
      updateField('interestedServices', current.filter((s) => s !== service));
    } else {
      updateField('interestedServices', [...current, service]);
    }
  };

  const validateStep = (step: number) => {
    const errors: Record<string, string> = {};
    if (step === 1) {
      if (!formData.fullName.trim()) errors.fullName = 'Full name is required';
      if (!formData.email.trim()) errors.email = 'Email is required';
      else if (!/\S+@\S+\.\S+/.test(formData.email)) errors.email = 'Invalid email format';
      if (!formData.phone.trim()) errors.phone = 'Phone is required';
      if (!formData.nationality) errors.nationality = 'Nationality is required';
      if (!formData.residence) errors.residence = 'Current country is required';
    }
    if (step === 2) {
      if (!formData.educationLevel) errors.educationLevel = 'Education level is required';
    }
    if (step === 3) {
      if ((formData.interestedServices as string[]).length === 0) errors.interestedServices = 'Select at least one service';
    }
    if (step === 4) {
      if (!formData.termsAccepted) errors.termsAccepted = 'You must accept the terms';
    }
    setStepErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const goNext = () => {
    if (validateStep(currentStep)) {
      setCurrentStep((s) => Math.min(4, s + 1));
      setStepErrors({});
    }
  };

  const goBack = () => {
    setCurrentStep((s) => Math.max(1, s - 1));
    setStepErrors({});
  };

  const handleSubmit = () => {
    if (!validateStep(4)) return;
    setSubmitStatus('submitting');
    setTimeout(() => setSubmitStatus('success'), 2000);
  };

  const inputClass = (field: string) =>
    `w-full px-4 py-3 border rounded-lg font-inter text-sm focus:outline-none focus:ring-2 focus:ring-gsc-blue/20 focus:border-gsc-blue transition-colors ${
      stepErrors[field] ? 'border-red-500' : 'border-gsc-border-gray'
    }`;

  const selectClass = (field: string) =>
    `w-full px-4 py-3 border rounded-lg font-inter text-sm focus:outline-none focus:ring-2 focus:ring-gsc-blue/20 focus:border-gsc-blue transition-colors bg-white ${
      stepErrors[field] ? 'border-red-500' : 'border-gsc-border-gray'
    }`;

  const errorText = (field: string) =>
    stepErrors[field] ? <p className="text-xs text-red-500 font-inter mt-1">{stepErrors[field]}</p> : null;

  const renderStepContent = () => {
    switch (currentStep) {
      case 1:
        return (
          <div className="space-y-5">
            <h3 className="text-xl font-montserrat font-bold text-gsc-blue uppercase">Personal Information</h3>
            <p className="text-sm text-gsc-medium-gray font-inter">Tell us about yourself so we can get in touch.</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label className="block text-sm font-inter font-medium text-gsc-dark-gray mb-1.5">Full Name <span className="text-gsc-orange">*</span></label>
                <input type="text" value={formData.fullName} onChange={(e) => updateField('fullName', e.target.value)} placeholder="Enter your full name" className={inputClass('fullName')} />
                {errorText('fullName')}
              </div>
              <div>
                <label className="block text-sm font-inter font-medium text-gsc-dark-gray mb-1.5">Email Address <span className="text-gsc-orange">*</span></label>
                <input type="email" value={formData.email} onChange={(e) => updateField('email', e.target.value)} placeholder="Enter your email" className={inputClass('email')} />
                {errorText('email')}
              </div>
              <div>
                <label className="block text-sm font-inter font-medium text-gsc-dark-gray mb-1.5">Phone Number <span className="text-gsc-orange">*</span></label>
                <input type="tel" value={formData.phone} onChange={(e) => updateField('phone', e.target.value)} placeholder="With country code" className={inputClass('phone')} />
                {errorText('phone')}
              </div>
              <div>
                <label className="block text-sm font-inter font-medium text-gsc-dark-gray mb-1.5">Date of Birth</label>
                <input type="date" value={formData.dob} onChange={(e) => updateField('dob', e.target.value)} className={inputClass('dob')} />
              </div>
              <div>
                <label className="block text-sm font-inter font-medium text-gsc-dark-gray mb-1.5">Nationality <span className="text-gsc-orange">*</span></label>
                <input type="text" value={formData.nationality} onChange={(e) => updateField('nationality', e.target.value)} placeholder="Your nationality" className={inputClass('nationality')} />
                {errorText('nationality')}
              </div>
              <div>
                <label className="block text-sm font-inter font-medium text-gsc-dark-gray mb-1.5">Current Country <span className="text-gsc-orange">*</span></label>
                <input type="text" value={formData.residence} onChange={(e) => updateField('residence', e.target.value)} placeholder="Country of residence" className={inputClass('residence')} />
                {errorText('residence')}
              </div>
            </div>
          </div>
        );
      case 2:
        return (
          <div className="space-y-5">
            <h3 className="text-xl font-montserrat font-bold text-gsc-blue uppercase">Education Background</h3>
            <p className="text-sm text-gsc-medium-gray font-inter">Help us understand your academic profile.</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="md:col-span-2">
                <label className="block text-sm font-inter font-medium text-gsc-dark-gray mb-1.5">Highest Education Level <span className="text-gsc-orange">*</span></label>
                <select value={formData.educationLevel} onChange={(e) => updateField('educationLevel', e.target.value)} className={selectClass('educationLevel')}>
                  <option value="">Select education level</option>
                  {educationLevels.map((l) => <option key={l} value={l}>{l}</option>)}
                </select>
                {errorText('educationLevel')}
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-inter font-medium text-gsc-dark-gray mb-1.5">Field of Study</label>
                <input type="text" value={formData.fieldOfStudy} onChange={(e) => updateField('fieldOfStudy', e.target.value)} placeholder="e.g., Computer Science, Business Administration" className={inputClass('fieldOfStudy')} />
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-inter font-medium text-gsc-dark-gray mb-1.5">Institution Name</label>
                <input type="text" value={formData.institution} onChange={(e) => updateField('institution', e.target.value)} placeholder="Most recent school/university" className={inputClass('institution')} />
              </div>
              <div>
                <label className="block text-sm font-inter font-medium text-gsc-dark-gray mb-1.5">Year of Graduation</label>
                <select value={formData.graduationYear} onChange={(e) => updateField('graduationYear', e.target.value)} className={selectClass('graduationYear')}>
                  <option value="">Select year</option>
                  {Array.from({ length: 36 }, (_, i) => 1990 + i).map((y) => <option key={y} value={y}>{y}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-inter font-medium text-gsc-dark-gray mb-1.5">GPA / Grade</label>
                <input type="text" value={formData.gpa} onChange={(e) => updateField('gpa', e.target.value)} placeholder="e.g., 3.8/4.0 or 2:1" className={inputClass('gpa')} />
              </div>
              <div>
                <label className="block text-sm font-inter font-medium text-gsc-dark-gray mb-1.5">English Proficiency</label>
                <select value={formData.englishTest} onChange={(e) => updateField('englishTest', e.target.value)} className={selectClass('englishTest')}>
                  <option value="">Select test</option>
                  {englishTests.map((t) => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-inter font-medium text-gsc-dark-gray mb-1.5">Test Score</label>
                <input type="text" value={formData.testScore} onChange={(e) => updateField('testScore', e.target.value)} placeholder="e.g., IELTS 7.5" className={inputClass('testScore')} />
              </div>
            </div>
          </div>
        );
      case 3:
        return (
          <div className="space-y-5">
            <h3 className="text-xl font-montserrat font-bold text-gsc-blue uppercase">Service Interest</h3>
            <p className="text-sm text-gsc-medium-gray font-inter">Select the services you're interested in and your preferences.</p>

            <div>
              <label className="block text-sm font-inter font-medium text-gsc-dark-gray mb-3">
                Interested Service(s) <span className="text-gsc-orange">*</span>
              </label>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {serviceOptions.map((service) => (
                  <label key={service} className="flex items-center gap-3 cursor-pointer group">
                    <div className={`w-5 h-5 rounded border-2 flex items-center justify-center transition-all duration-200 ${
                      (formData.interestedServices as string[]).includes(service)
                        ? 'bg-gsc-blue border-gsc-blue'
                        : 'border-gsc-border-gray group-hover:border-gsc-blue'
                    }`}>
                      {(formData.interestedServices as string[]).includes(service) && <Check className="w-3 h-3 text-white" />}
                    </div>
                    <input
                      type="checkbox"
                      className="hidden"
                      checked={(formData.interestedServices as string[]).includes(service)}
                      onChange={() => toggleService(service)}
                    />
                    <span className="text-sm font-inter text-gsc-dark-gray">{service}</span>
                  </label>
                ))}
              </div>
              {errorText('interestedServices')}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-4">
              <div className="md:col-span-2">
                <label className="block text-sm font-inter font-medium text-gsc-dark-gray mb-1.5">Preferred Destination</label>
                <input type="text" value={formData.destination} onChange={(e) => updateField('destination', e.target.value)} placeholder="e.g., USA, UK, Canada, or 'Open to options'" className={inputClass('destination')} />
              </div>
              <div>
                <label className="block text-sm font-inter font-medium text-gsc-dark-gray mb-1.5">Preferred Program Level</label>
                <select value={formData.programLevel} onChange={(e) => updateField('programLevel', e.target.value)} className={selectClass('programLevel')}>
                  <option value="">Select level</option>
                  {programLevels.map((l) => <option key={l} value={l}>{l}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-inter font-medium text-gsc-dark-gray mb-1.5">Preferred Start Timeframe</label>
                <select value={formData.timeframe} onChange={(e) => updateField('timeframe', e.target.value)} className={selectClass('timeframe')}>
                  <option value="">Select timeframe</option>
                  {timeframes.map((t) => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-inter font-medium text-gsc-dark-gray mb-1.5">Budget Range (USD)</label>
                <select value={formData.budget} onChange={(e) => updateField('budget', e.target.value)} className={selectClass('budget')}>
                  <option value="">Select budget</option>
                  {budgetRanges.map((b) => <option key={b} value={b}>{b}</option>)}
                </select>
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-inter font-medium text-gsc-dark-gray mb-1.5">Additional Message</label>
                <textarea value={formData.additionalMessage} onChange={(e) => updateField('additionalMessage', e.target.value)} placeholder="Tell us more about your goals..." rows={5} className={`${inputClass('additionalMessage')} resize-none`} />
              </div>
            </div>
          </div>
        );
      case 4:
        return (
          <div className="space-y-5">
            <h3 className="text-xl font-montserrat font-bold text-gsc-blue uppercase">Upload Documents</h3>
            <p className="text-sm text-gsc-medium-gray font-inter">Upload your passport and CV/resume to help us assess your profile. (Optional but recommended)</p>

            <div className="space-y-4">
              <FileUploadZone label="Drag & drop your passport here" files={formData.passportFiles} onFiles={(f) => updateField('passportFiles', f)} />
              <FileUploadZone label="Drag & drop your CV here" files={formData.cvFiles} onFiles={(f) => updateField('cvFiles', f)} />
              <FileUploadZone label="Drag & drop your transcripts here (optional)" files={formData.transcriptFiles} onFiles={(f) => updateField('transcriptFiles', f)} />
            </div>

            <div className="pt-4">
              <label className="flex items-start gap-3 cursor-pointer">
                <div className={`w-5 h-5 rounded border-2 flex items-center justify-center shrink-0 mt-0.5 transition-all duration-200 ${
                  formData.termsAccepted ? 'bg-gsc-blue border-gsc-blue' : 'border-gsc-border-gray'
                }`}>
                  {formData.termsAccepted && <Check className="w-3 h-3 text-white" />}
                </div>
                <input type="checkbox" className="hidden" checked={formData.termsAccepted} onChange={(e) => updateField('termsAccepted', e.target.checked)} />
                <span className="text-sm font-inter text-gsc-dark-gray">
                  I agree to the <span className="text-gsc-blue underline cursor-pointer">Terms of Service</span> and <span className="text-gsc-blue underline cursor-pointer">Privacy Policy</span>. I consent to GSC contacting me regarding my application. <span className="text-gsc-orange">*</span>
                </span>
              </label>
              {errorText('termsAccepted')}
            </div>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <>
      <PageHero
        breadcrumb="Home / Apply"
        title="Apply Now"
        subtitle="Start your journey to global opportunities. Fill out the application form and our team will contact you."
        bgImage="/assets/apply-hero.jpg"
        height="40vh"
      />

      <section className="w-full py-20 px-6 bg-gsc-light-gray">
        <div className="max-w-[900px] mx-auto">
          <SectionHeading
            eyebrow="Application Form"
            heading="Start Your Application"
            description="Complete the form below. It takes about 5-10 minutes. Our team will review your application and contact you within 48 hours."
          />

          {submitStatus === 'success' ? (
            <ScrollReveal>
              <div className="bg-white border border-gsc-border-gray rounded-2xl p-12 text-center">
                <div className="w-16 h-16 mx-auto mb-6 rounded-full bg-green-500 flex items-center justify-center">
                  <Check className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-2xl font-montserrat font-bold text-gsc-blue uppercase mb-3">
                  Application Submitted Successfully!
                </h3>
                <p className="text-base text-gsc-medium-gray font-inter mb-8">
                  Thank you for applying. Our team will review your application and contact you within 48 hours.
                </p>
                <a href="/" className="inline-block px-10 py-4 bg-gsc-blue text-white font-montserrat font-bold uppercase text-sm rounded-full hover:bg-gsc-orange transition-all duration-300">
                  Back to Home
                </a>
              </div>
            </ScrollReveal>
          ) : (
            <ScrollReveal>
              <div className="bg-white border border-gsc-border-gray rounded-2xl p-8 md:p-12">
                {/* Step Indicator */}
                <div className="max-w-[600px] mx-auto mb-12">
                  <div className="flex items-center justify-between relative">
                    {/* Connector lines */}
                    <div className="absolute top-5 left-0 right-0 h-0.5 bg-gsc-border-gray -z-0">
                      <div
                        className="h-full bg-gsc-orange transition-all duration-500"
                        style={{ width: `${((currentStep - 1) / 3) * 100}%` }}
                      />
                    </div>
                    {steps.map((step) => (
                      <div key={step.number} className="flex flex-col items-center relative z-10">
                        <div
                          className={`w-10 h-10 rounded-full flex items-center justify-center font-montserrat font-bold text-sm transition-all duration-300 ${
                            currentStep > step.number
                              ? 'bg-gsc-orange text-white'
                              : currentStep === step.number
                              ? 'bg-gsc-blue text-white'
                              : 'bg-white border-2 border-gsc-border-gray text-gsc-medium-gray'
                          }`}
                        >
                          {currentStep > step.number ? <Check className="w-5 h-5" /> : step.number}
                        </div>
                        <span className={`text-xs font-inter mt-2 ${currentStep === step.number ? 'text-gsc-blue font-semibold' : currentStep > step.number ? 'text-gsc-orange' : 'text-gsc-medium-gray'}`}>
                          {step.label}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Form Content */}
                <AnimatePresence mode="wait">
                  <motion.div
                    key={currentStep}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{ duration: 0.3 }}
                  >
                    {renderStepContent()}
                  </motion.div>
                </AnimatePresence>

                {/* Navigation Buttons */}
                <div className="flex items-center justify-between mt-8 pt-6 border-t border-gsc-border-gray">
                  <button
                    type="button"
                    onClick={goBack}
                    className={`px-8 py-3 border-2 border-gsc-blue text-gsc-blue font-montserrat font-bold uppercase text-sm rounded-full hover:bg-gsc-blue hover:text-white transition-all duration-300 ${
                      currentStep === 1 ? 'invisible' : ''
                    }`}
                  >
                    &larr; Back
                  </button>
                  {currentStep < 4 ? (
                    <button
                      type="button"
                      onClick={goNext}
                      className="px-8 py-3 bg-gsc-blue text-white font-montserrat font-bold uppercase text-sm rounded-full hover:bg-gsc-orange transition-all duration-300"
                    >
                      Next &rarr;
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={handleSubmit}
                      disabled={submitStatus === 'submitting'}
                      className="px-8 py-3 bg-gsc-orange text-white font-montserrat font-bold uppercase text-sm rounded-full hover:bg-[#E0A520] transition-all duration-300 disabled:opacity-60"
                    >
                      {submitStatus === 'submitting' ? (
                        <span className="flex items-center gap-2">
                          <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                          </svg>
                          Submitting...
                        </span>
                      ) : 'Submit Application'}
                    </button>
                  )}
                </div>
              </div>
            </ScrollReveal>
          )}
        </div>
      </section>
    </>
  );
}
