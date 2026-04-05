import { useMutation } from "@tanstack/react-query";
import { useRef, useState } from "react";
import { useForm } from "react-hook-form";
import StarRatings from "react-star-ratings";
import { toast } from "react-toastify";
import { getFirestore, collection, addDoc, doc, updateDoc } from "firebase/firestore"; // Firebase Imports
import useAuth from "../../hooks/useAuth";

const db = getFirestore();

export default function GiveFeedbackModal({
  setIsModalOpen,
  courseId,
  existingFeedbacks = [], // Default to empty array to prevent .length errors
  queryClient,
}) {
  const { user } = useAuth();
  const { register, handleSubmit, reset } = useForm();
  const [rating, setRating] = useState(existingFeedbacks[0]?.rating || 3);
  const modalRef = useRef(null);

  // 1. Mutation to ADD Feedback to Firestore
  const addFeedbackMutation = useMutation({
    mutationFn: async (feedbackData) => {
      return await addDoc(collection(db, "feedbacks"), {
        ...feedbackData,
        createdAt: new Date().toISOString(),
        userInfo: {
          displayName: user?.displayName || "Anonymous",
          photoURL: user?.photoURL || "",
          email: user?.email
        }
      });
    },
    onSuccess: () => {
      resetTheModal();
      toast.success("Feedback submitted successfully.");
      queryClient.invalidateQueries(["feedbacks", courseId]);
    },
    onError: (error) => {
      toast.error("Failed to submit feedback.");
      console.error(error);
    },
  });

  // 2. Mutation to UPDATE existing Feedback in Firestore
  const updateFeedbackMutation = useMutation({
    mutationFn: async (updatedData) => {
      const feedbackRef = doc(db, "feedbacks", existingFeedbacks[0]?._id);
      return await updateDoc(feedbackRef, updatedData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries(["feedbacks", courseId]);
      resetTheModal();
      toast.success("Feedback updated successfully.");
    },
    onError: (error) => {
      toast.error("Failed to update feedback.");
      console.error(error);
    },
  });

  const onSubmit = (data) => {
    const feedback = { 
      description: data.description, 
      rating, 
      courseId, 
      studentEmail: user.email 
    };
    addFeedbackMutation.mutate(feedback);
  };

  const onUpdate = (data) => {
    const feedback = { 
      description: data.description, 
      rating,
      updatedAt: new Date().toISOString()
    };
    updateFeedbackMutation.mutate(feedback);
  };

  const resetTheModal = () => {
    reset();
    setRating(3);
    setIsModalOpen(false);
  };

  return (
    <div className="fixed inset-0 bg-black/70 z-50 flex justify-center items-center backdrop-blur-sm p-4">
      <div
        ref={modalRef}
        className="bg-white rounded-xl w-full max-w-md p-8 shadow-2xl relative animate-fadeIn"
      >
        <button
          className="absolute top-4 right-4 text-gray-400 hover:text-red-500 transition-colors"
          onClick={() => setIsModalOpen(false)}
        >
          ✕
        </button>

        <h2 className="text-2xl font-bold mb-2 text-gray-800">Your Opinion Matters</h2>
        <p className="text-gray-500 text-sm mb-6">How was your experience with this course?</p>

        <form
          onSubmit={handleSubmit(
            existingFeedbacks.length > 0 ? onUpdate : onSubmit
          )}
          className="space-y-6"
        >
          <div>
            <label className="block mb-2 text-sm font-semibold text-gray-700">
              Tell us more
            </label>
            <textarea
              {...register("description", { required: true })}
              defaultValue={existingFeedbacks[0]?.description || ""}
              rows={4}
              className="w-full border border-gray-300 rounded-lg p-3 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all"
              placeholder="What did you like or dislike?"
            />
          </div>

          <div className="flex flex-col items-center bg-gray-50 p-4 rounded-lg">
            <label className="block mb-3 text-sm font-semibold text-gray-700">
              Overall Rating
            </label>
            <StarRatings
              rating={rating}
              starRatedColor="#f59e0b"
              starHoverColor="#fbbf24"
              changeRating={(newRating) => setRating(newRating)}
              numberOfStars={5}
              name="rating"
              starDimension="35px"
              starSpacing="4px"
            />
          </div>

          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="btn btn-ghost flex-1"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={addFeedbackMutation.isPending || updateFeedbackMutation.isPending}
              className="btn btn-primary flex-1"
            >
              {addFeedbackMutation.isPending || updateFeedbackMutation.isPending 
                ? "Saving..." 
                : (existingFeedbacks.length > 0 ? "Update" : "Submit")}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}