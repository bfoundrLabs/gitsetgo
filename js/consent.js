/* =========================================================
   bfoundr: cookie consent
   Nothing that sets cookies loads until the visitor says yes.
   ---------------------------------------------------------
   Paste your IDs below. Leave an ID empty ("") to switch that tool off.
   ========================================================= */
(function(){
  "use strict";

  var CONFIG = {
    GTM_ID:       "GTM-M8JWQ5KC", // Google Tag Manager, for extra tags (e.g. Meta). Do NOT add a GA4 tag in GTM: GA4 runs directly below
    GA4_ID:       "G-Z42194E3WN", // Google Analytics 4 ("befoundr web" stream)
    CLARITY_ID:   "",   // Microsoft Clarity, e.g. "abcd1234ef"           (Analytics)
    META_PIXEL_ID:"",   // Meta (Facebook/Instagram) Pixel, e.g. "1234567890" (Marketing)
    VERSION: 1,         // bump to ask everyone again (e.g. after adding a new tool)
    DAYS: 180           // how long a choice is remembered
  };

  var COOKIE = "bf_consent";
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- tools & the cookies they set (drives the Cookie Policy table) ---------- */
  var TOOLS = [
    { key:"GTM_ID", cat:"analytics", name:"Google Tag Manager", by:"Google", cookies:[] },
    { key:"GA4_ID", cat:"analytics", name:"Google Analytics", by:"Google",
      cookies:[["_ga","Distinguishes visitors","2 years"],["_ga_<ID>","Keeps the session state","2 years"]] },
    { key:"CLARITY_ID", cat:"analytics", name:"Microsoft Clarity", by:"Microsoft",
      cookies:[["_clck","Remembers the visitor ID","1 year"],["_clsk","Connects page views in a session","1 day"],["CLID","Identifies first-time visits","1 year"]] },
    { key:"META_PIXEL_ID", cat:"marketing", name:"Meta Pixel", by:"Meta",
      cookies:[["_fbp","Measures and targets ads on Facebook and Instagram","3 months"],["fr","Ad delivery and measurement (set by facebook.com)","3 months"]] }
  ];
  function active(cat){ return TOOLS.filter(function(t){ return CONFIG[t.key] && (!cat || t.cat===cat); }); }

  /* ---------- read / write the consent cookie ---------- */
  // The choice is kept in a first-party cookie and, as a backup, in localStorage
  // (some browsers and in-app webviews drop script cookies; file:// pages can't set them at all).
  function parse(raw){
    try{
      var c = JSON.parse(raw);
      if(!c || c.v !== CONFIG.VERSION) return null;
      if(c.ts && Date.now() - Date.parse(c.ts) > CONFIG.DAYS*86400000) return null;
      return c;
    }catch(e){ return null; }
  }
  function read(){
    var m = document.cookie.match(/(?:^|;\s*)bf_consent=([^;]*)/), c = null;
    if(m){ try{ c = parse(decodeURIComponent(m[1])); }catch(e){} }
    if(!c){ try{ c = parse(localStorage.getItem(COOKIE)); }catch(e){} }
    return c;
  }
  function write(c){
    c.v = CONFIG.VERSION; c.ts = new Date().toISOString();
    var secure = location.protocol === "https:" ? "; Secure" : "";
    var raw = JSON.stringify(c);
    document.cookie = COOKIE + "=" + encodeURIComponent(raw) + "; Max-Age=" + (CONFIG.DAYS*86400) + "; Path=/; SameSite=Lax" + secure;
    try{ localStorage.setItem(COOKIE, raw); }catch(e){}
  }
  function wipe(prefixes){
    var host = location.hostname, parts = host.split("."), domains = [host, "." + host];
    if(parts.length > 2) domains.push("." + parts.slice(-2).join("."));
    document.cookie.split(";").forEach(function(kv){
      var name = kv.split("=")[0].trim();
      if(!prefixes.some(function(p){ return name.indexOf(p) === 0; })) return;
      document.cookie = name + "=; Max-Age=0; Path=/";
      domains.forEach(function(d){ document.cookie = name + "=; Max-Age=0; Path=/; Domain=" + d; });
    });
  }

  /* ---------- loaders: only ever called after consent ---------- */
  var loaded = {};
  function addScript(src){ var s = document.createElement("script"); s.async = true; s.src = src; document.head.appendChild(s); }
  function ensureGtag(){
    window.dataLayer = window.dataLayer || [];
    if(!window.gtag) window.gtag = function(){ dataLayer.push(arguments); };
  }
  // Google Tag Manager: loads once the visitor accepts analytics or marketing.
  // Google Consent Mode tells every tag inside GTM exactly what was allowed.
  function loadGTM(c){
    ensureGtag();
    if(!loaded.gtm){
      loaded.gtm = true;
      gtag("consent","default",{ analytics_storage:"denied", ad_storage:"denied", ad_user_data:"denied", ad_personalization:"denied", wait_for_update:500 });
    }
    gtag("consent","update",{
      analytics_storage: c.analytics ? "granted" : "denied",
      ad_storage: c.marketing ? "granted" : "denied",
      ad_user_data: c.marketing ? "granted" : "denied",
      ad_personalization: c.marketing ? "granted" : "denied"
    });
    dataLayer.push({ event:"bf_consent_update", bf_analytics: !!c.analytics, bf_marketing: !!c.marketing });
    if(!loaded.gtmScript){
      loaded.gtmScript = true;
      dataLayer.push({ "gtm.start": new Date().getTime(), event:"gtm.js" });
      addScript("https://www.googletagmanager.com/gtm.js?id=" + encodeURIComponent(CONFIG.GTM_ID));
    }
  }
  function loadAnalytics(){
    if(CONFIG.GA4_ID && !loaded.ga){
      loaded.ga = true;
      ensureGtag();
      // when GTM already set Consent Mode from the visitor's choice, don't override it
      if(!loaded.gtm) gtag("consent","default",{ analytics_storage:"granted", ad_storage:"denied", ad_user_data:"denied", ad_personalization:"denied" });
      gtag("js", new Date());
      gtag("config", CONFIG.GA4_ID);
      addScript("https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(CONFIG.GA4_ID));
    }
    if(CONFIG.CLARITY_ID && !loaded.clarity){
      loaded.clarity = true;
      window.clarity = window.clarity || function(){ (window.clarity.q = window.clarity.q || []).push(arguments); };
      addScript("https://www.clarity.ms/tag/" + encodeURIComponent(CONFIG.CLARITY_ID));
    }
  }
  function loadMarketing(){
    if(CONFIG.META_PIXEL_ID && !loaded.meta){
      loaded.meta = true;
      var f = window.fbq = function(){ f.callMethod ? f.callMethod.apply(f, arguments) : f.queue.push(arguments); };
      if(!window._fbq) window._fbq = f;
      f.push = f; f.loaded = true; f.version = "2.0"; f.queue = [];
      addScript("https://connect.facebook.net/en_US/fbevents.js");
      fbq("init", CONFIG.META_PIXEL_ID);
      fbq("track", "PageView");
    }
    if(window.gtag && loaded.ga) gtag("consent","update",{ ad_storage:"granted", ad_user_data:"granted", ad_personalization:"granted" });
  }
  function apply(c){
    if(CONFIG.GTM_ID && (c.analytics || c.marketing)) loadGTM(c);
    if(c.analytics) loadAnalytics();
    if(c.marketing) loadMarketing();
  }

  /* ---------- UI ---------- */
  var MARK = '<span class="cc-mark" aria-hidden="true"></span>';
  var banner, modal, lastFocus;

  function el(html){ var d = document.createElement("div"); d.innerHTML = html.trim(); return d.firstChild; }
  function policyHref(){ var r = (document.body && document.body.getAttribute("data-root")) || ""; return r + "cookies/"; }

  function showBanner(){
    if(banner) return;
    banner = el(
      '<section class="cc-banner" role="dialog" aria-modal="false" aria-labelledby="cc-t" aria-describedby="cc-d">' +
        '<div class="cc-head">'+MARK+'<h2 id="cc-t">Cookies, your choice.</h2></div>' +
        '<p id="cc-d">We’d like to use cookies to understand how people use this site and to measure our marketing. ' +
        'Nothing is tracked unless you accept. <a href="'+policyHref()+'">Cookie Policy</a></p>' +
        '<div class="cc-actions">' +
          '<button type="button" class="cc-btn cc-accept" data-cc="accept">Accept all</button>' +
          '<button type="button" class="cc-btn cc-reject" data-cc="reject">Reject all</button>' +
          '<button type="button" class="cc-link" data-cc="customise">Customise</button>' +
        '</div>' +
      '</section>');
    document.body.appendChild(banner);
    requestAnimationFrame(function(){ requestAnimationFrame(function(){ banner.classList.add("on"); }); });
  }
  function hideBanner(){
    if(!banner) return;
    var b = banner; banner = null; b.classList.remove("on");
    setTimeout(function(){ b.remove(); }, reduce ? 0 : 600);
  }

  function row(id, title, text, locked, on){
    return '<div class="cc-row"><div><h3>'+title+'</h3><p>'+text+'</p></div>' +
      '<label class="cc-switch'+(locked?' locked':'')+'"><input type="checkbox" id="'+id+'"'+(on?' checked':'')+(locked?' disabled':'')+'><span></span><em class="sr">'+title+'</em></label></div>';
  }
  function openModal(){
    var c = read() || { analytics:false, marketing:false };
    lastFocus = document.activeElement;
    if(modal) modal.remove();
    modal = el(
      '<div class="cc-modal" role="dialog" aria-modal="true" aria-labelledby="cc-mt">' +
        '<div class="cc-bg" data-cc="close"></div>' +
        '<div class="cc-panel">' +
          '<div class="cc-head">'+MARK+'<h2 id="cc-mt">Cookie settings</h2>' +
            '<button type="button" class="cc-x" data-cc="close" aria-label="Close"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>' +
          '<p class="cc-intro">Choose which cookies bfoundr.com may use. You can change this any time from “Cookie settings” at the bottom of every page.</p>' +
          row("cc-nec","Strictly necessary","Remembers your cookie choice and keeps the site working. Always on.",true,true) +
          row("cc-ana","Analytics","Helps us understand visits (which pages are read and where visitors come from) so we can improve the site."+toolsLine("analytics"),false,c.analytics) +
          row("cc-mkt","Marketing","Lets us measure our ads on Facebook and Instagram and show bfoundr to people who visited."+toolsLine("marketing"),false,c.marketing) +
          '<div class="cc-actions">' +
            '<button type="button" class="cc-btn cc-accept" data-cc="save">Save choices</button>' +
            '<button type="button" class="cc-btn cc-reject" data-cc="accept">Accept all</button>' +
            '<button type="button" class="cc-link" data-cc="reject">Reject all</button>' +
          '</div>' +
          '<p class="cc-small"><a href="'+policyHref()+'">Read the Cookie Policy</a></p>' +
        '</div>' +
      '</div>');
    document.body.appendChild(modal);
    document.body.classList.add("cc-lock");
    requestAnimationFrame(function(){ requestAnimationFrame(function(){ modal.classList.add("on"); var x = modal.querySelector("#cc-ana"); x && x.focus(); }); });
  }
  function toolsLine(cat){
    var t = active(cat);
    return t.length ? ' <small>Uses: ' + t.map(function(x){ return x.name; }).join(", ") + '.</small>' : ' <small>Not in use at the moment.</small>';
  }
  function closeModal(){
    if(!modal) return;
    var m = modal; modal = null; m.classList.remove("on");
    document.body.classList.remove("cc-lock");
    setTimeout(function(){ m.remove(); }, reduce ? 0 : 400);
    if(lastFocus && lastFocus.focus) lastFocus.focus();
  }

  /* ---------- decisions ---------- */
  function decide(c){
    var prev = read();
    write(c);
    hideBanner(); closeModal();
    // withdrawing consent: clear tracking cookies and reload so the scripts are gone
    var withdrew = prev && ((prev.analytics && !c.analytics) || (prev.marketing && !c.marketing));
    if(withdrew){
      if(!c.analytics) wipe(["_ga","_gid","_gat","_clck","_clsk","CLID","_cl"]);
      if(!c.marketing) wipe(["_fbp","_fbc","_gcl"]);
      location.reload();
      return;
    }
    apply(c);
    document.dispatchEvent(new CustomEvent("bf:consent", { detail:c }));
  }

  document.addEventListener("click", function(e){
    var t = e.target.closest && e.target.closest("[data-cc]");
    if(!t){
      var open = e.target.closest && e.target.closest("[data-cookie-settings]");
      if(open){ e.preventDefault(); openModal(); }
      return;
    }
    var a = t.getAttribute("data-cc");
    if(a === "accept") decide({ analytics:true, marketing:true });
    else if(a === "reject") decide({ analytics:false, marketing:false });
    else if(a === "customise") openModal();
    else if(a === "close") closeModal();
    else if(a === "save") decide({ analytics: !!(modal && modal.querySelector("#cc-ana").checked), marketing: !!(modal && modal.querySelector("#cc-mkt").checked) });
  });
  document.addEventListener("keydown", function(e){ if(e.key === "Escape" && modal) closeModal(); });

  /* ---------- public API ---------- */
  window.BFConsent = {
    get: read,
    open: openModal,
    tools: active,
    allTools: TOOLS,
    config: CONFIG,
    // conversions, only sent to tools the visitor allowed
    track: function(name, params){
      var c = read(); if(!c) return;
      try{
        // Tag Manager: a dataLayer event that GTM triggers can listen for (e.g. "generate_lead")
        if(loaded.gtm && (c.analytics || c.marketing)){ var ev = { event:name }; for(var k in (params||{})) ev[k] = params[k]; dataLayer.push(ev); }
        if(c.analytics && window.gtag && loaded.ga) gtag("event", name, params || {});
        if(c.marketing && window.fbq && loaded.meta){
          var map = { generate_lead:"Lead", sign_up:"CompleteRegistration", contact:"Contact" };
          fbq("track", map[name] || name, params || {});
        }
      }catch(err){}
    }
  };

  /* ---------- start ---------- */
  function start(){
    var c = read();
    if(c) apply(c); else setTimeout(showBanner, document.documentElement.classList.contains("pt-in") ? 900 : 1200);
  }
  if(document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();
