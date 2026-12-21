(function(){
"use strict";
var reduce=window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches;
document.documentElement.classList.add("js");

/* Płynne pojawianie sekcji */
var targets=document.querySelectorAll("main section .wrap, main .city, .company, .band");
if(!reduce&&"IntersectionObserver" in window){
  targets.forEach(function(el,i){el.classList.add("reveal");el.style.transitionDelay=(i%3)*70+"ms";});
  var io=new IntersectionObserver(function(entries){
    entries.forEach(function(e){if(e.isIntersecting){e.target.classList.add("in");io.unobserve(e.target);setTimeout(function(){e.target.style.transitionDelay="";},950);}});
  },{threshold:.12,rootMargin:"0px 0px -6% 0px"});
  targets.forEach(function(el){io.observe(el);});
}else{
  targets.forEach(function(el){el.classList.add("in");});
}

/* Parallax hero i zdjęć miast — lekki ruch przy scrollu */
var layers=[];
document.querySelectorAll(".hero,.pagehero").forEach(function(h){
  var img=h.querySelector(".heroimg,img");var inner=h.querySelector(".heroin");
  if(img)layers.push({box:h,img:img,inner:inner,amt:0.16});
});
document.querySelectorAll(".city").forEach(function(c){
  var img=c.querySelector("img");
  if(img)layers.push({box:c,img:img,inner:null,amt:c.classList.contains("wide")?0.035:0.08,scale:c.classList.contains("wide")?1.05:1.14});
});
var ticking=false;
function parallax(){
  ticking=false;
  var vh=window.innerHeight||1;
  layers.forEach(function(l){
    var r=l.box.getBoundingClientRect();
    if(r.bottom<-80||r.top>vh+80)return;
    var p=(r.top+r.height/2-vh/2)/vh; /* -1..1 wokół środka ekranu */
    var y=Math.max(-1,Math.min(1,p))*r.height*l.amt*-1;
    l.img.style.transform="translate3d(0,"+y.toFixed(1)+"px,0) scale("+(l.scale||1.14)+")";
    if(l.inner){
      var t=Math.max(0,-r.top);
      l.inner.style.transform="translate3d(0,"+(t*0.18).toFixed(1)+"px,0)";
      l.inner.style.opacity=Math.max(0,1-t/(r.height*0.85)).toFixed(3);
    }
  });
}
if(!reduce&&layers.length){
  var onScroll=function(){if(!ticking){ticking=true;requestAnimationFrame(parallax);}};
  window.addEventListener("scroll",onScroll,{passive:true});
  window.addEventListener("resize",onScroll,{passive:true});
  parallax();
}

/* Tilt kart spółek i zdjęć miast — mysz i dotyk */
if(!reduce){
  document.querySelectorAll(".city").forEach(function(card){
    var raf=null;
    function move(cx,cy){
      var r=card.getBoundingClientRect();
      var px=(cx-r.left)/r.width,py=(cy-r.top)/r.height;
      card.style.setProperty("--mx",(px*100).toFixed(1)+"%");
      card.style.setProperty("--my",(py*100).toFixed(1)+"%");
      var k=card.classList.contains("company")?0.45:1;var rx=((0.5-py)*5*k).toFixed(2),ry=((px-0.5)*6*k).toFixed(2);
      if(raf)cancelAnimationFrame(raf);
      raf=requestAnimationFrame(function(){
        card.style.transform="perspective(900px) rotateX("+rx+"deg) rotateY("+ry+"deg) translateY(-7px)";
      });
    }
    function reset(){
      if(raf)cancelAnimationFrame(raf);
      card.style.transform="";
    }
    card.addEventListener("pointermove",function(e){
      if(e.pointerType==="mouse"||e.pointerType==="pen")move(e.clientX,e.clientY);
    },{passive:true});
    card.addEventListener("pointerdown",function(e){move(e.clientX,e.clientY);},{passive:true});
    card.addEventListener("pointerup",reset,{passive:true});
    card.addEventListener("pointerleave",reset,{passive:true});
    card.addEventListener("pointercancel",reset,{passive:true});
  });
}
})();
