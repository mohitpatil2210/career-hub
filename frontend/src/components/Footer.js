import { Link } from "react-router-dom";
import { FaFacebook, FaTwitter, FaInstagram, FaLinkedin } from "react-icons/fa";

export default function Footer() {
  const user = JSON.parse(localStorage.getItem("user"));
  const role = user?.role || "guest";
  const isEmployer = role === "employer";
  const accent = isEmployer ? "employer" : "brand";

  return (
    <footer className="bg-gray-900 text-gray-300 pt-12 pb-6 mt-10">
      <div className="container mx-auto px-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
          {/* Brand Section */}
          <div className="space-y-4">
            <Link to="/" className="flex items-center gap-2">
              <div
                className={`w-8 h-8 bg-${accent} text-white rounded flex items-center justify-center font-bold`}
              >
                CH
              </div>
              <h2 className="text-2xl font-bold text-white tracking-tight">
                CareerHub
              </h2>
            </Link>
            <p className="text-gray-400 leading-relaxed text-sm">
              Empowering your career journey by connecting you with the world's
              most innovative companies.
            </p>
          </div>

          {/* Navigation Links (Common) */}
          <div>
            <h3 className="text-white font-semibold text-lg mb-5 relative inline-block">
              Quick Links
              <span
                className={`absolute -bottom-1 left-0 w-8 h-0.5 bg-${accent}`}
              ></span>
            </h3>
            <ul className="space-y-3 text-sm">
              <li>
                <Link
                  to={role === "employer" ? "/employer" : "/jobs"}
                  className="hover:text-white transition-colors"
                >
                  {role === "employer" ? "Manage My Jobs" : "Browse Jobs"}
                </Link>
              </li>
              <li>
                <Link
                  to="/about"
                  className="hover:text-white transition-colors"
                >
                  About Us
                </Link>
              </li>
              <li>
                <Link
                  to="/contact"
                  className="hover:text-white transition-colors"
                >
                  Contact
                </Link>
              </li>
              {!user && (
                <li>
                  <Link
                    to="/auth"
                    className="hover:text-white transition-colors"
                  >
                    Login / Register
                  </Link>
                </li>
              )}
              {user && (
                <li>
                  <Link
                    to="/profile"
                    className="hover:text-white transition-colors"
                  >
                    My Profile
                  </Link>
                </li>
              )}
            </ul>
          </div>

          {/* Role Specific Links - ONLY FOR LOGGED IN USERS */}
          {user && (
            <div>
              <h3 className="text-white font-semibold text-lg mb-5 relative inline-block">
                {role === "employer" ? "Recruitment" : "Job Seeking"}
                <span
                  className={`absolute -bottom-1 left-0 w-8 h-0.5 bg-${accent}`}
                ></span>
              </h3>
              <ul className="space-y-3 text-sm">
                {role === "employer" ? (
                  <>
                    <li>
                      <Link
                        to="/post-job"
                        className="hover:text-white transition-colors"
                      >
                        Post a New Job
                      </Link>
                    </li>
                    <li>
                      <Link
                        to="/employer"
                        className="hover:text-white transition-colors"
                      >
                        Employer Dashboard
                      </Link>
                    </li>
                    <li>
                      <Link
                        to="/applicant"
                        className="hover:text-white transition-colors"
                      >
                        Review Applications
                      </Link>
                    </li>
                  </>
                ) : (
                  <>
                    <li>
                      <Link
                        to="/user-job"
                        className="hover:text-white transition-colors"
                      >
                        Applied Jobs
                      </Link>
                    </li>
                    <li>
                      <Link
                        to="/profile"
                        className="hover:text-white transition-colors"
                      >
                        Resume Settings
                      </Link>
                    </li>
                    <li>
                      <Link
                        to="/jobs"
                        className="hover:text-white transition-colors"
                      >
                        Top Companies
                      </Link>
                    </li>
                  </>
                )}
              </ul>
            </div>
          )}

          {/* Company Info / Address */}
          <div className="space-y-4">
            <h3 className="text-white font-semibold text-lg mb-4 relative inline-block">
              Contact Info
              <span
                className={`absolute -bottom-1 left-0 w-8 h-0.5 bg-${accent}`}
              ></span>
            </h3>
            <div className="space-y-2 text-sm">
              <p className="text-gray-400">CareerHub HQ</p>
              <p className="text-gray-400">123 Business Avenue, Suite 500</p>
              <p className="text-gray-400">New Delhi, India</p>

              <div className="pt-2">
                <p className="text-gray-400">Email: support@careerhub.com</p>
                <p className="text-gray-400">Phone: +91 9876543210</p>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Footer */}
        <div className="border-t border-gray-800 mt-16 pt-8 flex flex-col md:flex-row justify-between items-center gap-4 text-gray-500 text-xs">
          <p>
            © {new Date().getFullYear()} CareerHub — Modern Job Search Platform.
            All Rights Reserved.
          </p>
          {/* <div className="flex gap-6">
            <a href="#" className="hover:text-white transition-colors">
              Privacy Policy
            </a>
            <a href="#" className="hover:text-white transition-colors">
              Terms of Service
            </a>
            <a href="#" className="hover:text-white transition-colors">
              Cookies
            </a>
          </div> */}
        </div>
      </div>
    </footer>
  );
}
