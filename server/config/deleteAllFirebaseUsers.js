import admin from "./firebaseAdmin.js";

export const deleteAllFirebaseUsers = async () => {
  const deleteBatch = async (nextPageToken) => {
    const listUsersResult = await admin.auth().listUsers(1000, nextPageToken);
    const uids = listUsersResult.users.map((user) => user.uid);

    if (uids.length > 0) {
      const result = await admin.auth().deleteUsers(uids);
      console.log(
        `Deleted ${result.successCount} users, failed: ${result.failureCount}`
      );
    }

    if (listUsersResult.pageToken) {
      await deleteBatch(listUsersResult.pageToken);
    }
  };

  try {
    console.log("Starting user deletion...");
    await deleteBatch();
    console.log("All Firebase users deleted successfully.");
  } catch (error) {
    console.error("Error deleting users:", error);
  }
};

deleteAllFirebaseUsers();
