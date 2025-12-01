import React, { useContext } from "react";
import { useLocation, Navigate } from "react-router-dom";
import { AuthContext } from "../../contexts/AuthContext";

const PrivateRoute = ({ children }) => {
  const { firebaseUser, mongoUser, loading } = useContext(AuthContext);
  const { pathname } = useLocation();

  if (loading) return <div>Loading...</div>;

  const isLoggedIn = !!firebaseUser;
  const isProfileComplete = !!mongoUser;
  const profileStatus = mongoUser?.profileStatus;

  const isOnCompleteProfile = pathname === "/complete-profile";
  const isOnApprovalPage = pathname === "/approval-pending";

  if (!isLoggedIn) {
    return <Navigate to="/login" replace />;
  }

  if (!isProfileComplete && !isOnCompleteProfile) {
    return (
      <Navigate
        to="/complete-profile"
        state={{
          email: firebaseUser?.email,
          firebaseUID: firebaseUser?.uid,
        }}
        replace
      />
    );
  }

  if (profileStatus === "pending" && !isOnApprovalPage) {
    return <Navigate to="/approval-pending" replace />;
  }

  return children;
};

export default PrivateRoute;
