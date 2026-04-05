import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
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

// Renamed to ManageTeachers
const ManageTeachers = () => {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  // 1. Fetch Teacher Requests - queryKey updated for consistency
  const { data = { teachers: [] }, isLoading } = useQuery({
    queryKey: ["admin-manage-teachers"],
    queryFn: async () => {
      const q = query(collection(db, "teacherRequests"), orderBy("status", "desc")); 
      const querySnapshot = await getDocs(q);
      
      return {
        teachers: querySnapshot.docs.map(doc => ({
          _id: doc.id,
          ...doc.data()
        }))
      };
    },
    enabled: !!user,
  });

  // 2. Mutation: Updates request status and grants 'teacher' role in user collection
  const statusMutation = useMutation({
    mutationFn: async ({ id, status, email }) => {
      const requestRef = doc(db, "teacherRequests", id);
      await updateDoc(requestRef, { status });

      if (status === "approved" && email) {
        const userRef = doc(db, "users", email);
        await updateDoc(userRef, { role: "teacher" });
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries(["admin-manage-teachers"]);
      toast.success("Teacher request updated successfully!");
    },
    onError: (error) => {
      toast.error("Failed to update status.");
      console.error("Firestore Error:", error);
    },
  });

  const handleStatusChange = (id, status, email) => {
    Swal.fire({
      title: `Confirm ${status}?`,
      text: status === "approved" 
        ? "This will grant this user Teacher permissions." 
        : "This will decline their application.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: status === "approved" ? "#22c55e" : "#ef4444",
      confirmButtonText: `Yes, ${status}`,
    }).then((result) => {
      if (result.isConfirmed) {
        statusMutation.mutate({ id, status, email });
      }
    });
  };

  if (isLoading) return <LoaderSpinner />;

  if (!data?.teachers || data.teachers.length === 0)
    return <ContentNotFound title="No Teacher Requests Found" />;

  return (
    <div className="p-6 bg-white rounded-2xl shadow-sm border border-gray-100">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-black text-gray-800 tracking-tight">Manage Teacher Applications</h2>
        <span className="badge badge-ghost font-mono uppercase text-[10px] tracking-widest p-3">
          Admin Portal
        </span>
      </div>

      <div className="overflow-x-auto">
        <table className="table w-full min-w-[1000px]">
          <thead className="bg-gray-50/50">
            <tr className="text-gray-500 uppercase text-xs text-left">
              <th className="text-center">Applicant</th>
              <th>Background Info</th>
              <th>Category</th>
              <th>Experience</th>
              <th>Current Status</th>
              <th className="text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {data.teachers.map((teacher) => (
              <tr key={teacher._id} className="hover:bg-gray-50/50 transition-colors border-b border-gray-50">
                <td className="py-4">
                  <div className="flex flex-col items-center">
                    <img
                      src={teacher.photoURL || "https://img.daisyui.com/images/profile/demo/batperson@192.webp"}
                      className="w-12 h-12 rounded-full ring-2 ring-indigo-50 object-cover"
                      alt={teacher.name}
                    />
                  </div>
                </td>
                <td>
                  <p className="font-bold text-gray-800">{teacher.name}</p>
                  <p className="text-xs text-gray-400">{teacher.email}</p>
                  <p className="text-xs italic text-indigo-500 mt-1">"{teacher.title}"</p>
                </td>
                <td>
                  <span className="badge badge-outline text-xs">{teacher.category}</span>
                </td>
                <td className="text-gray-600 font-medium">
                  {teacher.experience}
                </td>
                <td>
                  <span className={`badge py-3 px-4 font-bold text-[10px] uppercase tracking-wider ${
                    teacher.status === "approved" ? "badge-success text-white" :
                    teacher.status === "rejected" ? "badge-error text-white" :
                    "badge-warning"
                  }`}>
                    {teacher.status || "pending"}
                  </span>
                </td>
                <td className="text-right">
                  <div className="flex justify-end gap-2">
                    <button
                      disabled={teacher.status !== "pending" || statusMutation.isPending}
                      className="btn btn-sm btn-success text-white"
                      onClick={() => handleStatusChange(teacher._id, "approved", teacher.email)}
                    >
                      Approve
                    </button>
                    <button
                      disabled={teacher.status !== "pending" || statusMutation.isPending}
                      className="btn btn-sm btn-outline btn-error"
                      onClick={() => handleStatusChange(teacher._id, "rejected", teacher.email)}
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
};

export default ManageTeachers;