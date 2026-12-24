import Script from "next/script";
import { googleId, metaId, tiktokId } from "@/lib/visit-tracking";

/** Each company's own starting code, without the parts that read forms or follow people. */
const google = `
  window.dataLayer = window.dataLayer || [];
  window.gtag = function () { dataLayer.push(arguments); };
  gtag("js", new Date());
  gtag("config", "${googleId}", { allow_google_signals: false, allow_ad_personalization_signals: false });
  load("https://www.googletagmanager.com/gtag/js?id=${googleId}");`;

const meta = `
  var fbq = window.fbq = function () { fbq.callMethod ? fbq.callMethod.apply(fbq, arguments) : fbq.queue.push(arguments); };
  window._fbq = fbq; fbq.push = fbq; fbq.loaded = true; fbq.version = "2.0"; fbq.queue = [];
  load("https://connect.facebook.net/en_US/fbevents.js");
  fbq("set", "autoConfig", false, "${metaId}");
  fbq("init", "${metaId}");
  fbq("track", "PageView");`;

const tiktok = `
  window.TiktokAnalyticsObject = "ttq";
  var ttq = window.ttq = [];
  ["page", "track"].forEach(function (name) { ttq[name] = function () { ttq.push([name].concat([].slice.call(arguments))); }; });
  var address = "https://analytics.tiktok.com/i18n/pixel/events.js";
  ttq._i = { "${tiktokId}": [] }; ttq._i["${tiktokId}"]._u = address;
  ttq._t = { "${tiktokId}": Date.now() }; ttq._o = { "${tiktokId}": {} };
  load(address + "?sdkid=${tiktokId}&lib=ttq");
  ttq.page();`;

/** What we count, under the name each company knows it by: Google, Meta, TikTok. */
const events = {
  whatsapp: ["contact", "Contact", "Contact"],
  start: ["begin_sign_up", "Lead", "ClickButton"],
  shop_opened: ["sign_up", "CompleteRegistration", "CompleteRegistration"],
};

/**
 * Counts visits, taps on WhatsApp and "Start free trial", and new shops. It sends
 * no name, email, mobile number or shop name, and counts nothing inside our app. Only for pages in `countedPages`.
 */
export function VisitTracking({ shopOpened = false }: { shopOpened?: boolean }) {
  if (!googleId && !metaId && !tiktokId) return null;
  const code = `(function () {
  if (navigator.globalPrivacyControl || window.ReactNativeWebView) return;
  function load(address) { var s = document.createElement("script"); s.async = true; s.src = address; document.head.appendChild(s); }
  ${googleId ? google : ""}${metaId ? meta : ""}${tiktokId ? tiktok : ""}
  var events = ${JSON.stringify(events)};
  function count(event) {
    var names = events[event];
    if (window.gtag) gtag("event", names[0]);
    if (window.fbq) window.fbq("track", names[1]);
    if (window.ttq) window.ttq.track(names[2]);
  }
  document.addEventListener("click", function (click) {
    var link = click.target.closest && click.target.closest("a[href]");
    if (!link) return;
    if (link.hostname === "wa.me") count("whatsapp");
    else if (link.pathname === "/signup") count("start");
  }, true);
  ${shopOpened ? 'count("shop_opened");' : ""}
})();`;
  return <Script id="visit-tracking" dangerouslySetInnerHTML={{ __html: code }} />;
}
