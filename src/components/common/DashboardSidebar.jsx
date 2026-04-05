import { FaBookOpen, FaUserGraduate } from "react-icons/fa";
import { IoIosPerson } from "react-icons/io";
import { IoDocumentsSharp } from "react-icons/io5";
import { LuBookUser } from "react-icons/lu";
import { MdAddToPhotos } from "react-icons/md";
import { PiChalkboardTeacherBold } from "react-icons/pi";
import { NavLink } from "react-router";
import useAuth from "../../hooks/useAuth";

export default function DashboardSidebar() {
  const { user, loading } = useAuth(); // Assuming your hook provides a loading state

  const linkStyle = ({ isActive }) =>
    `flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 ${
      isActive 
        ? "bg-indigo-600 text-white shadow-lg" 
        : "text-gray-400 hover:bg-gray-700 hover:text-white"
    }`;

  if (loading) return <div className="w-3/12 bg-gray-800 p-10 text-gray-500">Loading Menu...</div>;

  return (
    <div className="w-3/12 bg-gray-900 text-white min-h-screen p-6 space-y-8 hidden md:block border-r border-gray-700">
      <div className="px-4">
        <h2 className="text-xl font-black tracking-widest text-indigo-400 uppercase">
          Dashboard
        </h2>
        <p className="text-xs text-gray-500 mt-1 uppercase font-bold tracking-tighter">
          Role: {user?.role || "Student"}
        </p>
      </div>

      <nav className="flex flex-col space-y-2">
        {/* --- ADMIN LINKS --- */}
        {user?.role === "admin" && (
          <>
            <NavLink to="/dashboard/teachers" className={linkStyle}>
              <PiChalkboardTeacherBold className="text-xl" />
              <span>Teacher Requests</span>
            </NavLink>

            <NavLink to="/dashboard/users" className={linkStyle}>
              <LuBookUser className="text-xl" />
              <span>Manage Users</span>
            </NavLink>

            <NavLink to="/dashboard/courses" className={linkStyle}>
              <FaBookOpen className="text-xl" />
              <span>All Courses</span>
            </NavLink>
          </>
        )}

        {/* --- TEACHER LINKS --- */}
        {user?.role === "teacher" && (
          <>
            <NavLink to="/dashboard/courses" className={linkStyle} end>
              <IoDocumentsSharp className="text-xl" />
              <span>My Courses</span>
            </NavLink>

            <NavLink to="/dashboard/courses/add" className={linkStyle}>
              <MdAddToPhotos className="text-xl" />
              <span>Add Course</span>
            </NavLink>
          </>
        )}

        {/* --- STUDENT LINKS --- */}
        {(user?.role === "student" || !user?.role) && (
          <NavLink to="/dashboard/my-enrollments" className={linkStyle}>
            <FaUserGraduate className="text-xl" />
            <span>My Enrollments</span>
          </NavLink>
        )}

        {/* --- COMMON LINKS --- */}
        <div className="pt-4 mt-4 border-t border-gray-700">
          <NavLink to="/dashboard/profile" className={linkStyle}>
            <IoIosPerson className="text-xl" />
            <span>My Profile</span>
          </NavLink>
        </div>
      </nav>
    </div>
  );
}