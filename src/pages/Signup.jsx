import { useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { FaImage, FaLock, FaEnvelope, FaUser } from "react-icons/fa";
import { Link, useLocation, useNavigate } from "react-router";
import { toast } from "react-toastify";
import { getFirestore, doc, setDoc } from "firebase/firestore"; // Firebase Imports
import HeadTag from "../components/common/HeadTag";
import LoaderDotted from "../components/common/LoaderDotted";
import useAuth from "../hooks/useAuth";

const db = getFirestore();

const errorMap = {
  "auth/invalid-email": "Invalid email address.",
  "auth/email-already-in-use": "This email is already registered.",
  "auth/weak-password": "Password must be at least 6 characters.",
  "auth/too-many-requests": "Too many attempts. Try again later.",
};

export default function Signup() {
  const navigate = useNavigate();
  const location = useLocation();
  const { userSignup, setUser, updateUserProfile, isUserLoading } = useAuth();

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm();

  // 1. Updated Signup Mutation for Firestore Sync
  const signupMutation = useMutation({
    mutationFn: async (data) => {
      // Step A: Create Auth Account
      const userCredential = await userSignup(data.email, data.password);
      const firebaseUser = userCredential.user;

      // Step B: Update Auth Profile (Display Name & Photo)
      await updateUserProfile(data.name, data.photoURL);
      
      // Step C: Create Firestore Document
      const userRef = doc(db, "users", data.email);
      await setDoc(userRef, {
        uid: firebaseUser.uid,
        name: data.name,
        email: data.email,
        photoURL: data.photoURL,
        role: "student", // All new signups default to student
        createdAt: new Date().toISOString(),
      });

      await firebaseUser.reload();
      return firebaseUser;
    },
    onSuccess: (user) => {
      setUser({ ...user, role: "student" });
      reset();
      toast.success("Welcome to EduStream AI!");
      const from = location.state?.from || "/";
      navigate(from, { replace: true });
    },
    onError: (error) => {
      const message = errorMap[error.code] || "Signup failed.";
      toast.error(message);
    },
  });

  if (isUserLoading) return <LoaderDotted />;

  return (
    <>
      <HeadTag title="EduStream AI | Create Account" />
      <div className="min-h-screen flex items-center justify-center bg-gray-900 relative overflow-hidden">
        {/* Background Accents */}
        <div className="absolute top-[-10%] right-[-10%] w-80 h-80 bg-blue-600 rounded-full blur-[120px] opacity-20"></div>
        <div className="absolute bottom-[-10%] left-[-10%] w-80 h-80 bg-green-600 rounded-full blur-[120px] opacity-20"></div>

        <div className="bg-white/95 backdrop-blur-xl shadow-2xl rounded-[2.5rem] p-10 w-full max-w-md border border-white/20 relative z-10 mx-4 my-10">
          <div className="text-center mb-8">
            <h2 className="text-4xl font-black text-gray-800 tracking-tight">Join Us</h2>
            <p className="text-gray-400 mt-2 font-medium">Start your learning journey today</p>
          </div>

          <form onSubmit={handleSubmit((data) => signupMutation.mutate(data))} className="space-y-4">
            {/* Name */}
            <div>
              <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1 block ml-1">Full Name</label>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <FaUser className="text-gray-300 group-focus-within:text-indigo-500 transition-colors" />
                </div>
                <input
                  type="text"
                  {...register("name", { required: "Name is required" })}
                  placeholder="John Doe"
                  className="w-full pl-11 pr-4 py-3.5 bg-gray-50 border-none rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none"
                />
              </div>
              {errors.name && <p className="text-red-500 text-[10px] mt-1 font-bold">{errors.name.message}</p>}
            </div>

            {/* Email */}
            <div>
              <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1 block ml-1">Email</label>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <FaEnvelope className="text-gray-300 group-focus-within:text-indigo-500 transition-colors" />
                </div>
                <input
                  type="email"
                  {...register("email", { required: "Email is required" })}
                  placeholder="john@example.com"
                  className="w-full pl-11 pr-4 py-3.5 bg-gray-50 border-none rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none"
                />
              </div>
              {errors.email && <p className="text-red-500 text-[10px] mt-1 font-bold">{errors.email.message}</p>}
            </div>

            {/* Password */}
            <div>
              <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1 block ml-1">Password</label>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <FaLock className="text-gray-300 group-focus-within:text-indigo-500 transition-colors" />
                </div>
                <input
                  type="password"
                  {...register("password", { required: "Password is required" })}
                  placeholder="••••••••"
                  className="w-full pl-11 pr-4 py-3.5 bg-gray-50 border-none rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none"
                />
              </div>
              {errors.password && <p className="text-red-500 text-[10px] mt-1 font-bold">{errors.password.message}</p>}
            </div>

            {/* Photo URL */}
            <div>
              <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1 block ml-1">Avatar URL</label>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <FaImage className="text-gray-300 group-focus-within:text-indigo-500 transition-colors" />
                </div>
                <input
                  type="url"
                  {...register("photoURL", { required: "Photo URL is required" })}
                  placeholder="https://image-link.com"
                  className="w-full pl-11 pr-4 py-3.5 bg-gray-50 border-none rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none"
                />
              </div>
              {errors.photoURL && <p className="text-red-500 text-[10px] mt-1 font-bold">{errors.photoURL.message}</p>}
            </div>

            {/* Sign Up Button */}
            <button
              type="submit"
              disabled={signupMutation.isPending}
              className="w-full bg-indigo-600 text-white py-4 rounded-2xl font-bold shadow-lg shadow-indigo-100 hover:bg-indigo-700 transition-all active:scale-95 disabled:bg-gray-300 mt-4"
            >
              {signupMutation.isPending ? "Creating Account..." : "Create Account"}
            </button>
          </form>

          <p className="text-center text-sm text-gray-500 mt-8">
            Already have an account?{" "}
            <Link
              to="/login"
              className="text-indigo-600 hover:text-indigo-800 font-bold underline underline-offset-4"
            >
              Log in here
            </Link>
          </p>
        </div>
      </div>
    </>
  );
}