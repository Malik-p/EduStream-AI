import { FaEnvelope, FaPhone, FaUser, FaUserShield } from "react-icons/fa";
import HeadTag from "../../components/common/HeadTag";
import useAuth from "../../hooks/useAuth";
import LoaderDotted from "../../components/common/LoaderDotted";

export default function UserProfile() {
  const { user, isUserLoading } = useAuth();

  // 1. Improved Loading State
  if (isUserLoading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <LoaderDotted />
      </div>
    );
  }

  // 2. Safety Fallback
  if (!user) {
    return (
      <div className="text-center py-20">
        <p className="text-gray-500">Please log in to view your profile.</p>
      </div>
    );
  }

  return (
    <>
      <HeadTag title={`EduStream AI | ${user?.displayName || "Profile"}`} />
      
      <div className="min-h-full py-8 px-4 md:px-10 animate-fadeIn">
        <div className="bg-white rounded-3xl shadow-xl overflow-hidden max-w-2xl mx-auto border border-gray-100">
          
          {/* Header/Banner Area */}
          <div className="h-32 bg-gradient-to-r from-indigo-600 to-blue-500 w-full" />
          
          <div className="px-6 pb-10">
            {/* Profile Image - Overlapping the banner */}
            <div className="relative flex justify-center -mt-16 mb-6">
              <img
                src={user.photoURL || "/default-avatar.png"}
                alt="Profile"
                className="w-32 h-32 rounded-full object-cover border-4 border-white shadow-lg bg-gray-200"
              />
            </div>

            <div className="text-center mb-10">
              <h2 className="text-3xl font-black text-gray-800 tracking-tight">
                {user.displayName || "EduStream User"}
              </h2>
              <p className="text-gray-400 font-medium">Account Settings & Overview</p>
            </div>

            {/* Info Cards */}
            <div className="grid grid-cols-1 gap-4">
              <ProfileItem 
                icon={<FaUser className="text-indigo-600" />} 
                label="Full Name" 
                value={user.displayName} 
              />
              
              <div className="flex items-center justify-between p-5 rounded-2xl bg-gray-50 border border-gray-100 transition-hover hover:bg-gray-100">
                <div className="flex items-center gap-4">
                   <div className="bg-white p-3 rounded-xl shadow-sm">
                     <FaUserShield className="text-green-600 text-xl" />
                   </div>
                   <div>
                     <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">System Role</p>
                     <p className="font-bold text-gray-700 capitalize">{user.role || "student"}</p>
                   </div>
                </div>
                <span className={`badge badge-md py-3 px-4 font-bold border-none ${
                  user.role === 'admin' ? 'bg-purple-100 text-purple-700' : 
                  user.role === 'teacher' ? 'bg-blue-100 text-blue-700' : 
                  'bg-green-100 text-green-700'
                }`}>
                  {user.role || "student"}
                </span>
              </div>

              <ProfileItem 
                icon={<FaEnvelope className="text-red-500" />} 
                label="Email Address" 
                value={user.email} 
              />
              
              <ProfileItem 
                icon={<FaPhone className="text-purple-600" />} 
                label="Phone Number" 
                value={user.phone || "Not linked"} 
              />
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

// Reusable component for the profile rows to keep code clean
const ProfileItem = ({ icon, label, value }) => (
  <div className="flex items-center gap-4 p-5 rounded-2xl bg-gray-50 border border-gray-100 transition-hover hover:bg-gray-100">
    <div className="bg-white p-3 rounded-xl shadow-sm">
      {icon}
    </div>
    <div>
      <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">{label}</p>
      <p className="font-bold text-gray-700">{value || "Not provided"}</p>
    </div>
  </div>
);