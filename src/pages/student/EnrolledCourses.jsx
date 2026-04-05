import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router";
import { getFirestore, collection, getDocs, query, where } from "firebase/firestore";
import LoaderDotted from "../../components/common/LoaderDotted";
import useAuth from "../../hooks/useAuth";
import ContentNotFound from "../../components/common/ContentNotFound";

const db = getFirestore();

export default function EnrolledCourses() {
  const { user } = useAuth();

  // 1. Fetch Enrollments from Firestore
  const { data: enrolledCourses = [], isLoading } = useQuery({
    queryKey: ["enrolledCourses", user?.email],
    queryFn: async () => {
      const q = query(
        collection(db, "enrollments"), 
        where("studentEmail", "==", user?.email)
      );
      
      const querySnapshot = await getDocs(q);
      return querySnapshot.docs.map(doc => ({
        _id: doc.id,
        ...doc.data()
      }));
    },
    enabled: !!user?.email,
  });

  if (isLoading) return (
    <div className="min-h-[60vh] flex items-center justify-center">
      <LoaderDotted />
    </div>
  );

  if (enrolledCourses.length === 0)
    return <ContentNotFound title="You haven't enrolled in any courses yet!" />;

  return (
    <div className="p-6 animate-fadeIn">
      <div className="mb-8">
        <h2 className="text-3xl font-black text-gray-800 tracking-tight">My Learning</h2>
        <p className="text-gray-500">Pick up right where you left off.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
        {enrolledCourses.map((enrollment) => (
          <div
            key={enrollment._id}
            className="bg-white rounded-3xl shadow-sm border border-gray-100 p-5 flex flex-col hover:shadow-xl transition-all duration-300 group"
          >
            {/* Course Image Snapshot */}
            <div className="overflow-hidden rounded-2xl mb-5 h-44">
              <img
                src={enrollment.courseImage || "https://via.placeholder.com/400x225"}
                alt={enrollment.courseTitle}
                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
              />
            </div>

            <div className="flex-grow">
              <h2 className="text-xl font-bold text-gray-800 mb-2 line-clamp-2">
                {enrollment.courseTitle}
              </h2>
              <p className="text-sm text-gray-500 mb-6">
                Instructor: <span className="font-semibold text-gray-700">
                  {enrollment.instructorName || "Expert"}
                </span>
              </p>
            </div>

            <Link
              to={`/dashboard/assignments/${enrollment.courseId}`}
              className="w-full bg-indigo-600 text-white py-3 rounded-xl font-bold text-center hover:bg-indigo-700 shadow-lg shadow-indigo-100 transition-all active:scale-95"
            >
              Continue Learning
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}