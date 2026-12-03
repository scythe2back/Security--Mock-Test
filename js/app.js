(function(){
"use strict";
var DOM_NAMES = {D1:"General Security Concepts",D2:"Threats, Vulnerabilities & Mitigations",D3:"Security Architecture",D4:"Security Operations",D5:"Program Mgmt & Oversight"};
var EXAM_MINUTES = 90;
var LETTERS = "ABCDEFGH";
var LSK = "secplus-sy0701-mock-v3";

/* ---------- question bank (decoded from questions.js) ---------- */
var QB_KEY = "sy0701-question-bank";
var QB = (function(s){
  var b=atob(s), u=new Uint8Array(b.length);
  for(var i=0;i<b.length;i++)u[i]=b.charCodeAt(i)^((QB_KEY.charCodeAt(i%QB_KEY.length)+i)&255);
  var fns={buildIR:buildIR,buildPackets:buildPackets,buildSiem:buildSiem,buildFlows:buildFlows,colField:colField,colBare:colBare,pktField:pktField,pktBare:pktBare,wifiSvg:wifiSvg,fwStatus:fwStatus};
  return JSON.parse(new TextDecoder().decode(u),function(k,v){
    if(v&&v.$re)return new RegExp(v.$re[0],v.$re[1]);
    if(v&&v.$fn)return fns[v.$fn];
    return v;
  });
})(QB_DATA);
var PBQ_POOL=QB.PBQ_POOL, PBQ_EXTRA=QB.PBQ_EXTRA, PBQ_LIST=QB.PBQ_LIST, PBQ_HARD=QB.PBQ_HARD, NETSVG=QB.NETSVG;
var BANK_RAW=QB.BANK_RAW, BANK_CX=QB.BANK_CX, BANK_LS=QB.BANK_LS, BANK_LX=QB.BANK_LX;
var HX_W=QB.HX_W, NX_W=QB.NX_W, HX_C=QB.HX_C, HX_L=QB.HX_L, GB_HARD=QB.GB_HARD, GB_CX=QB.GB_CX, GB_LX=QB.GB_LX;
var IMGS=QB.IMGS, BANK_IMG=QB.BANK_IMG;
function hsh(s){var h=7;for(var i=0;i<s.length;i++){h=(h*31+s.charCodeAt(i))>>>0;}return h;}
function SV(o,s){o.svg=s;return o;}

/* ---------- bank assembly and random exam drawing (normal + hard) ---------- */
PBQ_LIST.forEach(function(p){p.t=1;});
PBQ_POOL = PBQ_POOL.concat(PBQ_EXTRA).concat(PBQ_LIST);
PBQ_POOL.forEach(function(p,i){p.id="PBQ-"+(i<9?"0":"")+(i+1);});
PBQ_HARD.forEach(function(p,i){p.id="HPBQ-"+(i<9?"0":"")+(i+1);p.h=1;});
var PBQ_MAP = {}; PBQ_POOL.concat(PBQ_HARD).forEach(function(p){PBQ_MAP[p.id]=p;});
var BANK = [], BANK_MAP = {}, bankCnt = {};
function addQ(r,cx,tag){
  var key=tag+r[0]+(cx?"x":"r"); bankCnt[key]=(bankCnt[key]||0)+1; var c=bankCnt[key];
  var id=tag+r[0]+(cx?"-X":"-")+(c<10?"00":(c<100?"0":""))+c;
  var a=Array.isArray(r[3])?r[3]:r[2].slice(0,r[3]).map(function(_,i){return i;});
  var b={id:id,d:r[0],q:r[1],o:r[2],a:a,n:r[4],x:cx?1:0,t:tag?1:0,h:0};
  var w=NX_W[id];if(w){var wi=[],j=0;r[2].forEach(function(_,i){wi.push(a.indexOf(i)>-1?null:(w[j++]||null));});b.w=wi;}
  BANK.push(b); BANK_MAP[id]=b;
}
function addH(r,tag,w){
  var key="G"+tag+r[0]; bankCnt[key]=(bankCnt[key]||0)+1; var c=bankCnt[key];
  var id="G"+tag+r[0]+"-"+(c<10?"00":(c<100?"0":""))+c;
  var a=Array.isArray(r[3])?r[3]:r[2].slice(0,r[3]).map(function(_,i){return i;});
  var b={id:id,d:r[0],q:r[1],o:r[2],a:a,n:r[4],x:1,t:0,h:1};
  if(w){var wi=[],j=0;r[2].forEach(function(_,i){wi.push(a.indexOf(i)>-1?null:(w[j++]||null));});b.w=wi;}
  BANK.push(b); BANK_MAP[id]=b;
}
BANK_RAW.forEach(function(r){addQ(r,false,"");});
BANK_CX.forEach(function(r){addQ(r,true,"");});
BANK_LS.forEach(function(r){addQ(r,false,"L");});
BANK_LX.forEach(function(r){addQ(r,true,"L");});
GB_HARD.forEach(function(r,i){addH(r,"H",HX_W[i]);});
GB_CX.forEach(function(r,i){addH(r,"C",HX_C[i]);});
GB_LX.forEach(function(r,i){addH(r,"L",HX_L[i]);});
/* questions that come with a picture: they join the normal and study pools */
function addI(r){
  var key="I"+r[0]; bankCnt[key]=(bankCnt[key]||0)+1; var c=bankCnt[key];
  var id="I"+r[0]+"-"+(c<10?"00":(c<100?"0":""))+c;
  var a=Array.isArray(r[3])?r[3]:r[2].slice(0,r[3]).map(function(_,i){return i;});
  var b={id:id,d:r[0],q:r[1],o:r[2],a:a,n:r[4],x:0,t:0,h:0,img:r[5]};
  BANK.push(b); BANK_MAP[id]=b;
}
BANK_IMG.forEach(addI);
function picHtml(svg){return svg?'<div class="qimg">'+svg+'</div>':"";}
/* a picture wider than the screen scrolls sideways; tell the reader */
function markPan(root){Array.prototype.forEach.call((root||document).querySelectorAll(".qimg"),function(d){d.classList.toggle("pan",d.scrollWidth>d.clientWidth+2);});}
document.addEventListener("toggle",function(e){if(e.target&&e.target.tagName==="DETAILS")markPan(e.target);},true);
window.addEventListener("resize",function(){markPan();});
var QUOTA = {D1:10,D2:19,D3:15,D4:24,D5:17};
/* how many of each domain's questions are drawn from the longer scenario-style set in normal mode (17 per exam) */
var CXQ = {D1:2,D2:4,D3:3,D4:5,D5:3};
var N_PBQ = 5, N_MCQ = 85;
function hash(s){var h=2166136261;for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619);}return h>>>0;}
function rng(seed){return function(){seed|=0;seed=seed+0x6D2B79F5|0;var t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
function shufR(a,r){for(var i=a.length-1;i>0;i--){var j=Math.floor(r()*(i+1));var t=a[i];a[i]=a[j];a[j]=t;}return a;}
function pickUnseen(ids,n,r,seen){
  var un=shufR(ids.filter(function(x){return !seen[x];}),r), se=shufR(ids.filter(function(x){return seen[x];}),r);
  return un.concat(se).slice(0,n);
}
function modeOf(ex){return (ex&&ex.mode)||((ex&&ex.mcq&&ex.mcq[0]&&/^L/.test(ex.mcq[0]))?"list":"normal");}
function modeName(){var m=modeOf(EXAM);return m==="hard"?"Hard mode":(m==="list"?"Tools focus":"Normal mode");}
function modeLabel(ex){var m=modeOf(ex);return m==="hard"?"Hard":(m==="list"?"Tools focus":"Normal");}
function HARDM(){return modeOf(EXAM)==="hard";}
function pickLab(mode,r,seen){
  var ids=LABS.filter(function(l){return mode==="hard"?l.id.indexOf("h-")===0:l.id.indexOf("h-")!==0;}).map(function(l){return l.id;});
  return pickUnseen(ids,1,r,seen)[0];
}
function labTotal(l){
  if(l.type==="form")return l.items.length;
  if(l.type==="code")return l.lines.filter(function(x){return x[1]!==0;}).length;
  return l.tasks.length;
}
function freshLab(){return {out:[],hist:[],hidx:0,done:{},ans:{},sel:{},q:"",sort:null,checked:false,res:null,hints:false};}
function labTouched(st){
  if(!st)return false;
  return !!(st.q||Object.keys(st.done||{}).length||Object.keys(st.ans||{}).length||Object.keys(st.sel||{}).some(function(k){return st.sel[k];})||(st.hist&&st.hist.length));
}
function examLab(){
  var l=LABMAP[EXAM.lab], st=S.ans.l0;
  if(!st){st=S.ans.l0=freshLab();}
  if(l.rowsFn&&!st.rows){Object.defineProperty(st,"rows",{value:l.rowsFn(),enumerable:false,writable:true,configurable:true});}
  LST[EXAM.lab]=st; S.lab=EXAM.lab; return st;
}
function examLabScore(){var l=LABMAP[EXAM.lab];return labScore(l,S.ans.l0||freshLab());}
function examLabHtml(){
  var l=LABMAP[EXAM.lab], st=examLab();
  var body=labBodyHtml(l,st).replace(/<button[^>]*data-act="lab-hints"[^>]*>[^<]*<\/button>/,"");
  return '<h2 style="font-size:20px;margin-bottom:2px">Simulation: '+esc(l.title.replace(/^HARD: /,""))+'</h2><p class="note" style="margin:0 0 8px">Hands-on lab. Your work is scored when you submit the exam. Skills: '+esc(l.skill)+'</p><p class="qtext" style="font-size:16px">'+esc(l.intro)+'</p>'+body;
}
function labRowHtml(){
  if(!(EXAM&&EXAM.lab&&LABMAP[EXAM.lab]))return "";
  var s=examLabScore();
  return '<div class="dom"><span>Simulation: '+esc(LABMAP[EXAM.lab].title.replace(/^HARD: /,""))+'</span><span class="track"><span class="fill'+(s.got/s.total<0.7?" low":"")+'" style="display:block;width:'+Math.round(100*s.got/s.total)+'%"></span></span><span class="v">'+s.got+'/'+s.total+'</span></div>';
}
function labReviewHtml(){
  if(!(EXAM&&EXAM.lab&&LABMAP[EXAM.lab]))return "";
  if(S.filter==="marked"&&!S.flags.l0)return "";
  var l=LABMAP[EXAM.lab], s=examLabScore(), lines="", bad=0, mk=!!S.flags.l0;
  s.detail.forEach(function(d){if(!d.ok)bad++;if(d.ok&&S.filter==="missed")return;lines+='<p>'+(d.ok?'<span class="good">Correct</span> ':'<span class="badt">Review</span> ')+esc(d.text)+(d.why?'<br><span class="why"><b>Why:</b> '+esc(d.why)+'</span>':'')+'</p>';});
  if(!lines)return "";
  return '<div class="rev '+(bad?"bad":"ok")+'"><div class="st">Simulation'+(mk?'<span class="mk">Marked</span>':'')+'</div><div class="q">'+esc(l.title.replace(/^HARD: /,""))+'</div>'+lines+(l.takeaway?'<p class="why"><b>Takeaway:</b> '+esc(l.takeaway)+'</p>':'')+'</div>';
}
function buildExam(mode){
  mode=mode||"normal";
  var seed=Math.floor(Math.random()*900000)+100000, r=rng(seed), seen={};
  (P.seen||[]).forEach(function(x){seen[x]=1;});
  var mcq=[], pbq;
  if(mode==="list"){
    var lx=BANK.filter(function(b){return b.t&&b.x&&!b.h;}).map(function(b){return b.id;});
    var ls=BANK.filter(function(b){return b.t&&!b.x&&!b.h;}).map(function(b){return b.id;});
    mcq=pickUnseen(lx,17,r,seen).concat(pickUnseen(ls,N_MCQ-17,r,seen));
    pbq=pickUnseen(PBQ_POOL.filter(function(p){return p.t;}).map(function(p){return p.id;}),N_PBQ-1,r,seen);
  } else if(mode==="hard"){
    Object.keys(QUOTA).forEach(function(d){
      var ids=BANK.filter(function(b){return b.d===d&&b.h;}).map(function(b){return b.id;});
      mcq=mcq.concat(pickUnseen(ids,QUOTA[d],r,seen));
    });
    pbq=pickUnseen(PBQ_HARD.map(function(p){return p.id;}),N_PBQ-1,r,seen);
  } else {
    Object.keys(QUOTA).forEach(function(d){
      var all=BANK.filter(function(b){return b.d===d&&!b.h;});
      var cx=all.filter(function(b){return b.x;}).map(function(b){return b.id;});
      var reg=all.filter(function(b){return !b.x;}).map(function(b){return b.id;});
      mcq=mcq.concat(pickUnseen(cx,CXQ[d],r,seen)).concat(pickUnseen(reg,QUOTA[d]-CXQ[d],r,seen));
    });
    pbq=pickUnseen(PBQ_POOL.map(function(p){return p.id;}),N_PBQ-1,r,seen);
  }
  var lab=pickLab(mode,r,seen);
  shufR(mcq,r);
  shufR(pbq,r);
  return {seed:seed,mode:mode,mcq:mcq,pbq:pbq,lab:lab};
}
var EXAM = null, PBQ = [], MCQ = [], items = [], NP = 0, PBQ_TOTAL = 0;
function loadExam(spec){
  EXAM=spec;
  PBQ=spec.pbq.map(function(id){return PBQ_MAP[id];}).filter(Boolean);
  MCQ=spec.mcq.map(function(id){
    var b=BANK_MAP[id]; if(!b) return null;
    var r=rng(hash(spec.seed+":"+id)), idx=shufR(b.o.map(function(_,i){return i;}),r);
    return [b.d,b.q,idx.map(function(i){return b.o[i];}),b.a.map(function(c){return idx.indexOf(c);}).sort(function(x,y){return x-y;}),b.n,b.id,b.w?idx.map(function(i){return b.w[i];}):null,b.img?IMGS[b.img]:null];
  }).filter(Boolean);
  items=[];
  PBQ.forEach(function(p,i){items.push({t:"pbq",i:i,label:"P"+(i+1)});});
  var hasLab=!!(spec.lab&&LABMAP[spec.lab]);
  if(hasLab)items.push({t:"lab",i:0,label:"P"+(PBQ.length+1)});
  MCQ.forEach(function(m,i){items.push({t:"mcq",i:i,label:String(i+1)});});
  NP=PBQ.length+(hasLab?1:0);
  PBQ_TOTAL=PBQ.reduce(function(n,p){return n+p.rows.reduce(function(m,r){return m+r.sels.length;},0);},0)+((spec.lab&&LABMAP[spec.lab])?labTotal(LABMAP[spec.lab]):0);
}
/* ---------- simulation labs ---------- */
/* terminal lab: firewall status output */
function fwStatus(st){return st.done.block?"Chain INPUT (policy ACCEPT)\ntarget  prot opt source          destination\nDROP    all  --  203.0.113.45    anywhere":"Chain INPUT (policy ACCEPT)\ntarget  prot opt source          destination";}

/* explorer lab data */
function buildPackets(){
  var rows=[],t=0;
  function P(src,dst,proto,sport,dport,flags,info){t+=0.021;rows.push({no:rows.length+1,time:t.toFixed(3),src:src,dst:dst,proto:proto,sport:sport,dport:dport,flags:flags,info:info});}
  P("10.1.1.9","Broadcast","ARP",0,0,"","Who has 10.1.1.20? Tell 10.1.1.9");
  P("10.1.1.20","10.1.1.9","ARP",0,0,"","10.1.1.20 is at 00:1a:2b:3c:4d:5e");
  P("10.1.1.9","10.1.1.20","ICMP",0,0,"","Echo (ping) request");
  P("10.1.1.20","10.1.1.9","ICMP",0,0,"","Echo (ping) reply");
  [21,22,23,25,80,443,445,3389].forEach(function(p,i){
    P("10.1.1.9","10.1.1.20","TCP",44001+i,p,"SYN",(44001+i)+" > "+p+" [SYN]");
    var open=(p===23||p===80);
    P("10.1.1.20","10.1.1.9","TCP",p,44001+i,open?"SYN,ACK":"RST,ACK",p+" > "+(44001+i)+(open?" [SYN, ACK]":" [RST, ACK]"));
  });
  P("10.1.1.5","10.1.1.2","DNS",53011,53,"","Standard query A www.example.com");
  P("10.1.1.2","10.1.1.5","DNS",53,53011,"","Standard query response A 93.184.216.34");
  P("10.1.1.5","10.1.1.10","HTTP",50100,80,"PSH,ACK","GET /index.html HTTP/1.1");
  P("10.1.1.10","10.1.1.5","HTTP",80,50100,"PSH,ACK","HTTP/1.1 200 OK (text/html)");
  P("10.1.1.9","10.1.1.20","TCP",51622,23,"SYN","51622 > 23 [SYN]");
  P("10.1.1.20","10.1.1.9","TCP",23,51622,"SYN,ACK","23 > 51622 [SYN, ACK]");
  P("10.1.1.9","10.1.1.20","TCP",51622,23,"ACK","51622 > 23 [ACK]");
  P("10.1.1.20","10.1.1.9","TELNET",23,51622,"PSH,ACK","Telnet Data: login: ");
  P("10.1.1.9","10.1.1.20","TELNET",51622,23,"PSH,ACK","Telnet Data: admin");
  P("10.1.1.20","10.1.1.9","TELNET",23,51622,"PSH,ACK","Telnet Data: Password: ");
  P("10.1.1.9","10.1.1.20","TELNET",51622,23,"PSH,ACK","Telnet Data: Winter2026!");
  P("10.1.1.20","10.1.1.9","TELNET",23,51622,"PSH,ACK","Telnet Data: Welcome to web01");
  P("10.1.1.5","10.1.1.30","TLS",50220,443,"PSH,ACK","Client Hello");
  P("10.1.1.30","10.1.1.5","TLS",443,50220,"PSH,ACK","Server Hello, Certificate");
  P("10.1.1.20","10.1.1.2","DNS",53100,53,"","Standard query A update.badcdn.example");
  P("10.1.1.2","10.1.1.20","DNS",53,53100,"","Standard query response A 198.51.100.77");
  P("10.1.1.20","198.51.100.77","HTTP",50301,80,"PSH,ACK","GET /payload.bin HTTP/1.1");
  P("198.51.100.77","10.1.1.20","HTTP",80,50301,"PSH,ACK","HTTP/1.1 200 OK (application/octet-stream)");
  return rows;
}
function buildSiem(){
  var rows=[],m=0;
  function E(src,user,host,event,outcome,msg){m+=1;var mm=("0"+(m%60)).slice(-2);rows.push({time:"02:"+("0"+(10+Math.floor(m/60))).slice(-2)+":"+mm,src:src,user:user,host:host,event:event,outcome:outcome,msg:msg});}
  E("10.1.5.14","jdoe","vpn01","login","success","VPN session established");
  E("10.1.5.22","asmith","mail01","login","success","Mailbox login");
  ["admin","root","deploy","ubuntu","test","oracle","postgres","jdoe","guest","backup","admin","root"].forEach(function(u){E("203.0.113.45",u,"vpn01","failed_login","failure","Invalid credentials for "+u);});
  E("203.0.113.45","svc-backup","vpn01","login","success","VPN session established");
  E("10.1.5.30","bkhan","dc01","login","success","Kerberos ticket granted");
  E("10.1.5.40","dhcp","dhcp01","lease","success","Lease issued 10.1.5.77");
  E("10.9.0.5","svc-backup","app01","login","success","SSH session from vpn01");
  E("10.9.0.5","svc-backup","app01","sudo","success","COMMAND=/bin/cat /etc/shadow");
  E("10.9.0.5","svc-backup","app01","account_created","success","useradd sysupd uid=0");
  E("10.9.0.20","sysupd","app01","outbound","success","ALLOW 10.9.0.20 -> 198.51.100.77:4444");
  E("10.1.5.14","jdoe","vpn01","logout","success","VPN session ended");
  E("10.1.5.50","cwong","dc01","failed_login","failure","Password expired");
  E("10.1.5.50","cwong","dc01","login","success","Kerberos ticket granted");
  E("10.1.5.60","mrivera","mail01","login","success","Mailbox login");
  return rows;
}
function buildFlows(){
  return [
   {src:"10.1.4.22",dst:"172.217.4.78",proto:"TCP",port:443,mb:18,flows:40},
   {src:"10.1.4.31",dst:"198.51.100.77",proto:"TCP",port:8443,mb:4300,flows:2},
   {src:"10.1.4.15",dst:"10.1.1.10",proto:"TCP",port:445,mb:0.3,flows:120},
   {src:"10.1.4.40",dst:"8.8.8.8",proto:"UDP",port:53,mb:0.09,flows:300},
   {src:"10.1.4.31",dst:"10.1.2.20",proto:"TCP",port:22,mb:1,flows:3},
   {src:"10.1.4.18",dst:"151.101.1.69",proto:"TCP",port:443,mb:210,flows:55},
   {src:"10.1.4.52",dst:"10.1.1.2",proto:"UDP",port:53,mb:0.2,flows:480},
   {src:"10.1.4.60",dst:"192.0.2.200",proto:"TCP",port:6667,mb:3,flows:900},
   {src:"10.1.4.70",dst:"10.1.1.30",proto:"TCP",port:3389,mb:45,flows:12},
   {src:"10.1.4.81",dst:"52.95.110.1",proto:"TCP",port:443,mb:96,flows:30}
  ];
}
function cmp(val,op,target){val=String(val).toLowerCase();target=String(target).toLowerCase();if(op==="!=")return val!==target;if(op==="contains")return val.indexOf(target)>-1;return val===target;}
function pktField(r,f,op,v){
  var tcpish=r.proto==="TCP"||r.proto==="TELNET"||r.proto==="HTTP"||r.proto==="TLS", udpish=r.proto==="UDP"||r.proto==="DNS";
  if(f==="ip.addr"){var h=(String(r.src)===v)||(String(r.dst)===v);return op==="!="?!h:h;}
  if(f==="ip.src")return cmp(r.src,op,v);
  if(f==="ip.dst")return cmp(r.dst,op,v);
  if(f==="tcp.port"){var a=tcpish&&(String(r.sport)===v||String(r.dport)===v);return op==="!="?!a:a;}
  if(f==="udp.port"){var b=udpish&&(String(r.sport)===v||String(r.dport)===v);return op==="!="?!b:b;}
  if(f==="tcp.flags.syn")return (String(r.flags).indexOf("SYN")>-1)===(v==="1");
  if(f==="tcp.flags.ack")return (String(r.flags).indexOf("ACK")>-1)===(v==="1");
  if(f==="tcp.flags.reset")return (String(r.flags).indexOf("RST")>-1)===(v==="1");
  if(f==="frame"||f==="info")return cmp(r.info,op==="=="||op==="="?"contains":op,v);
  if(f==="protocol"||f==="proto")return cmp(r.proto,op,v);
  return null;
}
function pktBare(r,tok){
  if(tok==="tcp")return r.proto==="TCP"||r.proto==="TELNET"||r.proto==="HTTP"||r.proto==="TLS";
  if(tok==="udp")return r.proto==="UDP"||r.proto==="DNS";
  if(tok==="tls.handshake")return r.proto==="TLS";
  return String(r.proto).toLowerCase()===tok||String(r.info).toLowerCase().indexOf(tok)>-1;
}
function colField(r,f,op,v){if(f==="ip")f="src";if(!(f in r))return null;if(op==="=")op="==";return cmp(r[f],op,v);}
function colBare(r,tok){return Object.keys(r).some(function(k){return String(r[k]).toLowerCase().indexOf(tok)>-1;});}

function wifiSvg(){
  var aps=[["CorpNet",1,-48,"var(--accent)"],["CorpNet",6,-42,"var(--bad)"],["CafeGuest",6,-55,"var(--flag)"],["Neighbor1",6,-62,"var(--muted)"],["Neighbor2",11,-70,"var(--muted)"],["Neighbor3",1,-65,"var(--muted)"]];
  var s="<svg viewBox='0 0 640 215' role='img' aria-label='Wi-Fi analyzer channel graph' style='width:100%;max-width:640px;height:auto'><g style='stroke:var(--line)'><line x1='20' y1='170' x2='620' y2='170'/></g>";
  aps.forEach(function(a,i){
    var cx=60+(a[1]-1)*50, ry=(a[2]+92)*2.6;
    s+="<path d='M"+(cx-100)+",170 A100,"+ry+" 0 0 1 "+(cx+100)+",170 Z' style='fill:"+a[3]+";fill-opacity:.12;stroke:"+a[3]+";stroke-width:1.5'/>";
    s+="<text x='"+cx+"' y='"+(170-ry-4-(i%2)*0)+"' style='font:11px var(--body);fill:var(--ink);text-anchor:middle'>"+a[0]+" ("+a[2]+")</text>";
  });
  for(var c=1;c<=11;c++){s+="<text x='"+(60+(c-1)*50)+"' y='190' style='font:12px var(--display);fill:var(--muted);text-anchor:middle'>"+c+"</text>";}
  s+="<text x='320' y='210' style='font:12px var(--body);fill:var(--muted);text-anchor:middle'>2.4 GHz channel</text></svg>";
  return s;
}

function buildIR(){
  var R=[
   ["09:12","mail01","jdoe","mail_delivered","From: accounts@vendor-invoices.co  Subject: Overdue invoice  Attach: INV_4471.docm"],
   ["09:14","WKS-114","jdoe","file_opened","INV_4471.docm opened in WINWORD.EXE"],
   ["09:15","WKS-114","jdoe","process_create","WINWORD.EXE spawned powershell.exe -enc JABzAD0ATgBlAHcA..."],
   ["09:15","WKS-114","jdoe","net_connect","powershell.exe to 185.220.101.4:443 (first seen, no reverse DNS)"],
   ["09:17","WKS-114","jdoe","schtask_create","Task 'UpdateCheck' runs C:\\Users\\Public\\upd.exe at logon"],
   ["09:22","WKS-114","jdoe","dns_query","a8f3k.update-cdn.net resolved to 185.220.101.4"],
   ["09:40","WKS-114","jdoe","process_access","upd.exe opened lsass.exe with PROCESS_VM_READ"],
   ["09:44","DC01","svc-av","logon","Interactive-type 10 logon to DC01 by svc-av from WKS-114 (account not used for 11 months)"],
   ["09:58","WKS-114","jdoe","net_scan","Outbound connections to 142 internal hosts on TCP 445 within 90 seconds"],
   ["10:05","FS02","adm-sysops","logon","Type 3 NTLM logon to FS02 from WKS-114, no preceding Kerberos request"],
   ["10:12","FS02","adm-sysops","service_create","Service 'WinUpdSvc' created pointing to \\\\FS02\\ADMIN$\\upd.exe"],
   ["10:20","BK01","adm-sysops","logon_failed","3 failed logons to the backup server BK01 from FS02"],
   ["10:31","DC01","adm-sysops","logon","RDP session opened to DC01 from WKS-114"],
   ["10:44","FS02","adm-sysops","archive_create","7z.exe created D:\\staging\\hr_finance.7z (1.9 GB)"],
   ["10:50","FS02","adm-sysops","net_connect","7z archive uploaded to 185.220.101.4:443 (1.9 GB over 6 minutes)"],
   ["10:58","WKS-114","jdoe","av_alert","Antivirus quarantined c:\\users\\public\\upd.exe (detected as generic trojan); process continued from memory"],
   ["11:02","FS02","adm-sysops","process_create","vssadmin.exe delete shadows /all /quiet"],
   ["11:03","FS02","adm-sysops","process_create","bcdedit /set {default} recoveryenabled No"],
   ["11:05","FS02","adm-sysops","file_rename","14,882 files renamed to *.locked in 4 minutes"],
   ["11:09","FS02","adm-sysops","file_create","README_RESTORE.txt created in 212 directories"],
   ["11:11","DC01","adm-sysops","gpo_change","Default Domain Policy modified: logon banner text changed"],
   ["11:15","mail01","mlopez","mail_delivered","Second message with INV_4471.docm delivered to 6 more recipients"],
   ["11:20","WKS-201","mlopez","file_opened","INV_4471.docm opened in WINWORD.EXE"]
  ];
  return R.map(function(r,i){return {no:i+1,time:r[0],host:r[1],user:r[2],event:r[3],detail:r[4]};});
}
var LABS=QB.LABS;
var LABMAP={};LABS.forEach(function(l){LABMAP[l.id]=l;});
var LST={};
function labState(id){
  if(!LST[id]){var l=LABMAP[id];LST[id]={out:[],hist:[],hidx:0,done:{},ans:{},sel:{},q:"",sort:null,checked:false,res:null,hints:false};
    if(l.rowsFn)LST[id].rows=l.rowsFn();}
  return LST[id];
}
function labsHubHtml(){
  var h='<div class="wrap" style="grid-template-columns:minmax(0,1fr);max-width:860px"><div class="card"><div class="seg" style="margin-top:0"><button class="btn" data-act="home">Back to start</button></div>'+
   '<h1 style="font-size:26px;margin-bottom:6px">Simulation labs</h1><p style="color:var(--muted);margin:0 0 12px">Hands-on practice with the hardware, software and tools in the SY0-701 list. Each lab checks your work and explains the answers.</p><div class="modes">';
  LABS.forEach(function(l){
    var b=(P.labs&&P.labs[l.id])?P.labs[l.id]:null;
    h+='<div class="rev"><div class="st">'+esc({terminal:"Terminal",explorer:"Analysis",form:"Configuration",code:"Code review"}[l.type])+'</div><div class="q">'+esc(l.title)+'</div><p class="why">Skills: '+esc(l.skill)+'</p><div class="row" style="margin:6px 0 0"><button class="btn primary" data-act="lab-open" data-lab="'+l.id+'">Open lab</button>'+(b?'<span class="note" style="align-self:center;margin:0">Best score: '+b.best+'%</span>':'')+'</div></div>';
  });
  return h+'</div></div></div>';
}
function labResultHtml(l,st){
  if(!st.checked||!st.res)return "";
  var r=st.res, h='<div class="resume" role="status"><b>Score: '+r.got+' of '+r.total+' ('+Math.round(100*r.got/r.total)+'%)</b>';
  h+='<div style="font-size:14px;margin-top:6px">'+r.detail.map(function(d){return '<p style="margin:3px 0">'+(d.ok?'<span class="good">Correct</span> ':'<span class="badt">Review</span> ')+esc(d.text)+(d.why?' <span class="why">'+esc(d.why)+'</span>':'')+'</p>';}).join("")+'</div>';
  if(l.takeaway)h+='<p style="font-size:14px"><b>Takeaway:</b> '+esc(l.takeaway)+'</p>';
  return h+'</div>';
}
function labBodyHtml(l,st){
  var h="";
  if(l.type==="terminal"){
    h+='<div class="term" id="term" aria-label="Terminal"><div class="tout" id="tout">'+esc(st.out.join("\n"))+'</div><div class="tinrow"><span class="tprompt">'+esc(l.host)+'</span><input id="tin" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Command input"></div></div>';
    h+='<h3 style="font-size:15px;margin:14px 0 6px">Objectives</h3><ul class="tasks">'+l.tasks.map(function(t){return '<li class="'+(st.done[t.id]?"ok":"")+'">'+(st.done[t.id]?'<b>Done</b> ':'')+esc(t.text)+(st.hints?' <code>'+esc(t.hint)+'</code>':'')+'</li>';}).join("")+'</ul><button class="btn" data-act="lab-hints">'+(st.hints?"Hide":"Show")+' command hints</button>';
  } else if(l.type==="explorer"){
    h+='<div class="qrow"><label for="q" class="note" style="margin:0">Filter</label><input id="q" class="qin" type="text" autocomplete="off" spellcheck="false" value="'+esc(st.q)+'" placeholder="Enter a filter"></div><div class="chips">'+(l.chips||[]).map(function(c){return '<button class="chip" data-act="lab-chip" data-q="'+esc(c)+'">'+esc(c)+'</button>';}).join("")+'<button class="chip" data-act="lab-chip" data-q="">Clear</button></div>';
    h+='<div class="tscroll" style="max-height:320px;overflow:auto"><table class="pbq" id="exptbl">'+explorerTable(l,st)+'</table></div><p class="note" id="expcount">'+explorerCount(l,st)+'</p>';
    h+='<h3 style="font-size:15px;margin:14px 0 6px">Questions</h3><table class="pbq"><tbody>'+l.tasks.map(function(t,i){return '<tr><td>'+esc((i+1)+". "+t.q)+'</td><td><select data-lsel="'+i+'" aria-label="'+esc(t.q)+'"><option value="">Select…</option>'+t.opts.map(function(o,k){return '<option value="'+k+'"'+(String(st.ans[i])===String(k)?" selected":"")+'>'+esc(o)+'</option>';}).join("")+'</select></td></tr>';}).join("")+'</tbody></table>';
  } else if(l.type==="form"){
    if(l.svg||l.svgFn)h+='<div class="svgwrap">'+(l.svgFn?l.svgFn():l.svg)+'</div>';
    h+='<table class="pbq"><tbody>'+l.items.map(function(it,i){
      if(it.ctrl==="check")return '<tr><td><label for="lc'+i+'">'+esc(it.label)+'</label></td><td><input type="checkbox" id="lc'+i+'" data-lchk="'+i+'"'+(st.ans[i]?" checked":"")+'> <span class="note" style="margin:0">'+(st.ans[i]?"On":"Off")+'</span></td></tr>';
      return '<tr><td>'+esc(it.label)+'</td><td><select data-lsel="'+i+'" aria-label="'+esc(it.label)+'"><option value="">Select…</option>'+it.opts.map(function(o,k){return '<option value="'+k+'"'+(String(st.ans[i])===String(k)?" selected":"")+'>'+esc(o)+'</option>';}).join("")+'</select></td></tr>';
    }).join("")+'</tbody></table>';
  } else if(l.type==="code"){
    h+='<div class="code" role="group" aria-label="Source code lines">'+l.lines.map(function(ln,i){var on=st.sel[i];return '<button type="button" class="cl'+(on?" on":"")+'" data-lline="'+i+'" aria-pressed="'+(!!on)+'"><span class="cn">'+(i+1)+'</span><span class="ct">'+esc(ln[0])+'</span></button>';}).join("")+'</div><p class="note">Selected lines: '+Object.keys(st.sel).filter(function(k){return st.sel[k];}).length+'</p>';
  }
  return h;
}
function explorerFiltered(l,st){
  var rows=st.rows.filter(function(r){return qEval(st.q,r,l);});
  if(st.sort){var k=st.sort.k,d=st.sort.d;rows=rows.slice().sort(function(a,b){var x=a[k],y=b[k];if(typeof x==="number"&&typeof y==="number")return d*(x-y);return d*String(x).localeCompare(String(y));});}
  return rows;
}
function explorerTable(l,st){
  var rows=explorerFiltered(l,st);
  var head='<thead><tr>'+l.cols.map(function(c){var arrow=(st.sort&&st.sort.k===c[0])?(st.sort.d>0?" ▲":" ▼"):"";return '<th scope="col">'+(l.sortable?'<button class="thb" data-act="lab-sort" data-k="'+c[0]+'">'+esc(c[1])+arrow+'</button>':esc(c[1]))+'</th>';}).join("")+'</tr></thead>';
  return head+'<tbody>'+rows.map(function(r){return '<tr>'+l.cols.map(function(c){return '<td>'+esc(r[c[0]])+'</td>';}).join("")+'</tr>';}).join("")+'</tbody>';
}
function explorerCount(l,st){return explorerFiltered(l,st).length+" of "+st.rows.length+" rows shown";}
function qEval(q,row,lab){
  q=String(q).trim(); if(!q)return true;
  return q.split(/\|\||\bor\b/i).some(function(orp){return orp.split(/&&|\band\b/i).every(function(t){return qTerm(t.trim(),row,lab);});});
}
function qTerm(t,row,lab){
  if(!t)return true;
  var neg=false;if(t.charAt(0)==="!"){neg=true;t=t.slice(1).trim();}
  var m=t.match(/^([\w.]+)\s*(==|!=|=|contains)\s*"?([^"]*?)"?$/i), r;
  if(m){r=lab.field(row,m[1].toLowerCase(),m[2].toLowerCase(),m[3].toLowerCase());if(r===null)r=false;}
  else r=lab.bare(row,t.replace(/"/g,"").toLowerCase());
  return neg?!r:r;
}
function labHtml(){
  var l=LABMAP[S.lab], st=labState(S.lab);
  return '<div class="wrap" style="grid-template-columns:minmax(0,1fr);max-width:900px"><div class="card lab"><div class="seg" style="margin-top:0"><button class="btn" data-act="lab-back">All labs</button><button class="btn" data-act="home">Start page</button></div>'+
   '<h1 style="font-size:24px;margin-bottom:2px">'+esc(l.title)+'</h1><p class="note" style="margin:0 0 8px">Skills: '+esc(l.skill)+'</p><p style="margin:0 0 12px">'+esc(l.intro)+'</p>'+
   labBodyHtml(l,st)+
   '<div class="row"><button class="btn primary" data-act="lab-check">Check my work</button><button class="btn" data-act="lab-reset">Reset lab</button></div>'+labResultHtml(l,st)+'</div></div>';
}
function labScore(l,st){
  var detail=[],got=0,total=0;
  if(l.type==="terminal"){l.tasks.forEach(function(t){total++;var ok=!!st.done[t.id];if(ok)got++;detail.push({ok:ok,text:t.text,why:ok?"":"Try: "+t.hint});});}
  else if(l.type==="explorer"){l.tasks.forEach(function(t,i){total++;var ok=String(st.ans[i])===String(t.ans);if(ok)got++;detail.push({ok:ok,text:t.q+" "+t.opts[t.ans],why:t.why});});}
  else if(l.type==="form"){l.items.forEach(function(it,i){total++;var ok=it.ctrl==="check"?(!!st.ans[i]===!!it.ans):String(st.ans[i])===String(it.ans);if(ok)got++;detail.push({ok:ok,text:it.label+": "+(it.ctrl==="check"?(it.ans?"On":"Off"):it.opts[it.ans]),why:it.why});});}
  else if(l.type==="code"){
    var flaws=0,hits=0,extra=0;
    l.lines.forEach(function(ln,i){var f=ln[1]!==0,sel=!!st.sel[i];if(f){flaws++;if(sel)hits++;detail.push({ok:sel,text:"Line "+(i+1)+": "+ln[1]});}else if(sel){extra++;detail.push({ok:false,text:"Line "+(i+1)+" is not a flaw: "+ln[0].trim()});}});
    total=flaws;got=Math.max(0,hits-extra);
  }
  return {got:got,total:total,detail:detail};
}
function renderLab(){
  if(S.screen==="exam"){render();syncAttempt();return;}
  var app=document.getElementById("app");
  app.innerHTML=labHtml();
  var t=document.getElementById("tin");if(t){t.focus();var o=document.getElementById("tout");if(o)o.scrollTop=o.scrollHeight;}
  window.scrollTo(0,0);
}
function termRun(l,st,raw){
  var line=raw.trim();
  st.out.push(l.host+" "+line);
  if(!line)return;
  st.hist.push(line);st.hidx=st.hist.length;
  var cmd=line.replace(/^sudo\s+/,"");
  if(cmd==="help"){st.out.push(l.help);return;}
  if(cmd==="clear"){st.out=[];return;}
  if(cmd==="hint"){var nxt=l.tasks.filter(function(t){return !st.done[t.id];})[0];st.out.push(nxt?"Next objective: "+nxt.text:"All objectives complete. Press Check my work.");return;}
  for(var i=0;i<l.cmds.length;i++){
    var e=l.cmds[i];
    if(e.re.test(cmd)){
      var tasks=e.task?(Array.isArray(e.task)?e.task:[e.task]):[];
      tasks.forEach(function(k){st.done[k]=true;});
      var out=typeof e.out==="function"?e.out(st):e.out;
      if(out)st.out.push(out);
      return;
    }
  }
  st.out.push(cmd.split(/\s+/)[0]+": command not available in this lab, or the arguments are not recognized. Type help.");
}
(function(){
  var app=document.getElementById("app");
  app.addEventListener("click",function(e){
    var b=e.target.closest("[data-act],[data-lline]");if(!b)return;
    if(b.hasAttribute("data-lline")){var st0=labState(S.lab),i=b.getAttribute("data-lline");st0.sel[i]=!st0.sel[i];st0.checked=false;renderLab();return;}
    var a=b.getAttribute("data-act");
    if(a==="labs"){S.screen="labs";render();}
    else if(a==="lab-open"){S.lab=b.getAttribute("data-lab");S.screen="lab";renderLab();}
    else if(a==="lab-back"){S.screen="labs";render();}
    else if(a==="lab-reset"){delete LST[S.lab];if(S.screen==="exam")delete S.ans.l0;renderLab();}
    else if(a==="lab-hints"){var s1=labState(S.lab);s1.hints=!s1.hints;renderLab();}
    else if(a==="lab-chip"){var s2=labState(S.lab);s2.q=b.getAttribute("data-q");renderLab();}
    else if(a==="lab-sort"){var s3=labState(S.lab),k=b.getAttribute("data-k");s3.sort=(s3.sort&&s3.sort.k===k)?{k:k,d:-s3.sort.d}:{k:k,d:-1};renderLab();}
    else if(a==="lab-check"){
      var l=LABMAP[S.lab],s4=labState(S.lab);
      s4.res=labScore(l,s4);s4.checked=true;
      var pct=s4.res.total?Math.round(100*s4.res.got/s4.res.total):0;
      P.labs=P.labs||{};var prev=P.labs[l.id];P.labs[l.id]={best:Math.max(prev?prev.best:0,pct),at:Date.now()};
      persist();renderLab();
    }
    else if(a==="startlist"){
      if(P.attempt&&!S.confirmList){S.confirmList=true;render();return;}
      S.confirmList=false;startExam(buildExam("list"));
    }
  });
  app.addEventListener("keydown",function(e){
    if(e.target.id!=="tin")return;
    var l=LABMAP[S.lab],st=labState(S.lab);
    if(e.key==="Enter"){e.preventDefault();termRun(l,st,e.target.value);e.target.value="";var o=document.getElementById("tout");o.textContent=st.out.join("\n");o.scrollTop=o.scrollHeight;st.checked=false;refreshTasks(l,st);if(S.screen==="exam")syncAttempt();}
    else if(e.key==="ArrowUp"){e.preventDefault();if(st.hidx>0){st.hidx--;e.target.value=st.hist[st.hidx]||"";}}
    else if(e.key==="ArrowDown"){e.preventDefault();if(st.hidx<st.hist.length){st.hidx++;e.target.value=st.hist[st.hidx]||"";}}
  });
  function refreshTasks(l,st){
    var ul=document.querySelector(".tasks");if(!ul)return;
    ul.innerHTML=l.tasks.map(function(t){return '<li class="'+(st.done[t.id]?"ok":"")+'">'+(st.done[t.id]?'<b>Done</b> ':'')+esc(t.text)+(st.hints?' <code>'+esc(t.hint)+'</code>':'')+'</li>';}).join("");
  }
  app.addEventListener("input",function(e){
    if(e.target.id!=="q")return;
    var l=LABMAP[S.lab],st=labState(S.lab);st.q=e.target.value;
    document.getElementById("exptbl").innerHTML=explorerTable(l,st);
    document.getElementById("expcount").textContent=explorerCount(l,st);
    if(S.screen==="exam")syncAttempt();
  });
  app.addEventListener("change",function(e){
    var t=e.target;
    if(S.screen!=="lab"&&!(S.screen==="exam"&&items[S.cur]&&items[S.cur].t==="lab"))return;
    var st=labState(S.lab);
    if(t.hasAttribute("data-lsel")){st.ans[t.getAttribute("data-lsel")]=t.value;st.checked=false;}
    else if(t.hasAttribute("data-lchk")){st.ans[t.getAttribute("data-lchk")]=t.checked;st.checked=false;var sp=t.nextElementSibling;if(sp)sp.textContent=t.checked?"On":"Off";}
    if(S.screen==="exam")syncAttempt();
  });
})();


var S = {screen:"intro",cur:0,ans:{},flags:{},endAt:0,timer:null,filter:"all",finalRemaining:0,confirmNew:false,calcOpen:false};

/* ---------- saving: this device (localStorage) and, when signed in, the viewer's private account storage ---------- */
var P = {v:3,savedAt:0,attempt:null,last:null,history:[],seen:[],labs:{}};
var ST = {dbDoc:null,remote:"none",lsOk:true,t:null,writing:false,pending:false};
function loadLocal(){try{var r=localStorage.getItem(LSK);if(r){var o=JSON.parse(r);if(o&&o.v===3)P=o;}else{var old=localStorage.getItem("secplus-sy0701-mock-v2");if(old){var o2=JSON.parse(old);if(o2&&o2.history){P.history=o2.history.map(function(h){return {at:h.at,mc:h.mc,mcT:h.mcT,pg:h.pg,pgT:h.pgT};});}}}}catch(e){ST.lsOk=false;}}
function persist(remote){
  P.savedAt=Date.now();
  try{localStorage.setItem(LSK,JSON.stringify(P));}catch(e){ST.lsOk=false;}
  try{localStorage.setItem(LSK+"-hist",JSON.stringify(P.history||[]));}catch(e){}
  if(remote!==false) queueRemote();
}
function queueRemote(){if(!ST.dbDoc)return;clearTimeout(ST.t);ST.t=setTimeout(flushRemote,1500);}
function flushRemote(){
  if(!ST.dbDoc)return;
  if(ST.writing){ST.pending=true;return;}
  ST.writing=true;
  var data;try{data=JSON.parse(JSON.stringify(P));}catch(e){ST.writing=false;return;}
  ST.dbDoc.set(data).then(function(){ST.remote="ok";},function(){ST.remote="fail";}).then(function(){
    ST.writing=false;
    if(ST.pending){ST.pending=false;queueRemote();}
    updateSyncNote();
  });
}
function syncNoteText(){
  if(ST.remote==="ok"||(ST.dbDoc&&ST.remote!=="fail")) return "Progress saves to your account and to this device, so you can resume on another device.";
  if(ST.lsOk) return "Progress saves on this device"+(ST.remote==="fail"?" (account saving is unavailable right now).":".");
  return "Progress cannot be saved in this browser.";
}
function updateSyncNote(){var n=document.getElementById("sync");if(n)n.textContent=syncNoteText();}
function syncAttempt(remote){
  if(S.screen!=="exam"&&S.screen!=="review")return;
  P.attempt={exam:EXAM,ans:S.ans,flags:S.flags,cur:S.cur,rem:Math.max(0,remaining()),at:Date.now(),done:items.filter(isDone).length};
  persist(remote);
}
function initRemote(){
  try{
    if(!window.claude||!window.claude.use)return;
    Promise.all([window.claude.use("user"),window.claude.use("db")]).then(function(r){
      var u=r[0],db=r[1]; if(!u||!db)return null;
      return Promise.resolve(u.id()).then(function(id){
        if(!id)return null;
        ST.dbDoc=db.doc("data/users/"+id+"/mockexam");
        var to=new Promise(function(res){setTimeout(function(){res("timeout");},10000);});
        return Promise.race([ST.dbDoc.get(),to]);
      });
    }).then(function(snap){
      if(!ST.dbDoc)return;
      if(snap&&snap!=="timeout"&&snap.exists){
        var d=snap.data();
        if(d&&d.v===3&&Array.isArray(d.history)&&mergeHist(P.history,d.history).length>(P.history||[]).length&&!((d.savedAt||0)>(P.savedAt||0))){P.history=mergeHist(P.history,d.history);persist();}
        if(d&&d.v===3&&(d.savedAt||0)>(P.savedAt||0)&&S.screen==="intro"){var keepH=P.history;P=JSON.parse(JSON.stringify(d));P.history=mergeHist(P.history,keepH);try{localStorage.setItem(LSK,JSON.stringify(P));}catch(e){}ST.remote="ok";render();return;}
        ST.remote="ok";
      } else if(snap&&snap!=="timeout"){ST.remote="ok"; if(P.savedAt)queueRemote();}
      updateSyncNote();
    }).catch(function(){ST.dbDoc=null;updateSyncNote();});
  }catch(e){}
}

/* ---------- helpers ---------- */
function esc(s){return String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");}
function pbqSelCount(p){var n=0;p.rows.forEach(function(r){n+=r.sels.length;});return n;}
function key(it){return (it.t==="pbq"?"p":(it.t==="lab"?"l":"m"))+it.i;}
function getAns(it){return S.ans[key(it)];}
function isDone(it){
  if(it.t==="lab"){return labTouched(S.ans.l0);}
  var a=getAns(it);
  if(!a) return false;
  if(it.t==="pbq"){var n=pbqSelCount(PBQ[it.i]);for(var k=0;k<n;k++){if(a[k]===undefined||a[k]===""||a[k]===null)return false;}return true;}
  return a.length>0;
}
function fmt(sec){sec=Math.max(0,sec);var h=Math.floor(sec/3600),m=Math.floor((sec%3600)/60),s=sec%60;return (h?h+":":"")+((h&&m<10)?"0":"")+m+":"+(s<10?"0":"")+s;}
function remaining(){return Math.round((S.endAt-Date.now())/1000);}
function when(t){try{return new Date(t).toLocaleString([], {dateStyle:"medium",timeStyle:"short"});}catch(e){return new Date(t).toISOString();}}

/* ---------- scoring ---------- */
function mcqCorrect(i){
  var a=S.ans["m"+i]||[], c=MCQ[i][3];
  return a.length===c.length && c.every(function(x){return a.indexOf(x)>-1;});
}
function pbqScore(i){
  var p=PBQ[i], a=S.ans["p"+i]||[], got=0, tot=0, k=0;
  p.rows.forEach(function(r){r.sels.forEach(function(s){tot++; if(String(a[k])===String(s.ans)) got++; k++;});});
  return {got:got,tot:tot};
}
function totals(){
  var mc=0,pg=0,dom={};
  Object.keys(DOM_NAMES).forEach(function(k){dom[k]={got:0,tot:0};});
  MCQ.forEach(function(m,i){var ok=mcqCorrect(i);dom[m[0]].tot++;if(ok){dom[m[0]].got++;mc++;}});
  PBQ.forEach(function(p,i){pg+=pbqScore(i).got;});
  if(EXAM&&EXAM.lab&&LABMAP[EXAM.lab])pg+=examLabScore().got;
  return {mc:mc,pg:pg,dom:dom};
}

/* ---------- rendering ---------- */
function render(){
  var app=document.getElementById("app");
  if(S.screen==="intro") app.innerHTML=introHtml();
  else if(S.screen==="exam") app.innerHTML=barHtml()+'<div class="wrap"><main id="main">'+questionHtml()+'</main><aside class="nav card" id="nav">'+navHtml()+'</aside></div>';
  else if(S.screen==="review") app.innerHTML=barHtml()+'<div class="wrap"><main id="main">'+reviewHtml()+'</main><aside class="nav card" id="nav">'+navHtml()+'</aside></div>';
  else if(S.screen==="history") app.innerHTML=historyHtml();
  else if(S.screen==="labs") app.innerHTML=labsHubHtml();
  else if(S.screen==="lab") app.innerHTML=labHtml();
  else if(S.screen==="setup") app.innerHTML=setupHtml();
  else if(S.screen==="study") app.innerHTML=studyHtml();
  else if(S.screen==="studydone") app.innerHTML=studyDoneHtml();
  else if(S.screen==="progress") app.innerHTML=progressHtml();
  else app.innerHTML=resultsHtml();
  updateBar();
  var nav=document.getElementById("nav"), cur=nav&&nav.querySelector(".nb.cur");
  if(cur)nav.scrollTop=Math.max(0,cur.offsetTop-nav.offsetTop-nav.clientHeight/2);
  markPan();
  window.scrollTo(0,0);
}
function introHtml(){
  var nb=BANK.filter(function(b){return !b.h;}).length, hb=BANK.filter(function(b){return b.h;}).length, seen=(P.seen||[]).length;
  var h='<div class="wrap" style="grid-template-columns:minmax(0,1fr);max-width:1040px"><div class="card intro">'+
   '<h1>Security+ <span class="hl">SY0-701</span> practice exams</h1>'+
   '<p class="lead">Full-length, randomized practice exams aligned to the SY0-701 objectives.</p>'+
   '<ul class="facts">'+[[N_PBQ+N_MCQ,"items per exam"],[EXAM_MINUTES,"minutes, with calculator"],[N_PBQ-1+" + 1","performance-based questions + lab"],[N_MCQ,"multiple-choice questions"]].map(function(f){return '<li><b>'+f[0]+'</b><span>'+f[1]+'</span></li>';}).join("")+'</ul>'+
   '<p class="note">Performance-based items come first. <b>Select TWO</b> or <b>Select THREE</b> questions need every correct choice.</p>';
  if(P.attempt){
    var pm=P.attempt.exam?modeLabel(P.attempt.exam):"";
    h+='<div class="resume"><b>Attempt in progress</b> ('+esc(pm)+', exam #'+esc(P.attempt.exam?P.attempt.exam.seed:"")+')<div style="font-size:14px;margin-top:2px">'+(P.attempt.done||0)+' of '+(N_PBQ+N_MCQ)+' answered, '+fmt(P.attempt.rem)+' left (the clock is paused while you are away). Last saved '+esc(when(P.attempt.at))+'.</div>'+
      '<div class="row" style="margin-bottom:0"><button class="btn primary" data-act="resume">Resume attempt</button></div></div>';
  }
  function card(mode,tag,title,desc,btn){
    var warn=P.attempt&&S.confirmNew===mode;
    return '<div class="rev"><div class="st">'+tag+'</div><div class="q">'+title+'</div><p class="why">'+desc+'</p><div class="row" style="margin:6px 0 0"><button class="btn'+(warn?" warn":" primary")+'" data-act="startmode" data-mode="'+mode+'">'+(warn?"Click again to discard your saved attempt and start":btn)+'</button></div></div>';
  }
  h+='<div class="modes">';
  h+=card("normal","Normal mode","Standard exam",'Official domain weights, like the real exam. Drawn from '+nb+' questions and '+PBQ_POOL.length+' PBQs.',"Start a normal exam");
  h+=card("hard","Hard mode","Gauntlet exam",'Long, tricky scenarios with close answer choices. Drawn from '+hb+' questions and '+PBQ_HARD.length+' PBQs. Lower pass bands.',"Start a hard exam");
  h+=card("list","Tools focus","Hardware and software exam",'Only the official hardware and software list, such as Nmap, Wireshark, SIEM, MDM and VPN.',"Start tools exam");
  h+='<div class="rev"><div class="st">Study</div><div class="q">Study mode and weak-area practice</div><p class="why">Untimed practice with instant explanations. Pick a domain, retry missed questions or target weak areas.</p><div class="row" style="margin:6px 0 0"><button class="btn primary" data-act="study-setup">Study mode</button><button class="btn" data-act="study-weak">Weak areas</button></div></div>';
  h+='</div><div class="row" style="margin-top:12px"><button class="btn" data-act="progress">Progress charts</button><button class="btn" data-act="labs">Simulation labs</button><button class="btn" data-act="history">History and review'+((P.history&&P.history.length)?' ('+P.history.length+')':'')+'</button></div>'+
   '<p class="note">New questions are drawn first ('+seen+' seen so far). <span id="sync">'+esc(syncNoteText())+'</span></p></div></div>';
  return h;
}
function historyHtml(){
  var H=P.history||[];
  var h='<div class="wrap" style="grid-template-columns:minmax(0,1fr);max-width:900px"><div class="card"><div class="seg" style="margin-top:0"><button class="btn" data-act="home">Back to start</button><button class="btn" data-act="progress">Progress charts</button></div>'+
   '<h1 style="font-size:26px;margin-bottom:4px">History</h1><p class="note" style="margin:0 0 10px">Your last '+Math.max(H.length,0)+' completed exams (up to 40 are kept). Open one to review every question with your answers and the explanations, or retake the same questions.</p>';
  if(!H.length) return h+'<p>No completed exams yet. Finish an exam and it will appear here.</p></div></div>';
  h+='<div class="tscroll"><table class="hist histlist"><thead><tr><th>Date</th><th>Mode</th><th>Exam</th><th>Questions</th><th>PBQ</th><th></th></tr></thead><tbody>';
  H.forEach(function(a,n){
    var has=histAns(a);
    h+='<tr><td>'+esc(when(a.at))+'</td><td>'+esc(a.exam?modeLabel(a.exam):"")+'</td><td>'+(a.exam?'#'+esc(a.exam.seed):'')+'</td><td>'+a.mc+'/'+a.mcT+' ('+Math.round(100*a.mc/a.mcT)+'%)</td><td>'+a.pg+'/'+a.pgT+'</td><td style="white-space:nowrap">'+
      (has?'<button class="chip" data-act="viewhist" data-h="'+n+'">Review answers</button> ':'<span class="note" style="margin:0">Answers not saved</span> ')+
      (a.exam?'<button class="chip" data-act="retake" data-h="'+n+'">Retake</button>':'')+'</td></tr>';
  });
  return h+'</tbody></table></div></div></div>';
}
function histAns(a){
  if(!a||!a.exam)return null;
  if(a.ans)return {ans:a.ans,flags:a.flags||{},rem:a.rem||0};
  if(P.last&&P.last.exam&&P.last.exam.seed===a.exam.seed&&P.last.ans)return {ans:P.last.ans,flags:P.last.flags||{},rem:P.last.rem||0};
  return null;
}
function barHtml(){
  return '<header class="bar"><div class="brand">Security+ SY0-701<span>'+(EXAM&&S.screen!=="intro"?modeName():"Practice exams")+'</span></div>'+
   '<div class="meta"><span class="prog" id="prog"></span><span class="timer" id="timer"></span>'+
   '<button class="btn" data-act="calc" aria-expanded="'+S.calcOpen+'">Calculator</button>'+
   '<button class="btn" data-act="review">Review &amp; submit</button></div></header>';
}
function updateBar(){
  var t=document.getElementById("timer"), p=document.getElementById("prog");
  if(t){var r=remaining();t.textContent=fmt(r);t.className="timer"+(r<=300?" low":"");}
  if(p){var d=items.filter(isDone).length;p.textContent=d+" of "+items.length+" answered";}
}
function navHtml(){
  function btns(from,to){
    var h='<div class="grid">';
    for(var n=from;n<to;n++){
      var it=items[n];
      var c="nb"+(isDone(it)?" done":"")+(S.flags[key(it)]?" flag":"")+(n===S.cur&&S.screen==="exam"?" cur":"");
      h+='<button class="'+c+'" data-act="goto" data-n="'+n+'" aria-label="Question '+esc(it.label)+(isDone(it)?", answered":"")+(S.flags[key(it)]?", flagged":"")+'">'+esc(it.label)+'</button>';
    }
    return h+'</div>';
  }
  return '<h3>Performance-based</h3>'+btns(0,NP)+'<h3>Multiple choice</h3>'+btns(NP,items.length)+
    '<div class="legend">Shaded: answered. Corner mark: flagged. Outlined: current.</div>';
}
function updateNav(){
  var n=document.getElementById("nav"); if(n) n.innerHTML=navHtml();
  updateBar();
}
function questionHtml(){
  var it=items[S.cur], fl=!!S.flags[key(it)], h="";
  var pos=it.t==="lab"?("Performance-based "+NP+" of "+NP+" (simulation)"):it.t==="pbq"?("Performance-based "+(it.i+1)+" of "+NP):("Question "+(it.i+1)+" of "+MCQ.length);
  h+='<div class="card"><div class="qhead"><span class="qlabel">'+pos+'</span><button class="btn flagbtn'+(fl?" on":"")+'" data-act="flag" aria-pressed="'+fl+'">'+(fl?"Flagged for review":"Flag for review")+'</button></div>';
  if(it.t==="lab"){
    h+=examLabHtml();
  } else if(it.t==="mcq"){
    var m=MCQ[it.i], multi=m[3].length>1, a=getAns(it)||[];
    var q=m[1].replace(/^\(Select (TWO|THREE)\.\)\s*/,"");
    h+='<p class="qtext">'+esc(q)+(multi?'<span class="tag">Select '+(m[3].length===3?"THREE":"TWO")+'</span>':"")+'</p>'+picHtml(m[7])+'<div role="group" aria-label="Answer choices">';
    m[2].forEach(function(o,k){
      var on=a.indexOf(k)>-1;
      h+='<label class="opt'+(on?" on":"")+'"><input type="'+(multi?"checkbox":"radio")+'" name="mc" value="'+k+'"'+(on?" checked":"")+'><span class="l">'+LETTERS[k]+'</span><span>'+esc(o)+'</span></label>';
    });
    h+='</div>';
  } else {
    var p=PBQ[it.i], pa=getAns(it)||[], idx=0;
    h+='<h2 style="font-size:20px;margin-bottom:6px">'+esc(p.title)+'</h2><p class="qtext" style="font-size:16px">'+esc(p.intro)+'</p>';
    if(p.svg) h+='<div class="svgwrap">'+p.svg+'</div>';
    if(p.pre) h+='<div class="log" role="region" aria-label="Log excerpt" tabindex="0">'+esc(p.pre)+'</div>';
    if(p.defs){h+='<div class="defs">'+p.defs.map(function(d){return '<div><b>'+esc(d.slice(0,2))+'</b>'+esc(d.slice(2))+'</div>';}).join("")+'</div>';}
    h+='<div class="tscroll"><table class="pbq"><thead><tr>'+p.cols.map(function(c){return '<th scope="col">'+esc(c)+'</th>';}).join("")+'</tr></thead><tbody>';
    p.rows.forEach(function(r){
      h+='<tr><td>'+esc(r.label)+'</td>';
      r.sels.forEach(function(s,j){
        h+='<td data-label="'+esc(p.cols[j+1]||"")+'"><select data-sel="'+idx+'" aria-label="'+esc(r.label+(s.name?" "+s.name:""))+'"><option value="">Select…</option>';
        s.opts.forEach(function(o,k){h+='<option value="'+k+'"'+(String(pa[idx])===String(k)?" selected":"")+'>'+esc(o)+'</option>';});
        h+='</select></td>'; idx++;
      });
      h+='</tr>';
    });
    h+='</tbody></table></div>';
  }
  h+='<div class="footnav"><button class="btn" data-act="prev"'+(S.cur===0?" disabled":"")+'>Previous</button>'+
     (S.cur===items.length-1?'<button class="btn primary" data-act="review">Review &amp; submit</button>':'<button class="btn primary" data-act="next">Next</button>')+'</div></div>';
  return h;
}
function reviewHtml(){
  var un=[],fl=[];
  items.forEach(function(it,n){ if(!isDone(it)) un.push(n); if(S.flags[key(it)]) fl.push(n); });
  function chips(list){return list.length?'<div class="chips">'+list.map(function(n){return '<button class="chip" data-act="goto" data-n="'+n+'">'+esc(items[n].label)+'</button>';}).join("")+'</div>':'<p style="color:var(--muted)">None.</p>';}
  return '<div class="card"><h2 style="margin-bottom:10px">Review before submitting</h2>'+
   '<p>Time left: <b id="rtime" class="timer">'+fmt(remaining())+'</b></p>'+
   '<h3 style="font-size:16px;margin-top:14px">Unanswered or incomplete ('+un.length+')</h3>'+chips(un)+
   '<h3 style="font-size:16px">Flagged ('+fl.length+')</h3>'+chips(fl)+
   '<div class="footnav"><button class="btn" data-act="back">Back to exam</button><button class="btn primary" data-act="submit">Submit exam</button></div></div>';
}
function resultsHtml(){
  var T=totals(), mc=T.mc, pg=T.pg, dom=T.dom, pbqRows="";
  PBQ.forEach(function(p,i){var s=pbqScore(i);pbqRows+='<div class="dom"><span>PBQ '+(i+1)+': '+esc(p.title)+'</span><span class="track"><span class="fill'+(s.got/s.tot<0.7?" low":"")+'" style="display:block;width:'+Math.round(100*s.got/s.tot)+'%"></span></span><span class="v">'+s.got+'/'+s.tot+'</span></div>';});
  pbqRows+=labRowHtml();
  var pct=Math.round(100*mc/MCQ.length), ppct=Math.round(100*pg/PBQ_TOTAL), all=Math.round(100*(mc+pg)/(MCQ.length+PBQ_TOTAL));
  var hb=HARDM()?[75,60]:[84,70];var verdict=pct>=hb[0]?"Likely exam-ready":(pct>=hb[1]?"Close: review the weaker domains":"Needs more study before testing");var stamp=pct>=hb[0]?["Access granted","ok"]:(pct>=hb[1]?["Partial access","mid"]:["Access denied","bad"]);
  var h='<div class="wrap" style="grid-template-columns:minmax(0,1fr);max-width:900px"><div class="card"><div class="seg" style="margin-top:0"><button class="btn" data-act="home">Back to start</button>'+(S.fromHist?'<button class="btn" data-act="history">Back to history</button>':'')+'</div><h1 style="font-size:26px">Results</h1><p class="note" style="margin:0 0 4px">Exam #'+(EXAM?EXAM.seed:"")+' · '+modeName()+'</p><div class="stamp s-'+stamp[1]+'">'+stamp[0]+'</div><div class="verdict">'+verdict+'</div>'+
   '<p style="color:var(--muted);margin:0">The real exam is scored 100 to 900 with 750 to pass. That scale is not a percentage, so this label is a guide based on your multiple-choice score ('+(HARDM()?"75% and up, 60 to 74%, below 60%; the bands are lower because hard mode is intentionally harder than the real exam":"84% and up, 70 to 83%, below 70%")+').'+(ppct<70?' Your performance-based score is under 70%, so spend extra time on those question types.':'')+'</p>'+
   '<div class="stats"><div class="stat"><div class="n">'+mc+'/'+MCQ.length+'</div><div class="t">Multiple choice ('+pct+'%)</div></div>'+
   '<div class="stat"><div class="n">'+pg+'/'+PBQ_TOTAL+'</div><div class="t">PBQ selections ('+ppct+'%)</div></div>'+
   '<div class="stat"><div class="n">'+all+'%</div><div class="t">Combined</div></div>'+
   '<div class="stat"><div class="n">'+fmt(EXAM_MINUTES*60-Math.max(0,S.finalRemaining))+'</div><div class="t">Time used</div></div></div>'+
   '<h2 style="font-size:18px;margin:18px 0 6px">Multiple choice by domain</h2>';
  Object.keys(DOM_NAMES).forEach(function(k){
    var d=dom[k], r=d.tot?d.got/d.tot:0;
    h+='<div class="dom"><span>'+k+' '+esc(DOM_NAMES[k])+'</span><span class="track"><span class="fill'+(r<0.7?" low":"")+'" style="display:block;width:'+Math.round(100*r)+'%"></span></span><span class="v">'+d.got+'/'+d.tot+'</span></div>';
  });
  h+='<h2 style="font-size:18px;margin:18px 0 6px">Performance-based questions</h2>'+pbqRows;
  h+=reviewSection();
  return h+'</div></div>';
}

/* ---------- actions ---------- */
function beginTimer(){clearInterval(S.timer);S.timer=setInterval(tick,1000);}
function startExam(spec){
  loadExam(spec&&spec.mcq?spec:buildExam());
  S.ans={};S.flags={};S.cur=0;S.filter="all";S.screen="exam";S.confirmNew=false;
  S.endAt=Date.now()+EXAM_MINUTES*60*1000;
  beginTimer(); syncAttempt(); render();
}
function resumeExam(){
  var a=P.attempt; if(!a||!a.exam){startExam();return;}
  loadExam(a.exam);
  S.ans=a.ans||{};S.flags=a.flags||{};S.cur=Math.min(Math.max(0,a.cur||0),items.length-1);S.screen="exam";S.confirmNew=false;S.filter="all";
  S.endAt=Date.now()+Math.max(1,a.rem)*1000;
  beginTimer(); render();
}
var tickN=0;
function tick(){
  var r=remaining();
  var rt=document.getElementById("rtime"); if(rt) rt.textContent=fmt(r);
  updateBar();
  if(r<=0){submit();return;}
  if(++tickN%10===0) syncAttempt(false);
}
function submit(){
  clearInterval(S.timer);
  if(S.screen!=="results"){
    S.finalRemaining=Math.max(0,remaining());
    var T=totals();
    P.last={exam:EXAM,ans:S.ans,flags:S.flags,rem:S.finalRemaining,at:Date.now()};
    P.history=[{at:Date.now(),mc:T.mc,mcT:MCQ.length,pg:T.pg,pgT:PBQ_TOTAL,exam:EXAM,ans:S.ans,flags:S.flags,rem:S.finalRemaining}].concat(P.history||[]).slice(0,40);
    var sn={};(P.seen||[]).forEach(function(x){sn[x]=1;});EXAM.mcq.concat(EXAM.pbq).concat(EXAM.lab?[EXAM.lab]:[]).forEach(function(x){sn[x]=1;});P.seen=Object.keys(sn);
    P.attempt=null;
    if(EXAM&&EXAM.lab)delete LST[EXAM.lab];
    persist();
  }
  S.screen="results"; render();
}
function viewLast(){
  if(!P.last||!P.last.exam)return;
  loadExam(P.last.exam);
  S.ans=P.last.ans||{};S.flags=P.last.flags||{};S.finalRemaining=P.last.rem||0;S.filter="all";S.screen="results";render();
}
var app=document.getElementById("app");
app.addEventListener("click",function(e){
  var b=e.target.closest("[data-act]"); if(!b||b.disabled) return;
  var a=b.getAttribute("data-act");
  if(a==="start") startExam();
  else if(a==="resume") resumeExam();
  else if(a==="startnew"){ if(S.confirmNew){startExam();} else {S.confirmNew=true;render();} }
  else if(a==="startnew2") startExam(EXAM);
  else if(a==="retake"){var hh=P.history[parseInt(b.getAttribute("data-h"),10)];if(hh&&hh.exam)startExam(hh.exam);}
  else if(a==="viewlast"){S.fromHist=false;viewLast();}
  else if(a==="history"){S.screen="history";S.fromHist=false;render();}
  else if(a==="viewhist"){var hx=P.history[parseInt(b.getAttribute("data-h"),10)],hs=histAns(hx);if(hx&&hs){loadExam(hx.exam);S.ans=hs.ans;S.flags=hs.flags;S.finalRemaining=hs.rem;S.filter="all";S.fromHist=true;S.screen="results";render();window.scrollTo(0,0);}}
  else if(a==="startmode"){var md=b.getAttribute("data-mode");if(P.attempt&&S.confirmNew!==md){S.confirmNew=md;render();return;}S.confirmNew=false;S.fromHist=false;startExam(buildExam(md));}
  else if(a==="home"){S.fromHist=false;if(EXAM&&EXAM.lab)delete LST[EXAM.lab];clearInterval(S.timer);S.ans={};S.flags={};S.confirmNew=false;S.screen="intro";render();}
  else if(a==="goto"){S.cur=parseInt(b.getAttribute("data-n"),10);S.screen="exam";syncAttempt();render();}
  else if(a==="prev"){S.cur=Math.max(0,S.cur-1);syncAttempt();render();}
  else if(a==="next"){S.cur=Math.min(items.length-1,S.cur+1);syncAttempt();render();}
  else if(a==="flag"){var k=key(items[S.cur]);S.flags[k]=!S.flags[k];syncAttempt();render();}
  else if(a==="review"){S.screen="review";syncAttempt();render();}
  else if(a==="back"){S.screen="exam";syncAttempt();render();}
  else if(a==="submit") submit();
  else if(a==="calc") toggleCalc();
  else if(a==="filter"){S.filter=b.getAttribute("data-f");render();var rt=document.getElementById("rvtools");if(rt)rt.scrollIntoView({block:"start"});}
});
app.addEventListener("change",function(e){
  var it=items[S.cur], t=e.target;
  if(S.screen!=="exam") return;
  if(it.t==="mcq" && t.name==="mc"){
    var need=MCQ[it.i][3].length, k=key(it), cur=S.ans[k]||[], v=parseInt(t.value,10);
    if(need===1){S.ans[k]=[v];}
    else{
      if(t.checked){ if(cur.length>=need){t.checked=false;return;} S.ans[k]=cur.concat([v]); }
      else S.ans[k]=cur.filter(function(x){return x!==v;});
    }
    var sel=S.ans[k];
    Array.prototype.forEach.call(document.querySelectorAll(".opt"),function(l,n){l.classList.toggle("on",sel.indexOf(n)>-1);});
    updateNav(); syncAttempt();
  } else if(it.t==="pbq" && t.hasAttribute("data-sel")){
    var k2=key(it), arr=S.ans[k2]||[], n=parseInt(t.getAttribute("data-sel"),10);
    while(arr.length<=n) arr.push("");
    arr[n]=t.value; S.ans[k2]=arr;
    updateNav(); syncAttempt();
  }
});
document.addEventListener("visibilitychange",function(){if(document.visibilityState==="hidden"){syncAttempt(false);if(P.attempt){clearTimeout(ST.t);flushRemote();}}});
window.addEventListener("pagehide",function(){syncAttempt(false);if(P.attempt){clearTimeout(ST.t);flushRemote();}});

/* ---------- calculator ---------- */
var C={cur:"0",acc:null,op:null,fresh:true,hist:""};
function cNum(s){return parseFloat(s);}
function cFmt(n){return isFinite(n)?String(+n.toPrecision(12)):"Error";}
function cCalc(a,op,b){switch(op){case"+":return a+b;case"-":return a-b;case"*":return a*b;case"/":return b===0?NaN:a/b;}return b;}
function cSym(o){return o==="*"?"×":o==="/"?"÷":o==="-"?"−":o;}
function cDraw(){var d=document.getElementById("cdisp"),h=document.getElementById("chist");if(d)d.textContent=C.cur;if(h)h.textContent=C.hist;}
function cPress(k){
  if(C.cur==="Error"&&k!=="C"){ if(!/^[0-9.]$/.test(k)) return; C={cur:"0",acc:null,op:null,fresh:true,hist:""}; }
  var v;
  if(/^[0-9]$/.test(k)){ if(C.fresh){C.cur=k;C.fresh=false;} else if(C.cur.replace(/[-.]/g,"").length<15){C.cur=(C.cur==="0"?k:C.cur+k);} }
  else if(k==="."){ if(C.fresh){C.cur="0.";C.fresh=false;} else if(C.cur.indexOf(".")<0) C.cur+="."; }
  else if(k==="C"){ C={cur:"0",acc:null,op:null,fresh:true,hist:""}; }
  else if(k==="BS"){ if(!C.fresh){ C.cur=C.cur.slice(0,-1); if(C.cur===""||C.cur==="-") C.cur="0"; } }
  else if(k==="NEG"){ if(C.cur!=="0") C.cur=C.cur.charAt(0)==="-"?C.cur.slice(1):"-"+C.cur; }
  else if(k==="PCT"){ v=cNum(C.cur); v=(C.acc!==null&&C.op)?C.acc*v/100:v/100; C.cur=cFmt(v); C.fresh=true; }
  else if(k==="SQRT"){ v=cNum(C.cur); C.cur=v<0?"Error":cFmt(Math.sqrt(v)); C.fresh=true; }
  else if(k==="SQ"){ v=cNum(C.cur); C.cur=cFmt(v*v); C.fresh=true; }
  else if(k==="INV"){ v=cNum(C.cur); C.cur=v===0?"Error":cFmt(1/v); C.fresh=true; }
  else if("+-*/".indexOf(k)>-1){
    if(C.op&&!C.fresh){ C.cur=cFmt(cCalc(C.acc,C.op,cNum(C.cur))); }
    if(C.cur==="Error"){C.acc=null;C.op=null;C.hist="";}
    else {C.acc=cNum(C.cur);C.op=k;C.fresh=true;C.hist=cFmt(C.acc)+" "+cSym(k);}
  }
  else if(k==="="){
    if(C.op){ var b=cNum(C.cur); C.hist=cFmt(C.acc)+" "+cSym(C.op)+" "+cFmt(b)+" ="; C.cur=cFmt(cCalc(C.acc,C.op,b)); C.acc=null;C.op=null;C.fresh=true; }
  }
  cDraw();
}
function toggleCalc(force){
  var el=document.getElementById("calc");
  S.calcOpen=(typeof force==="boolean")?force:!S.calcOpen;
  el.hidden=!S.calcOpen;
  var btn=document.querySelector('[data-act="calc"]'); if(btn) btn.setAttribute("aria-expanded",String(S.calcOpen));
  if(S.calcOpen){cDraw();el.focus();}
}
document.getElementById("calc").addEventListener("click",function(e){
  var b=e.target.closest("[data-calc]"); if(!b)return;
  var k=b.getAttribute("data-calc");
  if(k==="close"){toggleCalc(false);return;}
  cPress(k);
});
document.getElementById("calc").addEventListener("keydown",function(e){
  var k=e.key;
  if(k==="Escape"){toggleCalc(false);return;}
  if(/^[0-9.]$/.test(k)) cPress(k);
  else if(k==="+"||k==="-"||k==="*"||k==="/") cPress(k);
  else if(k==="Enter"||k==="="){e.preventDefault();cPress("=");}
  else if(k==="Backspace") cPress("BS");
  else if(k==="c"||k==="C"||k==="Delete") cPress("C");
  else if(k==="%") cPress("PCT");
  else return;
  if(k==="/"||k==="'") e.preventDefault();
});

/* ---------- study features: study mode, weak-area practice, progress charts ---------- */
var STUDY=null;
var SETUP={focus:"all",count:20,level:"any"};
var PROG_MODE="all";

/* the same option order loadExam uses, so saved answers can be re-scored */
function correctIdx(seed,b){
  var idx=shufR(b.o.map(function(_,i){return i;}),rng(hash(seed+":"+b.id)));
  return b.a.map(function(c){return idx.indexOf(c);});
}
function sameSet(a,c){return a.length===c.length&&c.every(function(x){return a.indexOf(x)>-1;});}
function histQuestions(h){
  if(!h||!h.exam||!h.ans)return [];
  return h.exam.mcq.map(function(id){return BANK_MAP[id];}).filter(Boolean).map(function(b,i){
    var a=h.ans["m"+i]||[];
    return {b:b,answered:a.length>0,ok:sameSet(a,correctIdx(h.exam.seed,b))};
  });
}
/* most recent result for every question you have actually answered, in exams or study sessions */
function latestResults(){
  var m={};
  function put(id,ok,at){if(!m[id]||at>=m[id].at)m[id]={ok:ok,at:at};}
  (P.history||[]).forEach(function(h){histQuestions(h).forEach(function(q){if(q.answered)put(q.b.id,q.ok,h.at);});});
  Object.keys(P.drill||{}).forEach(function(id){if(BANK_MAP[id])put(id,!!P.drill[id][0],P.drill[id][1]);});
  return m;
}
function weakness(){
  var m=latestResults(), dom={}, missed=[];
  Object.keys(DOM_NAMES).forEach(function(d){dom[d]={d:d,got:0,tot:0};});
  Object.keys(m).forEach(function(id){var d=dom[BANK_MAP[id].d];d.tot++;if(m[id].ok)d.got++;else missed.push(id);});
  var ranked=Object.keys(dom).map(function(k){return dom[k];}).filter(function(d){return d.tot>0;})
    .sort(function(x,y){return x.got/x.tot-y.got/y.tot;});
  return {latest:m,missed:missed,ranked:ranked};
}
function levelOk(b){return SETUP.level==="any"||(SETUP.level==="hard")===!!b.h;}
function studyPool(focus,count){
  var r=Math.random, w=weakness();
  function ids(test){return BANK.filter(function(b){return levelOk(b)&&test(b);}).map(function(b){return b.id;});}
  var missed=w.missed.filter(function(id){return levelOk(BANK_MAP[id]);});
  if(focus==="missed")return shufR(missed,r).slice(0,count);
  if(focus==="weak"){
    if(!w.ranked.length)return [];
    var rank={};w.ranked.forEach(function(d,i){rank[d.d]=i;});
    /* missed questions first (weakest domains leading), up to 60%, then new questions from the two weakest domains */
    var m=shufR(missed.slice(),r).sort(function(x,y){return rank[BANK_MAP[x].d]-rank[BANK_MAP[y].d];});
    var out=m.slice(0,Math.ceil(count*0.6));
    var weak=w.ranked.slice(0,2).map(function(d){return d.d;});
    var fresh=shufR(ids(function(b){return weak.indexOf(b.d)>-1&&!w.latest[b.id];}),r);
    out=out.concat(fresh.slice(0,count-out.length));
    if(out.length<count)out=out.concat(m.filter(function(id){return out.indexOf(id)<0;}).slice(0,count-out.length));
    return shufR(out,r);
  }
  var all=ids(function(b){return focus==="all"||b.d===focus;});
  var unseen=shufR(all.filter(function(id){return !w.latest[id];}),r), done=shufR(all.filter(function(id){return !!w.latest[id];}),r);
  return unseen.concat(done).slice(0,count);
}
function startStudy(ids){
  if(!ids.length)return;
  var seed=Math.floor(Math.random()*900000)+100000;
  STUDY={cur:0,q:ids.map(function(id){
    var b=BANK_MAP[id], idx=shufR(b.o.map(function(_,i){return i;}),rng(hash(seed+":"+id)));
    return {b:b,o:idx.map(function(i){return b.o[i];}),a:b.a.map(function(c){return idx.indexOf(c);}),w:b.w?idx.map(function(i){return b.w[i];}):null,sel:[],checked:false,ok:false};
  })};
  S.screen="study";render();
}
function pageHtml(inner){
  return '<div class="wrap" style="grid-template-columns:minmax(0,1fr);max-width:900px"><div class="card">'+inner+'</div></div>';
}
function barRow(label,got,tot){
  var r=tot?got/tot:0;
  return '<div class="dom"><span>'+esc(label)+'</span><span class="track"><span class="fill'+(r<0.7?" low":"")+'" style="display:block;width:'+Math.round(100*r)+'%"></span></span><span class="v">'+got+'/'+tot+'</span></div>';
}
function setupHtml(){
  var w=weakness(), pool=studyPool(SETUP.focus,SETUP.count).length;
  function sel(name,label,opts){
    return '<label class="field"><span>'+label+'</span><select data-setup="'+name+'">'+opts.map(function(o){return '<option value="'+o[0]+'"'+(String(SETUP[name])===String(o[0])?" selected":"")+'>'+esc(o[1])+'</option>';}).join("")+'</select></label>';
  }
  var h='<div class="seg" style="margin-top:0"><button class="btn" data-act="home">Back to start</button></div><h1 style="font-size:26px;margin-bottom:4px">Study mode</h1>'+
    '<p class="note" style="margin:0 0 12px">No timer. Check each answer to see the explanation straight away. Multiple-choice questions only.</p><div class="row">'+
    sel("focus","Focus",[["all","All domains"],["weak","My weak areas"],["missed","Questions I missed ("+w.missed.length+")"]].concat(Object.keys(DOM_NAMES).map(function(d){return [d,d+" "+DOM_NAMES[d]];})))+
    sel("count","Questions",[[10,"10"],[20,"20"],[40,"40"]])+
    sel("level","Difficulty",[["any","Any"],["normal","Normal"],["hard","Hard"]])+'</div>';
  if(!pool){
    h+='<p>'+(SETUP.focus==="weak"||SETUP.focus==="missed"?"Nothing to practice here yet. Finish an exam or a study session first, or change the focus or difficulty.":"No questions match this choice. Change the focus or difficulty.")+'</p>';
  } else if(pool<SETUP.count){
    h+='<p class="note">Only '+pool+' questions match, so the session will be shorter.</p>';
  }
  h+='<div class="row"><button class="btn primary" data-act="study-start"'+(pool?"":" disabled")+'>Start studying</button></div>';
  if(w.ranked.length){
    h+='<h2 style="font-size:18px;margin:18px 0 6px">Your accuracy by domain, weakest first</h2><p class="note" style="margin:0 0 6px">Based on your latest answer to each question.</p>'+
      w.ranked.map(function(d){return barRow(d.d+" "+DOM_NAMES[d.d],d.got,d.tot);}).join("");
  }
  return pageHtml(h);
}
function studyHtml(){
  var q=STUDY.q[STUDY.cur], need=q.a.length, last=STUDY.cur===STUDY.q.length-1;
  var right=STUDY.q.filter(function(x){return x.checked&&x.ok;}).length, done=STUDY.q.filter(function(x){return x.checked;}).length;
  var h='<div class="qhead"><button class="btn" data-act="study-end">End session</button><span class="qlabel">Question '+(STUDY.cur+1)+' of '+STUDY.q.length+' · '+q.b.d+(q.b.h?" · Hard":"")+' · '+right+'/'+done+' correct</span></div>'+
    '<p class="qtext">'+esc(q.b.q.replace(/^\(Select (TWO|THREE)\.\)\s*/,""))+(need>1?'<span class="tag">Select '+(need===3?"THREE":"TWO")+'</span>':"")+'</p>'+picHtml(q.b.img?IMGS[q.b.img]:null)+'<div role="group" aria-label="Answer choices">';
  q.o.forEach(function(o,k){
    var on=q.sel.indexOf(k)>-1, good=q.a.indexOf(k)>-1, cls=on?" on":"", note="";
    if(q.checked){
      cls=good?" right":(on?" wrong":"");
      if(good)note='<br><span class="good">Correct answer'+(on?", you chose it":"")+'</span>';
      else if(on)note='<br><span class="badt">Incorrect, you chose this</span>';
      if(!good&&q.w&&q.w[k])note+='<br><span class="note">'+esc(q.w[k])+'</span>';
    }
    h+='<label class="opt'+cls+'"><input type="'+(need>1?"checkbox":"radio")+'" name="study" value="'+k+'"'+(on?" checked":"")+(q.checked?" disabled":"")+'><span class="l">'+LETTERS[k]+'</span><span>'+esc(o)+note+'</span></label>';
  });
  h+='</div>';
  if(q.checked)h+='<div class="rev '+(q.ok?"ok":"bad")+'" role="status"><div class="st">'+(q.ok?"Correct":"Incorrect")+'</div><p>'+esc(q.b.n)+'</p></div>';
  h+='<div class="footnav"><button class="btn" data-act="study-prev"'+(STUDY.cur?"":" disabled")+'>Previous</button>'+
    (q.checked?'<button class="btn primary" data-act="'+(last?"study-end":"study-next")+'">'+(last?"Finish":"Next")+'</button>'
      :'<span><button class="btn" data-act="'+(last?"study-end":"study-next")+'">'+(last?"Finish":"Skip")+'</button> <button class="btn primary" data-act="study-check" id="checkbtn"'+(q.sel.length===need?"":" disabled")+'>Check answer</button></span>')+'</div>';
  return pageHtml(h);
}
function studyDoneHtml(){
  var done=STUDY.q.filter(function(x){return x.checked;}), right=done.filter(function(x){return x.ok;}).length, wrong=done.length-right;
  var h='<h1 style="font-size:26px;margin-bottom:4px">Session summary</h1><div class="verdict">'+(done.length?right+' of '+done.length+' correct ('+Math.round(100*right/done.length)+'%)':'No answers checked')+'</div>';
  Object.keys(DOM_NAMES).forEach(function(d){
    var l=done.filter(function(x){return x.b.d===d;});
    if(l.length)h+=barRow(d+" "+DOM_NAMES[d],l.filter(function(x){return x.ok;}).length,l.length);
  });
  h+='<div class="row">'+(wrong?'<button class="btn primary" data-act="study-again">Retry the '+wrong+' you missed</button>':'')+'<button class="btn" data-act="study-setup">New session</button><button class="btn" data-act="home">Back to start</button></div>';
  return pageHtml(h);
}

/* one small line chart per measure: oldest exam on the left */
function lineChart(title,pts){
  var W=320,H=150,L=38,R=44,T=10,B=22, n=pts.length;
  function x(i){return n===1?(L+W-R)/2:L+8+i*(W-L-R-8)/(n-1);}
  function y(v){return T+(100-v)*(H-T-B)/100;}
  var s='<figure class="chart"><figcaption>'+esc(title)+'</figcaption>';
  if(!n)return s+'<p class="note">No data yet.</p></figure>';
  var lastp=pts[n-1];
  s+='<svg viewBox="0 0 '+W+' '+H+'" role="group" aria-label="'+esc(title+": "+n+" exams, latest "+lastp.v+"%")+'">';
  [0,50,100].forEach(function(v){s+='<line class="gl" x1="'+L+'" x2="'+(W-R)+'" y1="'+y(v)+'" y2="'+y(v)+'"/><text x="'+(L-6)+'" y="'+(y(v)+4)+'" text-anchor="end">'+v+'%</text>';});
  s+='<text x="'+x(0)+'" y="'+(H-6)+'" text-anchor="middle">'+pts[0].n+'</text>';
  if(n>1)s+='<text x="'+x(n-1)+'" y="'+(H-6)+'" text-anchor="middle">'+lastp.n+'</text>';
  if(n>1)s+='<polyline class="ln" points="'+pts.map(function(p,i){return x(i).toFixed(1)+","+y(p.v).toFixed(1);}).join(" ")+'"/>';
  pts.forEach(function(p,i){
    var tip=esc(p.tip);
    s+='<g class="pt" tabindex="0" role="img" aria-label="'+tip+'"><title>'+tip+'</title><circle class="hit" cx="'+x(i).toFixed(1)+'" cy="'+y(p.v).toFixed(1)+'" r="10"/><circle class="dot" cx="'+x(i).toFixed(1)+'" cy="'+y(p.v).toFixed(1)+'" r="4"/></g>';
  });
  s+='<text class="end" x="'+(x(n-1)+9)+'" y="'+(y(lastp.v)+4)+'">'+lastp.v+'%</text>';
  return s+'</svg></figure>';
}
function progressHtml(){
  var H=(P.history||[]).slice().reverse().filter(function(h){return PROG_MODE==="all"||modeOf(h.exam)===PROG_MODE;});
  var h='<div class="seg" style="margin-top:0"><button class="btn" data-act="home">Back to start</button><button class="btn" data-act="history">History and review</button></div>'+
    '<h1 style="font-size:26px;margin-bottom:4px">Progress</h1><p class="note" style="margin:0">Multiple-choice score for each completed exam, oldest to newest. Hover or tab to a point for details.</p><div class="seg" role="group" aria-label="Exam mode">'+
    [["all","All modes"],["normal","Normal"],["hard","Hard"],["list","Tools focus"]].map(function(m){return '<button class="btn'+(PROG_MODE===m[0]?" on":"")+'" data-act="prog-mode" data-m="'+m[0]+'" aria-pressed="'+(PROG_MODE===m[0])+'">'+m[1]+'</button>';}).join("")+'</div>';
  if(!H.length)return pageHtml(h+'<p>No completed exams in this view yet.</p>');
  var rows=H.map(function(e,i){
    var dom={};histQuestions(e).forEach(function(q){var d=dom[q.b.d]||(dom[q.b.d]={got:0,tot:0});d.tot++;if(q.ok)d.got++;});
    return {n:i+1,e:e,dom:dom,all:e.mcT?{got:e.mc,tot:e.mcT}:null};
  });
  function series(pick){
    return rows.filter(function(r){return pick(r);}).map(function(r){var s=pick(r),v=Math.round(100*s.got/s.tot);
      return {n:r.n,v:v,tip:"Exam "+r.n+" ("+modeLabel(r.e.exam)+", "+when(r.e.at)+"): "+v+"%, "+s.got+" of "+s.tot};});
  }
  h+='<div class="charts">'+lineChart("Overall",series(function(r){return r.all;}))+
    Object.keys(DOM_NAMES).map(function(d){return lineChart(d+" "+DOM_NAMES[d],series(function(r){return r.dom[d];}));}).join("")+'</div>';
  function cell(s){return '<td>'+(s?Math.round(100*s.got/s.tot)+'%':'–')+'</td>';}
  h+='<details><summary>Show as table</summary><div class="tscroll"><table class="hist"><thead><tr><th>Exam</th><th>Date</th><th>Mode</th><th>Overall</th>'+Object.keys(DOM_NAMES).map(function(d){return '<th>'+d+'</th>';}).join("")+'</tr></thead><tbody>'+
    rows.map(function(r){return '<tr><td>'+r.n+'</td><td>'+esc(when(r.e.at))+'</td><td>'+esc(modeLabel(r.e.exam))+'</td>'+cell(r.all)+Object.keys(DOM_NAMES).map(function(d){return cell(r.dom[d]);}).join("")+'</tr>';}).join("")+'</tbody></table></div></details>';
  if(H.some(function(e){return !e.ans;}))h+='<p class="note">Some older exams have no saved answers, so they appear in the overall chart only.</p>';
  return pageHtml(h);
}

app.addEventListener("click",function(e){
  var b=e.target.closest("[data-act]"); if(!b||b.disabled)return;
  var a=b.getAttribute("data-act");
  if(a==="study-setup"){S.screen="setup";render();}
  else if(a==="study-weak"){SETUP.focus="weak";S.screen="setup";render();}
  else if(a==="study-start")startStudy(studyPool(SETUP.focus,SETUP.count));
  else if(a==="study-check"){
    var q=STUDY.q[STUDY.cur];q.checked=true;q.ok=sameSet(q.sel,q.a);
    P.drill=P.drill||{};P.drill[q.b.id]=[q.ok?1:0,Date.now()];persist();
    var y=window.scrollY;render();window.scrollTo(0,y);
    var nx=document.querySelector(".footnav .primary");if(nx)nx.focus({preventScroll:true});
  }
  else if(a==="study-next"){STUDY.cur=Math.min(STUDY.q.length-1,STUDY.cur+1);render();}
  else if(a==="study-prev"){STUDY.cur=Math.max(0,STUDY.cur-1);render();}
  else if(a==="study-end"){S.screen="studydone";render();}
  else if(a==="study-again")startStudy(STUDY.q.filter(function(x){return x.checked&&!x.ok;}).map(function(x){return x.b.id;}));
  else if(a==="rv-jump"){var t=document.getElementById(b.getAttribute("data-to"));if(t){if(t.tagName==="DETAILS")t.open=true;t.scrollIntoView({block:"start"});}}
  else if(a==="rv-open"||a==="rv-close"){Array.prototype.forEach.call(document.querySelectorAll("details.rv"),function(d){d.open=a==="rv-open";});}
  else if(a==="progress"){S.screen="progress";render();}
  else if(a==="prog-mode"){PROG_MODE=b.getAttribute("data-m");render();}
});
app.addEventListener("change",function(e){
  var t=e.target;
  if(S.screen==="setup"&&t.hasAttribute("data-setup")){
    var k=t.getAttribute("data-setup");SETUP[k]=k==="count"?parseInt(t.value,10):t.value;render();
    var f=document.querySelector('[data-setup="'+k+'"]');if(f)f.focus();
  } else if(S.screen==="study"&&t.name==="study"){
    var q=STUDY.q[STUDY.cur], v=parseInt(t.value,10), need=q.a.length;
    if(q.checked)return;
    if(need===1)q.sel=[v];
    else if(t.checked){if(q.sel.length>=need){t.checked=false;return;}q.sel=q.sel.concat([v]);}
    else q.sel=q.sel.filter(function(x){return x!==v;});
    Array.prototype.forEach.call(document.querySelectorAll(".opt"),function(l,n){l.classList.toggle("on",q.sel.indexOf(n)>-1);});
    var c=document.getElementById("checkbtn");if(c)c.disabled=q.sel.length!==need;
  }
});

loadLocal();
try{var lh=JSON.parse(localStorage.getItem(LSK+"-hist")||"[]");var mh=mergeHist(P.history,lh);if(mh.length!==(P.history||[]).length||mh.some(function(x,i){return x!==(P.history||[])[i];})){P.history=mh;}}catch(e){}
render();
initRemote();

function mergeHist(a,b){
  var m={},out=[];
  (a||[]).concat(b||[]).forEach(function(h){
    if(!h||!h.exam)return;
    var k=h.at+"|"+h.exam.seed;
    if(!m[k]){m[k]=h;out.push(h);}
    else if(!m[k].ans&&h.ans){out[out.indexOf(m[k])]=h;m[k]=h;}
  });
  out.sort(function(x,y){return y.at-x.at;});
  return out.slice(0,40);
}
/* ---------- theme: auto, dark, light ---------- */
var THEME_KEY="secplus-theme";
function getTheme(){try{return localStorage.getItem(THEME_KEY)||"auto";}catch(e){return "auto";}}
function applyTheme(t){
  var r=document.documentElement;
  if(t==="dark"||t==="light")r.setAttribute("data-theme",t);else r.removeAttribute("data-theme");
  var b=document.getElementById("themebtn");
  if(b){var d=t==="dark"||(t==="auto"&&window.matchMedia&&window.matchMedia("(prefers-color-scheme: dark)").matches);
    b.textContent=(d?"☾ ":"☀ ")+(t==="auto"?"Auto":(t==="dark"?"Dark":"Light"));
    b.setAttribute("aria-label","Color theme: "+t+". Click to change.");}
}
(function(){
  var b=document.createElement("button");b.id="themebtn";b.type="button";b.className="btn themebtn";
  b.addEventListener("click",function(){var c=getTheme(),n=c==="auto"?"dark":(c==="dark"?"light":"auto");try{localStorage.setItem(THEME_KEY,n);}catch(e){}applyTheme(n);});
  document.body.appendChild(b);applyTheme(getTheme());
})();
function reviewSection(){
  var f=S.filter||"all", nm=0, nmk=0, shown=0, stat=[];
  items.forEach(function(it){
    var st;
    if(it.t==="mcq")st=mcqCorrect(it.i)?"ok":"bad";
    else if(it.t==="pbq"){var q=pbqScore(it.i);st=q.got===q.tot?"ok":(q.got?"part":"bad");}
    else{var ls=examLabScore();st=ls.got===ls.total?"ok":(ls.got?"part":"bad");}
    stat.push(st);
    if(st!=="ok")nm++;
    if(S.flags[key(it)])nmk++;
  });
  var word={ok:"correct",part:"partly correct",bad:"missed"};
  var map='<div class="rmap" role="group" aria-label="Jump to an item">'+items.map(function(it,n){
    var id=it.t==="mcq"?"rv-m"+it.i:(it.t==="pbq"?"rv-p"+it.i:"rv-l0"), fl=!!S.flags[key(it)];
    return '<button class="rm '+stat[n]+(fl?" flag":"")+'" data-act="rv-jump" data-to="'+id+'" aria-label="Item '+esc(it.label)+', '+word[stat[n]]+(fl?", flagged":"")+'">'+esc(it.label)+'</button>';
  }).join("")+'</div><p class="legend rlegend"><span class="dotk ok"></span>Correct<span class="dotk part"></span>Partly correct<span class="dotk bad"></span>Missed<span class="dotk flag"></span>Flagged</p>';
  function tab(k,label){return '<button class="btn'+(f===k?" on":"")+'" data-act="filter" data-f="'+k+'" aria-pressed="'+(f===k)+'">'+label+'</button>';}
  var h='<h2 class="rvh">Review your answers</h2>'+map+
    '<div class="seg" id="rvtools" role="group" aria-label="Filter answers">'+tab("all","All answers")+tab("missed","Missed ("+nm+")")+tab("marked","Marked ("+nmk+")")+
    '<button class="btn" data-act="rv-open">Expand all</button><button class="btn" data-act="rv-close">Collapse all</button><button class="btn" data-act="startnew2" style="margin-left:auto">Retake exam</button></div>'+
    '<p class="note" style="margin:4px 0 10px">Every item is explained, right or wrong. Items you missed are open; tap any item to open or close it.</p>';
  var pb="", mc="";
  PBQ.forEach(function(p,i){
    var flg=!!S.flags["p"+i]; if(f==="marked"&&!flg)return;
    var a=S.ans["p"+i]||[], k=0, got=0, tot=0, rows="";
    p.rows.forEach(function(r){r.sels.forEach(function(sl){
      var blank=(a[k]===undefined||a[k]===""||a[k]===null), ok=String(a[k])===String(sl.ans);
      tot++; if(ok)got++;
      if(f!=="missed"||!ok){
        rows+='<tr class="'+(ok?"ok":"bad")+'"><td data-label="Item">'+esc(r.label+(sl.name?" ("+sl.name+")":""))+(sl.why?'<span class="rwhy">'+esc(sl.why)+'</span>':'')+'</td>'+
          '<td data-label="Your answer"><span class="'+(ok?"good":"badt")+'">'+(ok?"&#10003; ":"&#10007; ")+'</span>'+esc(blank?"No answer":sl.opts[a[k]])+'</td>'+
          '<td data-label="Correct answer">'+(ok?'<span class="note" style="margin:0">same</span>':'<b>'+esc(sl.opts[sl.ans])+'</b>')+'</td></tr>';
      }
      k++;
    });});
    if(!rows)return;
    shown++;
    pb+='<details class="rev rv '+(got===tot?"ok":(got?"part":"bad"))+'" id="rv-p'+i+'"'+(got<tot?" open":"")+'><summary><span class="rvst">PBQ '+(i+1)+' &middot; '+got+'/'+tot+'</span>'+(flg?'<span class="mk">Marked</span>':'')+'<span class="rvq">'+esc(p.title)+'</span></summary>'+
      '<div class="tscroll"><table class="rtable"><thead><tr><th>Item</th><th>Your answer</th><th>Correct answer</th></tr></thead><tbody>'+rows+'</tbody></table></div></details>';
  });
  var lr=labReviewHtml(); if(lr){shown++;pb+=lr.replace('<div class="rev ','<div id="rv-l0" class="rev rv ');}
  MCQ.forEach(function(m,i){
    var ok=mcqCorrect(i), flg=!!S.flags["m"+i];
    if(f==="missed"&&ok)return; if(f==="marked"&&!flg)return;
    var a=S.ans["m"+i]||[];
    var opts=m[2].map(function(o,x){
      var isC=m[3].indexOf(x)>-1, sel=a.indexOf(x)>-1, cls="o-plain", tag="";
      if(isC){cls="o-right";tag=sel?"&#10003; Correct, and you chose it":(a.length?"&#10003; Correct answer, you missed it":"&#10003; Correct answer");}
      else if(sel){cls="o-wrong";tag="&#10007; Your answer";}
      var why=(!isC&&m[6]&&m[6][x])?'<span class="rwhy">'+esc(m[6][x])+'</span>':"";
      return '<li class="'+cls+'"><b class="l">'+LETTERS[x]+'</b><span>'+esc(o)+(tag?'<span class="otag">'+tag+'</span>':"")+why+'</span></li>';
    }).join("");
    shown++;
    mc+='<details class="rev rv '+(ok?"ok":"bad")+'" id="rv-m'+i+'"'+(ok?"":" open")+'><summary><span class="rvst">Q'+(i+1)+' &middot; '+m[0]+' &middot; '+(ok?"Correct":(a.length?"Incorrect":"Unanswered"))+'</span>'+(flg?'<span class="mk">Marked</span>':'')+'<span class="rvq">'+esc(m[1])+'</span></summary>'+
      picHtml(m[7])+'<ul class="rvopts">'+opts+'</ul><p class="rvwhy"><b>Why:</b> '+esc(m[4])+'</p></details>';
  });
  var body=(pb?'<h3 class="rvh2">Performance-based</h3>'+pb:"")+(mc?'<h3 class="rvh2">Multiple choice</h3>'+mc:"");
  if(!shown)body='<p style="color:var(--muted)">'+(f==="marked"?"You did not mark any questions during this exam.":"Nothing to show here. You answered everything correctly.")+'</p>';
  return h+body;
}
})();
