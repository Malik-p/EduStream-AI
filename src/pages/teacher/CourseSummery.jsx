import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { useParams } from "react-router";
import { toast } from "react-toastify";
import { 
  getFirestore, 
  doc, 
  getDoc, 
  collection, 
  getDocs, 
  query, 
  where, 
  addDoc 
} from "firebase/firestore"; 
import LoaderDotted from "../../components/common/LoaderDotted";
import useAuth from "../../hooks/useAuth";
import HeadTag from "../../components/common/HeadTag";

const db = getFirestore();

const CourseSummery = () => {
  const { courseId } = useParams();
  const [modalOpen, setModalOpen] = useState(false);
  const queryClient = useQueryClient();
  const { register, handleSubmit, reset } = useForm();
  const { user } = useAuth();

  // 1. Fetch Course Name/Details
  const { data: courseInfo = {} } = useQuery({
    queryKey: ["courseInfo", courseId],
    queryFn: async () => {
      const docRef = doc(db, "courses", courseId);
      const docSnap = await getDoc(docRef);
      return docSnap.exists() ? docSnap.data() : { title: "Unknown Course" };
    },
    enabled: !!courseId,
  });

  // 2. Aggregate Stats: Enrollments, Assignments, and Submissions
  const { data: courseStats, isLoading } = useQuery({
    queryKey: ["courseStats", courseId],
    queryFn: async () => {
      const enrollQuery = query(collection(db, "enrollments"), where("courseId", "==", courseId));
      const assignQuery = query(collection(db, "assignments"), where("courseId", "==", courseId));
      const submitQuery = query(collection(db, "submissions"), where("courseId", "==", courseId));

      const [enrollSnap, assignSnap, submitSnap] = await Promise.all([
        getDocs(enrollQuery),
        getDocs(assignQuery),
        getDocs(submitQuery)
      ]);

      return {
        enrollmentCount: enrollSnap.size,
        assignmentCount: assignSnap.size,
        submissionCount: submitSnap.size,
      };
    },
    enabled: !!courseId,
  });

  // 3. Mutation: Create Assignment
  const addAssignmentMutation = useMutation({
    mutationFn: async (newAssignment) => {
      return await addDoc(collection(db, "assignments"), {
        ...newAssignment,
        courseId: courseId,
        teacherEmail: user.email,
        createdAt: new Date().toISOString(),
        studentSubmission: [] // Initialize empty submission tracking
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries(["courseStats", courseId]);
      toast.success("Assignment published to students!");
      setModalOpen(false);
      reset();
    },
    onError: () => toast.error("Database error: Could not save assignment."),
  });

  if (isLoading) return <LoaderDotted />;

  return (
    <div className="p-4 md:p-8 animate-fadeIn">
      <HeadTag title={`Stats | ${courseInfo.title}`} />
      
      <div className="mb-8">
        <h2 className="text-3xl font-black text-gray-800 tracking-tight">
          Class Analytics
        </h2>
        <p className="text-indigo-600 font-bold uppercase text-xs tracking-widest">
          {courseInfo.title}
        </p>
      </div>

      {/* STAT CARDS */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
        <StatCard title="Total Students" count={courseStats?.enrollmentCount} color="border-blue-500" />
        <StatCard title="Active Tasks" count={courseStats?.assignmentCount} color="border-purple-500" />
        <StatCard title="Submissions" count={courseStats?.submissionCount} color="border-green-500" />
      </div>

      {/* ACTIONS */}
      {(user.role === "teacher" || user.role === "admin") && (
        <div className="bg-gray-50 p-6 rounded-2xl border border-dashed border-gray-300 flex justify-between items-center">
          <div>
            <h4 className="font-bold text-gray-700">Course Management</h4>
            <p className="text-sm text-gray-500">Add new assignments or quizzes for your students.</p>
          </div>
          <button onClick={() => setModalOpen(true)} className="btn btn-primary shadow-lg shadow-indigo-100 px-8">
            + New Assignment
          </button>
        </div>
      )}

      {/* MODAL */}
      {modalOpen && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/60 z-[100] backdrop-blur-sm p-4">
          <div className="bg-white p-8 rounded-3xl w-full max-w-md shadow-2xl animate-popIn">
            <h3 className="text-2xl font-black text-gray-800 mb-6">Create Assignment</h3>
            <form onSubmit={handleSubmit((data) => addAssignmentMutation.mutate(data))} className="space-y-5">
              <div>
                <label className="text-xs font-bold text-gray-400 uppercase ml-1">Task Title</label>
                <input {...register("title", { required: true })} className="input input-bordered w-full mt-1" placeholder="e.g. Project Proposal" />
              </div>

              <div>
                <label className="text-xs font-bold text-gray-400 uppercase ml-1">Due Date</label>
                <input type="date" min={new Date().toISOString().split("T")[0]} {...register("deadline", { required: true })} className="input input-bordered w-full mt-1" />
              </div>

              <div>
                <label className="text-xs font-bold text-gray-400 uppercase ml-1">Instructions</label>
                <textarea {...register("description", { required: true })} className="textarea textarea-bordered w-full h-28 mt-1" placeholder="Describe the task expectations..." />
              </div>

              <div className="flex gap-3 pt-4">
                <button type="button" onClick={() => setModalOpen(false)} className="btn btn-ghost flex-1">Cancel</button>
                <button type="submit" className="btn btn-primary flex-1" disabled={addAssignmentMutation.isPending}>
                  {addAssignmentMutation.isPending ? "Publishing..." : "Publish Task"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

const StatCard = ({ title, count, color }) => (
  <div className={`bg-white shadow-xl p-8 rounded-3xl border-b-8 ${color} transition-transform hover:-translate-y-2`}>
    <h4 className="text-gray-400 font-bold uppercase text-[10px] tracking-widest">{title}</h4>
    <p className="text-4xl font-black text-gray-800 mt-2">{count || 0}</p>
  </div>
);

export default CourseSummery;