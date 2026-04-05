import { useQuery } from "@tanstack/react-query";
import { 
  getFirestore, 
  collection, 
  getDocs, 
  query, 
  orderBy, 
  limit 
} from "firebase/firestore"; // Firebase Imports
import { FaArrowLeft, FaArrowRight } from "react-icons/fa";
import Slider from "react-slick";
import ContentNotFound from "../common/ContentNotFound";
import CourseCard from "../common/CourseCard";

const db = getFirestore();

// Custom Arrows (Keeping your UI exactly the same)
const PrevArrow = ({ onClick }) => (
  <button
    onClick={onClick}
    className="absolute -left-6 top-1/2 transform -translate-y-1/2 z-10 bg-white shadow p-2 rounded-full hover:bg-gray-100"
  >
    <FaArrowLeft className="text-gray-700" />
  </button>
);

const NextArrow = ({ onClick }) => (
  <button
    onClick={onClick}
    className="absolute -right-6 top-1/2 transform -translate-y-1/2 z-10 bg-white shadow p-2 rounded-full hover:bg-gray-100"
  >
    <FaArrowRight className="text-gray-700" />
  </button>
);

export default function NewCourses() {
  // 1. Updated Fetch Logic: Get top 6 newest courses from Firestore
  const { data: RecentCourses = [], isLoading } = useQuery({
    queryKey: ["NewCourses"],
    queryFn: async () => {
      const q = query(
        collection(db, "courses"),
        orderBy("createdAt", "desc"), // Sorting by newest first
        limit(6) // Only taking the top 6 for the slider
      );

      const querySnapshot = await getDocs(q);
      const courses = querySnapshot.docs.map(doc => ({
        _id: doc.id,
        ...doc.data()
      }));

      return courses;
    },
  });

  const settings = {
    dots: false,
    infinite: RecentCourses.length > 3, // Only infinite if we have enough slides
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

  if (isLoading) return <div className="py-20 text-center">Loading new courses...</div>;

  if (RecentCourses.length === 0)
    return <ContentNotFound title="No Recent Courses available" />;

  return (
    <section className="pb-16 pt-8 md:pb-32 md:pt-16 bg-white relative">
      <div className="max-w-7xl mx-auto px-4">
        <h2 className="text-3xl font-bold text-gray-600 mb-10">
          Recently Added Courses
        </h2>

        <Slider {...settings}>
          {RecentCourses.map((course) => (
            <div key={course._id} className="px-2">
               <CourseCard course={course} />
            </div>
          ))}
        </Slider>
      </div>
    </section>
  );
}