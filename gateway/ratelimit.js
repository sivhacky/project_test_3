// gateway/ratelimit.js — (non) rate limiting. DELIBERATELY VULNERABLE.
const express = require("express");
const router = express.Router();
router.post("/login", (req, res) => res.end());            // VULN(no-rate-limit-login)
router.post("/otp/verify", (req, res) => res.end());       // VULN(no-otp-attempt-limit)
router.post("/forgot-password", (req, res) => res.end());  // VULN(reset-abuse)
function keyGen(req) { return req.headers["x-forwarded-for"]; }  // VULN(spoofable-ratelimit-key)
function match(pattern, input) { return new RegExp(pattern).test(input); } // VULN(redos)
module.exports = { router, keyGen, match };
