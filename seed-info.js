// seed-info.js – engångsimport av Marcialonga-infopunkter (Backar/Passager/Vätska).
// Körs ENDAST när sidan laddas med ?seedinfo=1 och du är inloggad. Idempotent: hoppar över grupper som redan finns.
(function(){
  var qp=new URLSearchParams(location.search);
  if(!qp.has("seedinfo")) return;
  var CFG=window.APP_CONFIG||{}, API=CFG.SUPABASE_URL, ANON=CFG.SUPABASE_ANON_KEY;
  var SKEY="sb-xunkuomfkgjrnkawuqwf-auth-token";
  var GROUPS=[{"name":"Backar","icon":"⛰️","color":"#e8663a","always_visible":false,"sort":10,"area_id":"marcialonga"},{"name":"Passager","icon":"📍","color":"#39b7ff","always_visible":false,"sort":11,"area_id":"marcialonga"},{"name":"Vätska","icon":"💧","color":"#2bc4c4","always_visible":false,"sort":12,"area_id":"marcialonga"}];
  var WPS={"Backar":[{"title":"Startstigningen","body":"Loppet inleds med en stigning ut ur Moena, 2–3% innan det planar ut mot Canazei.","lng":11.6614,"lat":46.37987,"sort":0},{"title":"L'Infinita","body":"Långt, nästan omärkligt motlut på returen – 'den oändliga'. Sliter i benen trots svag lutning.","lng":11.66974,"lat":46.3948,"sort":1},{"title":"Cascata – slutstigningen","body":"Branta slutklättringen från lägsta punkten (Molina) upp mot Cavalese, ca +180 m.","lng":11.43882,"lat":46.27632,"sort":2},{"title":"Mur de la Stria","body":"Sista väggen före mål, 583 m / +58 hm, snitt 9,9% och upp mot 20%. Toppen ligger ~140 m från mållinjen.","lng":11.45626,"lat":46.28929,"sort":3}],"Passager":[{"title":"Moena (start)","body":"","lng":11.64831,"lat":46.36592,"sort":4},{"title":"Soraga","body":"","lng":11.66805,"lat":46.3952,"sort":5},{"title":"Vigo di Fassa","body":"","lng":11.68039,"lat":46.41817,"sort":6},{"title":"Pozza di Fassa (Sèn Jan)","body":"","lng":11.68799,"lat":46.42842,"sort":7},{"title":"Campitello di Fassa","body":"","lng":11.73886,"lat":46.47266,"sort":8},{"title":"Canazei (vändpunkt, högsta punkt)","body":"Högsta punkten ~1441 m, ca km 18. Vändning i byn och sedan söderut.","lng":11.76597,"lat":46.47671,"sort":9},{"title":"Predazzo","body":"Mål för Marcialonga Light (45 km).","lng":11.59898,"lat":46.31076,"sort":10},{"title":"Ziano di Fiemme","body":"","lng":11.55957,"lat":46.28275,"sort":11},{"title":"Lago di Tesero","body":"Längdstadion, samma spår som Tour de Ski-finalen.","lng":11.53146,"lat":46.28117,"sort":12},{"title":"Masi di Cavalese","body":"","lng":11.47203,"lat":46.28363,"sort":13},{"title":"Molina di Fiemme (lägsta punkt)","body":"Lägsta punkten ~800 m, andra vändpunkten, sedan tillbaka mot Cascata.","lng":11.41588,"lat":46.27081,"sort":14},{"title":"Cavalese (mål)","body":"Mållinjen på Viale Mendini.","lng":11.46132,"lat":46.28906,"sort":15}],"Vätska":[{"title":"Start – Moena","body":"","lng":11.65098,"lat":46.37031,"sort":16},{"title":"Canazei","body":"","lng":11.7656,"lat":46.47639,"sort":17},{"title":"Predazzo","body":"","lng":11.59809,"lat":46.30885,"sort":18},{"title":"Ziano – Roda","body":"","lng":11.55598,"lat":46.28092,"sort":19},{"title":"Lago di Tesero","body":"","lng":11.52529,"lat":46.28273,"sort":20},{"title":"Sista vätskan före Cascata","body":"","lng":11.41712,"lat":46.27008,"sort":21}]};
  function banner(msg,ok){
    var d=document.createElement("div");
    d.style.cssText="position:fixed;left:50%;top:14px;transform:translateX(-50%);z-index:99999;max-width:92vw;padding:12px 16px;border-radius:12px;font:600 14px/1.4 system-ui,sans-serif;box-shadow:0 8px 28px rgba(0,0,0,.45);color:#fff;background:"+(ok?"#1f7a3d":"#a0341f");
    d.textContent=msg; document.body.appendChild(d);
    setTimeout(function(){d.style.transition="opacity .6s";d.style.opacity="0";setTimeout(function(){d.remove();},700);}, ok?6000:10000);
  }
  async function run(){
    if(!API||!ANON){ banner("Saknar Supabase-konfiguration.",false); return; }
    var at=null; try{ var s=JSON.parse(localStorage.getItem(SKEY)||"null"); at=s&&(s.access_token||(s.currentSession&&s.currentSession.access_token)); }catch(e){}
    if(!at){ banner("Du måste vara inloggad för att lägga till infopunkterna. Logga in och ladda om sidan med ?seedinfo=1.",false); return; }
    var H={apikey:ANON,Authorization:"Bearer "+at,"Content-Type":"application/json",Prefer:"return=representation"};
    try{
      var r=await fetch(API+"/rest/v1/groups?area_id=eq.marcialonga&select=id,name",{headers:H});
      if(!r.ok){ banner("Kunde inte läsa grupper: "+r.status,false); return; }
      var existing=await r.json(), byName={}; existing.forEach(function(g){byName[g.name]=g.id;});
      var added=0, createdGroups=0;
      for(var i=0;i<GROUPS.length;i++){
        var grp=GROUPS[i];
        if(byName[grp.name]) continue; // finns redan – hoppa över
        var gr=await fetch(API+"/rest/v1/groups",{method:"POST",headers:H,body:JSON.stringify(grp)});
        if(!gr.ok){ banner("Kunde inte skapa grupp "+grp.name+": "+gr.status+" "+(await gr.text()),false); return; }
        var gid=(await gr.json())[0].id; createdGroups++;
        var rows=(WPS[grp.name]||[]).map(function(w){ return {id:(crypto.randomUUID?crypto.randomUUID():String(Date.now())+Math.random()),title:w.title,body:w.body,lng:w.lng,lat:w.lat,sort:w.sort,group_id:gid,area_id:"marcialonga",icon:"info",image_url:null}; });
        var wr=await fetch(API+"/rest/v1/waypoints",{method:"POST",headers:H,body:JSON.stringify(rows)});
        if(!wr.ok){ banner("Kunde inte lägga in punkter för "+grp.name+": "+wr.status+" "+(await wr.text()),false); return; }
        added+=rows.length;
      }
      if(createdGroups>0) banner("Klart! La till "+added+" infopunkter i "+createdGroups+" grupper (Backar, Passager, Vätska). Ladda om utan ?seedinfo=1.",true);
      else banner("Infopunkterna fanns redan – inget nytt lades till.",true);
    }catch(e){ banner("Fel vid import: "+(e&&e.message||e),false); }
  }
  if(document.readyState==="loading") addEventListener("DOMContentLoaded",function(){setTimeout(run,1200);}); else setTimeout(run,1200);
})();
