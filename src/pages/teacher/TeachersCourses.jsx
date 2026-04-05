import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Link } from "react-router";
import { toast } from "react-toastify";
import Swal from "sweetalert2";
import { 
  getFirestore, 
  collection, 
  getDocs, 
  query, 
  where, 
  doc, 
  deleteDoc 
} from "firebase/firestore"; 
import LoaderDotted from "../../components/common/LoaderDotted";
import useAuth from "../../hooks/useAuth";
import UpdateCourse from "./UpdateCourse";
import HeadTag from "../../components/common/HeadTag";

const db = getFirestore();

export default function TeachersCourses() {
  const [isUpdateModalOpen, setIsUpdateModalOpen] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const { user } = useAuth();
  const queryClient = useQueryClient();

  // 1. Fetch Instructor-Specific Courses
  const { data: courses = [], isLoading, refetch } = useQuery({
    queryKey: ["my-courses", user?.email],
    queryFn: async () => {
      const q = query(
        collection(db, "courses"), 
        where("instructorEmail", "==", user.email)
      );

      const querySnapshot = await getDocs(q);
      return querySnapshot.docs.map(doc => ({
        _id: doc.id,
        ...doc.data()
      }));
    },
    enabled: !!user?.email,
  });

  // 2. Delete Mutation
  const deleteMutation = useMutation({
    mutationFn: async (id) => {
      await deleteDoc(doc(db, "courses", id));
    },
    onSuccess: () => {
      toast.success("Course removed from platform.");
      queryClient.invalidateQueries(["my-courses", user.email]);
    },
    onError: () => toast.error("Failed to delete course."),
  });

  const handleDelete = (id) => {
    Swal.fire({
      title: "Delete Course?",
      text: "This will remove all student access and course data permanently.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#ef4444",
      confirmButtonText: "Yes, Delete It",
    }).then((result) => {
      if (result.isConfirmed) {
        deleteMutation.mutate(id);
      }
    });
  };

  const handleEdit = (course) => {
    setSelectedCourse(course);
    setIsUpdateModalOpen(true);
  };

  if (isLoading) return <LoaderDotted />;

  return (
    <div className="p-4 md:p-8 animate-fadeIn">
      <HeadTag title="EduStream AI | My Courses" />
      
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-10 gap-4">
        <div>
          <h2 className="text-3xl font-black text-gray-800 tracking-tight">My Courses</h2>
          <p className="text-gray-500">Manage your curriculum and track student progress.</p>
        </div>
        <Link to="/dashboard/add-course" className="btn btn-primary shadow-lg shadow-indigo-100">
          + Create New Course
        </Link>
      </div>

      {courses.length === 0 ? (
        <div className="bg-white border-2 border-dashed border-gray-200 p-20 rounded-3xl text-center">
          <div className="max-w-xs mx-auto">
            <p className="text-gray-400 font-medium mb-6">Your teaching library is empty. Ready to share your expertise?</p>
            <Link to="/dashboard/add-course" className="btn btn-outline btn-primary px-10">
              Launch Your First Course
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
          {courses.map((course) => (
            <div
              key={course._id}
              className="group bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden flex flex-col hover:shadow-xl transition-all duration-300"
            >
              <div className="relative h-48 overflow-hidden">
                <img
                  src={course.image || "https://via.placeholder.com/400x225"}
                  alt={course.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute top-4 right-4">
                  <span className={`badge py-3 px-4 font-bold border-none shadow-sm ${
                    course.status === "approved" ? "bg-green-100 text-green-700" :
                    course.status === "rejected" ? "bg-red-100 text-red-700" :
                    "bg-amber-100 text-amber-700"
                  }`}>
                    {course.status || "pending"}
                  </span>
                </div>
              </div>

              <div className="p-6 flex-grow flex flex-col">
                <h3 className="text-xl font-bold text-gray-800 mb-2 line-clamp-1">{course.title}</h3>
                <div className="flex items-center justify-between mb-6">
                  <span className="text-2xl font-black text-indigo-600">${course.price}</span>
                  <div className="flex flex-col items-end">
                    <span className="text-[10px] uppercase font-bold text-gray-400 tracking-widest">Enrolled</span>
                    <span className="font-bold text-gray-700">{course.totalEnrolled || 0} Students</span>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2 mt-auto">
                  <button
                    onClick={() => handleEdit(course)}
                    className="btn btn-sm btn-outline border-gray-200 text-gray-600 hover:bg-gray-50 hover:border-gray-300"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(course._id)}
                    className="btn btn-sm btn-outline btn-error opacity-60 hover:opacity-100"
                  >
                    Delete
                  </button>
                  <Link
                    to={`${course._id}`}
                    className={`btn btn-sm shadow-sm ${
                      course.status === "approved" 
                        ? "btn-primary" 
                        : "btn-disabled bg-gray-100 text-gray-300"
                    }`}
                  >
                    Details
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <UpdateCourse
        course={selectedCourse}
        isOpen={isUpdateModalOpen}
        setIsOpen={setIsUpdateModalOpen}
        refetch={refetch}
      />
    </div>
  );
}