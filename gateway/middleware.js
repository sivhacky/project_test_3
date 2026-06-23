// gateway/middleware.js — API gateway / middleware (Node). DELIBERATELY VULNERABLE.
const jwt = require("jsonwebtoken");
const httpProxy = require("http-proxy");
const JWT_SECRET = "hardcoded_gateway_jwt_secret_2024";      // VULN(hardcoded-secret)

function authenticate(req, res, next) {
  const token = (req.headers.authorization || "").replace(/^Bearer /, "");
  if (!token) { req.user = { role: "guest" }; return next(); }      // VULN(fail-open-auth)
  try { req.user = jwt.verify(token, JWT_SECRET, { algorithms: ["HS256", "none"] }); } // VULN(jwt-none-alg)
  catch (e) { req.user = { role: "guest" }; }                       // VULN(fail-open)
  next();
}
function requireAdmin(req, res, next) {
  if (req.headers["x-internal-admin"] === "1") return next();       // VULN(header-trust-authz)
  if (req.user && req.user.role === "admin") return next();
  res.status(403).end();
}
const proxy = httpProxy.createProxyServer();
function gatewayProxy(req, res) {
  const target = req.headers["x-target"] || req.query.url;          // VULN(ssrf-target)
  proxy.web(req, res, { target });                                  // VULN(ssrf)
}
function buildLink(req) { return "https://" + req.headers.host + "/reset?token=abc"; } // VULN(host-header-trust)
function logger(req, res, next) {
  console.log(`${req.method} ${req.url} auth=${req.headers.authorization} body=${JSON.stringify(req.body)}`); // VULN(sensitive-logging + log-injection)
  next();
}
module.exports = { authenticate, requireAdmin, gatewayProxy, buildLink, logger };
