import React from "react";
import { useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { toast } from "react-toastify";
import { loginUser } from "../services/auth.service";

const schema = yup.object({
  email: yup.string().email("Enter valid email").required("Email is required"),
  password: yup.string().required("Password is required"),
});

export default function LoginForm() {
  const navigate = useNavigate();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: yupResolver(schema),
  });

  async function onSubmit(form) {
    try {
      const { data } = await loginUser(form);

      if (data.token && data.user) {
        localStorage.setItem("token", data.token);
        localStorage.setItem("user", JSON.stringify(data.user));
        window.dispatchEvent(new Event("auth-changed"));

        const role = data.user.role;
        if (role === "admin") navigate("/admin");
        else if (role === "employer") navigate("/employer");
        else navigate("/");

        toast.success("Welcome back! 👋");
      }
    } catch (err) {
      toast.error(err.response?.data?.msg || "Login failed");
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <h2 className="text-2xl font-black text-gray-900 mb-2">
        Welcome Back 👋
      </h2>
      <p className="text-gray-500 font-medium mb-8">
        Login to your professional portal.
      </p>

      {/* EMAIL */}
      <Input
        label="Email Address"
        placeholder="example@mail.com"
        error={errors.email?.message}
        {...register("email")}
      />

      {/* PASSWORD */}
      <div>
        <div className="flex justify-between items-center mb-1.5">
          <label className="text-sm font-bold text-gray-700">Password</label>
          <button
            type="button"
            onClick={() => navigate("/forgot-password")}
            className="text-[10px] font-black text-brand uppercase tracking-widest hover:underline"
          >
            Forgot?
          </button>
        </div>
        <input
          type="password"
          placeholder="••••••••"
          className={`w-full border rounded-xl px-4 py-3 outline-none transition-all font-medium
            ${errors.password ? "border-red-400 bg-red-50/30" : "border-gray-200 focus:ring-2 focus:ring-brand/40"}
          `}
          {...register("password")}
        />
        {errors.password && (
          <p className="text-red-500 text-xs mt-1 font-medium">
            {errors.password.message}
          </p>
        )}
      </div>

      <button
        disabled={isSubmitting}
        className="w-full py-4 bg-gray-900 text-white rounded-xl font-bold text-lg hover:bg-brand transition-all shadow-lg active:scale-[0.98] disabled:opacity-60 mt-4"
      >
        {isSubmitting ? "Logging in..." : "Login"}
      </button>
    </form>
  );
}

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
        ${error ? "border-red-400 bg-red-50/30" : "border-gray-200 focus:ring-2 focus:ring-brand/40"}
      `}
        {...props}
      />
      {error && (
        <p className="text-red-500 text-xs mt-1 font-medium">{error}</p>
      )}
    </div>
  ),
);
