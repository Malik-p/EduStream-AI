import { Navigate, useLocation } from "react-router";
import LoaderDotted from "../components/common/LoaderDotted";
import useAuth from "../hooks/useAuth";

export default function PrivateRoute({ children }) {
  const { user, isUserLoading } = useAuth();
  const location = useLocation();

  // 1. Wait for Auth + Firestore Role to load
  if (isUserLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoaderDotted />
      </div>
    );
  }

  // 2. If logged in, let them through; otherwise, send to login
  // We save 'from' so they return exactly where they were trying to go
  return user ? (
    children
  ) : (
    <Navigate 
      to="/login" 
      state={{ from: location.pathname }} 
      replace={true} 
    />
  );
}