import { Link } from "react-router";
import renderStars from "../../utils/renderStarts";

export default function CourseCard({ course }) {
  // Defensive check: if course is missing, don't crash the app
  if (!course) return null;

  return (
    <div
      className="p-3 m-2 border border-gray-200 rounded-xl shadow-md hover:shadow-xl transition-shadow bg-white h-full flex flex-col"
    >
      <div className="overflow-hidden rounded-t-lg">
        <img
          src={course.image || "https://via.placeholder.com/400x225?text=No+Image+Available"}
          alt={course.title}
          className="w-full h-52 object-cover hover:scale-110 transition duration-500"
        />
      </div>

      <div className="p-4 flex flex-col flex-grow text-left">
        <h3 className="text-xl font-bold text-gray-800 mb-2 line-clamp-1">
          {course.title}
        </h3>

        <div className="space-y-1 mb-4 flex-grow">
          <p className="text-sm text-gray-600">
            By <span className="font-semibold text-gray-800">
              {course.instructorName || course.instructor?.[0]?.displayName || "Expert Instructor"}
            </span>
          </p>

          <div className="flex items-center gap-2 text-sm text-yellow-500">
            {renderStars(course.rating || 5)}
            <span className="text-gray-400">
              ({(course.rating || 5).toFixed(1)})
            </span>
          </div>

          <p className="text-indigo-600 font-bold text-sm">
            {course.totalEnrolled || 0} Students Enrolled
          </p>

          <p className="text-xs text-gray-400 uppercase tracking-wider font-semibold">
            {course.category || "General"}
          </p>
        </div>

        <div className="pt-4 border-t border-gray-100 flex justify-between items-center mt-auto">
          <div>
            <p className="text-xs text-gray-400 uppercase font-bold">Price</p>
            <p className="text-xl font-black text-gray-700">
              ${Number(course.price || 0).toFixed(2)}
            </p>
          </div>
          
          <Link
            to={`/courses/${course._id}`}
            className="bg-indigo-600 text-white px-5 py-2.5 rounded-lg font-medium hover:bg-indigo-700 transition-colors shadow-md shadow-indigo-100"
          >
            Enroll Now
          </Link>
        </div>
      </div>
    </div>
  );
}