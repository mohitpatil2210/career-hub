import React, { useState, useEffect } from "react";
import { Mail, Phone, MapPin, Send, Loader2 } from "lucide-react";
import { Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import * as yup from "yup";
import { yupResolver } from "@hookform/resolvers/yup";
import { toast } from "react-toastify";
import { submitContactForm } from "../services/contact.service";

const schema = yup.object().shape({
  name: yup
    .string()
    .required("Full Name is required")
    .min(3, "Name must be at least 3 characters"),
  email: yup
    .string()
    .email("Invalid email format")
    .required("Email is required"),
  subject: yup
    .string()
    .required("Subject is required")
    .min(5, "Subject must be at least 5 characters"),
  message: yup
    .string()
    .required("Message is required")
    .min(10, "Message must be at least 10 characters"),
});

export default function Contact() {
  const [loading, setLoading] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(!!localStorage.getItem("token"));
  const [isEmployer, setIsEmployer] = useState(false);

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem("user") || "null");
    setIsEmployer(user?.role === "employer");
  }, []);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(schema),
  });

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      const res = await submitContactForm(data);
      toast.success(res.data.msg || "Message sent successfully!");
      reset();
    } catch (err) {
      toast.error(err.response?.data?.msg || "Failed to send message");
    } finally {
      setLoading(false);
    }
  };

  /* ── theme helpers ── */
  const accent = isEmployer ? "text-employer" : "text-brand";
  const accentBg = isEmployer ? "bg-employer" : "bg-brand";
  const accentLight = isEmployer
    ? "bg-employer/10 text-employer"
    : "bg-brand/10 text-brand";
  const heroGrad = isEmployer
    ? "from-employer/5 via-white to-employer/10"
    : "from-brand/5 via-white to-brand/10";
  const ctaBg = isEmployer ? "bg-employer" : "bg-brand";
  const ctaTextBtn = isEmployer ? "text-employer" : "text-brand";
  const focusRing = isEmployer
    ? "border-gray-200 focus:ring-2 focus:ring-employer/30 focus:border-employer"
    : "border-gray-200 focus:ring-2 focus:ring-brand/30 focus:border-brand";
  const errorRing = "border-red-500 ring-1 ring-red-500";
  const btnDisabled = isEmployer
    ? "disabled:bg-employer/50"
    : "disabled:bg-brand/50";

  return (
    <div className="bg-white min-h-screen">
      {/* ================= HERO ================= */}
      <section className={`pt-20 pb-32 bg-gradient-to-br ${heroGrad}`}>
        <div className="container mx-auto px-6 text-center">
          <h1 className="text-5xl md:text-6xl font-bold text-gray-900">
            Contact <span className={accent}>Support</span>
          </h1>
          <p className="text-gray-600 mt-6 text-lg max-w-2xl mx-auto">
            {isEmployer
              ? "Need help with your job posts or account? Our recruiter support team is available 24/7."
              : "Have questions or feedback? Our team is available 24/7 to assist you."}
          </p>
        </div>
      </section>

      {/* ================= CONTACT CARDS + FORM ================= */}
      <section className="container mx-auto px-6 -mt-20 relative z-10 mb-20">
        <div className="grid md:grid-cols-2 gap-10">
          {/* LEFT CONTACT INFO */}
          <div className="space-y-6">
            <ContactCard
              icon={<Mail className="w-6 h-6" />}
              title="Email Support"
              detail="support@careerhub.com"
              accentLight={accentLight}
            />
            <ContactCard
              icon={<Phone className="w-6 h-6" />}
              title="Phone Support"
              detail="+91 9876543210"
              accentLight={accentLight}
            />
            <ContactCard
              icon={<MapPin className="w-6 h-6" />}
              title="Office Location"
              detail="Mumbai, India"
              accentLight={accentLight}
            />

            {/* Extra info card for employer */}
            {isEmployer && (
              <div className="bg-employer/5 border border-employer/20 p-6 rounded-2xl">
                <p className="font-semibold text-employer mb-1">
                  Recruiter Priority Line
                </p>
                <p className="text-gray-600 text-sm">
                  Employers get dedicated priority support. Mention your company
                  name when reaching out.
                </p>
              </div>
            )}
          </div>

          {/* RIGHT FORM */}
          <div className="bg-white p-10 rounded-2xl shadow-xl border border-gray-100">
            <h2 className="text-2xl font-bold mb-6 text-gray-900">
              {isEmployer ? "Recruiter Enquiry" : "Send Message"}
            </h2>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
              <div>
                <input
                  type="text"
                  placeholder="Full Name"
                  {...register("name")}
                  className={`w-full p-4 border rounded-xl outline-none transition-all ${errors.name ? errorRing : focusRing}`}
                />
                {errors.name && (
                  <p className="text-red-500 text-xs mt-1 ml-1">
                    {errors.name.message}
                  </p>
                )}
              </div>

              <div>
                <input
                  type="email"
                  placeholder="Email Address"
                  {...register("email")}
                  className={`w-full p-4 border rounded-xl outline-none transition-all ${errors.email ? errorRing : focusRing}`}
                />
                {errors.email && (
                  <p className="text-red-500 text-xs mt-1 ml-1">
                    {errors.email.message}
                  </p>
                )}
              </div>

              <div>
                <input
                  type="text"
                  placeholder={isEmployer ? "Company / Subject" : "Subject"}
                  {...register("subject")}
                  className={`w-full p-4 border rounded-xl outline-none transition-all ${errors.subject ? errorRing : focusRing}`}
                />
                {errors.subject && (
                  <p className="text-red-500 text-xs mt-1 ml-1">
                    {errors.subject.message}
                  </p>
                )}
              </div>

              <div>
                <textarea
                  rows="4"
                  placeholder={
                    isEmployer
                      ? "Describe your hiring query..."
                      : "Your message..."
                  }
                  {...register("message")}
                  className={`w-full p-4 border rounded-xl outline-none transition-all ${errors.message ? errorRing : focusRing}`}
                />
                {errors.message && (
                  <p className="text-red-500 text-xs mt-1 ml-1">
                    {errors.message.message}
                  </p>
                )}
              </div>

              <button
                disabled={loading}
                className={`w-full ${accentBg} text-white p-4 rounded-xl font-semibold flex justify-center items-center gap-2 hover:opacity-90 transition ${btnDisabled}`}
              >
                {loading ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <Send className="w-5 h-5" />
                )}
                {loading ? "Sending..." : "Send Message"}
              </button>
            </form>
          </div>
        </div>
      </section>

      {/* ================= FAQ ================= */}
      <section className="py-20 bg-gray-50">
        <div className="container mx-auto px-6 max-w-4xl">
          <h2 className="text-4xl font-bold text-center mb-14 text-gray-900">
            Frequently Asked <span className={accent}>Questions</span>
          </h2>

          <div className="grid gap-6">
            {isEmployer ? (
              <>
                <FaqCard
                  q="How do I post a job?"
                  a="Register as an employer, create your company profile, and use the 'Post Job' button in your dashboard to publish listings instantly."
                  accentBorder={
                    isEmployer ? "border-employer/30" : "border-brand/30"
                  }
                />
                <FaqCard
                  q="How can I review applicants?"
                  a="All applications appear in your Employer Dashboard under 'Applications'. You can shortlist, reject or contact candidates directly."
                  accentBorder={
                    isEmployer ? "border-employer/30" : "border-brand/30"
                  }
                />
                <FaqCard
                  q="Is there a limit on job posts?"
                  a="Currently there is no cap on job listings. Post as many roles as you need to build your team."
                  accentBorder={
                    isEmployer ? "border-employer/30" : "border-brand/30"
                  }
                />
              </>
            ) : (
              <>
                <FaqCard
                  q="How do I apply for jobs?"
                  a="Once you create an account as a jobseeker, you can upload your resume and apply to any job with a single click."
                  accentBorder="border-brand/30"
                />
                <FaqCard
                  q="How can employers post jobs?"
                  a="Employers need to register and create a company profile. After that, they can post unlimited job listings."
                  accentBorder="border-brand/30"
                />
                <FaqCard
                  q="How long does application approval take?"
                  a="Job posts are typically reviewed within 24 hours. Candidate status is updated directly by the employers."
                  accentBorder="border-brand/30"
                />
              </>
            )}
          </div>
        </div>
      </section>

      {/* ================= CTA ================= */}
      <section className="py-20 px-6">
        <div
          className={`container mx-auto ${ctaBg} text-white rounded-3xl p-16 text-center shadow-2xl`}
        >
          <h2 className="text-4xl font-bold mb-4">
            {isEmployer ? "Ready to Start Hiring?" : "Need More Help?"}
          </h2>

          <p className="text-white/90 text-lg mb-8 max-w-2xl mx-auto">
            {isEmployer
              ? "Post your first job and connect with thousands of top candidates today."
              : "Check our help center or explore the latest job opportunities."}
          </p>

          <div className="flex flex-wrap justify-center gap-4">
            <Link
              to={isEmployer ? "/post-job" : "/jobs"}
              className={`px-8 py-3 bg-white ${ctaTextBtn} rounded-xl font-semibold hover:bg-gray-100 transition-all`}
            >
              {isEmployer ? "Post a Job" : "Browse Jobs"}
            </Link>

            {!isLoggedIn ? (
              <Link
                to="/auth"
                className="px-8 py-3 border-2 border-white text-white rounded-xl font-semibold hover:bg-white/10 transition-all"
              >
                Create Account
              </Link>
            ) : (
              <Link
                to="/about"
                className="px-8 py-3 border-2 border-white text-white rounded-xl font-semibold hover:bg-white/10 transition-all"
              >
                Learn More
              </Link>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}

/* ================= COMPONENTS ================= */

function ContactCard({ icon, title, detail, accentLight }) {
  return (
    <div className="bg-white p-6 rounded-2xl shadow-lg border border-gray-100 flex gap-4 hover:shadow-xl transition">
      <div className={`p-3 rounded-xl ${accentLight}`}>{icon}</div>
      <div>
        <p className="font-semibold">{title}</p>
        <p className="text-gray-600">{detail}</p>
      </div>
    </div>
  );
}

function FaqCard({ q, a, accentBorder }) {
  return (
    <div
      className={`bg-white p-6 rounded-2xl shadow-lg border-l-4 ${accentBorder} border border-gray-100`}
    >
      <h4 className="font-semibold text-gray-900">{q}</h4>
      <p className="text-gray-600 mt-2">{a}</p>
    </div>
  );
}
