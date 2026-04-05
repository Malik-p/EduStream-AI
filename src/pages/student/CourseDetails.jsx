import { useQuery } from "@tanstack/react-query";
import { useNavigate, useParams } from "react-router";
import { getFirestore, doc, getDoc } from "firebase/firestore";
import LoaderSpinner from "../../components/common/LoaderSpinner";
import renderStars from "../../utils/renderStarts";
import HeadTag from "../../components/common/HeadTag";

const db = getFirestore();

const CourseDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  // 1. Updated Fetch Logic for Firestore
  const { data: course, isLoading } = useQuery({
    queryKey: ["course", id],
    queryFn: async () => {
      const docRef = doc(db, "courses", id);
      const docSnap = await getDoc(docRef);

      if (docSnap.exists()) {
        return { _id: docSnap.id, ...docSnap.data() };
      } else {
        return null;
      }
    },
    enabled: !!id,
  });

  const handlePay = () => {
    navigate(`/payment/${id}`);
  };

  if (isLoading) return <LoaderSpinner />;
  
  if (!course) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center">
        <h2 className="text-2xl font-bold text-gray-400">Course not found</h2>
        <button onClick={() => navigate("/courses")} className="btn btn-link">Back to All Courses</button>
      </div>
    );
  }

  return (
    <>
      <HeadTag title={`EduStream AI | ${course.title}`} />
      
      <div className="max-w-7xl mx-auto py-12 px-4 sm:px-6">
        <div className="bg-white shadow-2xl rounded-3xl overflow-hidden border border-gray-100">
          {/* Featured Image */}
          <div className="relative h-[30rem] w-full">
            <img
              src={course.image || "https://via.placeholder.com/1200x600"}
              alt={course.title}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent flex items-end p-10">
               <span className="badge badge-primary p-4 font-bold uppercase tracking-widest text-xs">
                 {course.category || "General"}
               </span>
            </div>
          </div>

          <div className="p-8 md:p-12">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
              
              {/* Left Column: Description */}
              <div className="lg:col-span-2 space-y-6">
                <h2 className="text-4xl md:text-5xl font-black text-gray-800 leading-tight">
                  {course.title}
                </h2>
                <div className="prose max-w-none text-gray-600 leading-relaxed text-lg">
                  <p>{course.description}</p>
                </div>
              </div>

              {/* Right Column: Pricing & Stats */}
              <div className="bg-gray-50 rounded-2xl p-8 border border-gray-200 h-fit sticky top-24">
                <div className="space-y-6">
                  <div>
                    <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">Instructor</p>
                    <p className="text-lg font-bold text-gray-800 flex items-center gap-2">
                      <span className="w-8 h-8 bg-indigo-100 text-indigo-600 rounded-full flex items-center justify-center text-xs">
                        {course.instructorName?.charAt(0) || "I"}
                      </span>
                      {course.instructorName || "Expert Instructor"}
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">Enrolled</p>
                      <p className="text-xl font-black text-gray-700">
                        {course.totalEnrolled?.toString().padStart(2, "0") || "00"}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">Rating</p>
                      <div className="flex items-center gap-1">
                        <span className="text-yellow-500 font-bold">{course.rating || 5}</span>
                        <span className="flex text-yellow-400 text-xs">
                           {renderStars(course.rating || 5)}
                        </span>
                      </div>
                    </div>
                  </div>

                  <hr className="border-gray-200" />

                  <div className="flex items-center justify-between">
                    <p className="text-3xl font-black text-indigo-600">
                      ${Number(course.price).toFixed(2)}
                    </p>
                  </div>

                  <button
                    onClick={handlePay}
                    className="w-full btn btn-primary btn-lg shadow-xl shadow-indigo-100 rounded-xl"
                  >
                    Enroll Now
                  </button>
                  
                  <p className="text-center text-[10px] text-gray-400 uppercase font-bold">
                    30-Day Money-Back Guarantee
                  </p>
                </div>
              </div>

            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default CourseDetails;