import stripe from "../config/stripe.js";

export const createStripeCustomer = async (user) => {
  const { firstName, lastName, email } = user;
  try {
    // Create Stripe customer
    const customer = await stripe.customers.create({
      email,
      name: `${firstName} ${lastName || ""}`.trim(),
    });
    return customer;
  } catch (err) {
    console.error("Error creating Stripe customer:", err.message);
    throw new Error("Failed to create Stripe customer");
  }
};
