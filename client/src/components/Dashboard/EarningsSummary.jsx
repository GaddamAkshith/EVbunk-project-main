import { useContext, useState } from "react";
import { firebaseDataFunctions } from "../../data/index.js";
import { AuthContext } from "../../contexts/AuthContext.jsx";

const env = import.meta.env;

const EarningsSummary = ({ mongoUser, onWithdrawSuccess }) => {
  const [loading, setLoading] = useState(false);
  const oneWeekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
  const { setMongoUser } = useContext(AuthContext);

  const eligibleEarnings =
    mongoUser?.pendingEarnings?.filter(
      (e) => new Date(e.dateEarned) <= oneWeekAgo
    ) || [];

  const withdrawableAmount = eligibleEarnings.reduce(
    (sum, e) => sum + e.amount,
    0
  );

  const handleWithdraw = async () => {
    try {
      setLoading(true);
      const token = await firebaseDataFunctions.getFirebaseIdToken();
      const res = await fetch(
        `${env.VITE_SERVER_API}/providers/${mongoUser.id}/withdraw`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await res.json();
      if (!res.ok) throw new Error(data.message);
      alert(`Successfully withdrew ₹${data.withdrawnAmount}`);
      if (onWithdrawSuccess) {
        onWithdrawSuccess({
          totalEarnings:
            data.newWithdrawnTotal +
            mongoUser.pendingEarnings.reduce((s, e) => s + e.amount, 0),
          withdrawnEarnings: data.newWithdrawnTotal,
          pendingEarnings: mongoUser.pendingEarnings.filter(
            (e) => new Date(e.dateEarned) > oneWeekAgo
          ),
        });
      }
    } catch (err) {
      alert("Withdrawal failed: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white shadow-md p-5 rounded-md mb-5">
      <h3 className="text-xl font-semibold mb-3">Earnings Summary</h3>
      <hr className="border border-gray-300 mb-3" />
      <div className="grid grid-cols-3 gap-4 text-center">
        <div>
          <p className="text-gray-600">Total Earnings</p>
          <p className="text-xl font-bold text-green-700">
            ₹{mongoUser.totalEarnings.toFixed(2)}
          </p>
        </div>
        <div>
          <p className="text-gray-600">Withdrawn</p>
          <p className="text-xl font-bold text-blue-700">
             ₹{mongoUser.withdrawnEarnings.toFixed(2)}
          </p>
        </div>
        <div>
          <p className="text-gray-600">Eligible to Withdraw</p>
          <p className="text-xl font-bold text-yellow-700">
            ₹{withdrawableAmount.toFixed(2)}
          </p>
        </div>
      </div>

      <div className="text-center mt-4">
        <button
          onClick={handleWithdraw}
          disabled={withdrawableAmount === 0 || loading}
          className={`px-6 py-2 text-white font-medium rounded-md ${
            withdrawableAmount === 0 || loading
              ? "bg-gray-400 cursor-not-allowed"
              : "bg-green-700 hover:bg-green-800"
          }`}
        >
          {loading
            ? "Processing..."
            : `Withdraw ₹${withdrawableAmount.toFixed(2)}`}
        </button>
      </div>
    </div>
  );
};

export default EarningsSummary;
