import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getJobs, getMyJobs } from "../services/job.service";
import { getCompanies } from "../services/company.service";

/* =========================================================
   HELPERS
========================================================= */

function getRole() {
  const user = JSON.parse(localStorage.getItem("user") || "null");
  return user?.role || "guest";
}

/* =========================================================
   MAIN HOME COMPONENT
========================================================= */

export default function Home() {
  const [jobs, setJobs] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [role, setRole] = useState("guest");

  useEffect(() => {
    fetchJobs();
    fetchCompanies();
    setRole(getRole());
  }, []);

  async function fetchCompanies() {
    try {
      const { data } = await getCompanies();
      setCompanies(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error(err);
    }
  }

  async function fetchJobs() {
    try {
      const user = JSON.parse(localStorage.getItem("user") || "null");
      if (user?.role === "employer") {
        const { data } = await getMyJobs();
        setJobs(Array.isArray(data) ? data : []);
      } else {
        const { data } = await getJobs();
        const list = data.jobs || [];
        setJobs(list.filter((j) => j.status === "approved"));
      }
    } catch (err) {
      console.error(err);
    }
  }

  const isEmployer = role === "employer";

  return (
    <div className="bg-[#F6F9FC] min-h-screen">
      <HeroSection isEmployer={isEmployer} />

      {role === "guest" && (
        <GuestSections jobs={jobs} companies={companies} isEmployer={false} />
      )}
      {role === "jobseeker" && (
        <JobSeekerSections jobs={jobs} companies={companies} />
      )}
      {role === "employer" && <EmployerSections jobs={jobs} />}
    </div>
  );
}

/* =========================================================
   HERO  (ALL USERS — colour switches per role)
========================================================= */

function HeroSection({ isEmployer }) {
  const heroGrad = isEmployer
    ? "bg-gradient-to-br from-employer to-employer-dark"
    : "bg-gradient-to-br from-brand to-brand-dark";

  const accentText = isEmployer ? "text-purple-200" : "text-teal-100";
  const btnText = isEmployer ? "text-employer" : "text-brand";

  return (
    <section
      className={`pt-32 pb-24 ${heroGrad} text-white relative overflow-hidden`}
    >
      <div className="max-w-7xl mx-auto px-6 text-center relative z-10">
        <h1 className="text-5xl md:text-7xl font-extrabold mb-8 tracking-tight">
          {isEmployer ? (
            <>
              Hire Top Talent <br className="hidden md:block" /> with{" "}
              <span className={accentText}>CareerHub</span>
            </>
          ) : (
            <>
              Find Your Dream Job <br className="hidden md:block" /> with{" "}
              <span className={accentText}>CareerHub</span>
            </>
          )}
        </h1>

        <p className="text-xl text-white/90 max-w-2xl mx-auto leading-relaxed mb-10">
          {isEmployer
            ? "Connect with thousands of qualified candidates. Post jobs, review applications and build your dream team."
            : "We connect talented professionals with top companies. Start your journey today and find the perfect match for your skills."}
        </p>

        <div className="flex justify-center gap-4">
          <Link
            to={isEmployer ? "/post-job" : "/jobs"}
            className={`px-8 py-4 bg-white ${btnText} rounded-2xl font-bold shadow-xl hover:scale-105 transition-transform`}
          >
            {isEmployer ? "Post a Job" : "Browse Jobs"}
          </Link>
          <Link
            to="/about"
            className="px-8 py-4 border-2 border-white/30 hover:border-white text-white rounded-2xl font-bold transition-colors"
          >
            Learn More
          </Link>
        </div>
      </div>
      {/* Decorative blobs */}
      <div className="absolute top-0 left-0 w-96 h-96 bg-white/10 rounded-full -translate-x-1/2 -translate-y-1/2 blur-3xl" />
      <div className="absolute bottom-0 right-0 w-[500px] h-[500px] bg-black/10 rounded-full translate-x-1/3 translate-y-1/3 blur-3xl" />
    </section>
  );
}

/* =========================================================
   GUEST SECTIONS
========================================================= */

function GuestSections({ jobs, companies }) {
  return (
    <>
      <PlatformHighlights isEmployer={false} />
      <TopCompaniesSection isEmployer={false} companies={companies} />
      <FeaturedJobs jobs={jobs} />
      <HowItWorksSection isEmployer={false} />
      <CTASection />
    </>
  );
}

/* =========================================================
   JOB SEEKER SECTIONS
========================================================= */

function JobSeekerSections({ jobs, companies }) {
  return (
    <>
      <JobSeekerBenefits />
      <RecommendedJobs jobs={jobs} />
      <CareerTipsSection />
      <TopCompaniesSection isEmployer={false} companies={companies} />
      <CTASection />
    </>
  );
}

/* =========================================================
   EMPLOYER SECTIONS
========================================================= */

function EmployerSections({ jobs }) {
  return (
    <>
      <EmployerBenefits />
      <HiringStepsSection />
      <RecentPostedJobs jobs={jobs} />
      <PlatformHighlights isEmployer={true} />
      <CTASection />
    </>
  );
}

/* =========================================================
   FEATURED JOBS  (guest only)
========================================================= */

function FeaturedJobs({ jobs }) {
  const [visible, setVisible] = useState(6);
  if (!jobs || jobs.length === 0) return null;

  return (
    <section className="py-24 bg-white">
      <div className="max-w-7xl mx-auto px-6">
        <div className="flex flex-col md:flex-row justify-between items-center mb-16 gap-6">
          <div className="text-center md:text-left">
            <h2 className="text-4xl font-bold text-gray-900">
              Featured <span className="text-brand">Jobs</span>
            </h2>
            <p className="text-gray-500 mt-2">
              Explore the latest opportunities from top companies.
            </p>
          </div>
          <Link to="/jobs" className="btn-outline">
            View All Jobs →
          </Link>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {jobs.slice(0, visible).map((job) => (
            <div
              key={job._id}
              className="group bg-gray-50 p-8 rounded-[2rem] border border-transparent hover:border-brand/20 hover:bg-white hover:shadow-2xl hover:shadow-brand/10 transition-all duration-300"
            >
              <div className="flex justify-between items-start mb-6">
                <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center shadow-sm text-xl border group-hover:bg-brand group-hover:text-white transition-colors overflow-hidden">
                  {job.employer?.logo ? (
                    <img
                      src={
                        job.employer.logo.startsWith("http")
                          ? job.employer.logo
                          : `http://localhost:5000${job.employer.logo}`
                      }
                      alt="logo"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    job.employer?.name?.charAt(0).toUpperCase() || "C"
                  )}
                </div>
                <span className="text-xs font-bold uppercase tracking-widest text-brand bg-brand/5 px-3 py-1 rounded-full">
                  New
                </span>
              </div>

              <h3 className="text-xl font-bold text-gray-900 group-hover:text-brand transition-colors">
                {job.title}
              </h3>
              <p className="text-gray-600 font-medium mt-1">
                {job.employer?.name || "Global Solutions Ltd."}
              </p>
              <p className="text-sm text-gray-400 mt-4 flex items-center gap-1">
                📍 {job.location || "San Francisco, CA"}
              </p>

              <div className="flex gap-2 mt-6 flex-wrap">
                <span className="px-3 py-1 bg-white border text-gray-600 text-xs font-semibold rounded-lg uppercase">
                  {job.type || "Full Time"}
                </span>
                <span className="px-3 py-1 bg-white border text-gray-600 text-xs font-semibold rounded-lg uppercase">
                  {job.experience || "Entry"}
                </span>
              </div>

              <Link
                to={`/jobs/${job._id}`}
                className="block mt-8 text-center py-3 bg-white border border-gray-200 text-gray-900 font-bold rounded-xl hover:bg-brand hover:text-white hover:border-brand transition-all shadow-sm"
              >
                View Details
              </Link>
            </div>
          ))}
        </div>

        {visible < jobs.length && (
          <div className="mt-16 text-center">
            <button
              onClick={() => setVisible(visible + 6)}
              className="px-8 py-3 bg-gray-900 text-white font-bold rounded-xl hover:bg-brand transition-colors shadow-lg"
            >
              Load More Jobs
            </button>
          </div>
        )}
      </div>
    </section>
  );
}

/* =========================================================
   JOB SEEKER BENEFITS
========================================================= */

function JobSeekerBenefits() {
  const benefits = [
    {
      title: "Smart Job Matching",
      desc: "AI recommends jobs based on your skills and experience.",
      icon: "🎯",
    },
    {
      title: "Easy Apply",
      desc: "Apply to multiple jobs with one profile.",
      icon: "⚡",
    },
    {
      title: "Career Growth",
      desc: "Get opportunities from top companies worldwide.",
      icon: "📈",
    },
    {
      title: "Resume Visibility",
      desc: "Employers can discover your profile easily.",
      icon: "👀",
    },
    {
      title: "Skill Development",
      desc: "Get job suggestions based on trending skills.",
      icon: "🧠",
    },
    {
      title: "Interview Alerts",
      desc: "Get notified when companies shortlist you.",
      icon: "🔔",
    },
  ];

  return (
    <section className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-6">
        <div className="text-center mb-14">
          <h2 className="text-4xl font-bold">
            Why Job Seekers <span className="text-brand">Love Us</span>
          </h2>
          <p className="text-gray-600 mt-4 text-lg">
            Everything you need to land your dream job faster.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {benefits.map((item, i) => {
            const isClickable =
              item.title === "Smart Job Matching" ||
              item.title === "Career Growth" ||
              item.title === "Resume Visibility" ||
              item.title === "Easy Apply" ||
              item.title === "Interview Alerts";

            let linkTo = "/smart-job";
            if (item.title === "Resume Visibility") linkTo = "/resume-builder";
            if (item.title === "Career Growth" || item.title === "Easy Apply") linkTo = "/jobs";
            if (item.title === "Interview Alerts") linkTo = "/interviews";
            const content = (
              <div
                className={`h-full bg-gray-50 p-8 rounded-2xl shadow-sm hover:shadow-lg transition text-center group ${isClickable ? "cursor-pointer hover:bg-brand/5" : ""}`}
              >
                <div className="text-4xl mb-4">{item.icon}</div>
                <div className="w-10 h-1 bg-brand rounded-full mx-auto mb-4 group-hover:w-16 transition-all duration-300" />
                <h3 className="text-xl font-semibold text-gray-900 mb-3">
                  {item.title}
                </h3>
                <p className="text-gray-600">{item.desc}</p>
              </div>
            );

            return isClickable ? (
              <Link key={i} to={linkTo}>
                {content}
              </Link>
            ) : (
              <div key={i}>{content}</div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* =========================================================
   EMPLOYER BENEFITS  (violet theme)
========================================================= */

function EmployerBenefits() {
  const items = [
    {
      title: "Post Jobs Instantly",
      desc: "Create and publish job listings in minutes.",
      icon: "📢",
    },
    {
      title: "Track Applicants",
      desc: "Manage and review all applications in one place.",
      icon: "📋",
    },
    {
      title: "Shortlist Candidates",
      desc: "Easily shortlist and communicate with top candidates.",
      icon: "✅",
    },
    {
      title: "Company Branding",
      desc: "Showcase your company culture to attract the best talent.",
      icon: "🏢",
    },
    {
      title: "Hiring Analytics",
      desc: "Get insights on your job posts and applicant pipeline.",
      icon: "📊",
    },
    {
      title: "Schedule Interviews",
      desc: "Coordinate interview slots directly on the platform.",
      icon: "📅",
    },
  ];

  return (
    <section className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-6">
        <div className="text-center mb-14">
          <h2 className="text-4xl font-bold">
            Why Employers <span className="text-employer">Choose Us</span>
          </h2>
          <p className="text-gray-600 mt-4 text-lg">
            Powerful tools to find, evaluate and hire the best talent.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {items.map((item, i) => (
            <div
              key={i}
              className="bg-gray-50 p-8 rounded-2xl shadow-sm hover:shadow-lg transition text-center group border border-transparent hover:border-employer/20"
            >
              <div className="text-4xl mb-4">{item.icon}</div>
              <div className="w-10 h-1 bg-employer rounded-full mx-auto mb-4 group-hover:w-16 transition-all duration-300" />
              <h3 className="text-xl font-semibold text-gray-900 mb-3">
                {item.title}
              </h3>
              <p className="text-gray-600">{item.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* =========================================================
   PLATFORM HIGHLIGHTS
========================================================= */

function PlatformHighlights({ isEmployer }) {
  const items = [
    {
      title: "Trusted Companies",
      desc: "Work with top global brands and startups",
      icon: "🏢",
    },
    {
      title: "Smart Matching",
      desc: "AI suggests best jobs for you",
      icon: "🤖",
    },
    {
      title: "Fast Hiring",
      desc: "Apply and get response quickly",
      icon: "⚡",
    },
    {
      title: "Career Growth",
      desc: "Build your future with best companies",
      icon: "📈",
    },
  ];

  const accent = isEmployer ? "text-employer" : "text-brand";
  const bg = isEmployer
    ? "bg-employer/10 text-employer"
    : "bg-brand/10 text-brand";

  return (
    <section className="py-20">
      <div className="max-w-7xl mx-auto px-6">
        <h2 className="text-4xl font-bold text-center mb-14">
          Why Choose <span className={accent}>CareerHub</span>
        </h2>

        <div className="grid md:grid-cols-4 gap-8">
          {items.map((item, i) => (
            <div
              key={i}
              className="bg-white p-8 rounded-2xl shadow text-center hover:shadow-lg transition"
            >
              <div
                className={`inline-flex p-4 rounded-2xl text-3xl mb-4 ${bg}`}
              >
                {item.icon}
              </div>
              <h3 className="font-semibold text-lg">{item.title}</h3>
              <p className="text-gray-600 text-sm mt-2">{item.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* =========================================================
   HOW IT WORKS  (jobseeker / guest)
========================================================= */

function HowItWorksSection({ isEmployer }) {
  const steps = [
    {
      step: "01",
      title: "Create Account",
      desc: "Register and complete your profile",
    },
    {
      step: "02",
      title: "Search Jobs",
      desc: "Browse thousands of job opportunities",
    },
    {
      step: "03",
      title: "Apply Easily",
      desc: "Apply with one click using your profile",
    },
    {
      step: "04",
      title: "Get Hired",
      desc: "Get interview calls and job offers",
    },
  ];

  const bubble = isEmployer ? "bg-employer text-white" : "bg-brand text-white";

  const accent = isEmployer ? "text-employer" : "text-brand";

  return (
    <section className="py-20 bg-gray-50">
      <div className="max-w-7xl mx-auto px-6">
        <div className="text-center mb-14">
          <h2 className="text-4xl font-bold">
            How It <span className={accent}>Works</span>
          </h2>
          <p className="text-gray-600 mt-3">
            Simple steps to get your dream job
          </p>
        </div>

        <div className="grid md:grid-cols-4 gap-8">
          {steps.map((item, i) => (
            <div
              key={i}
              className="bg-white p-8 rounded-2xl shadow text-center hover:shadow-lg transition"
            >
              <div
                className={`w-14 h-14 mx-auto mb-5 ${bubble} rounded-full flex items-center justify-center text-xl font-bold`}
              >
                {item.step}
              </div>
              <h3 className="text-xl font-semibold mb-2">{item.title}</h3>
              <p className="text-gray-600 text-sm">{item.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* =========================================================
   HIRING STEPS  (employer)
========================================================= */

function HiringStepsSection() {
  const steps = [
    {
      num: "01",
      title: "Create Company Profile",
      desc: "Set up your brand presence in minutes.",
    },
    {
      num: "02",
      title: "Post Job Requirement",
      desc: "Define role, skills and salary range.",
    },
    {
      num: "03",
      title: "Review Applications",
      desc: "Browse, filter and shortlist candidates.",
    },
    {
      num: "04",
      title: "Hire Best Candidate",
      desc: "Make an offer and grow your team.",
    },
  ];

  return (
    <section className="py-20 bg-gray-50">
      <div className="max-w-6xl mx-auto px-6">
        <div className="text-center mb-14">
          <h2 className="text-4xl font-bold">
            Hiring <span className="text-employer">Process</span>
          </h2>
          <p className="text-gray-600 mt-3">A simple 4-step workflow</p>
        </div>

        <div className="grid md:grid-cols-4 gap-6">
          {steps.map((s, i) => (
            <div
              key={i}
              className="bg-white p-6 rounded-2xl shadow text-center hover:shadow-lg transition group border border-transparent hover:border-employer/20"
            >
              <div className="w-14 h-14 mx-auto mb-4 rounded-full bg-employer text-white flex items-center justify-center text-xl font-bold group-hover:scale-110 transition-transform">
                {s.num}
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">{s.title}</h3>
              <p className="text-gray-500 text-sm">{s.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* =========================================================
   TOP COMPANIES
========================================================= */

function TopCompaniesSection({ isEmployer, companies }) {
  // Only display selected top companies (e.g. first 6 or filtered by some criteria)
  const topCompanies = (companies || []).slice(0, 6);

  const accent = isEmployer ? "text-employer" : "text-brand";
  const badge = isEmployer
    ? "bg-employer/5 text-employer border-employer/10"
    : "bg-brand/5 text-brand border-brand/10";

  if (!topCompanies.length) return null;

  return (
    <section className="py-20 bg-gray-50">
      <div className="max-w-6xl mx-auto px-6 text-center">
        <h2 className="text-4xl font-bold mb-12">
          Top Hiring <span className={accent}>Companies</span>
        </h2>

        <div className="grid grid-cols-2 md:grid-cols-6 gap-6">
          {topCompanies.map((c, i) => (
            <Link
              key={c._id || i}
              to={c._id ? `/company-profile/${c.owner?._id || c.owner}` : "#"}
              className={`bg-white p-6 rounded-xl shadow font-semibold border ${badge} hover:scale-105 transition-transform flex flex-col items-center gap-3`}
            >
              <div className="w-12 h-12 bg-gray-50 rounded-lg flex items-center justify-center text-brand text-xl font-black shadow-inner">
                {c.logo ? (
                  <img
                    src={
                      c.logo.startsWith("http")
                        ? c.logo
                        : `http://localhost:5000${c.logo}`
                    }
                    className="w-full h-full object-cover rounded-lg"
                    alt="logo"
                  />
                ) : (
                  c.name?.charAt(0)
                )}
              </div>
              <span className="text-sm truncate w-full">{c.name}</span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

/* =========================================================
   CAREER TIPS  (jobseeker)
========================================================= */

function CareerTipsSection() {
  const tips = [
    "Keep your resume updated",
    "Apply early for best chances",
    "Prepare for interviews",
    "Build strong LinkedIn profile",
  ];

  return (
    <section className="py-20 bg-white">
      <div className="max-w-6xl mx-auto px-6">
        <h2 className="text-4xl font-bold text-center mb-12">
          Career <span className="text-brand">Tips</span>
        </h2>

        <div className="grid md:grid-cols-4 gap-6">
          {tips.map((tip, i) => (
            <div
              key={i}
              className="p-6 bg-gray-50 rounded-xl shadow text-center border border-transparent hover:border-brand/20 hover:shadow-lg transition"
            >
              <div className="text-3xl mb-3">💡</div>
              <p className="text-gray-700 font-medium">{tip}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* =========================================================
   RECOMMENDED JOBS  (jobseeker)
========================================================= */

function RecommendedJobs({ jobs }) {
  const user = JSON.parse(localStorage.getItem("user") || "null");
  const userSkills = user?.skills || [];

  // Filter and sort jobs based on skills match
  let matchedJobs = [...(jobs || [])];
  if (userSkills.length > 0) {
    matchedJobs = matchedJobs.filter((job) => {
      const jobSkills = job.skills || [];
      return jobSkills.some((js) =>
        userSkills.some(
          (us) => us.toLowerCase().trim() === js.toLowerCase().trim(),
        ),
      );
    });

    matchedJobs.sort((a, b) => {
      const aCount = (a.skills || []).filter((s) =>
        userSkills.some(
          (us) => us.toLowerCase().trim() === s.toLowerCase().trim(),
        ),
      ).length;
      const bCount = (b.skills || []).filter((s) =>
        userSkills.some(
          (us) => us.toLowerCase().trim() === s.toLowerCase().trim(),
        ),
      ).length;
      return bCount - aCount;
    });
  }

  // If no matches found, fallback to latest jobs
  if (matchedJobs.length === 0) {
    matchedJobs = jobs || [];
  }

  return (
    <section className="py-20 bg-gray-50">
      <div className="max-w-6xl mx-auto px-6">
        <h2 className="text-4xl font-bold text-center mb-12">
          Recommended <span className="text-brand">For You</span>
        </h2>

        <div className="grid md:grid-cols-3 gap-6">
          {matchedJobs.slice(0, 3).map((job) => (
            <div
              key={job._id}
              className="bg-white p-6 rounded-xl shadow hover:shadow-lg transition group border border-transparent hover:border-brand/20"
            >
              <h3 className="font-semibold text-gray-900 group-hover:text-brand transition-colors">
                {job.title}
              </h3>
              <p className="text-sm text-gray-500 mt-1">📍 {job.location}</p>
              <Link
                to={`/jobs/${job._id}`}
                className="block mt-4 text-center py-2 bg-brand/5 text-brand rounded-lg font-semibold hover:bg-brand hover:text-white transition"
              >
                View Job →
              </Link>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* =========================================================
   RECENT POSTED JOBS  (employer)
========================================================= */

function RecentPostedJobs({ jobs }) {
  return (
    <section className="py-20 bg-white">
      <div className="max-w-6xl mx-auto px-6">
        <h2 className="text-4xl font-bold mb-12 text-center">
          Your <span className="text-employer">Recent Posts</span>
        </h2>

        {!jobs?.length ? (
          <div className="text-center py-16 text-gray-400">
            <p className="text-5xl mb-4">📭</p>
            <p className="text-lg font-medium">
              No jobs posted yet. Start hiring today!
            </p>
            <Link
              to="/post-job"
              className="inline-block mt-6 px-8 py-3 bg-employer text-white rounded-xl font-bold hover:bg-employer-dark transition"
            >
              Post a Job →
            </Link>
          </div>
        ) : (
          <div className="grid md:grid-cols-3 gap-6">
            {jobs?.slice(0, 3).map((job) => (
              <div
                key={job._id}
                className="bg-gray-50 p-6 rounded-xl shadow border border-transparent hover:border-employer/20 hover:shadow-lg transition group"
              >
                <h3 className="font-semibold text-gray-900 group-hover:text-employer transition-colors">
                  {job.title}
                </h3>
                <p className="text-sm text-gray-500 mt-2">📍 {job.location}</p>
                <Link
                  to={`/jobs/${job._id}`}
                  className="block mt-4 text-center py-2 bg-employer/5 text-employer rounded-lg font-semibold hover:bg-employer hover:text-white transition"
                >
                  Manage →
                </Link>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

/* =========================================================
   CTA  (role-aware)
========================================================= */

function CTASection() {
  const token = localStorage.getItem("token");
  const user = JSON.parse(localStorage.getItem("user") || "null");
  const isEmployer = user?.role === "employer";

  const target = token ? (isEmployer ? "/post-job" : "/jobs") : "/auth";

  const bgClass = isEmployer ? "bg-employer" : "bg-brand";
  const textClass = isEmployer ? "text-employer" : "text-brand";
  const shadowCls = isEmployer ? "shadow-employer/20" : "shadow-brand/20";

  const headline = isEmployer
    ? "Start Hiring Top Talent Today"
    : "Ready To Take The Next Step?";

  const subtext = isEmployer
    ? "Post your first job and reach thousands of qualified candidates right now."
    : token
      ? "Continue your journey with CareerHub and manage your activities directly from your dashboard."
      : "Join thousands of professionals and top companies today. Your next big opportunity is just a click away.";

  const btnLabel = isEmployer ? "Post a Job Now" : "Get Started Now";

  return (
    <section className="py-24 px-6">
      <div className="max-w-6xl mx-auto">
        <div
          className={`${bgClass} text-white rounded-[2rem] p-12 md:p-20 text-center shadow-2xl ${shadowCls} relative overflow-hidden`}
        >
          <div className="relative z-10">
            <h2 className="text-4xl md:text-5xl font-extrabold mb-6 leading-tight text-white">
              {headline}
            </h2>
            <p className="mb-10 text-white/80 text-lg max-w-xl mx-auto">
              {subtext}
            </p>
            <Link
              to={target}
              className={`inline-block px-10 py-5 bg-white ${textClass} rounded-2xl font-bold shadow-xl hover:scale-105 transition-transform`}
            >
              {btnLabel}
            </Link>
          </div>
          {/* Decorative shapes */}
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full translate-x-1/2 -translate-y-1/2 blur-2xl" />
          <div className="absolute bottom-0 left-0 w-48 h-48 bg-black/5 rounded-full -translate-x-1/2 translate-y-1/2 blur-2xl" />
        </div>
      </div>
    </section>
  );
}
