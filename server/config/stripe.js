import Stripe from "stripe";
import dotenv from "dotenv";

dotenv.config();

let stripe;
try {
  if (process.env.STRIPE_SECRET_KEY) {
    stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
      apiVersion: "2025-04-30.basil",
    });
  } else {
    console.warn('STRIPE_SECRET_KEY is not defined in environment variables');
    stripe = null;
  }
} catch (error) {
  console.error('Error initializing Stripe:', error.message);
  stripe = null;
}

export default stripe;
