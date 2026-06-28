import "server-only";

import Stripe from "stripe";
import { serverEnv } from "@/lib/env";

let stripe: Stripe | null = null;

export function getStripe(): Stripe {
  if (stripe) return stripe;
  stripe = new Stripe(serverEnv().stripeSecretKey);
  return stripe;
}
