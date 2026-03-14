import React, { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import {
  MapPin,
  IndianRupee,
  Zap,
  AlertCircle,
  ArrowRight,
  ArrowLeft,
} from "lucide-react";
import { Controller } from "react-hook-form";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import { toast } from "react-toastify";
import { Link, useSearchParams, useNavigate } from "react-router-dom";
import { getMyCompany } from "../services/company.service";
import { createJob, getJobById, updateJob } from "../services/job.service";

/* ================= VALIDATION SCHEMA ================= */
const today = new Date();
today.setHours(0, 0, 0, 0);
const schema = yup.object({
  title: yup.string().required("Job title is required"),

  category: yup.string().required("Category is required"),

  location: yup.string().required("Location is required"),

  type: yup.string().required("Job type is required"),

  vacancy: yup
    .number()
    .typeError("Vacancy must be number")
    .positive()
    .integer()
    .required(),

  salary: yup.number().typeError("Salary must be number").positive().required(),

  salaryType: yup.string().required(),

  experience: yup.string().required(),

  skills: yup.string(),

  description: yup.string().required("Description required"),

  startDate: yup.date().required("Start date required"),

  endDate: yup
    .date()
    .required("End date required")
    .min(yup.ref("startDate"), "End date must be after start date"),
});

/* ================= COMPONENT ================= */

export default function PostJob() {
  const [loading, setLoading] = useState(false);
  const [hasCompany, setHasCompany] = useState(false);
  const [companyStatus, setCompanyStatus] = useState("pending");
  const [checkingCompany, setCheckingCompany] = useState(true);
  const [searchParams] = useSearchParams();
  const editId = searchParams.get("edit");
  const navigate = useNavigate();

  useEffect(() => {
    checkCompany();
    if (editId) {
      loadJobToEdit(editId);
    }
  }, [editId]);

  async function loadJobToEdit(id) {
    try {
      const { data } = await getJobById(id);

      // Parse dates and handle potential invalid values
      const sDate = data.startDate ? new Date(data.startDate) : null;
      const eDate = data.endDate ? new Date(data.endDate) : null;

      reset({
        ...data,
        startDate: sDate && !isNaN(sDate.getTime()) ? sDate : new Date(),
        endDate: eDate && !isNaN(eDate.getTime()) ? eDate : new Date(),
        skills: data.skills ? data.skills.join(", ") : "",
      });
    } catch (err) {
      console.error("Load job error:", err);
      toast.error("Failed to load job details");
    }
  }

  async function checkCompany() {
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        setCheckingCompany(false);
        return;
      }

      const { data } = await getMyCompany();
      setHasCompany(!!data && !!data.name);
      if (data) setCompanyStatus(data.status || "pending");
    } catch (err) {
      setHasCompany(false);
    } finally {
      setCheckingCompany(false);
    }
  }

  const {
    register,
    handleSubmit,
    control,
    watch,
    reset,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(schema),
  });

  async function onSubmit(data) {
    setLoading(true);

    if (!hasCompany) {
      toast.error("Please setup your company profile first");
      setLoading(false);
      return;
    }

    if (companyStatus !== "approved") {
      toast.error("Your company must be approved by admin before posting jobs");
      setLoading(false);
      return;
    }

    try {
      const token = localStorage.getItem("token");

      if (!token) {
        toast.error("Login as employer to post jobs");
        return;
      }

      const body = {
        ...data,
        skills: data.skills ? data.skills.split(",").map((s) => s.trim()) : [],
      };

      if (editId) {
        await updateJob(editId, body);
        toast.success("Job updated successfully");
        navigate("/employer");
      } else {
        await createJob(body);
        toast.success("Job posted successfully");
        reset();
      }
    } catch (err) {
      toast.error(err.response?.data?.msg || "Failed to save job");
    }

    setLoading(false);
  }

  /* ================= UI ================= */

  return (
    <div
      className="min-h-screen"
      style={{
        background:
          "linear-gradient(135deg, #f5f3ff 0%, #ffffff 50%, #ede9fe 100%)",
      }}
    >
      {/* HERO */}
      <section className="pt-24 pb-20">
        <div className="container mx-auto px-6">
          <Link
            to={editId ? `/jobs/${editId}` : "/employer"}
            className="inline-flex items-center gap-2 text-gray-500 hover:text-employer font-bold mb-8 transition-colors group"
          >
            <div className="p-2 bg-white rounded-lg shadow-sm border border-gray-100 group-hover:border-employer/30">
              <ArrowLeft size={18} />
            </div>
            {editId ? "Back to Job Details" : "Back to Dashboard"}
          </Link>

          <div className="max-w-3xl">
            <div className="flex items-center gap-3 mb-5">
              <div className="w-1 h-8 bg-employer rounded-full"></div>
              <span className="text-employer font-bold text-sm uppercase tracking-wider">
                Employer Portal
              </span>
            </div>
            <h1 className="text-6xl font-bold leading-tight">
              {editId ? "Update Your" : "Post Your"}
              <span className="bg-gradient-to-r from-employer to-employer-dark bg-clip-text text-transparent block">
                {editId ? "Job Posting" : "Job Opening"}
              </span>
            </h1>

            <p className="text-gray-600 mt-6 text-lg">
              Reach thousands of candidates easily.
            </p>

            {!checkingCompany && !hasCompany && (
              <div className="mt-8 flex items-center gap-4 p-5 bg-amber-50 border border-amber-200 rounded-2xl text-amber-800">
                <div className="p-3 bg-white rounded-xl shadow-sm text-amber-500 shrink-0">
                  <AlertCircle size={24} />
                </div>
                <div>
                  <p className="font-bold text-lg mb-1">
                    Company Profile Required
                  </p>
                  <p className="text-amber-700/80 font-medium leading-relaxed">
                    First create your company profile, then you will be able to
                    create job posts. This helps candidates learn about your
                    company culture.
                  </p>
                  <Link
                    to="/company-edit"
                    className="inline-flex items-center gap-2 mt-3 font-bold text-brand hover:underline"
                  >
                    Complete Profile Setup Now
                    <ArrowRight size={16} />
                  </Link>
                </div>
              </div>
            )}

            {!checkingCompany && hasCompany && companyStatus !== "approved" && (
              <div className="mt-8 flex items-center gap-4 p-5 bg-blue-50 border border-blue-200 rounded-2xl text-blue-800">
                <div className="p-3 bg-white rounded-xl shadow-sm text-blue-500 shrink-0">
                  <AlertCircle size={24} />
                </div>
                <div>
                  <p className="font-bold text-lg mb-1">Approval Pending</p>
                  <p className="text-blue-700/80 font-medium leading-relaxed">
                    Your company profile is created and under review by our
                    admin team. Once approved, you will be able to post jobs to
                    the platform.
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* FORM */}
      <section className="pb-24">
        <div className="container mx-auto px-6">
          <div className="max-w-5xl mx-auto bg-white rounded-2xl shadow-lg border border-purple-100 p-10">
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
              {/* BASIC INFO */}
              <div className="grid md:grid-cols-2 gap-8">
                <Input label="Job Title" error={errors.title}>
                  <input
                    {...register("title")}
                    placeholder="e.g. Senior Software Engineer"
                    className="premium-input"
                  />
                </Input>

                <Input label="Category" error={errors.category}>
                  <input
                    {...register("category")}
                    placeholder="e.g. Engineering"
                    className="premium-input"
                  />
                </Input>

                <Input label="Location" error={errors.location}>
                  <input
                    {...register("location")}
                    placeholder="e.g. Bangalore, Remote"
                    className="premium-input"
                  />
                </Input>

                <Input label="Job Type" error={errors.type}>
                  <select {...register("type")} className="premium-input">
                    <option value="">Select Job Type</option>
                    <option>Full-time</option>
                    <option>Part-time</option>
                    <option>Contract</option>
                    <option>Internship</option>
                  </select>
                </Input>
              </div>

              {/* VACANCY + EXPERIENCE */}
              <div className="grid md:grid-cols-2 gap-8">
                <Input label="Vacancy" error={errors.vacancy}>
                  <input
                    type="number"
                    {...register("vacancy")}
                    placeholder="Number of openings"
                    className="premium-input"
                  />
                </Input>

                <Input label="Experience Level" error={errors.experience}>
                  <select {...register("experience")} className="premium-input">
                    <option value="">Select Level</option>
                    <option>Fresher</option>
                    <option>1-3 Years</option>
                    <option>3-5 Years</option>
                    <option>5+ Years</option>
                  </select>
                </Input>
              </div>

              {/* SALARY */}
              <div className="grid md:grid-cols-2 gap-8">
                <Input label="Budget / Salary (₹)" error={errors.salary}>
                  <input
                    type="number"
                    {...register("salary")}
                    placeholder="e.g. 800000"
                    className="premium-input"
                  />
                </Input>

                <Input label="Salary Period" error={errors.salaryType}>
                  <select {...register("salaryType")} className="premium-input">
                    <option value="">Select Period</option>
                    <option value="monthly">Monthly</option>
                    <option value="yearly">Yearly</option>
                  </select>
                </Input>
              </div>

              {/* SKILLS */}
              <Input label="Required Skills (Comma separated)">
                <input
                  {...register("skills")}
                  placeholder="e.g. React, Node.js, TypeScript"
                  className="premium-input"
                />
              </Input>

              {/* DESCRIPTION */}
              <Input
                label="Detailed Job Description"
                error={errors.description}
              >
                <textarea
                  rows="6"
                  {...register("description")}
                  placeholder="Describe the role, responsibilities, and requirements..."
                  className="premium-input pt-4"
                />
              </Input>

              {/* DATES */}
              <div className="grid md:grid-cols-2 gap-8">
                <Input label="Posting Start Date" error={errors.startDate}>
                  <Controller
                    control={control}
                    name="startDate"
                    render={({ field }) => (
                      <DatePicker
                        placeholderText="Select date"
                        selected={field.value}
                        onChange={field.onChange}
                        minDate={editId ? null : new Date()}
                        className="premium-input"
                        dateFormat="dd/MM/yyyy"
                      />
                    )}
                  />
                </Input>

                <Input label="Application Deadline" error={errors.endDate}>
                  <Controller
                    control={control}
                    name="endDate"
                    render={({ field }) => (
                      <DatePicker
                        placeholderText="Select deadline"
                        selected={field.value}
                        onChange={field.onChange}
                        minDate={
                          watch("startDate") || (editId ? null : new Date())
                        }
                        className="premium-input"
                        dateFormat="dd/MM/yyyy"
                      />
                    )}
                  />
                </Input>
              </div>

              {/* BUTTON */}
              <div className="space-y-4">
                {!checkingCompany && !hasCompany && (
                  <p className="text-center text-red-500 font-bold text-sm bg-red-50 py-3 rounded-xl border border-red-100 flex items-center justify-center gap-2 italic">
                    <AlertCircle size={16} />
                    Job posting is locked until company profile is setup.
                  </p>
                )}
                {!checkingCompany &&
                  hasCompany &&
                  companyStatus !== "approved" && (
                    <p className="text-center text-blue-500 font-bold text-sm bg-blue-50 py-3 rounded-xl border border-blue-100 flex items-center justify-center gap-2 italic">
                      <AlertCircle size={16} />
                      Job posting is locked until your company is approved.
                    </p>
                  )}
                <button
                  disabled={loading || (!checkingCompany && !hasCompany)}
                  type="submit"
                  className={`w-full py-4 rounded-2xl font-black text-lg transition-all shadow-xl flex items-center justify-center gap-2 
                    ${
                      (!hasCompany || companyStatus !== "approved") &&
                      !checkingCompany
                        ? "bg-gray-100 text-gray-400 cursor-not-allowed shadow-none"
                        : "bg-employer text-white hover:bg-employer-dark active:scale-[0.98] shadow-employer/30"
                    }`}
                >
                  {loading ? (
                    "Processing..."
                  ) : (
                    <>{editId ? "Update Job Details" : "Post Job Opening"}</>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      </section>
    </div>
  );
}

/* ================= REUSABLE COMPONENTS ================= */

function Input({ label, error, children }) {
  return (
    <div className="w-full">
      <label className="block font-bold text-gray-700 mb-2 text-sm uppercase tracking-wider ml-1">
        {label}
      </label>
      <div className="w-full">{children}</div>
      {error && (
        <p className="text-red-500 text-xs mt-2 font-bold ml-1 flex items-center gap-1">
          <span className="w-1 h-1 bg-red-500 rounded-full"></span>
          {error.message}
        </p>
      )}
    </div>
  );
}
