import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import { authDataFunctions, firebaseDataFunctions } from "../../data";
import logo from "../../assets/eVoltzo.svg";
import { ROLES } from "../../helpers/constants";

const Navbar = () => {
  const { firebaseUser, mongoUser } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await authDataFunctions.logoutUser();
      await firebaseDataFunctions.firebaseLogout();
      navigate("/login");
    } catch (error) {
      console.log("Logout failed:", error);
    }
  };

  const loggedIn = firebaseUser ? true : false;

  return (
    <nav className="flex h-full justify-between items-center sticky top-0 z-[9999] bg-white shadow-md p-4">
      <Link to="/" className="flex h-full items-end gap-x-2">
        <img
          className="h-full w-auto object-contain rounded-xs"
          src={logo}
          alt="logo"
        />
        <h1 className="text-4xl text-green-800 font-semibold">EVbunk</h1>
      </Link>
      <div className="flex">
        {/* <p className="mx-2">Role: {mongoUser?.role}</p> */}

        {loggedIn ? (
          <>
            {mongoUser?.role === ROLES.ADMIN && (
              <button
                className="mx-2 focus:outline-none text-white bg-green-800 hover:bg-green-900 focus:ring-4 focus:ring-green-300 font-medium rounded-lg text-sm px-5 py-2.5 me-2"
                onClick={() => navigate("/stations/")}
              >
                Manage stations
              </button>
            )}

            <button
              className="mx-2 focus:outline-none text-white bg-green-800 hover:bg-green-900 focus:ring-4 focus:ring-green-300 font-medium rounded-lg text-sm px-5 py-2.5 me-2"
              onClick={() => navigate("/")}
            >
              Dashboard
            </button>
            <button
              className="mx-2 focus:outline-none text-white bg-green-800 hover:bg-green-900 focus:ring-4 focus:ring-green-300 font-medium rounded-lg text-sm px-5 py-2.5 me-2"
              onClick={() => navigate("/account")}
            >
              Account
            </button>
            <button
              className="mx-2 focus:outline-none text-white bg-green-800 hover:bg-green-900 focus:ring-4 focus:ring-green-300 font-medium rounded-lg text-sm px-5 py-2.5 me-2"
              onClick={() => handleLogout()}
            >
              Log Out
            </button>
          </>
        ) : (
          <>
            <button
              className="mx-2 focus:outline-none text-white bg-green-800 hover:bg-green-900 focus:ring-4 focus:ring-green-300 font-medium rounded-lg text-sm px-5 py-2.5 me-2"
              onClick={() => navigate("/login")}
            >
              Log In
            </button>
            <button
              className="mx-2 focus:outline-none text-white bg-green-800 hover:bg-green-900 focus:ring-4 focus:ring-green-300 font-medium rounded-lg text-sm px-5 py-2.5 me-2"
              onClick={() => navigate("/signup")}
            >
              Sign Up
            </button>
          </>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
