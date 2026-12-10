// The layout adds <meta name="apple-itunes-app" content="app-id=...">.
// Shared listing pages add their own tag with the listing address as app-argument; there the layout
// tag is removed so the page carries one Smart App Banner. On every other page the layout tag gets
// this page's canonical address (or its path on hamptonscoastal.com) as app-argument.
// Next streams a second copy of the layout metadata into <head> after hydration, so the check also
// runs from a MutationObserver on <head> and keeps exactly one tag.
const SCRIPT = `(function(){try{var S='https://hamptonscoastal.com';var busy=false;var fix=function(){if(busy)return;busy=true;try{var t=[].slice.call(document.querySelectorAll('meta[name="apple-itunes-app"]'));if(t.length){var w=t.filter(function(m){return (m.getAttribute('content')||'').indexOf('app-argument=')>-1;});if(w.length){t.forEach(function(m){if(m!==w[0]&&m.parentNode)m.parentNode.removeChild(m);});}else{var c=document.querySelector('link[rel="canonical"]');var h=c&&c.getAttribute('href');var u=h&&h.indexOf(S)===0?h:S+(location.pathname||'/');t[0].setAttribute('content','app-id=6759401604, app-argument='+u);for(var i=1;i<t.length;i++){if(t[i].parentNode)t[i].parentNode.removeChild(t[i]);}}}}catch(e){}busy=false;};fix();if(window.MutationObserver&&document.head){new MutationObserver(fix).observe(document.head,{childList:true});}window.addEventListener('load',fix);setTimeout(fix,1500);}catch(e){}})();`

export default function SmartAppBannerArgument() {
  return <script dangerouslySetInnerHTML={{ __html: SCRIPT }} />
}
