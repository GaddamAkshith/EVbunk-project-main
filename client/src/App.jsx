import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import AuthProvider from "./providers/AuthProvider";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import Home from "./pages/Home";
import ApprovalPending from "./pages/ApprovalPending";
import Account from "./pages/Account";
import AccountRejected from "./pages/AccountRejected";
import CompleteProfile from "./pages/CompleteProfile";
import NotFound from "./pages/NotFound";
import Layout from "./components/common/Layout";
import PublicRoute from "./components/common/PublicRoute";
import RestrictedRoute from "./components/common/RestrictedRoute";
import PrivateRoute from "./components/common/PrivateRoute";
import RejectedRoute from "./components/common/RejectedRoute";

// 🆕 New Pages
import PaymentMethodPage from "./pages/PaymentMethodPage";
import BookingSuccess from "./pages/BookingSuccess";
import ForgotPassword from "./pages/ForgotPassword";
import AddStation from "./pages/AddStation";
import Station from "./pages/Station";
import UpdateStation from "./pages/UpdateStation";
import AddReview from "./pages/AddReview";
import Reviews from "./pages/Reviews";
import AdminManageStations from "./pages/AdminManageStations";
import "./App.scss";

const App = () => {
  return (
    <Router>
      <AuthProvider>
        <Routes>
          <Route element={<Layout />}>
            <Route
              path="/"
              element={
                <PrivateRoute>
                  <Home />
                </PrivateRoute>
              }
            />
            <Route
              path="/login"
              element={
                <PublicRoute>
                  <Login />
                </PublicRoute>
              }
            />
            <Route
              path="/signup"
              element={
                <PublicRoute>
                  <Signup />
                </PublicRoute>
              }
            />
            <Route
              path="/forgot-password"
              element={
                <PublicRoute>
                  <ForgotPassword />
                </PublicRoute>
              }
            />
            <Route
              path="/approval-pending"
              element={
                <PrivateRoute>
                  <ApprovalPending />
                </PrivateRoute>
              }
            />
            <Route
              path="/account-rejected"
              element={
                <RejectedRoute>
                  <AccountRejected />
                </RejectedRoute>
              }
            />
            <Route
              path="/complete-profile"
              element={
                <RestrictedRoute>
                  <CompleteProfile />
                </RestrictedRoute>
              }
            />
            <Route
              path="/account"
              element={
                <PrivateRoute>
                  <Account />
                </PrivateRoute>
              }
            />

            <Route
              path="/add-station"
              element={
                <PrivateRoute>
                  <AddStation />
                </PrivateRoute>
              }
            />

            <Route
              path="/edit-station/:stationId"
              element={
                <PrivateRoute>
                  <UpdateStation />
                </PrivateRoute>
              }
            />

            <Route
              path="/stations/:stationId"
              element={
                <PrivateRoute>
                  <Station />
                </PrivateRoute>
              }
            />

            <Route
              path="/stations/"
              element={
                <PrivateRoute>
                  <AdminManageStations />
                </PrivateRoute>
              }
            />

            <Route
              path="/stations/:stationId/reviews"
              element={
                <PrivateRoute>
                  <Reviews />
                </PrivateRoute>
              }
            />

            <Route
              path="/stations/:stationId/add-review"
              element={
                <PrivateRoute>
                  <AddReview />
                </PrivateRoute>
              }
            />

            <Route
              path="/payment"
              element={
                <PrivateRoute>
                  <PaymentMethodPage />
                </PrivateRoute>
              }
            />

            <Route
              path="/booking-success"
              element={
                <PrivateRoute>
                  <BookingSuccess />
                </PrivateRoute>
              }
            />

            <Route path="*" element={<NotFound />} />
          </Route>
        </Routes>
      </AuthProvider>
    </Router>
  );
};

export default App;
