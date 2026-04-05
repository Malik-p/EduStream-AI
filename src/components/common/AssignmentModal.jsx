import { useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { toast } from "react-toastify";
import { getFirestore, collection, addDoc } from "firebase/firestore"; // Firebase Imports
import useAuth from "../../hooks/useAuth";

const db = getFirestore();

export default function AssignmentModal({
  setIsAssignmentModalOpen,
  assignmentId,
  courseId,
  queryClient,
}) {
  const { user } = useAuth();
  const { register, handleSubmit, reset } = useForm();

  // 1. Updated Mutation to save submission to Firestore
  const submitAssignmentMutation = useMutation({
    mutationFn: async (submissionData) => {
      // Adding document to "submissions" collection
      return await addDoc(collection(db, "submissions"), {
        ...submissionData,
        status: "pending", // Default status so teacher can grade it later
        submittedAt: new Date().toISOString(), // Use ISO string for better sorting
      });
    },
    onSuccess: () => {
      // Refresh the UI so the student sees they have submitted
      queryClient.invalidateQueries(["assignments", courseId]);
      resetTheModal();
      toast.success("Assignment submitted successfully!");
    },
    onError: (error) => {
      toast.error("Failed to submit assignment.");
      console.error("Firestore Error:", error);
    },
  });

  const onSubmit = (data) => {
    const submissionPayload = {
      content: data.submission, // renaming for clarity in DB
      assignmentId,
      courseId,
      studentEmail: user?.email,
      studentName: user?.displayName || "Anonymous Student",
      studentPhoto: user?.photoURL || "",
    };
    submitAssignmentMutation.mutate(submissionPayload);
  };

  const resetTheModal = () => {
    reset();
    setIsAssignmentModalOpen(false);
  };

  return (
    <div className="fixed inset-0 bg-[#00000090] z-50 flex justify-center items-center backdrop-blur-sm transition-all p-4">
      <div className="bg-white rounded-xl w-full max-w-md p-8 shadow-2xl relative animate-fadeIn">
        <button
          className="absolute top-4 right-4 text-gray-400 hover:text-red-500 transition-colors"
          onClick={() => setIsAssignmentModalOpen(false)}
        >
          ✕
        </button>

        <h2 className="text-2xl font-bold mb-2 text-gray-800">Submit Assignment</h2>
        <p className="text-sm text-gray-500 mb-6">Your work will be shared with the instructor for review.</p>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          <div>
            <label className="block mb-2 text-sm font-semibold text-gray-700">
              Your Submission / Links
            </label>
            <textarea
              {...register("submission", { required: true })}
              rows={6}
              className="w-full border border-gray-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
              placeholder="Paste your links or write your answer here..."
            />
          </div>

          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={() => setIsAssignmentModalOpen(false)}
              className="btn btn-ghost"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitAssignmentMutation.isPending}
              className={`btn btn-primary px-8 ${
                submitAssignmentMutation.isPending ? "loading" : ""
              }`}
            >
              {submitAssignmentMutation.isPending ? "Submitting..." : "Submit Now"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}