"use strict";

const Stripe = require("stripe");
const { getDeploymentContext } = require("./http");

let stripeClient;
let stripeClientKey;

function validateSecretKeyForContext(secretKey, deploymentContext) {
  if (!secretKey) {
    throw new Error("STRIPE_SECRET_KEY no está configurada.");
  }

  if (deploymentContext === "production") {
    if (!secretKey.startsWith("sk_live_")) {
      throw new Error("Producción requiere una STRIPE_SECRET_KEY de modo live.");
    }
    return;
  }

  if (deploymentContext === "deploy-preview" || deploymentContext === "branch-deploy") {
    if (!secretKey.startsWith("sk_test_")) {
      throw new Error("Los despliegues no productivos requieren una STRIPE_SECRET_KEY de modo test.");
    }
    return;
  }

  throw new Error("No se pudo validar la clave Stripe en un contexto desconocido.");
}

function getStripe(event) {
  const secretKey = process.env.STRIPE_SECRET_KEY;
  const deploymentContext = getDeploymentContext(event);
  validateSecretKeyForContext(secretKey, deploymentContext);

  if (!stripeClient || stripeClientKey !== secretKey) {
    stripeClient = new Stripe(secretKey);
    stripeClientKey = secretKey;
  }
  return stripeClient;
}

module.exports = { getStripe, validateSecretKeyForContext };

