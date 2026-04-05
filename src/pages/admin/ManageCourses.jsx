import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Link } from "react-router";
import { toast } from "react-toastify";
import Swal from "sweetalert2";
import { 
  getFirestore, 
  collection, 
  getDocs, 
  doc, 
  updateDoc, 
  query, 
  orderBy 
} from "firebase/firestore"; 
import ContentNotFound from "../../components/common/ContentNotFound";
import LoaderSpinner from "../../components/common/LoaderSpinner";
import useAuth from "../../hooks/useAuth";

const db = getFirestore();

// Changed function name to ManageCourses
export default function ManageCourses() {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  // 1. Fetch Logic: queryKey updated to 'admin-manage-courses'
  const { data: courses = [], isLoading } = useQuery({
    queryKey: ["admin-manage-courses"],
    queryFn: async () => {
      const q = query(collection(db, "courses"), orderBy("createdAt", "desc"));
      const querySnapshot = await getDocs(q);
      
      return querySnapshot.docs.map(doc => ({
        _id: doc.id,
        ...doc.data()
      }));
    },
    enabled: !!user,
  });

  // 2. Status Update Mutation
  const updateStatus = useMutation({
    mutationFn: async ({ id, status }) => {
      const courseRef = doc(db, "courses", id);
      await updateDoc(courseRef, { status });
    },
    onSuccess: () => {
      toast.success("Course status updated successfully!");
      queryClient.invalidateQueries(["admin-manage-courses"]);
    },
    onError: (error) => {
      toast.error("Failed to update status");
      console.error("Firestore Error:", error);
    },
  });

  const handleStatusChange = (id, status) => {
    Swal.fire({
      title: `Confirm ${status}?`,
      text: `Are you sure you want to mark this course as ${status}?`,
      icon: "question",
      showCancelButton: true,
      confirmButtonColor: status === "approved" ? "#10b981" : "#ef4444",
      confirmButtonText: `Yes, ${status}`,
    }).then((result) => {
      if (result.isConfirmed) {
        updateStatus.mutate({ id, status });
      }
    });
  };

  if (isLoading) return <LoaderSpinner />;

  if (courses.length === 0)
    return <ContentNotFound title="No Courses in Database" />;

  return (
    <div className="p-6 bg-white rounded-xl shadow-sm border border-gray-100">
      <div className="flex justify-between items-center mb-8">
        <h2 className="text-2xl font-black text-gray-800 tracking-tight">Manage All Courses</h2>
        <div className="badge badge-outline p-4 font-bold text-gray-500">
          Total: {courses.length}
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="table table-zebra w-full min-w-[1000px]">
          <thead className="bg-gray-50 text-gray-600">
            <tr>
              <th className="rounded-l-lg">Preview</th>
              <th>Course Title</th>
              <th>Instructor</th>
              <th>Status</th>
              <th className="text-center">Details</th>
              <th className="rounded-r-lg">Decision</th>
            </tr>
          </thead>
          <tbody>
            {courses.map((course) => (
              <tr key={course._id} className="hover">
                <td>
                  <div className="avatar">
                    <div className="mask mask-squircle w-12 h-12">
                      <img src={course.image || "https://via.placeholder.com/150"} alt="Course" />
                    </div>
                  </div>
                </td>
                <td className="font-bold text-gray-700">{course.title}</td>
                <td>
                   <div className="text-sm font-medium">{course.instructorName || "Unknown"}</div>
                   <div className="text-xs text-gray-400">{course.instructorEmail}</div>
                </td>

                <td>
                  <span className={`badge font-bold py-3 px-4 ${
                    course.status === "approved" ? "badge-success text-white" : 
                    course.status === "rejected" ? "badge-error text-white" : 
                    "badge-warning"
                  }`}>
                    {course.status || "pending"}
                  </span>
                </td>
                
                <td className="text-center">
                  <Link
                    to={`/dashboard/courses/${course._id}`}
                    className={`btn btn-sm btn-ghost text-indigo-600 ${course.status !== "approved" ? "btn-disabled opacity-50" : ""}`}
                  >
                    View Progress
                  </Link>
                </td>
                
                <td>
                  <div className="flex gap-2">
                    <button
                      className="btn btn-xs btn-success text-white"
                      disabled={course.status === "approved" || updateStatus.isPending}
                      onClick={() => handleStatusChange(course._id, "approved")}
                    >
                      Approve
                    </button>
                    <button
                      className="btn btn-xs btn-outline btn-error"
                      disabled={course.status === "rejected" || updateStatus.isPending}
                      onClick={() => handleStatusChange(course._id, "rejected")}
                    >
                      Reject
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}