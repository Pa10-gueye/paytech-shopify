const express = require("express");
const axios = require("axios");
require("dotenv").config();
const app = express();
app.use(express.json());

// Shopify App Proxy route
app.post("/apps/paytech/init", async (req, res) => {
  try {
    const { amount, currency = "XOF", cart_ref } = req.body;
    const ref_command = `SHOPIFY-${Date.now()}`;

    const payload = {
      item_name: "Achat Shopify",
      item_price: amount,
      currency: currency,
      ref_command: cart_ref || ref_command,
      env: process.env.PAYTECH_ENV || "prod",
      ipn_url: process.env.PAYTECH_IPN_URL,
      success_url: process.env.PAYTECH_SUCCESS_URL,
      cancel_url: process.env.PAYTECH_CANCEL_URL
    };

    const response = await axios.post(process.env.PAYTECH_CREATE_URL, payload, {
      headers: {
        "API_KEY": process.env.PAYTECH_API_KEY,
        "API_SECRET": process.env.PAYTECH_API_SECRET,
        "MERCHANT_ID": process.env.PAYTECH_MERCHANT_ID
      }
    });

    const data = response.data || {};
    const payment_url =
      data.redirect_url ||
      data.payment_url ||
      (data.data && data.data.redirect_url);

    if (!payment_url) {
      return res.status(500).json({ error: "Impossible de créer le paiement PayTech" });
    }

    return res.json({ payment_url });

  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

// IPN handler
app.post("/apps/paytech/ipn", (req, res) => {
  console.log("IPN PayTech reçu :", req.body);
  res.status(200).send("OK");
});

app.get("/", (req, res) => {
  res.send("Serveur Shopify PayTech OK");
});

const port = process.env.PORT || 3000;
app.listen(port, () => console.log("Serveur PayTech Shopify tournant sur port " + port));
