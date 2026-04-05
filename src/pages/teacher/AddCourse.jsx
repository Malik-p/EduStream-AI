import { useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router";
import { toast } from "react-toastify";
import { getFirestore, collection, addDoc } from "firebase/firestore";
import { useState } from "react"; // Added for AI loading state
import { HiSparkles } from "react-icons/hi"; // Sparkle icon for AI
import useAuth from "../../hooks/useAuth";
import handleUpload from "../../utils/ImageUploadApi";
import HeadTag from "../../components/common/HeadTag";
import { generateSyllabusAI } from "../../utils/geminiProvider"; // Import our AI utility

const db = getFirestore();

export default function AddCourse() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [isAiGenerating, setIsAiGenerating] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    watch, // Added to get current title/category
    setValue, // Added to auto-fill the field
    formState: { errors },
  } = useForm();

  // Watch fields so AI knows what the course is about
  const currentTitle = watch("title");
  const currentCategory = watch("category");

  // --- AI HANDLER ---
  const handleAiGeneration = async () => {
    if (!currentTitle || currentTitle.length < 5) {
      return toast.warning("Please enter a clear course title first!");
    }

    setIsAiGenerating(true);
    const aiResult = await generateSyllabusAI(currentTitle, currentCategory);

    if (aiResult) {
      setValue("description", aiResult); // "Magic" happens here
      toast.success("AI Roadmap Generated!");
    }
    setIsAiGenerating(false);
  };

  // 1. Image Upload Mutation
  const uploadImageMutation = useMutation({
    mutationFn: handleUpload,
  });

  // 2. Firestore Save Mutation
  const saveCourseMutation = useMutation({
    mutationFn: async (courseData) => {
      const docRef = await addDoc(collection(db, "courses"), {
        ...courseData,
        status: "pending",
        totalEnrolled: 0,
        totalSubmissions: 0,
        rating: 5,
        createdAt: new Date().toISOString(),
      });
      return docRef.id;
    },
    onSuccess: () => {
      toast.success("Course submitted for admin review!");
      reset();
      navigate("/dashboard/courses");
    },
    onError: (error) => {
      toast.error("Failed to save course details.");
      console.error(error);
    },
  });

  const onSubmit = async (data) => {
    try {
      const imageFile = data.image[0];
      const imageUrl = await uploadImageMutation.mutateAsync(imageFile);

      const courseFinalData = {
        title: data.title,
        instructorName: user?.displayName || "Anonymous Instructor",
        instructorEmail: user?.email,
        instructorPhoto: user?.photoURL || "",
        price: parseFloat(data.price),
        description: data.description,
        category: data.category,
        image: imageUrl,
      };

      saveCourseMutation.mutate(courseFinalData);
    } catch (error) {
      toast.error("Process failed. Please check image size/type.");
    }
  };

  return (
    <div className="p-4 md:p-10 animate-fadeIn">
      <HeadTag title="EduStream AI | Add New Course" />

      <div className="max-w-3xl mx-auto bg-white rounded-3xl shadow-xl border border-gray-100 overflow-hidden">
        <div className="bg-indigo-600 p-8 text-white">
          <h2 className="text-3xl font-black tracking-tight">Create New Course</h2>
          <p className="text-indigo-100 opacity-80">Share your knowledge with the world.</p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="p-8 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="md:col-span-2">
              <label className="label font-bold text-gray-700">Course Title</label>
              <input
                {...register("title", { required: "Title is required" })}
                className="input input-bordered w-full focus:ring-2 focus:ring-indigo-500"
                placeholder="e.g. Master React.js from Scratch"
              />
              {errors.title && <p className="text-red-500 text-xs mt-1">{errors.title.message}</p>}
            </div>

            <div>
              <label className="label font-bold text-gray-700">Price ($)</label>
              <input
                type="number"
                step="0.01"
                {...register("price", { required: "Price is required" })}
                className="input input-bordered w-full"
                placeholder="49.99"
              />
            </div>

            <div>
              <label className="label font-bold text-gray-700">Category</label>
              <select
                {...register("category", { required: "Category is required" })}
                className="select select-bordered w-full"
              >
                <option value="Web Development">Web Development</option>
                <option value="Digital Marketing">Digital Marketing</option>
                <option value="Graphic Design">Graphic Design</option>
                <option value="Business">Business</option>
              </select>
            </div>
          </div>

          {/* AI DESCRIPTION SECTION */}
          <div>
            <div className="flex justify-between items-end mb-2">
              <label className="label font-bold text-gray-700 pb-0">Course Description</label>
              <button
                type="button"
                onClick={handleAiGeneration}
                disabled={isAiGenerating}
                className="btn btn-xs bg-indigo-50 text-indigo-600 border-indigo-100 hover:bg-indigo-600 hover:text-white rounded-full transition-all"
              >
                {isAiGenerating ? (
                  <span className="loading loading-spinner loading-xs"></span>
                ) : (
                  <HiSparkles className="text-sm mr-1" />
                )}
                Generate with AI
              </button>
            </div>
            <textarea
              {...register("description", { required: "Description is required" })}
              className="textarea textarea-bordered w-full h-40 focus:ring-2 focus:ring-indigo-500"
              placeholder="Provide a detailed roadmap or click 'Generate with AI' to let Gemini help you!"
            />
            {errors.description && <p className="text-red-500 text-xs mt-1">{errors.description.message}</p>}
          </div>

          {/* Image Upload */}
          <div>
            <label className="label font-bold text-gray-700">Course Thumbnail</label>
            <div className="flex items-center justify-center w-full">
              <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-gray-300 rounded-xl cursor-pointer bg-gray-50 hover:bg-gray-100 transition-colors">
                <div className="flex flex-col items-center justify-center pt-5 pb-6">
                  <p className="text-sm text-gray-500 font-medium">Click to upload thumbnail</p>
                </div>
                <input
                  type="file"
                  className="hidden"
                  accept="image/*"
                  {...register("image", { required: "Image is required" })}
                />
              </label>
            </div>
            {errors.image && <p className="text-red-500 text-xs mt-1">{errors.image.message}</p>}
          </div>

          <button
            type="submit"
            disabled={uploadImageMutation.isPending || saveCourseMutation.isPending}
            className="btn btn-primary w-full btn-lg shadow-lg shadow-indigo-100"
          >
            {uploadImageMutation.isPending || saveCourseMutation.isPending ? (
              <span className="flex items-center gap-2">
                <span className="loading loading-spinner"></span> Launching...
              </span>
            ) : "Launch Course Request"}
          </button>
        </form>
      </div>
    </div>
  );
}