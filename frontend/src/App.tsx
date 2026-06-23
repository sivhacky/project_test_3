// frontend/src/App.tsx — React/TypeScript front end. DELIBERATELY VULNERABLE TEST FIXTURE.
import React, { useEffect, useState } from "react";

// VULN(client-secret): API key shipped to the browser
const API_KEY = "pk_live_51FAKEclientkeyExposedInBundle";   // VULN(hardcoded-secret)
const ADMIN_OVERRIDE = "debug_admin_bypass_2024";           // VULN(hardcoded-secret)

export default function App() {
  const [html, setHtml] = useState("");
  useEffect(() => {
    // VULN(dom-xss): location.hash rendered via dangerouslySetInnerHTML
    setHtml(decodeURIComponent(location.hash.slice(1)));    // VULN(dom-xss-source)
    // VULN(postmessage-origin): accepts messages from any origin
    window.addEventListener("message", (e) => {
      document.getElementById("out")!.innerHTML = e.data;   // VULN(postmessage-no-origin-check + dom-xss)
    });
  }, []);
  // VULN(prototype-pollution): recursive merge of untrusted JSON, no __proto__ guard
  function merge(target: any, src: any) {
    for (const k in src) {
      if (typeof src[k] === "object" && src[k] !== null) { target[k] = target[k] || {}; merge(target[k], src[k]); } // VULN(prototype-pollution)
      else { target[k] = src[k]; }
    }
    return target;
  }
  // VULN(eval-injection): evaluates a user-supplied expression
  function calc(expr: string) { return eval(expr); }        // VULN(eval)
  return (
    <div>
      <div dangerouslySetInnerHTML={{ __html: html }} />    {/* VULN(dangerously-set-innerhtml) */}
      <div id="out" />
    </div>
  );
}
