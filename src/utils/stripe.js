// utils/stripe.js
const Stripe = require('stripe');

let stripeSingleton = null;

function getStripe() {
  if (stripeSingleton) return stripeSingleton;
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) {
    throw new Error('STRIPE_MISCONFIGURED');
  }
  const configuredVersion = process.env.STRIPE_API_VERSION;
  const fallbackVersion = '2023-10-16';

  stripeSingleton = new Stripe(key, {
    apiVersion: configuredVersion || fallbackVersion,
  });

  return stripeSingleton;
}

module.exports = { getStripe };
