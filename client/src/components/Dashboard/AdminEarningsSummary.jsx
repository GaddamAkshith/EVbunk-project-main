import { useCallback, useContext, useEffect, useState } from "react";
import { AuthContext } from "../../contexts/AuthContext";

import { joinUrl } from "../../helpers/urlHelper.js";
const env = import.meta.env;

const AdminEarningsSummary = () => {
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const { idToken } = useContext(AuthContext);

  const fetchSummary = useCallback(async () => {
    try {
      const url = joinUrl(env.VITE_SERVER_API, "admin/earnings/summary");
      const res = await fetch(url, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${idToken}`,
        },
      });

      if (!res.ok) {
        console.error("Error fetching summary:", res.status);
        setSummary(null);
        return;
      }

      const data = await res.json();
      setSummary(data);
    } catch (err) {
      console.error("Failed to fetch summary:", err);
      setSummary(null);
    } finally {
      setLoading(false);
    }
  }, [idToken]);

  useEffect(() => {
    fetchSummary();
  }, [fetchSummary]);

  if (loading) return <p>Loading summary...</p>;
  if (!summary) return <p>Failed to load earnings summary.</p>;

  return (
    <div className="bg-white p-6 rounded-lg shadow-md">
      <h2 className="text-2xl font-bold mb-6">Admin Earnings Summary</h2>

      {/* Grid 1: Totals */}
      <div className="grid grid-cols-5 gap-4 text-center mb-8">
        {[
          ["Total Earnings", summary?.totalEarnings ?? 0],
          ["Withdrawn", summary?.totalWithdrawn ?? 0],
          ["Pending", summary?.totalPending ?? 0],
          ["Eligible", summary?.totalEligible ?? 0],
          ["Platform Profit", summary?.platformProfit ?? 0],
        ].map(([label, value]) => (
          <div key={label}>
            <p className="text-gray-600">{label}</p>
            <p className="text-xl font-bold text-green-700">
              ₹{value.toFixed(2)}
            </p>
          </div>
        ))}
      </div>

      {/* Grid 2: Time Period Stats */}
      <div className="grid grid-cols-3 gap-4 text-center mb-8">
        {[
          ["Last 24 Hours", summary?.statsByPeriod?.last24h ?? 0],
          ["Last 7 Days", summary?.statsByPeriod?.last7d ?? 0],
          ["Last 30 Days", summary?.statsByPeriod?.last30d ?? 0],
        ].map(([label, value]) => (
          <div key={label}>
            <p className="text-gray-600">{label}</p>
            <p className="text-lg font-bold text-blue-700">
              ₹{value.toFixed(2)}
            </p>
          </div>
        ))}
      </div>

      {/* Top Stations Table */}
      <div>
        <h3 className="text-lg font-semibold mb-2">
          Top Performing Stations
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full table-auto border border-gray-300">
            <thead>
              <tr className="bg-gray-100 text-left">
                <th className="p-2">Station Name</th>
                <th className="p-2 text-right">Earnings</th>
                <th className="p-2 text-right">Sessions</th>
              </tr>
            </thead>
            <tbody>
              {summary?.topStations?.length ? (
                summary.topStations.map((station) => (
                  <tr key={station.stationId} className="border-t">
                    <td className="p-2">{station.stationName}</td>
                    <td className="p-2 text-right">
                      ₹{(station.totalEarnings ?? 0).toFixed(2)}
                    </td>
                    <td className="p-2 text-right">
                      {station.sessionsCount ?? 0}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan="3"
                    className="p-2 text-center text-gray-500"
                  >
                    No station data available
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminEarningsSummary;
