import LoaderDotted from "../../components/common/LoaderDotted";
import useAuth from "../../hooks/useAuth";
import ManageCourses from "../admin/ManageCourses"; // Matches our new filename!
import EnrolledCouses from "../student/EnrolledCourses";
import TeachersCourses from "../teacher/TeachersCourses";

export default function CourseDash() {
  const { user, loading } = useAuth();

  // 1. Show loader while Firebase is still determining the user's identity
  if (loading || !user) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <LoaderDotted />
      </div>
    );
  }

  // 2. Role-Based Routing Logic
  if (user?.role === "admin") {
    return <ManageCourses />;
  }

  if (user?.role === "teacher") {
    return <TeachersCourses />;
  }

  // 3. Default Fallback (Students or users with no assigned role yet)
  return <EnrolledCouses />;
}