import { useQuery } from "@tanstack/react-query";
import { getFirestore, collection, getDocs } from "firebase/firestore"; // Firebase Imports
import Slider from "react-slick";
import renderStars from "../../utils/renderStarts";
import ContentNotFound from "../common/ContentNotFound";

const db = getFirestore();

const settings = {
  dots: true,
  infinite: true,
  speed: 500,
  autoplay: true,
  autoplaySpeed: 4000,
  arrows: false,
  slidesToShow: 3,
  slidesToScroll: 1,
  responsive: [
    {
      breakpoint: 1024,
      settings: {
        slidesToShow: 1,
      },
    },
  ],
};

export default function Feedback() {
  // 1. Updated Fetch Logic for Firestore
  const { data: feedbacks = [], isLoading } = useQuery({
    queryKey: ["feedbacks"],
    queryFn: async () => {
      const querySnapshot = await getDocs(collection(db, "feedbacks"));
      const feedbackList = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      return feedbackList;
    },
  });

  if (isLoading) return <div className="py-20 text-center text-gray-500">Loading Feedbacks...</div>;

  if (feedbacks.length === 0)
    return <ContentNotFound title="No Feedbacks Found" />;

  return (
    <section className="px-6 p-0 py-16 md:py-32 bg-gray-100">
      <div className="max-w-7xl mx-auto">
        <h2 className="text-3xl font-bold mb-10 text-gray-600">
          Student Feedbacks
        </h2>

        <Slider {...settings}>
          {feedbacks.map((feedback, index) => (
            <div key={index} className="px-4 h-[100%]">
              <div className="bg-white rounded-lg shadow-md p-6 flex flex-col mb-2 min-h-[250px]">
                <div className="flex items-center gap-5">
                  <div className="w-20 h-20 rounded-full object-cover border-4 border-amber-400 overflow-hidden">
                    <img
                      loading="lazy"
                      src={feedback.userInfo?.photoURL || "https://img.daisyui.com/images/profile/demo/batperson@192.webp"}
                      alt={feedback.userInfo?.name || "Student"}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div>
                    <h3 className="text-xl font-semibold text-gray-800">
                      {feedback.userInfo?.displayName || feedback.userInfo?.name || "Anonymous"}
                    </h3>
                    <p className="text-sm text-gray-400">
                      <span className="font-semibold text-indigo-600">
                        {feedback?.courseInfo?.title || "Great Course"}
                      </span>
                    </p>
                  </div>
                </div>
                <div className="text-yellow-500 text-center my-4 text-2xl">
                  {renderStars(feedback.rating || 5)}
                </div>
                <p className="text-gray-600 text-sm italic line-clamp-3">
                  "{feedback.description || "No comment provided."}"
                </p>
              </div>
            </div>
          ))}
        </Slider>
      </div>
    </section>
  );
}