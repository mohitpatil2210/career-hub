import React, { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import LoginForm from "../components/LoginForm";
import RegisterForm from "../components/RegisterForm";
import { MoveLeft, Briefcase, Zap, ShieldCheck, Users } from "lucide-react";
import { toast } from "react-toastify";

export default function Auth() {
  const [mode, setMode] = useState("login");
  const location = useLocation();

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const reason = params.get("reason");

    if (reason === "blocked") {
      toast.error(
        "Your account has been blocked. Please contact the administrator.",
      );
    } else if (reason === "session_expired") {
      toast.info("Your session has expired. Please log in again.");
    }
  }, [location.search]);

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-[#F8FAFC]">
      {/* LEFT SIDE - BRANDING */}
      <div className="hidden lg:flex lg:w-1/2 bg-gray-900 text-white flex-col justify-between p-16 relative overflow-hidden">
        {/* Background Decorations */}
        <div className="absolute top-0 right-0 w-full h-full opacity-10 pointer-events-none">
          <div className="absolute top-[-10%] right-[-10%] w-96 h-96 bg-brand rounded-full blur-[120px]"></div>
          <div className="absolute bottom-[-10%] left-[-10%] w-96 h-96 bg-brand rounded-full blur-[120px]"></div>
        </div>

        <div className="relative z-10">
          <Link
            to="/"
            className="inline-flex items-center gap-2 group mb-20 text-gray-400 hover:text-white transition-colors"
          >
            <MoveLeft
              size={20}
              className="group-hover:-translate-x-2 transition-transform"
            />
            <span className="font-bold">Back to Home</span>
          </Link>

          <div className="max-w-md">
            <div className="w-16 h-16 bg-brand rounded-2xl flex items-center justify-center mb-8 shadow-xl shadow-brand/20">
              <Briefcase className="text-white" size={32} />
            </div>

            <h1 className="text-6xl font-black mb-6 tracking-tight leading-none">
              Build your <br />
              <span className="text-brand">Future</span> here.
            </h1>

            <p className="text-xl text-gray-400 leading-relaxed mb-12">
              CareerHub is the industry's most trusted platform for connecting
              ambitious professionals with world-class companies.
            </p>

            <div className="grid gap-6">
              <FeatureItem
                icon={<Zap size={20} />}
                text="Priority job match technology"
              />
              <FeatureItem
                icon={<ShieldCheck size={20} />}
                text="Verified companies & talent"
              />
              <FeatureItem
                icon={<Users size={20} />}
                text="Direct communication channel"
              />
            </div>
          </div>
        </div>

        <div className="relative z-10 pt-10 border-t border-white/10">
          <p className="text-sm text-gray-500">
            © 2024 CareerHub Inc. All rights reserved.
          </p>
        </div>
      </div>

      {/* RIGHT SIDE - AUTH FORM */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 lg:p-24">
        <div className="w-full max-w-lg">
          {/* MOBILE HEADER */}
          <div className="lg:hidden text-center mb-10">
            <Link to="/" className="inline-flex items-center gap-3 mb-8">
              <div className="w-12 h-12 bg-brand text-white font-bold rounded-2xl flex items-center justify-center shadow-lg shadow-brand/20">
                CH
              </div>
              <span className="text-3xl font-black text-gray-900 tracking-tight">
                Career<span className="text-brand">Hub</span>
              </span>
            </Link>
          </div>

          <div className="mb-10 text-center lg:text-left">
            <h2 className="text-4xl font-black text-gray-900 mb-3 tracking-tight">
              {mode === "login" ? "Welcome Back" : "Create Account"}
            </h2>
            <p className="text-gray-500 font-medium text-lg">
              {mode === "login"
                ? "Sign in to access your professional dashboard"
                : "Join the most powerful talent network today"}
            </p>
          </div>

          {/* TABS */}
          <div className="flex gap-2 p-1.5 bg-gray-100 rounded-[1.25rem] mb-10 border border-gray-200 shadow-inner">
            <button
              className={`flex-1 py-4 px-6 rounded-2xl font-black text-sm transition-all duration-300 ${
                mode === "login"
                  ? "bg-white text-gray-900 shadow-lg"
                  : "text-gray-500 hover:text-gray-900"
              }`}
              onClick={() => setMode("login")}
            >
              LOGIN
            </button>

            <button
              className={`flex-1 py-4 px-6 rounded-2xl font-black text-sm transition-all duration-300 ${
                mode === "register"
                  ? "bg-white text-gray-900 shadow-lg"
                  : "text-gray-500 hover:text-gray-900"
              }`}
              onClick={() => setMode("register")}
            >
              REGISTER
            </button>
          </div>

          {/* FORM CARD */}
          <div className="bg-white border border-gray-100 rounded-[2.5rem] p-10 lg:p-12 shadow-2xl shadow-gray-200/50">
            {mode === "login" ? (
              <LoginForm setMode={setMode} />
            ) : (
              <RegisterForm setMode={setMode} />
            )}
          </div>

          {/* FOOTER */}
          <div className="mt-10 text-center">
            <p className="text-gray-500 font-medium">
              {mode === "login"
                ? "Don't have an account yet?"
                : "Already a member of CareerHub?"}
              <button
                onClick={() => setMode(mode === "login" ? "register" : "login")}
                className="ml-2 text-brand font-black hover:underline underline-offset-4"
              >
                {mode === "login" ? "Sign Up Now" : "Login to Account"}
              </button>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

function FeatureItem({ icon, text }) {
  return (
    <div className="flex items-center gap-4 text-gray-300">
      <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center text-brand border border-white/5">
        {icon}
      </div>
      <span className="font-bold text-gray-300">{text}</span>
    </div>
  );
}
