import { useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { toast } from "react-toastify";
import { getFirestore, doc, updateDoc } from "firebase/firestore";
import handleUpload from "../../utils/ImageUploadApi";
import { useEffect } from "react";

const db = getFirestore();

const UpdateCourse = ({ isOpen, setIsOpen, course, refetch }) => {
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    setValue
  } = useForm();

  // Reset form with course data when modal opens
  useEffect(() => {
    if (course) {
      setValue("title", course.title);
      setValue("price", course.price);
      setValue("description", course.description);
    }
  }, [course, setValue]);

  // 1. Image Upload Mutation
  const uploadImageMutation = useMutation({
    mutationFn: handleUpload,
  });

  // 2. Firestore Update Mutation
  const updateCourseMutation = useMutation({
    mutationFn: async (updatedData) => {
      const courseRef = doc(db, "courses", course._id);
      return await updateDoc(courseRef, updatedData);
    },
    onSuccess: () => {
      toast.success("Course details synchronized!");
      refetch(); 
      setIsOpen(false);
    },
    onError: (err) => {
      toast.error("Update failed. Please try again.");
      console.error(err);
    },
  });

  const onSubmit = async (data) => {
    try {
      let finalImageUrl = course.image;

      // Logic: Only upload if user actually browsed for a new file
      if (data.image && data.image.length > 0) {
        const imageFile = data.image[0];
        finalImageUrl = await uploadImageMutation.mutateAsync(imageFile);
      }

      const updatedCourseData = {
        title: data.title,
        price: parseFloat(data.price),
        description: data.description,
        image: finalImageUrl,
        lastUpdated: new Date().toISOString()
      };

      updateCourseMutation.mutate(updatedCourseData);
    } catch (error) {
      toast.error("Image processing error.");
    }
  };

  const closeModal = () => {
    setIsOpen(false);
  };

  if (!isOpen) return null;

  return (
    <div 
      className="fixed inset-0 bg-gray-900/40 z-[100] flex justify-center items-center backdrop-blur-md p-4"
      onClick={closeModal} // Close on clicking the backdrop
    >
      <div 
        className="bg-white w-full max-w-xl rounded-3xl p-8 shadow-2xl relative animate-popIn"
        onClick={(e) => e.stopPropagation()} // Prevent closing when clicking inside the form
      >
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h2 className="text-2xl font-black text-gray-800 tracking-tight">Edit Course</h2>
            <p className="text-xs font-bold text-indigo-500 uppercase tracking-widest mt-1">Updates will go live instantly</p>
          </div>
          <button
            onClick={closeModal}
            className="btn btn-circle btn-sm btn-ghost"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {/* Title */}
          <div>
            <label className="text-[10px] font-black text-gray-400 uppercase tracking-tighter mb-2 block ml-1">Course Title</label>
            <input
              {...register("title", { required: "Title is required" })}
              className="w-full input input-bordered bg-gray-50 focus:bg-white transition-all"
            />
            {errors.title && <p className="text-red-500 text-xs mt-1">{errors.title.message}</p>}
          </div>

          {/* Price */}
          <div>
            <label className="text-[10px] font-black text-gray-400 uppercase tracking-tighter mb-2 block ml-1">Price (USD)</label>
            <input
              type="number"
              step="0.01"
              {...register("price", { required: "Price is required" })}
              className="w-full input input-bordered bg-gray-50 focus:bg-white transition-all"
            />
          </div>

          {/* Description */}
          <div>
            <label className="text-[10px] font-black text-gray-400 uppercase tracking-tighter mb-2 block ml-1">Description</label>
            <textarea
              {...register("description", { required: "Description is required" })}
              className="w-full textarea textarea-bordered h-28 bg-gray-50 focus:bg-white transition-all"
            />
          </div>

          {/* Thumbnail */}
          <div className="bg-indigo-50/50 p-4 rounded-2xl border border-indigo-100">
            <label className="text-[10px] font-black text-indigo-400 uppercase tracking-tighter mb-2 block">Change Cover Image</label>
            <input
              type="file"
              accept="image/*"
              {...register("image")}
              className="file-input file-input-bordered file-input-primary w-full file-input-sm"
            />
            <p className="text-[10px] text-indigo-400 mt-2 italic font-medium">Keep empty to maintain current image.</p>
          </div>

          {/* Footer Actions */}
          <div className="pt-4 flex gap-3">
            <button
              type="button"
              onClick={closeModal}
              className="btn btn-ghost flex-1 rounded-xl"
            >
              Discard
            </button>
            <button
              type="submit"
              className="btn btn-primary flex-[2] rounded-xl shadow-lg shadow-indigo-100"
              disabled={uploadImageMutation.isPending || updateCourseMutation.isPending}
            >
              {uploadImageMutation.isPending || updateCourseMutation.isPending ? (
                <span className="flex items-center gap-2">
                   <span className="loading loading-spinner loading-xs"></span>
                   Syncing...
                </span>
              ) : "Save Changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default UpdateCourse;