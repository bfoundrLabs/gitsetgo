/* GitSetGo: menu, scroll reveals, countdown and timeline */
(function(){
  var reduce=matchMedia("(prefers-reduced-motion: reduce)").matches;
  /* header + phone menu */
  var hdr=document.querySelector(".hdr"),menu=document.querySelector(".menu"),b=document.querySelector(".burger");
  function onHdr(){hdr.classList.toggle("scrolled",scrollY>40)}
  addEventListener("scroll",onHdr,{passive:true});onHdr();
  function setMenu(open){document.body.classList.toggle("menu-open",open);b.setAttribute("aria-expanded",open);b.setAttribute("aria-label",open?"Close menu":"Open menu");menu.setAttribute("aria-hidden",!open)}
  b.addEventListener("click",function(){setMenu(!document.body.classList.contains("menu-open"))});
  addEventListener("keydown",function(e){if(e.key==="Escape")setMenu(false)});
  menu.addEventListener("click",function(e){if(e.target.closest("a"))setMenu(false)});
  document.querySelector(".to-top").addEventListener("click",function(){scrollTo({top:0,behavior:reduce?"auto":"smooth"})});
  /* fade sections up once */
  if(!reduce&&"IntersectionObserver" in window){
    var io=new IntersectionObserver(function(en){en.forEach(function(e){if(e.isIntersecting){e.target.classList.add("rv-in");io.unobserve(e.target)}})},{rootMargin:"0px 0px -8% 0px"});
    document.querySelectorAll("main > section:not(.sx-hero) > .wrap > *").forEach(function(el){el.setAttribute("data-rv","");io.observe(el)});
    document.documentElement.classList.add("rv-on");
  }
  var tl=document.getElementById("sx-time");
  if(tl){var onS=function(){var r=tl.getBoundingClientRect(),p=Math.min(1,Math.max(0,(innerHeight*.8-r.top)/r.height));tl.style.setProperty("--p",reduce?1:p)};var q=0;addEventListener("scroll",function(){if(!q){q=1;requestAnimationFrame(function(){q=0;onS()})}},{passive:true});onS();}
  var start=Date.parse("2027-04-10T00:00:00+05:30"),days=document.getElementById("gc-days");
  for(var d=0;d<100;d++)days.appendChild(document.createElement("i"));
  var cells=days.children;
  function pad(n,l){n=String(n);while(n.length<l)n="0"+n;return n}
  function tick(){
    var diff=start-Date.now();
    if(diff>0){var s=Math.floor(diff/1000);
      document.getElementById("gc-d").textContent=pad(Math.floor(s/86400),3);
      document.getElementById("gc-h").textContent=pad(Math.floor(s%86400/3600),2);
      document.getElementById("gc-m").textContent=pad(Math.floor(s%3600/60),2);
      document.getElementById("gc-s").textContent=pad(s%60,2);
      cells[0].className="now";
    }else{var day=Math.min(100,Math.floor(-diff/86400000)+1);
      document.getElementById("gc-label").textContent="Day "+day+" of 100";
      document.getElementById("gc-clock").innerHTML='<div class="sx-clock-wide"><b>Day '+day+'</b><span>of 100</span></div>';
      for(var k=0;k<100;k++)cells[k].className=k<day-1?"on":k===day-1?"now":"";
    }
  }
  tick();setInterval(tick,1000);
})();
