import { Outlet } from "react-router";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import "slick-carousel/slick/slick-theme.css";
import "slick-carousel/slick/slick.css";
import Footer from "./components/common/Footer";
import GoToTopButton from "./components/common/GoToTopButton";
import Navbar from "./components/common/Navbar";
import { AuthProvider } from "./providers/AuthProvider";

function App() {
  return (
    <AuthProvider>
      <div className="flex flex-col min-h-screen font-sans antialiased text-gray-900 bg-white">
        {/* Navigation stays at the top */}
        <Navbar />

        {/* Main Content Area: 
          'flex-grow' ensures the Footer stays at the bottom 
          even on pages with very little content.
        */}
        <main className="flex-grow">
          <Outlet />
        </main>

        {/* Footer stays at the bottom */}
        <Footer />

        {/* Global Utilities */}
        <ToastContainer 
          position="bottom-right" 
          autoClose={3000} 
          hideProgressBar={false}
          newestOnTop={false}
          closeOnClick
          rtl={false}
          pauseOnFocusLoss
          draggable
          pauseOnHover
          theme="light"
        />
        <GoToTopButton />
      </div>
    </AuthProvider>
  );
}

export default App;