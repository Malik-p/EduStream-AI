import { useMutation } from "@tanstack/react-query";
import { MdArrowRight, MdScience } from "react-icons/md"; // Added MdScience for the seed icon
import { TiThMenu } from "react-icons/ti";
import { Link, NavLink } from "react-router";
import { toast } from "react-toastify";
import useAuth from "../../hooks/useAuth";
import { seedDatabase } from "../../utils/seedDatabase"; // Ensure path is correct

export default function Navbar() {
  const { user, isUserLoading, userLogout } = useAuth();

  const logoutMutation = useMutation({
    mutationFn: userLogout,
    onSuccess: () => {
      toast.success("Logged out successfully!");
    },
    onError: (error) => {
      toast.error("Logout failed!");
      console.error(error);
    },
  });

  const linkStyle = ({ isActive }) =>
    `font-semibold transition-colors duration-200 ${
      isActive ? "text-indigo-600 border-b-2 border-indigo-600" : "text-gray-700 hover:text-indigo-500"
    }`;

  const links = (
    <>
      <li><NavLink to="/" className={linkStyle}>Home</NavLink></li>
      <li><NavLink to="/courses" className={linkStyle}>All Courses</NavLink></li>
      <li><NavLink to="/become-teacher" className={linkStyle}>Teach on EduStream</NavLink></li>

      {/* Mobile-Only Dashboard Links */}
      <div className="lg:hidden mt-4 pt-4 border-t border-gray-200">
        <p className="px-4 text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Dashboard</p>
        
        {user?.role === "admin" && (
          <>
            <li><NavLink to="/dashboard/teachers" className={linkStyle}>Teacher Requests</NavLink></li>
            <li><NavLink to="/dashboard/users" className={linkStyle}>Manage Users</NavLink></li>
          </>
        )}

        {user?.role === "teacher" && (
          <>
            <li><NavLink to="/dashboard/courses" className={linkStyle}>My Courses</NavLink></li>
            <li><NavLink to="/dashboard/courses/add" className={linkStyle}>Add Course</NavLink></li>
          </>
        )}

        {user?.role === "student" && (
          <li><NavLink to="/dashboard/my-enrollments" className={linkStyle}>My Enrollments</NavLink></li>
        )}

        {user && (
          <li><NavLink to="/dashboard/profile" className={linkStyle}>My Profile</NavLink></li>
        )}
      </div>
    </>
  );

  return (
    <nav className="sticky top-0 z-[60] bg-white/80 backdrop-blur-md shadow-sm border-b border-gray-100 px-4">
      <div className="navbar max-w-7xl mx-auto">
        <div className="navbar-start">
          <div className="dropdown">
            <div tabIndex={0} role="button" className="btn btn-ghost lg:hidden text-2xl text-gray-700">
              <TiThMenu />
            </div>
            <ul tabIndex={0} className="menu menu-sm dropdown-content bg-base-100 rounded-xl mt-3 w-64 p-4 shadow-2xl border border-gray-100 z-[70]">
              {links}
            </ul>
          </div>
          <Link to="/" className="flex items-center gap-2 group">
            <div className="bg-indigo-600 p-1.5 rounded-lg group-hover:rotate-12 transition-transform">
               <div className="w-6 h-6 border-2 border-white rounded-sm"></div>
            </div>
            <span className="text-xl font-black tracking-tight text-gray-800">
              EduStream<span className="text-indigo-600">AI</span>
            </span>
          </Link>
        </div>

        <div className="navbar-center hidden lg:flex">
          <ul className="menu menu-horizontal gap-6 px-1">
            {links}
          </ul>
        </div>

        <div className="navbar-end">
          <UserData
            user={user}
            isUserLoading={isUserLoading}
            logoutMutation={logoutMutation}
          />
        </div>
      </div>
    </nav>
  );
}

const UserData = ({ user, isUserLoading, logoutMutation }) => {
  if (isUserLoading)
    return <span className="loading loading-spinner loading-md text-indigo-600"></span>;

  if (!user)
    return (
      <Link to="/login" className="btn btn-primary btn-sm md:btn-md rounded-lg shadow-indigo-200 shadow-lg">
        Join Now
      </Link>
    );

  const handleSeed = async () => {
    toast.info("Seeding data... please wait.");
    await seedDatabase();
  };

  return (
    <div className="dropdown dropdown-end">
      <div tabIndex={1} role="button" className="avatar">
        <div className="w-10 h-10 rounded-full ring ring-indigo-100 ring-offset-2 hover:ring-indigo-400 transition-all duration-300">
          <img src={user.photoURL || "https://api.dicebear.com/7.x/avataaars/svg?seed=default"} alt="User Profile" />
        </div>
      </div>

      <ul tabIndex={1} className="menu menu-sm dropdown-content bg-base-100 rounded-xl mt-4 w-60 p-3 shadow-2xl border border-gray-100 z-[70]">
        <li className="mb-2 px-4 py-2 bg-gray-50 rounded-lg">
          <p className="font-bold text-gray-800 text-sm line-clamp-1">{user?.displayName}</p>
          <p className="text-[10px] uppercase tracking-widest text-indigo-500 font-bold">{user?.role || "Student"}</p>
        </li>
        <li><Link to="/dashboard/profile" className="py-2"> <MdArrowRight className="text-xl" /> Profile </Link></li>
        <li><Link to="/dashboard" className="py-2"> <MdArrowRight className="text-xl" /> Dashboard </Link></li>
        
        {/* DEV TOOLS SECTION */}
        <li className="mt-2 pt-2 border-t border-gray-100">
          <p className="px-4 text-[10px] font-black text-gray-400 uppercase tracking-tighter mb-1">Developer Tools</p>
          <button 
            onClick={handleSeed}
            className="text-indigo-600 hover:bg-indigo-50 py-2 font-bold"
          >
            <MdScience className="text-xl" /> Seed Database
          </button>
        </li>

        <li className="mt-2 pt-2 border-t border-gray-100">
          <button onClick={() => logoutMutation.mutate()} className="text-red-500 hover:bg-red-50 py-2">
            <MdArrowRight className="text-xl" /> Logout
          </button>
        </li>
      </ul>
    </div>
  );
};