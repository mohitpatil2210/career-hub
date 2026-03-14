import { Menu } from "@headlessui/react";
import { DotsVerticalIcon } from "@heroicons/react/solid";
import { toast } from "react-toastify";

export default function ApplicationRow({ app, onStatusChange }) {
  return (
    <tr className="bg-white border-b hover:bg-gray-50">
      <td className="px-4 py-3">{app.applicant?.name}</td>
      <td className="px-4 py-3">{app.applicant?.email}</td>
      <td className="px-4 py-3">{app.job?.title}</td>
      <td className="px-4 py-3">
        <span className="px-2 py-1 text-sm rounded bg-blue-50 text-blue-600">
          {app.status}
        </span>
      </td>

      {/* --- ACTION MENU --- */}
      <td className="px-4 py-3 text-right">
        <Menu as="div" className="relative inline-block text-left">
          <Menu.Button>
            <DotsVerticalIcon className="w-6 h-6 text-gray-600 cursor-pointer" />
          </Menu.Button>

          <Menu.Items className="absolute right-0 mt-2 w-44 bg-white rounded-md shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none">
            <div className="py-1">
              <Menu.Item>
                {({ active }) => (
                  <a
                    href={app.applicant?.resumeUrl}
                    target="_blank"
                    className={`block px-4 py-2 text-sm ${
                      active ? "bg-gray-100" : ""
                    }`}
                  >
                    📄 View Resume
                  </a>
                )}
              </Menu.Item>

              <Menu.Item>
                {({ active }) => (
                  <button
                    onClick={() =>
                      toast.info(
                        "Cover Letter: " +
                          (app.coverLetter || "No cover letter provided"),
                        { autoClose: 10000 },
                      )
                    }
                    className={`block w-full px-4 py-2 text-left text-sm ${
                      active ? "bg-gray-100" : ""
                    }`}
                  >
                    📝 View Cover Letter
                  </button>
                )}
              </Menu.Item>

              <Menu.Item>
                {({ active }) => (
                  <button
                    onClick={() => onStatusChange(app._id, "accepted")}
                    className={`block w-full px-4 py-2 text-left text-sm ${
                      active ? "bg-green-100 text-green-700" : "text-green-600"
                    }`}
                  >
                    ✅ Accept
                  </button>
                )}
              </Menu.Item>

              <Menu.Item>
                {({ active }) => (
                  <button
                    onClick={() => onStatusChange(app._id, "rejected")}
                    className={`block w-full px-4 py-2 text-left text-sm ${
                      active ? "bg-red-100 text-red-700" : "text-red-600"
                    }`}
                  >
                    ❌ Reject
                  </button>
                )}
              </Menu.Item>
            </div>
          </Menu.Items>
        </Menu>
      </td>
    </tr>
  );
}
