import React from "react";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { toast } from "react-toastify";
import { registerUser } from "../services/auth.service";

/* ================= VALIDATION SCHEMA ================= */

const schema = yup.object({
  name: yup
    .string()
    .required("Full name is required")
    .matches(/^[A-Za-z ]+$/, "Name must contain only alphabets"),

  email: yup.string().email("Enter valid email").required("Email is required"),

  password: yup
    .string()
    .min(8, "Password must be at least 8 characters")
    .required("Password is required"),

  mobile: yup
    .string()
    .matches(/^[0-9]{10}$/, "Mobile number must be exactly 10 digits")
    .required("Mobile number is required"),

  role: yup.string().required(),
});

export default function RegisterForm({ setMode }) {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
  } = useForm({
    resolver: yupResolver(schema),
    defaultValues: {
      role: "jobseeker",
    },
  });

  /* ================= SUBMIT ================= */

  async function onSubmit(form) {
    try {
      await registerUser(form);
      toast.success("Registered successfully 🎉");
      reset();
      setMode("login");
    } catch (err) {
      toast.error(err.response?.data?.msg || "Registration failed");
    }
  }
  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      {/* NAME */}
      <Input
        label="Full Name"
        placeholder="Enter your full name"
        error={errors.name?.message}
        {...register("name")}
        onInput={(e) => {
          e.target.value = e.target.value.replace(/[^A-Za-z ]/g, "");
        }}
      />

      {/* EMAIL */}
      <Input
        label="Email Address"
        placeholder="example@mail.com"
        error={errors.email?.message}
        {...register("email")}
      />

      {/* PASSWORD */}
      <Input
        label="Password"
        type="password"
        placeholder="••••••••"
        error={errors.password?.message}
        {...register("password")}
      />

      {/* MOBILE */}
      <div>
        <label className="block text-sm font-bold text-gray-700 mb-1.5">
          Mobile Number
        </label>

        <div className="flex">
          <span className="px-4 py-3 border border-gray-200 border-r-0 rounded-l-xl bg-gray-50 text-gray-500 font-bold">
            +91
          </span>

          <input
            inputMode="numeric"
            pattern="[0-9]*"
            placeholder="0000000000"
            className="w-full border border-gray-200 rounded-r-xl px-4 py-3 focus:ring-2 focus:ring-brand/40 outline-none transition-all font-medium"
            {...register("mobile")}
            onInput={(e) => {
              e.target.value = e.target.value.replace(/[^0-9]/g, "");
            }}
            maxLength={10}
          />
        </div>

        {errors.mobile && (
          <p className="text-red-500 text-xs mt-1 font-medium">
            {errors.mobile.message}
          </p>
        )}
      </div>

      {/* ROLE */}
      <div>
        <label className="block text-sm font-bold text-gray-700 mb-1.5">
          Register As
        </label>

        <select
          className="w-full border border-gray-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-brand/40 outline-none transition-all font-medium bg-white appearance-none cursor-pointer"
          {...register("role")}
        >
          <option value="jobseeker">Job Seeker (Finding Jobs)</option>
          <option value="employer">Employer (Hiring Talent)</option>
        </select>
      </div>

      {/* SUBMIT */}
      <button
        disabled={isSubmitting}
        className="w-full py-4 bg-gray-900 text-white rounded-xl font-bold text-lg hover:bg-brand transition-all shadow-lg active:scale-[0.98] disabled:opacity-60 disabled:cursor-not-allowed mt-4"
      >
        {isSubmitting ? "Creating Account..." : "Create Account"}
      </button>
    </form>
  );
}

/* ================= INPUT COMPONENT ================= */

const Input = React.forwardRef(
  ({ label, type = "text", error, ...props }, ref) => (
    <div>
      <label className="block text-sm font-bold text-gray-700 mb-1.5">
        {label}
      </label>

      <input
        ref={ref}
        type={type}
        className={`w-full border rounded-xl px-4 py-3 outline-none transition-all font-medium
          ${error ? "border-red-400 bg-red-50/30" : "border-gray-200 focus:ring-2 focus:ring-brand/40 focus:border-brand/40"}
        `}
        {...props}
      />

      {error && (
        <p className="text-red-500 text-xs mt-1 font-medium">{error}</p>
      )}
    </div>
  ),
);
