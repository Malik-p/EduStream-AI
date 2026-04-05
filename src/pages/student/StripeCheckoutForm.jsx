import { CardElement, useElements, useStripe } from "@stripe/react-stripe-js";
import { useMutation, useQuery } from "@tanstack/react-query";
import axios from "axios";
import { useNavigate } from "react-router";
import { toast } from "react-toastify";
import { getFirestore, collection, addDoc, doc, updateDoc, increment } from "firebase/firestore";
import useAuth from "../../hooks/useAuth";

const db = getFirestore();

export default function StripeCheckoutForm({ courseDetails }) {
  const { user } = useAuth();
  const stripe = useStripe();
  const elements = useElements();
  const navigate = useNavigate();

  // 1. Create Payment Intent (Still requires a server/edge function for security)
  const { data: clientSecret } = useQuery({
    enabled: !!courseDetails?.price,
    queryKey: ["stripeAmount", courseDetails?._id],
    queryFn: async () => {
      const response = await axios.post(
        `${import.meta.env.VITE_BASE_URL}/create-payment-intent`,
        { amount: Math.round(Number(courseDetails?.price) * 100) } // Stripe expects cents
      );
      return response.data.clientSecret;
    },
  });

  // 2. Updated Mutation: Save Enrollment to Firestore & Increment Course Stats
  const saveEnrollmentMutation = useMutation({
    mutationFn: async (enrollmentData) => {
      // Step A: Add to "enrollments" collection
      await addDoc(collection(db, "enrollments"), {
        ...enrollmentData,
        studentEmail: user.email,
        studentName: user.displayName,
        courseTitle: courseDetails.title,
        courseImage: courseDetails.image,
        instructorName: courseDetails.instructorName || "Expert",
        status: "success",
      });

      // Step B: Atomically increment totalEnrolled in the "courses" collection
      const courseRef = doc(db, "courses", courseDetails._id);
      await updateDoc(courseRef, {
        totalEnrolled: increment(1)
      });
    },
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!stripe || !elements || !clientSecret) return;

    const card = elements.getElement(CardElement);
    if (!card) return;

    // Trigger Stripe Payment
    const { error, paymentIntent } = await stripe.confirmCardPayment(clientSecret, {
      payment_method: { 
        card,
        billing_details: {
          email: user?.email || "anonymous",
          name: user?.displayName || "Anonymous Student",
        }
      },
    });

    if (error) {
      toast.error(error.message);
    } else if (paymentIntent.status === "succeeded") {
      const enrollmentPayload = {
        courseId: courseDetails._id,
        price: courseDetails.price,
        transactionId: paymentIntent.id,
        enrolledAt: new Date().toISOString(),
      };

      await saveEnrollmentMutation.mutateAsync(enrollmentPayload);
      toast.success("Enrolled successfully! Happy learning.");
      navigate("/dashboard/my-enrollments");
    }
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white p-8 rounded-2xl border border-gray-100 shadow-xl max-w-lg mx-auto">
      <h3 className="text-lg font-bold text-gray-800 mb-6">Complete Your Enrollment</h3>
      
      <div className="bg-gray-50 p-4 rounded-xl mb-6 border border-gray-200">
        <CardElement
          options={{
            style: {
              base: {
                fontSize: "16px",
                color: "#424770",
                "::placeholder": { color: "#aab7c4" },
              },
              invalid: { color: "#9e2146" },
            },
          }}
        />
      </div>

      <button
        type="submit"
        disabled={!stripe || !clientSecret || saveEnrollmentMutation.isPending}
        className={`w-full py-4 rounded-xl font-bold text-white transition-all shadow-lg ${
          saveEnrollmentMutation.isPending 
            ? "bg-gray-400 cursor-not-allowed" 
            : "bg-indigo-600 hover:bg-indigo-700 shadow-indigo-100"
        }`}
      >
        {saveEnrollmentMutation.isPending ? "Finalizing Enrollment..." : `Pay $${courseDetails?.price}`}
      </button>
      
      <p className="text-center text-xs text-gray-400 mt-4 uppercase tracking-tighter">
        Secure Payment processed by Stripe
      </p>
    </form>
  );
}