import express from "express";
import {
  validateCreateCheckoutSession,
  validateCreatePaymentIntent,
} from "../helpers/paymentValidation.js";
import { paymentFunctions } from "../data/index.js";
import validateRequest from "../middleware/validateRequest.js";

const router = express.Router();

router.get("/methods", paymentFunctions.getSavedPaymentMethods);
router.post(
  "/checkout-session",
  validateCreateCheckoutSession,
  validateRequest,
  paymentFunctions.createCheckoutSession
);

router.post("/setup-intent", paymentFunctions.createSetupIntent);

router.post(
  "/intent",
  validateCreatePaymentIntent,
  validateRequest,
  paymentFunctions.createPaymentIntent
);

router.delete("/methods/:methodId", paymentFunctions.detachPaymentMethod);

export default router;