import { useQuery } from "@tanstack/react-query";
import { getFirestore, collection, getCountFromServer } from "firebase/firestore"; // Firebase Imports
import statsImage from "../../assets/images/stats.jpg";

const db = getFirestore();

export default function PlatformStats() {
  // 1. Updated Fetch Logic: Getting real counts from Firestore
  const { data: statistics = { totalUsers: 0, totalCourses: 0, totalEnrollments: 0 }, isLoading } = useQuery({
    queryKey: ["statistics"],
    queryFn: async () => {
      // Create references to your collections
      const usersCol = collection(db, "users");
      const coursesCol = collection(db, "courses");
      const enrollCol = collection(db, "enrollments");

      // Use getCountFromServer for high performance / low cost
      const [usersSnap, coursesSnap, enrollSnap] = await Promise.all([
        getCountFromServer(usersCol),
        getCountFromServer(coursesCol),
        getCountFromServer(enrollCol),
      ]);

      return {
        totalUsers: usersSnap.data().count,
        totalCourses: coursesSnap.data().count,
        totalEnrollments: enrollSnap.data().count,
      };
    },
  });

  return (
    <section className="py-16 md:py-32 bg-white">
      <div className="max-w-7xl mx-auto px-6 md:px-10 grid grid-cols-1 md:grid-cols-2 gap-10 items-center">
        {/* Left Side - Stats */}
        <div className="flex flex-col justify-center">
          <h2 className="text-4xl font-bold text-gray-600 mb-2 leading-tight">
            Unlock Your Potential with{" "}
            <span className="text-indigo-600">EduStream AI</span>
          </h2>
          <p className="text-gray-600 mb-10 text-lg">
            AI-powered learning platform for tech, design, freelancing, and
            more.
          </p>
          
          <div className="flex flex-wrap md:flex-nowrap justify-between items-center gap-6">
            {/* Total Users */}
            <div className="flex flex-col">
              <h3 className="text-4xl md:text-5xl lg:text-6xl font-black text-indigo-600">
                {isLoading ? "..." : statistics.totalUsers}+
              </h3>
              <p className="font-bold text-gray-500 uppercase text-xs tracking-widest mt-1">Total Users</p>
            </div>

            <div className="hidden md:block w-0.5 h-16 bg-gray-200"></div>

            {/* Total Courses */}
            <div className="flex flex-col">
              <h3 className="text-4xl md:text-5xl lg:text-6xl font-black text-indigo-600">
                {isLoading ? "..." : statistics.totalCourses}+
              </h3>
              <p className="font-bold text-gray-500 uppercase text-xs tracking-widest mt-1">Courses</p>
            </div>

            <div className="hidden md:block w-0.5 h-16 bg-gray-200"></div>

            {/* Total Enrollments */}
            <div className="flex flex-col">
              <h3 className="text-4xl md:text-5xl lg:text-6xl font-black text-indigo-600">
                {isLoading ? "..." : statistics.totalEnrollments}+
              </h3>
              <p className="font-bold text-gray-500 uppercase text-xs tracking-widest mt-1">
                Enrollments
              </p>
            </div>
          </div>
        </div>

        {/* Right Side - Image */}
        <div className="flex justify-center">
          <div className="relative group">
            <div className="absolute -inset-1 bg-gradient-to-r from-indigo-500 to-blue-600 rounded-2xl blur opacity-25 group-hover:opacity-50 transition duration-1000"></div>
            <img
              src={statsImage}
              alt="Platform Stats"
              className="relative w-full max-w-md rounded-xl shadow-2xl"
            />
          </div>
        </div>
      </div>
    </section>
  );
}