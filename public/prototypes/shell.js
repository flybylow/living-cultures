/* Prototype shell — wires the generic chrome by id convention.
   Include once per sketch: <script src="../shell.js"></script>
   Expects (all optional): #infoBtn + #modal + #modalClose, #ctrlBtn + #panel + #panelClose.
   Sound (#audioBtn) and zoom stay in each sketch — they are bound to the sim. */
(function(){
  function ready(fn){ document.readyState!=="loading" ? fn() : document.addEventListener("DOMContentLoaded",fn); }
  ready(function(){
    var panel=document.getElementById("panel");
    var ctrlBtn=document.getElementById("ctrlBtn");
    var panelClose=document.getElementById("panelClose");
    if(panel&&ctrlBtn) ctrlBtn.onclick=function(){ panel.classList.toggle("open"); };
    if(panel&&panelClose) panelClose.onclick=function(){ panel.classList.remove("open"); };
    var modal=document.getElementById("modal");
    var infoBtn=document.getElementById("infoBtn");
    var modalClose=document.getElementById("modalClose");
    if(modal&&infoBtn) infoBtn.onclick=function(){ modal.classList.add("open"); };
    if(modal&&modalClose) modalClose.onclick=function(){ modal.classList.remove("open"); };
    if(modal) modal.addEventListener("click",function(e){ if(e.target===modal) modal.classList.remove("open"); });
    document.addEventListener("keydown",function(e){ if(e.key==="Escape"){ modal&&modal.classList.remove("open"); panel&&panel.classList.remove("open"); } });
  });
})();
