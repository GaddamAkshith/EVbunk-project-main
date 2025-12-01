import { useState } from "react";
import { useAuth } from "../contexts/AuthContext";
import UserProfile from "../components/account/UserProfile";
import UserFinancials from "../components/account/UserFinancials";
import UserInfo from "../components/account/UserInfo";

//https://www.flaticon.com/authors/super-basic-straight/outline/2?author_id=1&type=standard
import profileImage from "../assets/profile.png";
import financialImage from "../assets/financial.png";
import infoImage from "../assets/info.png";

const Account = () => {
  const { firebaseUser, mongoUser } = useAuth();
  // console.log(firebaseUser);
  // console.log(mongoUser);
  // let test_bookings = [
  //   {
  //     station: {name: "Tesla"},
  //     numberOfSessions: 4,
  //     startTime: new Date("2025-05-10T12:00:00"),
  //     endTime: new Date("2025-05-10T13:00:00"),
  //     status: "confirmed"
  //   }
  // ];

  let [selected, setSelected] = useState("profile");

  return (
    <div className="flex-1 px-10 my-5">
      <h2 className="text-3xl font-semibold mb-3">Account</h2>
      <hr className="border border-gray-300 mb-3" />

      <div className="flex mb-2 gap-2">
        <button
          className="w-9 h-9 bg-gray-100 hover:bg-gray-300 p-2 rounded-md"
          onClick={() => setSelected("profile")}
        >
          <img src={profileImage} alt="Profile image"></img>
        </button>

        <button
          className="w-9 h-9 bg-gray-100 hover:bg-gray-300 p-2 rounded-md"
          onClick={() => setSelected("financials")}
        >
          <img src={financialImage} alt="payment details image"></img>
        </button>

        <button
          className="w-9 h-9 bg-gray-100 hover:bg-gray-300 p-2 rounded-md"
          onClick={() => setSelected("info")}
        >
          <img src={infoImage} alt="info images"></img>
        </button>
      </div>

      {selected === "profile" && (
        <UserProfile firebaseUser={firebaseUser} mongoUser={mongoUser} />
      )}
      {selected === "financials" && (
        <UserFinancials firebaseUser={firebaseUser} mongoUser={mongoUser} />
      )}
      {selected === "info" && (
        <UserInfo firebaseUser={firebaseUser} mongoUser={mongoUser} />
      )}
    </div>
  );
};

export default Account;
