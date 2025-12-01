import Booking from "../models/bookingsModel.js";
import Station from "../models/stationsModel.js";
import { MONTHS, PROVIDER_SHARE_PERCENTAGE } from "../helpers/constants.js";

// Get earnings for a provider
export const getProviderEarnings = async (providerId) => {
  const stations = await Station.find({ owner: providerId }).select("_id");

  const stationIds = stations.map((s) => s._id);

  const result = await Booking.aggregate([
    {
      $match: {
        station: { $in: stationIds },
        paymentStatus: "paid",
        status: "completed",
      },
    },
    {
      $group: {
        _id: null,
        totalEarnings: { $sum: "$totalCost" },
      },
    },
  ]);

  return result[0]?.totalEarnings || 0;
};

export const getProviderEarnings3Months = async (providerId) => {
  const first = new Date();
  first.setMonth(first.getMonth() - 2);
  first.setDate(1);
  first.setHours(0, 0, 0, 0);

  const month = first.getMonth();

  let earnings = Array.from([0, 1, 2], (i) => {
    return {
      month: MONTHS[month + (i % 12)],
      revenue: 0,
    };
  });

  const stations = await Station.find({ owner: providerId }).select("_id");

  const stationIds = stations.map((s) => s._id);

  let result = await Booking.aggregate([
    {
      $match: {
        station: { $in: stationIds },
        endTime: { $gte: first },
      },
    },
    {
      $group: {
        _id: { $dateToString: { format: "%b", date: "$endTime" } },
        revenue: { $sum: "$totalCost" },
      },
    },
  ]);

  result = Object.fromEntries(
    result.map((x) => {
      return [x._id, x.revenue];
    })
  );

  earnings.forEach((earning) => {
    if (Object.hasOwn(result, earning.month)) {
      earning.revenue = result[earning.month];
    }
  });

  return earnings;
};

// Get earnings for the admin
export const getAdminEarningsSummary = async (req, res) => {
  try {
    const now = new Date();
    const dayMs = 24 * 60 * 60 * 1000;

    // All confirmed & paid bookings
    const bookings = await Booking.find({
      status: "confirmed",
      paymentStatus: "paid",
    });

    // Total amount collected by platform (i.e., customer payments)
    const totalEarnings = bookings.reduce((sum, b) => sum + b.totalCost, 0);

    const recent = (days) =>
      bookings
        .filter((b) => now - new Date(b.startTime) <= days * dayMs)
        .reduce((sum, b) => sum + b.totalCost, 0);

    // Total provider share = sum of 90% of each booking's cost
    const totalWithdrawn = bookings
      .filter((b) => b.providerEarningsCredited)
      .reduce((sum, b) => sum + b.totalCost * PROVIDER_SHARE_PERCENTAGE, 0);

    // Eligible for withdrawal
    const totalEligible = bookings
      .filter(
        (b) =>
          b.status === "confirmed" &&
          b.paymentStatus === "paid" &&
          new Date(b.startTime) <= new Date(now - 7 * dayMs) &&
          b.providerEarningsCredited // only credited bookings are considered
      )
      .reduce((sum, b) => sum + b.totalCost * PROVIDER_SHARE_PERCENTAGE, 0);

    const totalPending = totalEarnings - totalWithdrawn;

    const platformProfit = totalEarnings * (1 - PROVIDER_SHARE_PERCENTAGE);

    // Get top stations by total earnings
    const topStations = await Booking.aggregate([
      {
        $match: {
          status: "confirmed",
          paymentStatus: "paid",
        },
      },
      {
        $group: {
          _id: "$station",
          totalEarnings: { $sum: "$totalCost" },
          sessionsCount: { $sum: "$numberOfSessions" },
        },
      },
      { $sort: { totalEarnings: -1 } },
      { $limit: 5 },
      {
        $lookup: {
          from: "stations",
          localField: "_id",
          foreignField: "_id",
          as: "stationInfo",
        },
      },
      { $unwind: "$stationInfo" },
      {
        $project: {
          stationId: "$_id",
          stationName: "$stationInfo.name",
          totalEarnings: 1,
          sessionsCount: 1,
        },
      },
    ]);

    res.json({
      totalEarnings,
      totalWithdrawn,
      totalPending,
      totalEligible,
      platformProfit,
      statsByPeriod: {
        last24h: recent(1),
        last7d: recent(7),
        last30d: recent(30),
      },
      topStations,
      totalBookings: bookings.length,
      totalWithdrawals: bookings.filter((b) => b.providerEarningsCredited)
        .length,
    });
  } catch (err) {
    console.error("Admin earnings summary error:", err);
    res.status(500).json({ message: "Server Error" });
  }
};
