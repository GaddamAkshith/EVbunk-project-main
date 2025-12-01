import User from "../models/usersModel.js";
import Station from "../models/stationsModel.js";
import Booking from "../models/bookingsModel.js";

//Helper function - gets all of the bookings from all of the stations that a
//provider owns.
const getProviderBookings = async (id) => {
  let stations = await Station.find({ owner: id }); //Owned stations
  let station_ids = stations.map((station) => {
    station._id;
  });

  let bookings = await Booking.find({ station: { $in: station_ids } }).populate(
    "stations user"
  );
  return bookings;
};

// Get all users
export const getAllUsers = async (req, res) => {
  try {
    const users = await User.find().select("-__v");
    res.json(users);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Get user by ID
export const getUserById = async (req, res) => {
  const user = await User.findById(req.params.id).populate("stations bookings");
  res.json(user);
};

// Update user
export const updateUser = async (req, res) => {
  try {
    const allowedUpdates = [
      "firstName",
      "lastName",
      "email",
      "vehicleType",
      "role",
      "stations",
      "earnings",
      "stripeCustomerId",
      "profileStatus",
    ];

    const updates = {};
    for (const key of allowedUpdates) {
      if (req.body[key] !== undefined) {
        updates[key] = req.body[key];
      }
    }

    const updatedUser = await User.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    });

    if (!updatedUser) {
      return res.status(404).json({ error: "User not found" });
    }

    res.json(updatedUser);
  } catch (err) {
    if (err.code === 11000) {
      return res
        .status(409)
        .json({ error: "Email or Firebase UID already in use" });
    }
    res.status(400).json({ error: err.message });
  }
};

// // Delete user
// export const deleteUser = async (req, res) => {
//   try {
//     await User.findByIdAndDelete(req.params.id);
//     res.json({ message: "User deleted successfully" });
//   } catch (err) {
//     res.status(500).json({ error: err.message });
//   }
// };

//Set the user to "inactive" (permanently). Handles user-item relationships.
//TODO: MAKE IT SO THE PROVIDER WITHDRAWS ALL THE MONEY THEY MADE!!!!!!!!!!!!!!
export const deleteUser = async (req, res) => {
  const id = req.params.id;

  const user = await User.findById(id);
  if (!user) return res.status(404).json({ error: "User not found" });

  //Verify
  try {
    if (!user.active) throw `User has already been deleted`;

    if (user.role === "provider") {
      //Cannot delete provider if active bookings exist
      let now = new Date();
      let all_bookings = await getProviderBookings(id);

      for (let booking of all_bookings) {
        if (
          now < booking.endTime &&
          booking.status !== "completed" &&
          booking.status !== "cancelled"
        )
          throw `Unable to delete provider - active user bookings`;
      }
    }
  } catch (e) {
    return res.status(400).json({ error: e });
  }

  //Update data
  try {
    if (user.role === "provider") {
      //Deactivate all owned stations
      console.info(`Deleting provider ${user.email}...`);
      await Station.updateMany({ owner: id }, { $set: { isActive: false } });
    } else {
      console.info(`Deleting user ${user.email}...`);
      let now = new Date();
      await Booking.updateMany(
        {
          //Cancel all possible bookings
          user: id,
          $and: [
            { endTime: { $gt: now } },
            { status: { $in: ["pending", "confirmed"] } },
          ],
        },
        { $set: { status: "cancelled" } }
      );
    }

    user.active = false;
    await user.save();
  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: "Internal Server Error" });
  }

  return res.status(200).json({ message: "User successfully deleted." });
};

// Function to  earning for the provider
export const withdrawEarnings = async (req, res) => {
  const providerId = req.params.id;
  // console.log(providerId);
  // console.log("🏁 Inside withdrawEarnings controller");

  try {
    const user = await User.findById(providerId);

    const oneWeekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

    const eligibleEarnings = user.pendingEarnings.filter(
      (entry) => new Date(entry.dateEarned) <= oneWeekAgo
    );

    if (eligibleEarnings.length === 0) {
      return res
        .status(400)
        .json({ message: "No eligible earnings to withdraw" });
    }

    const amountToWithdraw = eligibleEarnings.reduce(
      (sum, entry) => sum + entry.amount,
      0
    );

    const remainingPending = user.pendingEarnings.filter(
      (entry) => new Date(entry.dateEarned) > oneWeekAgo
    );

    user.withdrawnEarnings += amountToWithdraw;
    user.pendingEarnings = remainingPending;
    await user.save();

    return res.json({
      message: "al successful",
      withdrawnAmount: amountToWithdraw,
      remainingPendingCount: remainingPending.length,
      newWithdrawnTotal: user.withdrawnEarnings,
    });
  } catch (err) {
    console.error("Withdrawal error:", err);
    return res.status(500).json({ message: "Internal server error" });
  }
};

//Get every booking for a provider.
export const getAllProviderBookings = async (req, res) => {
  const id = req.params.id;

  try {
    let bookings = await getProviderBookings(id);
    return res.status(200).json(bookings);
  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: "Internal Server Error" });
  }
};
