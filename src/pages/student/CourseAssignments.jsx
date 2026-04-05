import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { useParams } from "react-router";
import { getFirestore, collection, getDocs, query, where, doc, getDoc } from "firebase/firestore";
import { HiSparkles } from "react-icons/hi"; // For the AI button
import AssignmentModal from "../../components/common/AssignmentModal";
import GiveFeedbackModal from "../../components/common/GiveFeedbackModal";
import LoaderDotted from "../../components/common/LoaderDotted";
import useAuth from "../../hooks/useAuth";
import { getAssignmentHintAI } from "../../utils/geminiProvider"; // Import the tutor utility

const db = getFirestore();

const CourseAssignments = () => {
  const { courseId } = useParams();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isAssignmentModalOpen, setIsAssignmentModalOpen] = useState(false);
  const [selectedAssignmentId, setSelectedAssignmentId] = useState(null);

  // AI States
  const [aiHint, setAiHint] = useState("");
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [activeAiId, setActiveAiId] = useState(null); // Track which specific assignment is "thinking"

  // 1. Fetch Course Info
  const { data: courseInfo = {} } = useQuery({
    queryKey: ["courseInfo", courseId],
    queryFn: async () => {
      const docRef = doc(db, "courses", courseId);
      const docSnap = await getDoc(docRef);
      return docSnap.exists() ? docSnap.data() : {};
    },
    enabled: !!courseId,
  });

  // 2. Fetch Assignments & Submissions
  const {
    data: assignments = [],
    isLoading,
    isError,
  } = useQuery({
    queryKey: ["assignments", courseId, user?.email],
    queryFn: async () => {
      const qAssignments = query(collection(db, "assignments"), where("courseId", "==", courseId));
      const assignmentSnap = await getDocs(qAssignments);
      const allAssignments = assignmentSnap.docs.map(doc => ({ _id: doc.id, ...doc.data() }));

      const qSubmissions = query(
        collection(db, "submissions"), 
        where("courseId", "==", courseId),
        where("studentEmail", "==", user?.email)
      );
      const submissionSnap = await getDocs(qSubmissions);
      const mySubmissions = submissionSnap.docs.map(doc => doc.data().assignmentId);

      return allAssignments.map(asm => ({
        ...asm,
        isSubmitted: mySubmissions.includes(asm._id)
      }));
    },
    enabled: !!courseId && !!user?.email,
  });

  // --- AI HINT HANDLER ---
  const handleGetAiHint = async (assignment) => {
    setActiveAiId(assignment._id);
    setIsAiLoading(true);
    
    const hint = await getAssignmentHintAI(assignment.title, assignment.description);
    
    setAiHint(hint);
    setIsAiLoading(false);
    // Open a simple alert or use a DaisyUI modal to show the hint
    document.getElementById('ai_hint_modal').showModal();
  };

  // 3. Fetch feedbacks
  const { data: existingFeedbacks = [] } = useQuery({
    queryKey: ["feedbacks", courseId, user?.email],
    queryFn: async () => {
      const q = query(
        collection(db, "feedbacks"), 
        where("courseId", "==", courseId),
        where("studentEmail", "==", user?.email)
      );
      const snap = await getDocs(q);
      return snap.docs.map(doc => ({ _id: doc.id, ...doc.data() }));
    },
    enabled: !!courseId && !!user?.email,
  });

  const onOpenSubmission = (assignmentId) => {
    setSelectedAssignmentId(assignmentId);
    setIsAssignmentModalOpen(true);
  };

  if (isLoading) return <LoaderDotted />;
  if (isError) return <p className="text-red-500 mt-10 text-center">Error loading data.</p>;

  return (
    <div className="p-6 bg-white rounded-xl shadow-sm border border-gray-100 animate-fadeIn">
      <div className="flex justify-between items-center mb-8">
        <div>
           <h2 className="text-2xl font-black text-gray-800 tracking-tight">Assignments</h2>
           <p className="text-indigo-600 font-medium italic text-sm">Course: {courseInfo.title}</p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="btn btn-primary shadow-lg shadow-indigo-100"
        >
          {existingFeedbacks.length > 0 ? "Edit Feedback" : "Give Feedback"}
        </button>
      </div>

      {assignments.length === 0 ? (
        <div className="text-center py-20 bg-gray-50 rounded-2xl">
           <p className="text-gray-400 font-medium">No assignments have been posted yet.</p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-gray-100">
          <table className="table w-full">
            <thead className="bg-gray-50">
              <tr className="text-gray-500 uppercase text-xs">
                <th>Title & AI Help</th>
                <th>Task Description</th>
                <th>Deadline</th>
                <th className="text-center">Status</th>
              </tr>
            </thead>
            <tbody>
              {assignments.map((assignment) => (
                <tr key={assignment._id} className="hover:bg-gray-50/50 transition-colors">
                  <td>
                    <div className="flex flex-col gap-2">
                      <span className="font-bold text-gray-700">{assignment.title}</span>
                      {!assignment.isSubmitted && (
                        <button 
                          onClick={() => handleGetAiHint(assignment)}
                          disabled={isAiLoading && activeAiId === assignment._id}
                          className="btn btn-xs w-fit bg-indigo-50 text-indigo-600 border-none hover:bg-indigo-600 hover:text-white rounded-full transition-all"
                        >
                          {isAiLoading && activeAiId === assignment._id ? (
                            <span className="loading loading-spinner loading-xs"></span>
                          ) : (
                            <HiSparkles className="text-sm mr-1" />
                          )}
                          AI Hint
                        </button>
                      )}
                    </div>
                  </td>
                  <td className="max-w-xs text-gray-500 text-sm whitespace-pre-wrap">{assignment.description}</td>
                  <td className="text-xs font-semibold">
                    <span className={new Date(assignment.deadline) < new Date() ? "text-red-500" : "text-gray-600"}>
                        {new Date(assignment.deadline).toLocaleString()}
                    </span>
                  </td>
                  <td className="text-center">
                    {assignment.isSubmitted ? (
                      <span className="badge badge-success text-white font-bold py-3 px-4">✓ Submitted</span>
                    ) : (
                      <button
                        onClick={() => onOpenSubmission(assignment._id)}
                        className="btn btn-sm bg-indigo-600 hover:bg-indigo-700 text-white px-6 rounded-lg border-none"
                      >
                        Submit Now
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* --- AI HINT DIALOG (DaisyUI) --- */}
      <dialog id="ai_hint_modal" className="modal modal-bottom sm:modal-middle">
        <div className="modal-box bg-white rounded-3xl p-8 border border-indigo-100">
          <div className="flex items-center gap-3 mb-4">
            <div className="bg-indigo-100 p-2 rounded-xl">
               <HiSparkles className="text-2xl text-indigo-600" />
            </div>
            <h3 className="font-black text-xl text-gray-800">AI Study Buddy</h3>
          </div>
          <div className="bg-indigo-50 p-6 rounded-2xl border border-indigo-100 leading-relaxed text-gray-700 italic">
            "{aiHint}"
          </div>
          <div className="modal-action">
            <form method="dialog">
              <button className="btn bg-gray-900 text-white hover:bg-black rounded-xl px-8 border-none" onClick={() => setActiveAiId(null)}>Got it!</button>
            </form>
          </div>
        </div>
      </dialog>

      {/* Other Modals */}
      {isModalOpen && (
        <GiveFeedbackModal
          setIsModalOpen={setIsModalOpen}
          courseId={courseId}
          existingFeedbacks={existingFeedbacks}
          queryClient={queryClient}
        />
      )}

      {isAssignmentModalOpen && (
        <AssignmentModal
          setIsAssignmentModalOpen={setIsAssignmentModalOpen}
          assignmentId={selectedAssignmentId}
          courseId={courseId}
          queryClient={queryClient}
        />
      )}
    </div>
  );
};

export default CourseAssignments;