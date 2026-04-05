import { useQuery } from "@tanstack/react-query";
import { 
  getFirestore, 
  collection, 
  getDocs, 
  query, 
  orderBy, 
  limit, 
  where 
} from "firebase/firestore"; // Firebase Imports
import { FaArrowLeft, FaArrowRight } from "react-icons/fa";
import Slider from "react-slick";
import ContentNotFound from "../common/ContentNotFound";
import CourseCard from "../common/CourseCard";

const db = getFirestore();

// Custom Arrows
const PrevArrow = ({ onClick }) => (
  <button
    onClick={onClick}
    className="absolute -left-6 top-1/2 transform -translate-y-1/2 z-10 bg-white shadow p-2 rounded-full hover:bg-gray-100 transition-all"
  >
    <FaArrowLeft className="text-gray-700" />
  </button>
);

const NextArrow = ({ onClick }) => (
  <button
    onClick={onClick}
    className="absolute -right-6 top-1/2 transform -translate-y-1/2 z-10 bg-white shadow p-2 rounded-full hover:bg-gray-100 transition-all"
  >
    <FaArrowRight className="text-gray-700" />
  </button>
);

export default function PopularCourses() {
  // 1. Updated Fetch Logic: Get top 6 most enrolled courses that are 'approved'
  const { data: courses = [], isLoading } = useQuery({
    queryKey: ["popular-courses"],
    queryFn: async () => {
      const q = query(
        collection(db, "courses"),
        where("status", "==", "approved"), // Only show courses the admin has cleared
        orderBy("totalEnrolled", "desc"), // Sort by popularity
        limit(6)
      );

      const querySnapshot = await getDocs(q);
      const coursesList = querySnapshot.docs.map(doc => ({
        _id: doc.id,
        ...doc.data()
      }));

      return coursesList;
    },
  });

  const settings = {
    dots: false,
    infinite: courses.length > 3, 
    speed: 800,
    slidesToShow: 3,
    slidesToScroll: 1,
    autoplay: true,
    autoplaySpeed: 4000,
    arrows: true,
    prevArrow: <PrevArrow />,
    nextArrow: <NextArrow />,
    responsive: [
      {
        breakpoint: 1024,
        settings: { slidesToShow: 2 },
      },
      {
        breakpoint: 640,
        settings: { slidesToShow: 1 },
      },
    ],
  };

  if (isLoading) return <div className="py-20 text-center text-gray-400">Loading popular courses...</div>;

  if (courses.length === 0)
    return <ContentNotFound title="No Popular Courses available" />;

  return (
    <section className="pt-16 pb-8 md:pt-32 md:pb-16 bg-white relative">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex items-center justify-between mb-10">
          <h2 className="text-3xl font-bold text-gray-600">
            Most Popular Courses
          </h2>
        </div>

        <Slider {...settings}>
          {courses.map((course) => (
            <div key={course._id} className="px-2">
              <CourseCard course={course} />
            </div>
          ))}
        </Slider>
      </div>
    </section>
  );
}