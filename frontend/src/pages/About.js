import React, { useEffect, useState } from "react";
import { Users, Target, Zap, Briefcase, BarChart2, Shield } from "lucide-react";
import { Link } from "react-router-dom";

export default function About() {
  const [isEmployer, setIsEmployer] = useState(false);

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem("user") || "null");
    setIsEmployer(user?.role === "employer");
  }, []);

  /* ── theme helpers ── */
  const accent = isEmployer ? "text-employer" : "text-brand";
  const accentGrad = isEmployer
    ? "from-employer to-employer-dark"
    : "from-brand to-brand-dark";
  const heroGrad = isEmployer
    ? "from-employer/5 via-white to-employer-light/30"
    : "from-brand/5 via-white to-brand/10";
  const blobColor = isEmployer ? "bg-employer/5" : "bg-brand/5";
  const blobColor2 = isEmployer ? "bg-employer/10" : "bg-brand/10";
  const statColor = isEmployer ? "text-employer" : "text-brand";
  const featureLight = isEmployer
    ? "bg-employer/10 text-employer"
    : "bg-brand/10 text-brand";
  const timelineDot = isEmployer ? "text-employer" : "text-brand";
  const ctaBg = isEmployer
    ? "from-employer to-employer/80"
    : "from-brand to-brand/80";
  const ctaTextBtn = isEmployer ? "text-employer" : "text-brand";

  /* ── stats ── */
  const stats = isEmployer
    ? [
        { number: "75K+", label: "Active Employers" },
        { number: "250K+", label: "Jobs Posted" },
        { number: "5M+", label: "Candidate Pool" },
        { number: "150+", label: "Cities Covered" },
      ]
    : [
        { number: "5M+", label: "Registered Talent" },
        { number: "250K+", label: "Active Jobs" },
        { number: "75K+", label: "Top Employers" },
        { number: "150+", label: "Cities Covered" },
      ];

  /* ── features ── */
  const features = isEmployer
    ? [
        {
          icon: <Briefcase className="w-8 h-8" />,
          title: "Effortless Posting",
          desc: "Publish job listings in minutes and reach thousands of qualified candidates instantly.",
        },
        {
          icon: <BarChart2 className="w-8 h-8" />,
          title: "Hiring Analytics",
          desc: "Track applications, shortlists and conversions with real-time recruiting dashboards.",
        },
        {
          icon: <Shield className="w-8 h-8" />,
          title: "Verified Candidates",
          desc: "Every applicant profile is verified, so you only deal with genuine talent.",
        },
      ]
    : [
        {
          icon: <Target className="w-8 h-8" />,
          title: "Smart Matching",
          desc: "AI powered job recommendations tailored to your profile.",
        },
        {
          icon: <Zap className="w-8 h-8" />,
          title: "Powerful Tools",
          desc: "Post jobs, manage candidates and track hiring easily.",
        },
        {
          icon: <Users className="w-8 h-8" />,
          title: "Global Community",
          desc: "Millions of professionals and companies trust our platform.",
        },
      ];

  return (
    <div className="bg-white min-h-screen">
      {/* ================= HERO ================= */}
      <section
        className={`relative pt-24 pb-36 bg-gradient-to-br ${heroGrad} overflow-hidden`}
      >
        <div className="container mx-auto px-6 text-center relative z-10">
          <h1 className="text-5xl md:text-7xl font-bold tracking-tight text-gray-900">
            {isEmployer ? "Hire Smarter" : "About"}{" "}
            <span
              className={`bg-gradient-to-r ${accentGrad} bg-clip-text text-transparent`}
            >
              CareerHub
            </span>
          </h1>

          <p className="text-gray-600 mt-8 text-xl max-w-3xl mx-auto leading-relaxed">
            {isEmployer
              ? "CareerHub gives companies the tools to attract, evaluate and hire the best talent — faster than ever before."
              : "We're on a mission to empower every professional to find their perfect career path and every company to find their ideal talent."}
          </p>

          {isEmployer && (
            <div className="mt-10 flex justify-center gap-4">
              <Link
                to="/post-job"
                className="px-8 py-4 bg-employer text-white rounded-2xl font-bold shadow-xl hover:bg-employer-dark transition"
              >
                Post a Job →
              </Link>
              <Link
                to="/contact"
                className="px-8 py-4 border-2 border-employer/30 text-employer rounded-2xl font-bold hover:border-employer transition"
              >
                Talk to Sales
              </Link>
            </div>
          )}
        </div>

        {/* Abstract blobs */}
        <div
          className={`absolute top-0 left-0 w-64 h-64 ${blobColor} rounded-full -translate-x-1/2 -translate-y-1/2 blur-3xl`}
        />
        <div
          className={`absolute bottom-0 right-0 w-96 h-96 ${blobColor2} rounded-full translate-x-1/3 translate-y-1/3 blur-3xl`}
        />
      </section>

      {/* ================= STATS ================= */}
      <section className="container mx-auto px-6 -mt-16 relative z-10 mb-20">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {stats.map((stat, i) => (
            <div
              key={i}
              className={`p-6 bg-white rounded-2xl shadow-lg text-center border-b-4 ${
                isEmployer ? "border-employer" : "border-brand"
              }`}
            >
              <div className={`text-3xl font-bold ${statColor}`}>
                {stat.number}
              </div>
              <p className="text-gray-600 text-sm mt-2">{stat.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ================= MISSION ================= */}
      <section className="py-20">
        <div className="container mx-auto px-6 max-w-4xl text-center">
          <h2 className="text-4xl font-bold text-gray-900 mb-6">
            Our <span className={accent}>Mission</span>
          </h2>

          <p className="text-gray-600 text-lg leading-relaxed">
            {isEmployer
              ? "We help companies of all sizes build exceptional teams by connecting them with a diverse, verified pool of talent using smart matching technology and modern recruitment tools."
              : "We help professionals find meaningful careers and help companies build strong teams using smart matching technology and modern hiring tools."}
          </p>
        </div>
      </section>

      {/* ================= FEATURES ================= */}
      <section className="py-20 bg-gray-50">
        <div className="container mx-auto px-6">
          <h2 className="text-4xl font-bold text-center text-gray-900 mb-16">
            Why Choose{" "}
            <span className={accent}>
              {isEmployer ? "Us to Hire" : "CareerHub"}
            </span>
          </h2>

          <div className="grid md:grid-cols-3 gap-8">
            {features.map((item, i) => (
              <div
                key={i}
                className={`p-8 bg-white rounded-2xl shadow-lg hover:shadow-xl transition text-center border-t-4 ${
                  isEmployer ? "border-employer" : "border-brand"
                }`}
              >
                <div
                  className={`inline-flex p-4 rounded-xl ${featureLight} mb-4`}
                >
                  {item.icon}
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-3">
                  {item.title}
                </h3>
                <p className="text-gray-600">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ================= TIMELINE ================= */}
      <section className="py-20">
        <div className="container mx-auto px-6 max-w-4xl">
          <h2 className="text-4xl font-bold text-center mb-16">
            Our <span className={accent}>Journey</span>
          </h2>

          <div className="space-y-6">
            {[
              {
                year: "2022",
                text: "Company founded with vision to change hiring.",
              },
              {
                year: "2023",
                text: "Reached 500K+ users and 10K+ employers worldwide.",
              },
              {
                year: "2024",
                text: "Launched AI powered job matching and recruiter tools.",
              },
              {
                year: "2025",
                text: "Expanded globally across 120+ countries.",
              },
            ].map((item, i) => (
              <div
                key={i}
                className="p-6 bg-white rounded-2xl shadow-lg flex gap-6 hover:shadow-xl transition"
              >
                <div
                  className={`font-bold text-xl w-24 shrink-0 ${timelineDot}`}
                >
                  {item.year}
                </div>
                <p className="text-gray-600">{item.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ================= CTA ================= */}
      <section className="py-20 px-6">
        <div
          className={`container mx-auto bg-gradient-to-r ${ctaBg} rounded-3xl p-16 text-center shadow-2xl`}
        >
          <h2 className="text-4xl font-bold text-white mb-4">
            {isEmployer
              ? "Ready to Find Your Next Great Hire?"
              : "Ready to Grow Your Career?"}
          </h2>

          <p className="text-white/90 text-lg mb-8 max-w-2xl mx-auto">
            {isEmployer
              ? "Join thousands of companies already hiring on CareerHub."
              : "Join millions of professionals and find your next opportunity today."}
          </p>

          <div className="flex justify-center gap-4 flex-wrap">
            <Link
              to={isEmployer ? "/post-job" : "/auth"}
              className={`px-8 py-3 bg-white ${ctaTextBtn} rounded-xl font-semibold hover:bg-gray-100 transition`}
            >
              {isEmployer ? "Post a Job" : "Get Started"}
            </Link>

            <Link
              to={isEmployer ? "/employer" : "/jobs"}
              className="px-8 py-3 border-2 border-white text-white rounded-xl font-semibold hover:bg-white/10 transition"
            >
              {isEmployer ? "Go to Dashboard" : "Explore Jobs"}
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
