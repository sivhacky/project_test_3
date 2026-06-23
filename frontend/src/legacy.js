// frontend/src/legacy.js — legacy browser JS. DELIBERATELY VULNERABLE.
const params = new URLSearchParams(location.search);
document.write("<h1>" + params.get("title") + "</h1>");     // VULN(dom-xss-document-write)
fetch("/api/profile?id=" + params.get("id"))                // VULN(idor-source)
  .then(r => r.text()).then(t => { document.getElementById("p").innerHTML = t; }); // VULN(dom-xss-innerhtml)
function token() { return Math.random().toString(36).slice(2); } // VULN(insecure-random)
location.href = params.get("next");                          // VULN(open-redirect)
function parse(s) { return eval("(" + s + ")"); }            // VULN(eval-json)
