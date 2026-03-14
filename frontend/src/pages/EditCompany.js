import React, { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import {
  getMyCompany,
  createCompany,
  updateCompany,
} from "../services/company.service";

/* ================= VALIDATION ================= */

const schema = yup.object({
  name: yup.string().required("Company name is required"),
  industry: yup.string().required("Industry is required"),
  website: yup.string().required("Website is required"),
  location: yup.string().required("Physical location is required"),
  employees: yup
    .number()
    .typeError("Staff count must be a number")
    .positive("Must be a positive number")
    .integer("Must be a whole number")
    .required("Employee count is required"),
  founded: yup.string().required("Founding year is required"),
  about: yup
    .string()
    .required("About description is required")
    .min(50, "Please provide at least 50 characters about your company"),
});

export default function CompanyProfileForm() {
  const [isUpdate, setIsUpdate] = useState(false);
  const [loading, setLoading] = useState(false);
  const [existingLogo, setExistingLogo] = useState(null);
  const [existingBanner, setExistingBanner] = useState(null);

  const navigate = useNavigate();

  const token = localStorage.getItem("token");

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(schema),
  });

  /* ================= LOAD COMPANY ================= */

  useEffect(() => {
    loadCompany();
  }, []);

  async function loadCompany() {
    try {
      const { data } = await getMyCompany();
      if (data && data.name) {
        setIsUpdate(true);
        if (data.logo) setExistingLogo(data.logo);
        if (data.banner) setExistingBanner(data.banner);

        Object.keys(data).forEach((k) => {
          if (k !== "logo" && k !== "banner") {
            setValue(k, data[k]);
          }
        });
      }
    } catch (err) {
      console.error("Error loading company:", err);
    }
  }

  /* ================= SAVE ================= */

  async function onSubmit(data) {
    setLoading(true);
    try {
      const formData = new FormData();
      Object.keys(data).forEach((key) => {
        if (key === "logo" || key === "banner") {
          if (data[key] && data[key].length > 0) {
            formData.append(key, data[key][0]);
          }
        } else {
          formData.append(key, data[key] !== undefined ? data[key] : "");
        }
      });

      if (!isUpdate) {
        if (!data.logo || data.logo.length === 0) {
          toast.error("Company logo is required.");
          setLoading(false);
          return;
        }
        if (!data.banner || data.banner.length === 0) {
          toast.error("Company banner is required.");
          setLoading(false);
          return;
        }
      }

      if (isUpdate) {
        await updateCompany(formData);
      } else {
        await createCompany(formData);
      }
      toast.success(
        isUpdate ? "Company profile updated!" : "Company profile created!",
      );
      window.dispatchEvent(new Event("auth-changed"));
      setTimeout(() => navigate("/company-profile"), 1500);
    } catch (err) {
      toast.error(err.response?.data?.msg || "Failed to save company profile");
    } finally {
      setLoading(false);
    }
  }

  /* ================= UI ================= */

  return (
    <div className="bg-[#F8FAFC] min-h-screen py-20">
      <div className="max-w-4xl mx-auto px-6">
        {/* HEADER SECTION */}
        <div className="mb-10">
          <h1 className="text-3xl font-black text-gray-900 tracking-tight">
            {isUpdate ? "Update Company" : "Setup Company"}
            <span className="text-brand"> Profile</span>
          </h1>
          <p className="text-gray-500 mt-2 text-lg font-medium">
            {isUpdate
              ? "Keep your company details current to attract the best candidates."
              : "Tell the world what makes your company a great place to work."}
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
          <div className="bg-white rounded-[2.5rem] shadow-xl shadow-gray-200/50 border border-gray-100 overflow-hidden">
            {/* SECTION 1: IDENTITY */}
            <div className="p-8 lg:p-12 border-b border-gray-100">
              <div className="flex items-center gap-3 mb-8">
                <h3 className="text-xl font-bold text-gray-900">
                  Company Identity
                </h3>
              </div>

              <div className="grid md:grid-cols-2 gap-8">
                <Input label="Company Name" error={errors.name}>
                  <input
                    {...register("name")}
                    placeholder="e.g. Google India"
                    className="premium-input"
                  />
                </Input>

                <Input label="Industry Type" error={errors.industry}>
                  <input
                    {...register("industry")}
                    placeholder="e.g. Software Development"
                    className="premium-input"
                  />
                </Input>

                <Input label="Official Website" error={errors.website}>
                  <input
                    {...register("website")}
                    placeholder="https://example.com"
                    className="premium-input"
                  />
                </Input>

                <Input label="Staff Size" error={errors.employees}>
                  <input
                    type="number"
                    {...register("employees")}
                    placeholder="Number of employees"
                    className="premium-input"
                  />
                </Input>

                <Input label="Founded Year" error={errors.founded}>
                  <input
                    {...register("founded")}
                    placeholder="e.g. 2010"
                    className="premium-input"
                  />
                </Input>
              </div>
            </div>

            {/* SECTION 2: BRANDING */}
            <div className="p-8 lg:p-12 border-b border-gray-100 bg-gray-50/30">
              <div className="flex items-center gap-3 mb-8">
                <h3 className="text-xl font-bold text-gray-900">
                  Brand Assets
                </h3>
              </div>

              <div className="grid md:grid-cols-2 gap-8">
                <Input
                  label={`Company Logo ${existingLogo ? "(Leave empty to keep existing)" : ""}`}
                  error={errors.logo}
                >
                  <input
                    type="file"
                    accept=".jpg,.jpeg,.png,.webp"
                    {...register("logo")}
                    className="premium-input pt-2"
                  />
                </Input>

                <Input
                  label={`Brand Banner ${existingBanner ? "(Leave empty to keep existing)" : ""}`}
                  error={errors.banner}
                >
                  <input
                    type="file"
                    accept=".jpg,.jpeg,.png,.webp"
                    {...register("banner")}
                    className="premium-input pt-2"
                  />
                </Input>
              </div>
            </div>

            {/* SECTION 3: LOCATION & STORY */}
            <div className="p-8 lg:p-12">
              <div className="flex items-center gap-3 mb-8">
                <h3 className="text-xl font-bold text-gray-900">
                  Story & Presence
                </h3>
              </div>

              <div className="space-y-8">
                <Input label="Headquarters Location" error={errors.location}>
                  <input
                    {...register("location")}
                    placeholder="e.g. Mumbai, Maharashtra"
                    className="premium-input"
                  />
                </Input>

                <Input label="About the Company" error={errors.about} fullWidth>
                  <textarea
                    rows={6}
                    {...register("about")}
                    placeholder="Describe your company culture, mission, and what you do..."
                    className="premium-input pt-4"
                  />
                </Input>
              </div>
            </div>
          </div>

          {/* ACTION BUTTONS */}
          <div className="flex flex-col md:flex-row items-center justify-between gap-6 px-4">
            <div className="text-sm text-gray-500 font-medium max-w-sm text-center md:text-left">
              By saving this profile, your company details will be visible to
              thousands of job seekers on CareerHub.
            </div>

            <button
              disabled={loading}
              className="w-full md:w-auto bg-gray-900 text-white px-12 py-4 rounded-2xl font-bold text-lg hover:bg-brand transition-all shadow-xl shadow-gray-200 flex items-center justify-center gap-3 group disabled:opacity-50"
            >
              {loading ? (
                "Processing..."
              ) : (
                <>{isUpdate ? "Save Changes" : "Complete Setup"}</>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

/* ================= INPUT COMPONENT ================= */

function Input({ label, error, children, fullWidth }) {
  return (
    <div className={fullWidth ? "w-full" : ""}>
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
