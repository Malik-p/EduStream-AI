import { useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import Swal from "sweetalert2";
import { getFirestore, collection, addDoc, doc, updateDoc } from "firebase/firestore";
import HeadTag from "../components/common/HeadTag";
import LoaderDotted from "../components/common/LoaderDotted";
import useAuth from "../hooks/useAuth";
import NoticeBoard from "./common/NoticeBoard";

const db = getFirestore();

const BeTeacher = () => {
  const { user, isUserLoading } = useAuth();

  // 1. Updated Mutation for Firestore
  const becomeTeacherMutation = useMutation({
    mutationFn: async (formData) => {
      // Step A: Create a request document in 'teacherRequests'
      const requestData = {
        ...formData,
        name: user.displayName,
        email: user.email,
        photoURL: user.photoURL,
        status: "pending",
        appliedAt: new Date().toISOString(),
      };
      await addDoc(collection(db, "teacherRequests"), requestData);

      // Step B: Update the user document to track that they have a pending request
      const userRef = doc(db, "users", user.email);
      await updateDoc(userRef, {
        instructorRequestStatus: "pending"
      });
    },
    onSuccess: () => {
      Swal.fire({
        title: "Application Submitted!",
        text: "Our admin team will review your profile shortly. Check back soon!",
        icon: "success",
        confirmButtonColor: "#4f46e5",
      }).then(() => {
        window.location.reload();
      });
    },
    onError: (error) => {
      console.error("Submission Error:", error);
      Swal.fire({
        title: "Submission Failed",
        text: "We couldn't process your request. Please try again.",
        icon: "error",
      });
    },
  });

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm();

  if (isUserLoading) return <LoaderDotted />;

  // Logic to determine if the form should be interactable
  const hasApplied = user?.instructorRequestStatus === "pending" || 
                     user?.instructorRequestStatus === "approved" || 
                     user?.instructorRequestStatus === "rejected";

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4">
      <HeadTag title="Become an Instructor | EduStream AI" />
      
      <div className="max-w-2xl mx-auto bg-white shadow-2xl rounded-[2.5rem] overflow-hidden border border-gray-100">
        <div className="bg-indigo-600 p-10 text-center text-white">
          <h2 className="text-3xl font-black tracking-tight mb-2">Join Our Faculty</h2>
          <p className="text-indigo-100 opacity-80">Share your expertise with thousands of students worldwide.</p>
        </div>

        <div className="p-8 md:p-12">
          {/* Status Notices */}
          <div className="mb-8">
            {user?.role === "teacher" && (
              <NoticeBoard title="You are currently an active Teacher!" type="success" />
            )}
            {user?.instructorRequestStatus === "pending" && user?.role !== "teacher" && (
              <NoticeBoard title="Application Pending: Admin is reviewing your profile." type="warning" />
            )}
            {user?.instructorRequestStatus === "rejected" && (
              <NoticeBoard title="Application Declined: Please contact support for feedback." type="error" />
            )}
          </div>

          <form onSubmit={handleSubmit((data) => becomeTeacherMutation.mutate(data))} className="space-y-6">
            
            {/* Profile Summary */}
            <div className="flex items-center gap-4 p-4 bg-gray-50 rounded-2xl border border-gray-100">
              <img
                src={user?.photoURL || "/default-avatar.png"}
                alt="Profile"
                className="w-16 h-16 rounded-full border-4 border-white shadow-sm object-cover"
              />
              <div>
                <p className="font-bold text-gray-800">{user?.displayName}</p>
                <p className="text-xs text-gray-400">{user?.email}</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Experience */}
              <div>
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 block ml-1">Experience Level</label>
                <select
                  disabled={hasApplied}
                  {...register("experience", { required: "Experience is required" })}
                  className="select select-bordered w-full bg-gray-50 focus:bg-white"
                >
                  <option value="">Select Level</option>
                  <option value="beginner">Beginner (0-2 Years)</option>
                  <option value="mid-level">Mid-Level (2-5 Years)</option>
                  <option value="experienced">Experienced (5+ Years)</option>
                </select>
                {errors.experience && <p className="text-red-500 text-[10px] mt-1 font-bold">{errors.experience.message}</p>}
              </div>

              {/* Category */}
              <div>
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 block ml-1">Teaching Category</label>
                <select
                  disabled={hasApplied}
                  {...register("category", { required: "Category is required" })}
                  className="select select-bordered w-full bg-gray-50 focus:bg-white"
                >
                  <option value="">Select Domain</option>
                  <option value="Web Development">Web Development</option>
                  <option value="Digital Marketing">Digital Marketing</option>
                  <option value="Data Science">Data Science</option>
                  <option value="Graphic Design">Graphic Design</option>
                </select>
              </div>
            </div>

            {/* Professional Title */}
            <div>
              <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 block ml-1">Professional Title</label>
              <input
                type="text"
                disabled={hasApplied}
                placeholder="e.g. Senior Software Engineer"
                {...register("title", { required: "Professional title is required" })}
                className="input input-bordered w-full bg-gray-50 focus:bg-white"
              />
              {errors.title && <p className="text-red-500 text-[10px] mt-1 font-bold">{errors.title.message}</p>}
            </div>

            {/* Submit Button */}
            <div className="pt-4">
              <button
                disabled={becomeTeacherMutation.isPending || hasApplied}
                type="submit"
                className={`btn btn-primary w-full btn-lg shadow-xl shadow-indigo-100 rounded-2xl ${
                  hasApplied ? "btn-disabled opacity-50" : ""
                }`}
              >
                {becomeTeacherMutation.isPending ? (
                  <span className="flex items-center gap-2">
                    <span className="loading loading-spinner"></span> Processing...
                  </span>
                ) : (
                  "Submit Application"
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default BeTeacher;