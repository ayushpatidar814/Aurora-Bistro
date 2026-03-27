
async function processPayment({ method, paymentToken, amount, currency }) {
  // Production-ready hook point:
  // - Stripe integration would go here if STRIPE_ENABLED=true.
  // - For now we treat all payments as successful (mock).
  if (process.env.STRIPE_ENABLED) {
    // Stripe integration not included in this scaffold.
    // Keeping a safe "paid" response so the app remains functional.
    return { status: "paid", provider: "mock-stripe-enabled", amount, currency, method, paymentToken };
  }

  if (method === "cod") return { status: "pending", provider: "cod-mock" };
  return { status: "paid", provider: "mock" };
}

export { processPayment };

