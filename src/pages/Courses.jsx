import { useQuery } from "@tanstack/react-query";
import { getFirestore, collection, getDocs, query, where } from "firebase/firestore";
import { useState } from "react";
import { Link } from "react-router";
import LoaderDotted from "../components/common/LoaderDotted";

const db = getFirestore();

export default function Courses() {
  const [search, setSearch] = useState("");

  const { data: courses = [], isLoading, error } = useQuery({
    queryKey: ["public-library"],
    queryFn: async () => {
      // DEBUG: Temporarily remove the 'where' filter to see if ANY courses show up
      // If this works, then the problem is your 'status' value in Firestore
      const q = query(collection(db, "courses")); 
      
      const querySnapshot = await getDocs(q);
      return querySnapshot.docs.map(doc => ({
        _id: doc.id,
        ...doc.data()
      }));
    }
  });

  // Filter only approved ones in JavaScript for now to avoid Query issues
  const approvedCourses = courses.filter(c => c.status?.toLowerCase() === "approved");

  const displayCourses = approvedCourses.filter(c => 
    c.title?.toLowerCase().includes(search.toLowerCase())
  );

  if (isLoading) return <LoaderDotted />;
  if (error) return <div className="text-red-500 text-center p-20 font-bold">Error: {error.message}</div>;

  return (
    <div className="max-w-7xl mx-auto px-4 py-20 min-h-screen">
      <div className="text-center mb-16">
        <h2 className="text-5xl font-black text-gray-900 mb-4">
          Explore Our <span className="text-indigo-600">Library</span>
        </h2>
        <p className="text-gray-500 max-w-lg mx-auto">Join thousands of students and start learning today.</p>
        
        {/* Search Input */}
        <div className="mt-10 max-w-2xl mx-auto flex gap-2">
          <input 
            type="text" 
            placeholder="What do you want to learn?"
            className="input input-bordered w-full rounded-2xl h-14 px-6 shadow-sm focus:ring-2 focus:ring-indigo-500 border-none bg-white shadow-indigo-50"
            onChange={(e) => setSearch(e.target.value)}
          />
          <button className="btn btn-primary h-14 px-10 rounded-2xl shadow-lg shadow-indigo-100">Search</button>
        </div>
      </div>

      {displayCourses.length === 0 ? (
        <div className="text-center py-20 bg-gray-50 rounded-[3rem] border-2 border-dashed border-gray-200">
           <p className="text-xl font-bold text-gray-400">No courses found yet.</p>
           <p className="text-sm text-gray-400">Make sure your courses are marked as "approved" in the Admin panel!</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
          {displayCourses.map((course) => (
            <div key={course._id} className="card bg-white shadow-sm hover:shadow-2xl transition-all border border-gray-50 rounded-[2.5rem] overflow-hidden group">
              <figure className="h-56 overflow-hidden">
                <img src={course.image || "https://via.placeholder.com/400"} alt="Course" className="group-hover:scale-110 transition-transform duration-500 object-cover w-full h-full" />
              </figure>
              <div className="card-body p-8">
                <h2 className="card-title text-2xl font-black text-gray-800">{course.title}</h2>
                <p className="text-gray-500 text-sm line-clamp-2 my-4">{course.description}</p>
                <div className="card-actions justify-between items-center mt-4 border-t pt-6">
                  <span className="text-3xl font-black text-gray-900">${course.price}</span>
                  <Link to={`/courses/${course._id}`} className="btn btn-primary rounded-xl">View Details</Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}