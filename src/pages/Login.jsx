import { useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { FaLock, FaEnvelope } from "react-icons/fa";
import { Link, Navigate, useLocation, useNavigate } from "react-router";
import { toast } from "react-toastify";
import { getFirestore, doc, getDoc, setDoc } from "firebase/firestore"; // Firebase Imports
import GoogleLogo from "../assets/icons/google.svg";
import HeadTag from "../components/common/HeadTag";
import LoaderDotted from "../components/common/LoaderDotted";
import useAuth from "../hooks/useAuth";

const db = getFirestore();

const errorMap = {
  "auth/invalid-email": "Invalid email address.",
  "auth/user-not-found": "No account found with this email.",
  "auth/wrong-password": "Incorrect password.",
  "auth/too-many-requests": "Too many attempts. Try again later.",
  "auth/invalid-credential": "Email or password incorrect.",
};

export default function Login() {
  const { user, setUser, isUserLoading, userLogin, loginWithGoogle } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from || "/";

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm();

  // 1. Standard Email/Password Login
  const loginMutation = useMutation({
    mutationFn: async (data) => {
      const userCredential = await userLogin(data.email, data.password);
      return userCredential.user;
    },
    onSuccess: (user) => {
      setUser(user);
      toast.success("Welcome back!");
      navigate(from, { replace: true });
    },
    onError: (error) => {
      const message = errorMap[error.code] || "Login failed.";
      toast.error(message);
    },
  });

  // 2. Google Login with Firestore Check
  const googleLoginMutation = useMutation({
    mutationFn: async () => {
      const userCredential = await loginWithGoogle();
      const firebaseUser = userCredential.user;

      // Check if user exists in Firestore
      const userRef = doc(db, "users", firebaseUser.email);
      const userSnap = await getDoc(userRef);

      if (!userSnap.exists()) {
        // If it's a first-time Google login, create the student document
        await setDoc(userRef, {
          uid: firebaseUser.uid,
          name: firebaseUser.displayName,
          email: firebaseUser.email,
          photoURL: firebaseUser.photoURL,
          role: "student", // Default role
          createdAt: new Date().toISOString(),
        });
      }
      
      return firebaseUser;
    },
    onSuccess: (user) => {
      setUser(user);
      toast.success("Google Login successful!");
      navigate(from, { replace: true });
    },
    onError: (error) => {
      toast.error(errorMap[error.code] || "Google authentication failed.");
    },
  });

  if (isUserLoading) return <LoaderDotted />;
  if (user) return <Navigate to={from} replace />;

  return (
    <>
      <HeadTag title="EduStream AI | Secure Login" />
      <div className="min-h-screen flex items-center justify-center bg-gray-900 relative overflow-hidden">
        {/* Animated Background Orbs */}
        <div className="absolute top-[-10%] left-[-10%] w-72 h-72 bg-indigo-600 rounded-full blur-[120px] opacity-30"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-96 h-96 bg-purple-600 rounded-full blur-[120px] opacity-30"></div>

        <div className="bg-white/95 backdrop-blur-xl shadow-2xl rounded-[2.5rem] p-10 w-full max-w-md border border-white/20 relative z-10 mx-4">
          <div className="text-center mb-8">
            <h2 className="text-4xl font-black text-gray-800 tracking-tight">Login</h2>
            <p className="text-gray-400 mt-2 font-medium">Continue your learning journey</p>
          </div>

          <form onSubmit={handleSubmit(loginMutation.mutate)} className="space-y-5">
            {/* Email */}
            <div>
              <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 block ml-1">Email Address</label>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <FaEnvelope className="text-gray-300 group-focus-within:text-indigo-500 transition-colors" />
                </div>
                <input
                  type="email"
                  {...register("email", { required: "Email is required" })}
                  placeholder="name@example.com"
                  className="w-full pl-11 pr-4 py-4 bg-gray-50 border-none rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                />
              </div>
              {errors.email && <p className="text-red-500 text-[10px] mt-1 font-bold">{errors.email.message}</p>}
            </div>

            {/* Password */}
            <div>
              <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 block ml-1">Password</label>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <FaLock className="text-gray-300 group-focus-within:text-indigo-500 transition-colors" />
                </div>
                <input
                  type="password"
                  {...register("password", { required: "Password is required" })}
                  placeholder="••••••••"
                  className="w-full pl-11 pr-4 py-4 bg-gray-50 border-none rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                />
              </div>
              {errors.password && <p className="text-red-500 text-[10px] mt-1 font-bold">{errors.password.message}</p>}
            </div>

            <button
              type="submit"
              disabled={loginMutation.isPending}
              className="w-full bg-indigo-600 text-white py-4 rounded-2xl font-bold shadow-lg shadow-indigo-100 hover:bg-indigo-700 transition-all active:scale-95 disabled:bg-gray-300"
            >
              {loginMutation.isPending ? "Authenticating..." : "Sign In"}
            </button>
          </form>

          <div className="divider text-[10px] font-black text-gray-300 uppercase tracking-widest my-8">Or continue with</div>

          <button
            className="w-full flex items-center justify-center gap-3 border border-gray-100 py-4 rounded-2xl hover:bg-gray-50 transition-all font-bold text-gray-600 shadow-sm active:scale-95"
            disabled={googleLoginMutation.isPending}
            onClick={() => googleLoginMutation.mutate()}
          >
            <img src={GoogleLogo} alt="" className="w-5 h-5" />
            {googleLoginMutation.isPending ? "Connecting..." : "Google Account"}
          </button>

          <p className="text-center text-sm text-gray-500 mt-10">
            Don’t have an account?{" "}
            <Link
              to="/signup"
              state={{ from }}
              className="text-indigo-600 hover:text-indigo-800 font-bold underline underline-offset-4"
            >
              Join for free
            </Link>
          </p>
        </div>
      </div>
    </>
  );
}