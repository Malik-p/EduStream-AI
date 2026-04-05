import { Elements } from "@stripe/react-stripe-js";
import { loadStripe } from "@stripe/stripe-js";
import { useQuery } from "@tanstack/react-query";
import { useParams } from "react-router";
import { getFirestore, doc, getDoc } from "firebase/firestore";
import LoaderDotted from "../../components/common/LoaderDotted";
import useAuth from "../../hooks/useAuth";
import StripeCheckoutForm from "./StripeCheckoutForm";
import HeadTag from "../../components/common/HeadTag";

const db = getFirestore();
const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY);

const StripeWrapper = () => {
  const { user } = useAuth();
  const { id } = useParams();

  // 1. Updated Fetch Logic for Firestore
  const { data: courseDetails, isLoading } = useQuery({
    queryKey: ["courseDetails", id],
    queryFn: async () => {
      const docRef = doc(db, "courses", id);
      const docSnap = await getDoc(docRef);

      if (docSnap.exists()) {
        return { _id: docSnap.id, ...docSnap.data() };
      }
      return null;
    },
    enabled: !!id,
  });

  if (isLoading || !courseDetails) return (
    <div className="min-h-screen flex items-center justify-center">
      <LoaderDotted />
    </div>
  );

  return (
    <>
      <HeadTag title="EduStream AI | Secure Checkout" />
      
      <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50 py-12 px-4">
        <div className="max-w-5xl w-full bg-white rounded-3xl shadow-2xl overflow-hidden border border-gray-100">
          
          <div className="bg-indigo-600 p-8 text-center">
            <h2 className="text-3xl font-black text-white tracking-tight">
              Checkout
            </h2>
            <p className="text-indigo-100 mt-2">Secure your spot in the course today.</p>
          </div>

          <div className="p-8 md:p-12 grid grid-cols-1 md:grid-cols-2 gap-12 lg:gap-20">
            
            {/* Left - Order Details */}
            <div className="space-y-8">
              <section>
                <h2 className="text-xl font-bold mb-4 text-gray-800 flex items-center gap-2">
                  <span className="w-8 h-8 bg-indigo-100 text-indigo-600 rounded-full flex items-center justify-center text-sm">1</span>
                  Payment Account
                </h2>
                <div className="bg-gray-50 p-5 rounded-2xl border border-gray-100 space-y-2">
                  <p className="text-sm text-gray-500">Loggged in as:</p>
                  <p className="font-bold text-gray-800">{user?.displayName || "Guest User"}</p>
                  <p className="text-indigo-600 text-sm font-medium">{user?.email}</p>
                </div>
              </section>

              <section>
                <h2 className="text-xl font-bold mb-4 text-gray-800 flex items-center gap-2">
                  <span className="w-8 h-8 bg-indigo-100 text-indigo-600 rounded-full flex items-center justify-center text-sm">2</span>
                  Selected Course
                </h2>
                <div className="flex gap-4 items-center">
                  <img 
                    src={courseDetails?.image} 
                    alt="" 
                    className="w-20 h-14 object-cover rounded-lg shadow-sm"
                  />
                  <p className="text-gray-800 font-bold leading-tight">
                    {courseDetails?.title}
                  </p>
                </div>
              </section>

              <section className="bg-amber-50 p-5 rounded-2xl border border-amber-100">
                <h3 className="text-amber-800 font-bold text-sm mb-2 uppercase tracking-widest">
                  Important Policy
                </h3>
                <p className="text-xs text-amber-700 leading-relaxed">
                  Purchases are final. Refund requests are accepted within 7 days 
                  only if course progress is below 10%.
                </p>
              </section>
            </div>

            {/* Right - Order Summary & Stripe */}
            <div>
              <h2 className="text-xl font-bold mb-6 text-gray-800">Order Summary</h2>
              
              <div className="rounded-3xl p-8 bg-gray-900 text-white shadow-xl">
                <div className="space-y-4 mb-8">
                  <div className="flex justify-between text-gray-400">
                    <span>Course Subtotal</span>
                    <span>${Number(courseDetails?.price).toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-gray-400">
                    <span>Processing Fee</span>
                    <span>$0.00</span>
                  </div>
                  <hr className="border-gray-700" />
                  <div className="flex justify-between text-2xl font-black">
                    <span>Total</span>
                    <span className="text-indigo-400">${Number(courseDetails?.price).toFixed(2)}</span>
                  </div>
                </div>

                <Elements stripe={stripePromise}>
                  <StripeCheckoutForm courseDetails={courseDetails} />
                </Elements>
                
                <p className="text-[10px] text-center text-gray-500 mt-6 uppercase font-bold tracking-widest">
                  Encrypted & Secure Transaction
                </p>
              </div>
            </div>

          </div>
        </div>
      </div>
    </>
  );
};

export default StripeWrapper;