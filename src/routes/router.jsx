import { createBrowserRouter } from "react-router";
import App from "../App";
import About from "../pages/About";
import ManageTeachers from "../pages/admin/ManageTeachers";
import ManageUsers from "../pages/admin/ManageUsers";
import ManageCourses from "../pages/admin/ManageCourses"; // Ensure this import exists
import BeTeacher from "../pages/BeTeacher";
import CourseDash from "../pages/common/CourseDash";
import DashBoard from "../pages/common/Dashboard";
import Profile from "../pages/common/Profile";
import Courses from "../pages/Courses";
import FAQ from "../pages/Faq";
import Home from "../pages/Home";
import Login from "../pages/Login";
import NotFound from "../pages/NotFound";
import Signup from "../pages/Signup";
import CourseAssignments from "../pages/student/CourseAssignments";
import CourseDetails from "../pages/student/CourseDetails";
import EnrolledCourses from "../pages/student/EnrolledCourses"; // Import this!
import StripeWrapper from "../pages/student/StripeWrapper";
import AddCourse from "../pages/teacher/AddCourse";
import CourseSummery from "../pages/teacher/CourseSummery";
import Unauthorized from "../pages/Unauthorized";
import PrivateRoute from "./PrivateRoute";
import RoleBasedRoute from "./RoleBasedRoute";

const router = createBrowserRouter([
  {
    path: "/",
    element: <App />,
    children: [
      { index: true, element: <Home /> },
      { path: "about", element: <About /> },
      { path: "faq", element: <FAQ /> },
      { path: "courses", element: <Courses /> },
      { path: "login", element: <Login /> },
      { path: "signup", element: <Signup /> },
      { path: "unauthorized", element: <Unauthorized /> },

      {
        path: "become-teacher",
        element: <PrivateRoute><BeTeacher /></PrivateRoute>,
      },
      {
        path: "courses/:id",
        element: <PrivateRoute><CourseDetails /></PrivateRoute>,
      },
      {
        path: "payment/:id",
        element: <PrivateRoute><StripeWrapper /></PrivateRoute>,
      },

      {
        path: "dashboard",
        element: <PrivateRoute><DashBoard /></PrivateRoute>,
        children: [
          { index: true, element: <Profile /> },
          { path: "profile", element: <Profile /> },
          { path: "courses", element: <CourseDash /> },

          // --- STUDENT DASHBOARD ---
          {
            path: "my-enrollments", // FIXED: Added this path to stop the 404
            element: (
              <RoleBasedRoute allowedRoles={["student", "admin"]}>
                <EnrolledCourses />
              </RoleBasedRoute>
            ),
          },
          {
            path: "assignments/:courseId",
            element: (
              <RoleBasedRoute allowedRoles={["student", "admin"]}>
                <CourseAssignments />
              </RoleBasedRoute>
            ),
          },

          // --- TEACHER DASHBOARD ---
          {
            path: "courses/add",
            element: (
              <RoleBasedRoute allowedRoles={["teacher"]}>
                <AddCourse />
              </RoleBasedRoute>
            ),
          },
          {
            path: "courses/:courseId",
            element: (
              <RoleBasedRoute allowedRoles={["teacher", "admin"]}>
                <CourseSummery />
              </RoleBasedRoute>
            ),
          },

          // --- ADMIN DASHBOARD ---
          {
            path: "teachers",
            element: <RoleBasedRoute allowedRoles={["admin"]}><ManageTeachers /></RoleBasedRoute>,
          },
          {
            path: "users",
            element: <RoleBasedRoute allowedRoles={["admin"]}><ManageUsers /></RoleBasedRoute>,
          },
          {
            path: "admin-courses", // Added for Admin to manage all courses
            element: <RoleBasedRoute allowedRoles={["admin"]}><ManageCourses /></RoleBasedRoute>,
          },
        ],
      },
      { path: "*", element: <NotFound /> },
    ],
  },
]);

export default router;