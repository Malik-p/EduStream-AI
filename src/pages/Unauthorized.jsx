import { Link } from "react-router";
import { FaShieldAlt } from "react-icons/fa";
import HeadTag from "../components/common/HeadTag";

const Unauthorized = () => {
  return (
    <>
      <HeadTag title="Access Denied | EduStream AI" />
      <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4 relative overflow-hidden">
        
        {/* Background Decorative Element */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-red-50 rounded-full blur-[120px] opacity-50"></div>

        <div className="bg-white/80 backdrop-blur-md shadow-2xl rounded-[3rem] p-10 md:p-16 max-w-xl w-full text-center border border-white relative z-10">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-red-100 rounded-3xl mb-8">
            <FaShieldAlt className="text-red-500 text-4xl" />
          </div>

          <h1 className="text-6xl font-black text-gray-900 tracking-tighter mb-4">
            403
          </h1>
          
          <h2 className="text-2xl font-bold text-gray-800 mb-4">
            Restricted Access
          </h2>
          
          <p className="text-gray-500 leading-relaxed mb-10 max-w-sm mx-auto">
            It looks like you don't have the necessary permissions to access this 
            secure area. If you believe this is a mistake, please verify your account role.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              to="/"
              className="bg-gray-900 text-white px-8 py-4 rounded-2xl font-bold hover:bg-black transition-all shadow-lg active:scale-95"
            >
              Return Home
            </Link>
            <Link
              to="/contact"
              className="bg-white text-gray-600 border border-gray-200 px-8 py-4 rounded-2xl font-bold hover:bg-gray-50 transition-all active:scale-95"
            >
              Contact Support
            </Link>
          </div>

          <div className="mt-12 pt-8 border-t border-gray-100">
            <p className="text-[10px] uppercase font-black text-gray-300 tracking-[0.2em]">
              Security Protocol Enabled
            </p>
          </div>
        </div>
      </div>
    </>
  );
};

export default Unauthorized;