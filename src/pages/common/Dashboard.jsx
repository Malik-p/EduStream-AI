import { Outlet } from "react-router";
import DashboardSidebar from "../../components/common/DashboardSidebar";
import HeadTag from "../../components/common/HeadTag";
import LoaderDotted from "../../components/common/LoaderDotted";
import useAuth from "../../hooks/useAuth";

export default function DashBoard() {
  const { isUserLoading } = useAuth();

  if (isUserLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoaderDotted />
      </div>
    );
  }

  return (
    <>
      <HeadTag title="EduStream AI | Dashboard" />
      
      {/* Using h-screen + overflow-hidden on the wrapper 
          ensures the sidebar stays put while content scrolls.
      */}
      <div className="h-screen flex overflow-hidden bg-gray-100">
        
        {/* Sidebar - Desktop */}
        <DashboardSidebar />

        {/* Main Content Area */}
        <main className="flex-1 relative overflow-y-auto focus:outline-none">
          <div className="py-6">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8">
              {/* This is where the specific dashboard pages will render */}
              <div className="py-4">
                <Outlet />
              </div>
            </div>
          </div>
        </main>
      </div>
    </>
  );
}