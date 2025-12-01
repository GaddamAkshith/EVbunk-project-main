import { users } from "../config/mongoCollections.js";
import { validationMethods } from "../helpers/validations.js";
import { ROLES } from "../helpers/constants.js";

const getAllProviders = async (status) => {
  const usersCollection = await users();
  const query = { role: "provider" };
  const providers = await usersCollection
    .find(query)
    .project({ password: 0, _id: 0 })
    .toArray();

  return providers;
};

const updateProviderProfileStatus = async (providerUID, adminUID, status) => {
  providerUID = validationMethods.isValidString(providerUID, "Provider UID");
  adminUID = validationMethods.isValidString(adminUID, "Admin UID");
  status = validationMethods.isValidProfileStatus(status);

  const usersCollection = await users();

  const result = await usersCollection.findOneAndUpdate(
    { firebaseUID: providerUID, role: ROLES.PROVIDER },
    {
      $set: {
        profileStatus: status,
        authorizedBy: adminUID,
      },
    },
    { returnDocument: "after" }
  );
  if (!result) {
    throw new Error("Provider not found or already updated");
  }

  return result;
};

export default { getAllProviders, updateProviderProfileStatus };
