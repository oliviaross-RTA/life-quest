import { useState, useRef, useEffect, useCallback } from "react";

// ── Default categories (user can add more) ─────────────────────
const BASE_CATEGORIES = {
  home:    { label:"Home",     emoji:"🏠", color:"#FF6B6B", builtIn:true },
  errands: { label:"Errands",  emoji:"🛒", color:"#FFD93D", builtIn:true },
  bills:   { label:"Bills",    emoji:"💳", color:"#6BCB77", builtIn:true },
  care:    { label:"Care",     emoji:"💛", color:"#FF8FAB", builtIn:true },
  pet:     { label:"Pet",      emoji:"🐾", color:"#B98EFF", builtIn:true },
};

const XP_VALUES = { low:10, medium:25, high:50 };
const LEVEL_THRESHOLDS = [0,100,250,500,900,1400,2000,2700,3500,4500];
const LEVEL_TITLES = ["Rookie","Sprout","Mover","Hustler","Achiever","Hero","Legend","Champion","Master","Grandmaster"];

const CAT_COLORS = ["#FF6B6B","#FFD93D","#6BCB77","#FF8FAB","#B98EFF","#5BC4F5","#FF9A3C","#4ECDC4","#F72585","#7FD1AE"];
const CAT_EMOJIS = ["🏠","🛒","💳","💛","🐾","💼","🏋️","📚","🌿","🎯","✈️","🎸"];

// ── Default recurring tasks ────────────────────────────────────
const DEFAULT_RECURRING = [
  { id:"rec-lilly",    title:"Feed Lilly 🐾",                  category:"pet",   priority:"high",   recurrence:"daily",                dueTime:"18:30", lastCompleted:null, streak:0, source:"recurring" },
  { id:"rec-bills",    title:"Pay Monthly Bills 💳",            category:"bills", priority:"high",   recurrence:"monthly-first-tuesday", dueTime:null,    lastCompleted:null, streak:0, source:"recurring" },
  { id:"rec-mortgage", title:"Pay Mom's AZ House Mortgage 🏠",  category:"bills", priority:"high",   recurrence:"monthly-first",         dueTime:null,    lastCompleted:null, streak:0, source:"recurring" },
  { id:"rec-c1a", title:"Deep clean oven & stovetop",    category:"home", priority:"medium", recurrence:"monthly-week-1", dueTime:null, lastCompleted:null, streak:0, source:"recurring" },
  { id:"rec-c1b", title:"Wipe down cabinet fronts",      category:"home", priority:"low",    recurrence:"monthly-week-1", dueTime:null, lastCompleted:null, streak:0, source:"recurring" },
  { id:"rec-c1c", title:"Scrub shower & bathtub",        category:"home", priority:"medium", recurrence:"monthly-week-1", dueTime:null, lastCompleted:null, streak:0, source:"recurring" },
  { id:"rec-c1d", title:"Wash bed sheets & pillowcases", category:"home", priority:"low",    recurrence:"monthly-week-1", dueTime:null, lastCompleted:null, streak:0, source:"recurring" },
  { id:"rec-c2a", title:"Clean inside refrigerator",           category:"home", priority:"medium", recurrence:"monthly-week-2", dueTime:null, lastCompleted:null, streak:0, source:"recurring" },
  { id:"rec-c2b", title:"Descale faucets & showerhead",        category:"home", priority:"low",    recurrence:"monthly-week-2", dueTime:null, lastCompleted:null, streak:0, source:"recurring" },
  { id:"rec-c2c", title:"Vacuum mattress & flip/rotate",       category:"home", priority:"medium", recurrence:"monthly-week-2", dueTime:null, lastCompleted:null, streak:0, source:"recurring" },
  { id:"rec-c2d", title:"Dust ceiling fans & light fixtures",  category:"home", priority:"low",    recurrence:"monthly-week-2", dueTime:null, lastCompleted:null, streak:0, source:"recurring" },
  { id:"rec-c3a", title:"Wipe down microwave inside & out", category:"home", priority:"low",    recurrence:"monthly-week-3", dueTime:null, lastCompleted:null, streak:0, source:"recurring" },
  { id:"rec-c3b", title:"Clean toilet & scrub grout",       category:"home", priority:"medium", recurrence:"monthly-week-3", dueTime:null, lastCompleted:null, streak:0, source:"recurring" },
  { id:"rec-c3c", title:"Dust blinds & window sills",       category:"home", priority:"low",    recurrence:"monthly-week-3", dueTime:null, lastCompleted:null, streak:0, source:"recurring" },
  { id:"rec-c3d", title:"Wipe down baseboards",             category:"home", priority:"medium", recurrence:"monthly-week-3", dueTime:null, lastCompleted:null, streak:0, source:"recurring" },
  { id:"rec-c3e", title:"Clean mirrors throughout house",   category:"home", priority:"low",    recurrence:"monthly-week-3", dueTime:null, lastCompleted:null, streak:0, source:"recurring" },
  { id:"rec-c4a", title:"Clean garbage disposal & trash cans", category:"home", priority:"low",    recurrence:"monthly-week-4", dueTime:null, lastCompleted:null, streak:0, source:"recurring" },
  { id:"rec-c4b", title:"Wash bathroom rugs & towels",          category:"home", priority:"low",    recurrence:"monthly-week-4", dueTime:null, lastCompleted:null, streak:0, source:"recurring" },
  { id:"rec-c4c", title:"Vacuum & clean under furniture",       category:"home", priority:"medium", recurrence:"monthly-week-4", dueTime:null, lastCompleted:null, streak:0, source:"recurring" },
  { id:"rec-c4d", title:"Wipe down doors & light switches",     category:"home", priority:"low",    recurrence:"monthly-week-4", dueTime:null, lastCompleted:null, streak:0, source:"recurring" },
];

// Helper to get a date N days from today as YYYY-MM-DD
function daysFromNow(n) { const d=new Date(); d.setDate(d.getDate()+n); return d.toISOString().slice(0,10); }

const SAMPLE_TASKS = [
  { id:1, title:"Vacuum living room",           category:"home",    priority:"medium", done:false, streak:0, source:"manual", note:"",                              dueDate: daysFromNow(5)  },
  { id:2, title:"Buy groceries",                category:"errands", priority:"high",   done:false, streak:0, source:"manual", note:"",                              dueDate: daysFromNow(1)  },
  { id:3, title:"Pay electricity bill",         category:"bills",   priority:"high",   done:false, streak:0, source:"manual", note:"APS account #4421",             dueDate: daysFromNow(3)  },
  { id:4, title:"Mom's medication reminder",    category:"care",    priority:"high",   done:false, streak:2, source:"manual", note:"Dr. Martinez: (602) 555-0192",  dueDate: daysFromNow(0)  },
  { id:5, title:"Grandma's doctor appointment", category:"care",    priority:"medium", done:false, streak:0, source:"manual", note:"",                              dueDate: daysFromNow(7)  },
  { id:6, title:"Do laundry",                   category:"home",    priority:"low",    done:false, streak:1, source:"manual", note:"",                              dueDate: null            },
];

const BASE_SHOP_ITEMS = [
  { id:"treat-nap",      type:"treat",   emoji:"😴", title:"Guilt-free nap",           desc:"Close the app. Take a nap. You deserve it.",           cost:50,  color:"#6BCB77" },
  { id:"treat-dessert",  type:"treat",   emoji:"🍰", title:"Fancy dessert treat",       desc:"Get that dessert you've been eyeing. Life is short.",  cost:60,  color:"#FFD93D" },
  { id:"treat-bath",     type:"treat",   emoji:"🛁", title:"Relaxing bath night",       desc:"Draw a bath, candles, the works. You earned it.",      cost:75,  color:"#FF8FAB" },
  { id:"treat-movie",    type:"treat",   emoji:"🎬", title:"Movie night (no chores)",   desc:"Popcorn, couch, zero tasks. Enjoy.",                   cost:75,  color:"#B98EFF" },
  { id:"treat-takeout",  type:"treat",   emoji:"🍕", title:"Order takeout guilt-free",  desc:"Skip cooking tonight. Full permission granted.",       cost:100, color:"#FFD93D" },
  { id:"treat-skip",     type:"treat",   emoji:"🙈", title:"Skip one chore this week",  desc:"Pick any one chore and let it slide. Just this once.", cost:150, color:"#FF6B6B" },
  { id:"treat-spa",      type:"treat",   emoji:"💆", title:"Spa / self-care day",       desc:"Face mask, nails, full relaxation mode.",             cost:200, color:"#FF8FAB" },
  { id:"power-freeze",   type:"powerup", emoji:"🧊", title:"Streak freeze",             desc:"Protects one streak from breaking if you miss a day.", cost:80,  color:"#5BC4F5" },
  { id:"power-2xp",      type:"powerup", emoji:"⚡", title:"Double XP (1 day)",         desc:"Earn 2× XP on all tasks completed today.",            cost:120, color:"#f7c948" },
  { id:"power-skip-rec", type:"powerup", emoji:"⏭", title:"Skip a recurring task",     desc:"Mark any recurring task done without doing it.",      cost:100, color:"#B98EFF" },
  { id:"power-xp-boost", type:"powerup", emoji:"🚀", title:"XP boost weekend",          desc:"Earn 1.5× XP for 48 hours.",                         cost:200, color:"#FF6B6B" },
  { id:"power-revive",   type:"powerup", emoji:"💖", title:"Streak revive",             desc:"Restore a streak you lost in the last 3 days.",       cost:150, color:"#6BCB77" },
];

// ── Helpers ────────────────────────────────────────────────────
function todayStr() { return new Date().toDateString(); }
function formatDueTime(t) { const [h,m]=t.split(":").map(Number); return `${h%12||12}:${String(m).padStart(2,"0")} ${h>=12?"PM":"AM"}`; }
function getCountdown(t) {
  const now=new Date(), due=new Date(now); const [h,m]=t.split(":").map(Number); due.setHours(h,m,0,0);
  const diff=due-now; if(diff<0) return null;
  const hrs=Math.floor(diff/3600000), mins=Math.floor((diff%3600000)/60000);
  if(hrs>0) return `in ${hrs}h ${mins}m`; if(mins>0) return `in ${mins}m`; return "now!";
}
function firstTuesdayOf(y,m) { const d=new Date(y,m,1); return new Date(y,m,1+((2-d.getDay()+7)%7)); }
function weekOfMonth(d) { return Math.ceil(d.getDate()/7); }
function weekRangeLabel(wk) {
  const now=new Date(), start=(wk-1)*7+1, end=Math.min(wk*7,new Date(now.getFullYear(),now.getMonth()+1,0).getDate());
  return `${now.toLocaleDateString("en-US",{month:"short"})} ${start}–${end}`;
}
function monthKey(s) { if(!s) return null; const d=new Date(s); return `${d.getFullYear()}-${d.getMonth()}`; }
function monthWeekKey(s) { if(!s) return null; const d=new Date(s); return `${d.getFullYear()}-${d.getMonth()}-${weekOfMonth(d)}`; }

function getMonthlyDueLabel(rec) {
  const now=new Date(), y=now.getFullYear(), m=now.getMonth();
  if(rec.recurrence==="monthly-first") { const diff=Math.ceil((new Date(y,m,1)-now)/86400000); return diff>0?`Due in ${diff}d (1st)`:"Due: 1st of month"; }
  if(rec.recurrence==="monthly-first-tuesday") { const due=firstTuesdayOf(y,m),diff=Math.ceil((due-now)/86400000),lbl=due.toLocaleDateString("en-US",{month:"short",day:"numeric"}); return diff>0?`Due in ${diff}d (${lbl})`:diff===0?`Due today! (${lbl})`:`Due: 1st Tue · ${lbl}`; }
  const wm=rec.recurrence.match(/^monthly-week-(\d)$/); if(wm) return `Week ${wm[1]} · ${weekRangeLabel(+wm[1])}`;
  return "";
}

function isRecurringDue(rec) {
  const now=new Date();
  if(rec.recurrence==="daily") return rec.lastCompleted!==todayStr();
  if(rec.recurrence==="monthly-first") { if(monthKey(rec.lastCompleted)===monthKey(now.toDateString())) return false; return now.getDate()>=1; }
  if(rec.recurrence==="monthly-first-tuesday") { if(monthKey(rec.lastCompleted)===monthKey(now.toDateString())) return false; return now>=firstTuesdayOf(now.getFullYear(),now.getMonth()); }
  const wm=rec.recurrence.match(/^monthly-week-(\d)$/);
  if(wm) { const wk=+wm[1],cur=weekOfMonth(now); if(cur!==wk) return false; return monthWeekKey(rec.lastCompleted)!==monthWeekKey(now.toDateString()); }
  return false;
}
function recurrenceLabel(rec) {
  if(rec.recurrence==="daily") return "Daily";
  if(rec.recurrence==="monthly-first") return "Monthly · 1st";
  if(rec.recurrence==="monthly-first-tuesday") return "Monthly · 1st Tue";
  const wm=rec.recurrence.match(/^monthly-week-(\d)$/); if(wm) return `Monthly · Week ${wm[1]}`;
  return "Recurring";
}

// ── Deadline helpers ───────────────────────────────────────────
// Returns { label, color, urgent, overdue, daysLeft } for a task deadline
function deadlineInfo(dueDate) {
  if(!dueDate) return null;
  const now = new Date(); now.setHours(0,0,0,0);
  const due = new Date(dueDate); due.setHours(0,0,0,0);
  const diff = Math.round((due - now) / 86400000);
  if(diff < 0)  return { label:`Overdue by ${Math.abs(diff)}d`, color:"#FF6B6B", urgent:true,  overdue:true,  daysLeft:diff };
  if(diff === 0) return { label:"Due today!",                    color:"#FF6B6B", urgent:true,  overdue:false, daysLeft:0   };
  if(diff === 1) return { label:"Due tomorrow",                  color:"#FFD93D", urgent:true,  overdue:false, daysLeft:1   };
  if(diff <= 3)  return { label:`Due in ${diff} days`,           color:"#FFD93D", urgent:false, overdue:false, daysLeft:diff };
  if(diff <= 7)  return { label:`Due ${due.toLocaleDateString("en-US",{month:"short",day:"numeric"})}`, color:"#5BC4F5", urgent:false, overdue:false, daysLeft:diff };
  return               { label:due.toLocaleDateString("en-US",{month:"short",day:"numeric"}), color:"#555", urgent:false, overdue:false, daysLeft:diff };
}

// Sort tasks: overdue first, then by daysLeft asc, then no-date tasks last
function sortByDeadline(tasks) {
  return [...tasks].sort((a,b)=>{
    const da = a.dueDate ? deadlineInfo(a.dueDate)?.daysLeft ?? 9999 : 9999;
    const db = b.dueDate ? deadlineInfo(b.dueDate)?.daysLeft ?? 9999 : 9999;
    return da - db;
  });
}

// Lilly happiness based on daily streak
function lillyMood(streak) {
  if(streak>=7) return { emoji:"🥰", label:"Overjoyed",  color:"#6BCB77" };
  if(streak>=4) return { emoji:"😸", label:"Happy",      color:"#f7c948" };
  if(streak>=2) return { emoji:"😺", label:"Content",    color:"#FFD93D" };
  if(streak>=1) return { emoji:"😐", label:"Okay",       color:"#FF8FAB" };
  return               { emoji:"😿", label:"Hungry!",    color:"#FF6B6B" };
}

// ── Browser notification helper ────────────────────────────────
async function requestNotifPermission() {
  if(!("Notification" in window)) return false;
  if(Notification.permission==="granted") return true;
  if(Notification.permission==="denied") return false;
  const result = await Notification.requestPermission();
  return result==="granted";
}
function scheduleNotif(title, body, delayMs) {
  if(Notification.permission!=="granted" || delayMs<0) return;
  setTimeout(()=>{ try{ new Notification(title,{body,icon:"⚔️"}); }catch(e){} }, delayMs);
}
function scheduleDailyRecurringNotifs(recurring) {
  recurring.forEach(rec => {
    if(!rec.dueTime || !isRecurringDue(rec)) return;
    const now=new Date(), [h,m]=rec.dueTime.split(":").map(Number), due=new Date(now);
    due.setHours(h,m,0,0);
    const diff=due-now;
    if(diff>0) scheduleNotif("⏰ Life Quest Reminder", `Time to: ${rec.title}`, diff);
    // 30min warning
    if(diff>1800000) scheduleNotif("⏰ Coming up soon", `${rec.title} in 30 minutes`, diff-1800000);
  });
}

// ── AI voice parser ────────────────────────────────────────────
async function parseVoiceToTask(transcript, categories) {
  const catList = Object.entries(categories).map(([k,v])=>`${k} (${v.label})`).join(", ");
  const res=await fetch("https://api.anthropic.com/v1/messages",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({
    model:"claude-sonnet-4-20250514", max_tokens:300,
    system:`Extract task details from spoken sentence. Reply ONLY valid JSON, no markdown.\nCategories: ${catList}\nPriorities: low, medium, high.\nExample: {"title":"Pick up grandma's prescription","category":"care","priority":"high","note":""}`,
    messages:[{role:"user",content:transcript}],
  })});
  const data=await res.json();
  return JSON.parse((data.content?.find(b=>b.type==="text")?.text||"").replace(/```json|```/g,"").trim());
}

// ── Storage ────────────────────────────────────────────────────
const S = {
  async get(k) { try{ const v=localStorage.getItem(k); return v?JSON.parse(v):null; }catch{return null;} },
  async set(k,v) { try{ localStorage.setItem(k,JSON.stringify(v)); }catch{} },
};
const load = {
  tasks:     ()=>S.get("lq-tasks"),
  recurring: ()=>S.get("lq-recurring"),
  xp:        ()=>S.get("lq-xp"),
  shop:      ()=>S.get("lq-shop"),
  cats:      ()=>S.get("lq-cats"),
  recap:     ()=>S.get("lq-recap"),
};
const save = {
  tasks:     v=>S.set("lq-tasks",v),
  recurring: v=>S.set("lq-recurring",v),
  xp:        v=>S.set("lq-xp",v),
  shop:      v=>S.set("lq-shop",v),
  cats:      v=>S.set("lq-cats",v),
  recap:     v=>S.set("lq-recap",v),
};
async function checkSiriQueue() {
  try { const v=localStorage.getItem("lifequest-siri-queue"); if(v){const q=JSON.parse(v);if(q?.length){localStorage.removeItem("lifequest-siri-queue");return q;}} }catch{}
  return [];
}

// ── Export helpers ─────────────────────────────────────────────
function exportJSON(tasks, recurring, xpData) {
  const blob=new Blob([JSON.stringify({tasks,recurring,xpData,exported:new Date().toISOString()},null,2)],{type:"application/json"});
  const a=document.createElement("a"); a.href=URL.createObjectURL(blob); a.download=`life-quest-backup-${new Date().toISOString().slice(0,10)}.json`; a.click();
}
function exportCSV(tasks) {
  const rows=[["Title","Category","Priority","Done","Streak","Source","Note"],...tasks.map(t=>[t.title,t.category,t.priority,t.done,t.streak,t.source||"",(t.note||"").replace(/,/g,";")])];
  const blob=new Blob([rows.map(r=>r.join(",")).join("\n")],{type:"text/csv"});
  const a=document.createElement("a"); a.href=URL.createObjectURL(blob); a.download=`life-quest-tasks-${new Date().toISOString().slice(0,10)}.csv`; a.click();
}

// ══════════════════════════════════════════════════════════════
// ── Components ────────────────────────────────────────────────
// ══════════════════════════════════════════════════════════════

function LevelBadge({ level, xp, nextXp }) {
  const pct=Math.min(100,Math.round((xp/nextXp)*100));
  return (
    <div style={{display:"flex",alignItems:"center",gap:14}}>
      <div style={{width:56,height:56,borderRadius:"50%",background:"linear-gradient(135deg,#f7c948,#e8a020)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:22,fontWeight:900,color:"#1a1a2e",boxShadow:"0 0 0 3px #f7c94840,0 4px 16px #f7c94860",fontFamily:"'Boogaloo',cursive"}}>{level}</div>
      <div>
        <div style={{color:"#f7c948",fontWeight:800,fontSize:13,letterSpacing:1,textTransform:"uppercase",fontFamily:"'Boogaloo',cursive"}}>{LEVEL_TITLES[Math.min(level-1,LEVEL_TITLES.length-1)]}</div>
        <div style={{color:"#aaa",fontSize:11,marginBottom:4}}>{xp} / {nextXp} XP</div>
        <div style={{width:130,height:7,background:"#2a2a4a",borderRadius:99}}>
          <div style={{width:`${pct}%`,height:"100%",borderRadius:99,background:"linear-gradient(90deg,#f7c948,#e8a020)",transition:"width 0.6s ease"}}/>
        </div>
      </div>
    </div>
  );
}

// ── Lilly Happiness Meter ──────────────────────────────────────
function LillyMeter({ recurring }) {
  const lilly = recurring.find(r=>r.id==="rec-lilly");
  if(!lilly) return null;
  const mood = lillyMood(lilly.streak||0);
  const pct = Math.min(100, ((lilly.streak||0)/7)*100);
  return (
    <div style={{background:"#16213e",border:`1px solid ${mood.color}44`,borderRadius:14,padding:"10px 14px",marginBottom:14,display:"flex",alignItems:"center",gap:12}}>
      <div style={{fontSize:28,animation: lilly.streak===0?"wiggle 1s infinite":"none"}}>{mood.emoji}</div>
      <div style={{flex:1}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:5}}>
          <span style={{color:"#eee",fontWeight:700,fontSize:13}}>Lilly is <span style={{color:mood.color}}>{mood.label}</span></span>
          <span style={{fontSize:11,color:"#666"}}>🔥 {lilly.streak||0} day streak</span>
        </div>
        <div style={{height:6,background:"#2a2a4a",borderRadius:99}}>
          <div style={{width:`${pct}%`,height:"100%",borderRadius:99,background:`linear-gradient(90deg,${mood.color},${mood.color}99)`,transition:"width 0.6s ease"}}/>
        </div>
        <div style={{fontSize:11,color:"#555",marginTop:3}}>{lilly.streak>=7?"Max happiness! Keep it up 🌟":lilly.streak===0?"Feed Lilly today to boost her mood!":"7 days in a row = max happiness"}</div>
      </div>
    </div>
  );
}

// ── Recurring Task Card ────────────────────────────────────────
function RecurringCard({ rec, onComplete, onEdit, onDelete, categories }) {
  const cat=(categories||BASE_CATEGORIES)[rec.category]||BASE_CATEGORIES.home;
  const xpVal=XP_VALUES[rec.priority], isDue=isRecurringDue(rec);
  const countdown=rec.dueTime?getCountdown(rec.dueTime):null;
  const isUrgent=countdown&&((countdown.includes("m")&&!countdown.includes("h"))||countdown==="now!");
  const isMonthlyType=rec.recurrence!=="daily";
  const monthlyLabel=isMonthlyType?getMonthlyDueLabel(rec):null;
  const [pop,setPop]=useState(false);
  const handleComplete=()=>{ if(!isDue)return; setPop(true); setTimeout(()=>{setPop(false);onComplete(rec.id);},350); };
  return (
    <div style={{background:isDue?"#16213e":"#111827",border:`1.5px solid ${isDue?(isUrgent?"#B98EFF":cat.color+"77"):"#1e293b"}`,borderRadius:16,padding:"14px 16px",display:"flex",alignItems:"center",gap:12,opacity:isDue?1:0.5,transform:pop?"scale(0.96)":"scale(1)",transition:"all 0.3s ease",position:"relative",overflow:"hidden",boxShadow:isUrgent&&isDue?`0 0 18px ${cat.color}33`:"none"}}>
      {isDue&&<div style={{position:"absolute",top:0,left:0,width:4,height:"100%",background:isUrgent?"#B98EFF":cat.color,borderRadius:"4px 0 0 4px"}}/>}
      <div style={{width:28,height:28,borderRadius:"50%",border:`2px solid ${isDue?cat.color:"#333"}`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:13,color:isDue?cat.color:"#444",flexShrink:0}}>🔁</div>
      <div style={{flex:1,minWidth:0}}>
        <div style={{fontWeight:700,color:isDue?"#eee":"#555",fontSize:14,fontFamily:"'Nunito',sans-serif"}}>{rec.title}</div>
        <div style={{display:"flex",alignItems:"center",gap:8,marginTop:4,flexWrap:"wrap"}}>
          <span style={{fontSize:12,color:cat.color,background:cat.color+"22",padding:"2px 8px",borderRadius:99,fontWeight:700}}>{cat.emoji} {cat.label}</span>
          <span style={{fontSize:11,color:"#555"}}>{recurrenceLabel(rec)}</span>
          {rec.dueTime&&<span style={{fontSize:11,color:isUrgent&&isDue?"#B98EFF":"#666",fontWeight:isUrgent?700:400}}>⏰ {formatDueTime(rec.dueTime)}{isDue&&countdown?` · ${countdown}`:""}</span>}
          {monthlyLabel&&isDue&&<span style={{fontSize:11,color:"#6BCB77",fontWeight:600}}>📅 {monthlyLabel}</span>}
          {!isDue&&monthlyLabel&&<span style={{fontSize:11,color:"#4a5568"}}>✓ Done this month</span>}
          {(rec.streak||0)>0&&<span style={{fontSize:11,color:"#ff9500"}}>🔥 {rec.streak}{rec.recurrence==="daily"?"d":"mo"}</span>}
        </div>
      </div>
      <div style={{textAlign:"right",flexShrink:0,display:"flex",flexDirection:"column",alignItems:"flex-end",gap:6}}>
        <div style={{color:"#f7c948",fontWeight:900,fontSize:13,fontFamily:"'Boogaloo',cursive"}}>+{xpVal} XP</div>
        {isDue?<button onClick={handleComplete} style={{padding:"5px 12px",borderRadius:99,border:"none",background:`linear-gradient(135deg,${cat.color},${cat.color}bb)`,color:"#1a1a2e",fontSize:12,fontWeight:800,cursor:"pointer",fontFamily:"'Boogaloo',cursive"}}>Done ✓</button>
              :<span style={{fontSize:11,color:"#4a5568",fontWeight:700}}>✓ {rec.recurrence==="daily"?"Done today":"Done this month"}</span>}
      </div>
      {/* Edit & delete */}
      <div style={{display:"flex",flexDirection:"column",gap:4,flexShrink:0}}>
        <button onClick={()=>onEdit(rec)} title="Edit recurring task"
          style={{background:"transparent",border:"none",color:"#555",cursor:"pointer",fontSize:14,padding:"0 2px",lineHeight:1}}
          onMouseOver={e=>e.target.style.color="#f7c948"} onMouseOut={e=>e.target.style.color="#555"}>✏️</button>
        <button onClick={()=>onDelete(rec.id)} title="Delete recurring task"
          style={{background:"transparent",border:"none",color:"#444",cursor:"pointer",fontSize:14,padding:"0 2px",lineHeight:1}}
          onMouseOver={e=>e.target.style.color="#ff4444"} onMouseOut={e=>e.target.style.color="#444"}>✕</button>
      </div>
    </div>
  );
}

// ── Task Card ──────────────────────────────────────────────────
function TaskCard({ task, onComplete, onDelete, onEdit, categories }) {
  const cat=(categories||BASE_CATEGORIES)[task.category]||BASE_CATEGORIES.home;
  const xpVal=XP_VALUES[task.priority];
  const [pop,setPop]=useState(false);
  const [showNote,setShowNote]=useState(false);
  const dl = task.dueDate ? deadlineInfo(task.dueDate) : null;
  const handleComplete=()=>{setPop(true);setTimeout(()=>{setPop(false);onComplete(task.id);},350);};
  const sourceIcon=task.source==="siri"?"🍎":task.source==="voice"?"🎤":null;
  return (
    <div style={{background:task.done?"#1a1a2e":dl?.overdue?"#1f0f0f":"#16213e",border:`1.5px solid ${task.done?"#2a2a4a":dl?.overdue?"#FF6B6B66":dl?.urgent?"#FFD93D44":cat.color+"55"}`,borderRadius:16,padding:"14px 16px",opacity:task.done?0.45:1,transition:"all 0.3s ease",transform:pop?"scale(0.96)":"scale(1)",position:"relative",overflow:"hidden"}}>
      {!task.done&&<div style={{position:"absolute",top:0,left:0,width:4,height:"100%",background:dl?.overdue?"#FF6B6B":dl?.urgent?"#FFD93D":cat.color,borderRadius:"4px 0 0 4px"}}/>}
      <div style={{display:"flex",alignItems:"center",gap:12}}>
        <button onClick={handleComplete} disabled={task.done} style={{width:28,height:28,borderRadius:"50%",border:`2px solid ${task.done?"#444":cat.color}`,background:task.done?"#2a2a4a":"transparent",cursor:task.done?"default":"pointer",display:"flex",alignItems:"center",justifyContent:"center",fontSize:14,color:cat.color,flexShrink:0}}>{task.done?"✓":""}</button>
        <div style={{flex:1,minWidth:0}}>
          <div style={{fontWeight:700,color:task.done?"#666":"#eee",fontSize:14,textDecoration:task.done?"line-through":"none",fontFamily:"'Nunito',sans-serif"}}>{task.title}</div>
          <div style={{display:"flex",alignItems:"center",gap:8,marginTop:4,flexWrap:"wrap"}}>
            <span style={{fontSize:12,color:cat.color,background:cat.color+"22",padding:"2px 8px",borderRadius:99,fontWeight:700}}>{cat.emoji} {cat.label}</span>
            {dl&&!task.done&&(
              <span style={{fontSize:12,color:dl.color,background:dl.color+"22",padding:"2px 8px",borderRadius:99,fontWeight:700}}>
                {dl.overdue?"🚨":"📅"} {dl.label}
              </span>
            )}
            {(task.streak||0)>0&&<span style={{fontSize:12,color:"#ff9500"}}>🔥 {task.streak}d</span>}
            {sourceIcon&&<span style={{fontSize:11,color:"#666"}}>{sourceIcon}</span>}
            {task.note&&<button onClick={()=>setShowNote(p=>!p)} style={{fontSize:11,color:"#5BC4F5",background:"transparent",border:"none",cursor:"pointer",padding:0}}>📝 note</button>}
          </div>
          {showNote&&task.note&&<div style={{marginTop:8,fontSize:12,color:"#aaa",background:"#0f0f23",borderRadius:8,padding:"6px 10px",borderLeft:`2px solid ${cat.color}`}}>{task.note}</div>}
        </div>
        <div style={{textAlign:"right",flexShrink:0}}>
          <div style={{color:"#f7c948",fontWeight:900,fontSize:13,fontFamily:"'Boogaloo',cursive"}}>+{xpVal} XP</div>
          <div style={{fontSize:10,color:"#555",textTransform:"uppercase",letterSpacing:0.5}}>{task.priority}</div>
        </div>
        {/* Edit & delete buttons */}
        <div style={{display:"flex",flexDirection:"column",gap:4,flexShrink:0}}>
          <button onClick={()=>onEdit(task)} title="Edit task"
            style={{background:"transparent",border:"none",color:"#555",cursor:"pointer",fontSize:14,padding:"0 2px",lineHeight:1}}
            onMouseOver={e=>e.target.style.color="#f7c948"} onMouseOut={e=>e.target.style.color="#555"}>✏️</button>
          <button onClick={()=>onDelete(task.id)} title="Delete task"
            style={{background:"transparent",border:"none",color:"#444",cursor:"pointer",fontSize:14,padding:"0 2px",lineHeight:1}}
            onMouseOver={e=>e.target.style.color="#ff4444"} onMouseOut={e=>e.target.style.color="#444"}>✕</button>
        </div>
      </div>
    </div>
  );
}

// ── Edit Task Modal ────────────────────────────────────────────
function EditTaskModal({ task, onSave, onClose, categories }) {
  const [title,setTitle]   = useState(task.title);
  const [category,setCategory] = useState(task.category);
  const [priority,setPriority] = useState(task.priority);
  const [note,setNote]     = useState(task.note||"");
  const [dueDate,setDueDate]   = useState(task.dueDate||"");
  const dl = dueDate ? deadlineInfo(dueDate) : null;

  const submit = () => {
    if(!title.trim()) return;
    onSave({ ...task, title:title.trim(), category, priority, note, dueDate:dueDate||null });
    onClose();
  };

  return (
    <div style={{position:"fixed",inset:0,background:"#000000cc",display:"flex",alignItems:"center",justifyContent:"center",zIndex:200,padding:16,overflowY:"auto"}}>
      <div style={{background:"#16213e",border:"1.5px solid #2a2a5a",borderRadius:24,padding:28,width:"100%",maxWidth:430,margin:"auto"}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:20}}>
          <h3 style={{color:"#f7c948",fontFamily:"'Boogaloo',cursive",fontSize:22,margin:0}}>✏️ Edit Quest</h3>
          <button onClick={onClose} style={{background:"transparent",border:"none",color:"#555",fontSize:20,cursor:"pointer"}}>✕</button>
        </div>

        {/* Title */}
        <div style={{marginBottom:14}}>
          <div style={{color:"#888",fontSize:11,marginBottom:8,textTransform:"uppercase",letterSpacing:1}}>Task</div>
          <input value={title} onChange={e=>setTitle(e.target.value)} onKeyDown={e=>e.key==="Enter"&&submit()}
            style={{width:"100%",padding:"12px 14px",borderRadius:12,border:"1.5px solid #2a2a5a",background:"#0f0f23",color:"#eee",fontSize:15,fontFamily:"'Nunito',sans-serif",outline:"none",boxSizing:"border-box"}}/>
        </div>

        {/* Deadline */}
        <div style={{marginBottom:14}}>
          <div style={{color:"#888",fontSize:11,marginBottom:8,textTransform:"uppercase",letterSpacing:1}}>Deadline <span style={{color:"#444",fontWeight:400,textTransform:"none",letterSpacing:0}}>(optional)</span></div>
          <div style={{display:"flex",alignItems:"center",gap:10}}>
            <input type="date" value={dueDate} onChange={e=>setDueDate(e.target.value)}
              style={{flex:1,padding:"9px 12px",borderRadius:12,border:`1.5px solid ${dl?dl.color+"88":"#2a2a5a"}`,background:"#0f0f23",color:"#eee",fontSize:14,outline:"none",fontFamily:"'Nunito',sans-serif"}}/>
            {dueDate&&<button onClick={()=>setDueDate("")} style={{background:"transparent",border:"none",color:"#555",cursor:"pointer",fontSize:18}}>✕</button>}
          </div>
          {dl&&<div style={{fontSize:12,color:dl.color,marginTop:6,fontWeight:700}}>📅 {dl.label}</div>}
        </div>

        {/* Note */}
        <div style={{marginBottom:14}}>
          <div style={{color:"#888",fontSize:11,marginBottom:8,textTransform:"uppercase",letterSpacing:1}}>Note</div>
          <textarea value={note} onChange={e=>setNote(e.target.value)} rows={2}
            placeholder="Phone numbers, details, reminders…"
            style={{width:"100%",padding:"10px 14px",borderRadius:12,border:"1.5px solid #2a2a5a",background:"#0f0f23",color:"#aaa",fontSize:13,fontFamily:"'Nunito',sans-serif",outline:"none",resize:"vertical",boxSizing:"border-box"}}/>
        </div>

        {/* Category */}
        <div style={{marginBottom:14}}>
          <div style={{color:"#888",fontSize:11,marginBottom:8,textTransform:"uppercase",letterSpacing:1}}>Category</div>
          <div style={{display:"flex",gap:8,flexWrap:"wrap"}}>
            {Object.entries(categories).map(([key,cat])=>(
              <button key={key} onClick={()=>setCategory(key)} style={{padding:"6px 14px",borderRadius:99,border:`1.5px solid ${category===key?cat.color:"#2a2a5a"}`,background:category===key?cat.color+"33":"transparent",color:category===key?cat.color:"#888",cursor:"pointer",fontSize:13,fontWeight:700}}>{cat.emoji} {cat.label}</button>
            ))}
          </div>
        </div>

        {/* Priority */}
        <div style={{marginBottom:24}}>
          <div style={{color:"#888",fontSize:11,marginBottom:8,textTransform:"uppercase",letterSpacing:1}}>Priority</div>
          <div style={{display:"flex",gap:8}}>
            {Object.entries(XP_VALUES).map(([p,xp])=>(
              <button key={p} onClick={()=>setPriority(p)} style={{flex:1,padding:"8px",borderRadius:12,border:`1.5px solid ${priority===p?"#f7c948":"#2a2a5a"}`,background:priority===p?"#f7c94822":"transparent",color:priority===p?"#f7c948":"#888",cursor:"pointer",fontSize:13,fontWeight:700}}>{p}<br/><span style={{fontSize:11}}>+{xp} XP</span></button>
            ))}
          </div>
        </div>

        <div style={{display:"flex",gap:10}}>
          <button onClick={onClose} style={{flex:1,padding:12,borderRadius:12,border:"1.5px solid #2a2a5a",background:"transparent",color:"#888",cursor:"pointer",fontSize:15}}>Cancel</button>
          <button onClick={submit} disabled={!title.trim()} style={{flex:2,padding:12,borderRadius:12,border:"none",background:title.trim()?"linear-gradient(135deg,#f7c948,#e8a020)":"#2a2a4a",color:title.trim()?"#1a1a2e":"#555",cursor:title.trim()?"pointer":"default",fontSize:15,fontWeight:900,fontFamily:"'Boogaloo',cursive"}}>Save Changes ✓</button>
        </div>
      </div>
    </div>
  );
}

// ── Edit Recurring Task Modal ──────────────────────────────────
function EditRecurringModal({ rec, onSave, onClose, categories }) {
  const [title,setTitle]         = useState(rec.title);
  const [category,setCategory]   = useState(rec.category);
  const [priority,setPriority]   = useState(rec.priority);
  const [recurrence,setRecurrence] = useState(rec.recurrence);
  const [dueTime,setDueTime]     = useState(rec.dueTime||"18:30");

  const submit = () => {
    if(!title.trim()) return;
    onSave({ ...rec, title:title.trim(), category, priority, recurrence, dueTime: recurrence==="daily" ? dueTime : null });
    onClose();
  };

  return (
    <div style={{position:"fixed",inset:0,background:"#000000cc",display:"flex",alignItems:"center",justifyContent:"center",zIndex:200,padding:16,overflowY:"auto"}}>
      <div style={{background:"#16213e",border:"1.5px solid #2a2a5a",borderRadius:24,padding:28,width:"100%",maxWidth:430,margin:"auto"}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:20}}>
          <h3 style={{color:"#B98EFF",fontFamily:"'Boogaloo',cursive",fontSize:22,margin:0}}>✏️ Edit Recurring Quest</h3>
          <button onClick={onClose} style={{background:"transparent",border:"none",color:"#555",fontSize:20,cursor:"pointer"}}>✕</button>
        </div>

        {/* Title */}
        <div style={{marginBottom:14}}>
          <div style={{color:"#888",fontSize:11,marginBottom:8,textTransform:"uppercase",letterSpacing:1}}>Task name</div>
          <input value={title} onChange={e=>setTitle(e.target.value)} onKeyDown={e=>e.key==="Enter"&&submit()}
            style={{width:"100%",padding:"12px 14px",borderRadius:12,border:"1.5px solid #2a2a5a",background:"#0f0f23",color:"#eee",fontSize:15,fontFamily:"'Nunito',sans-serif",outline:"none",boxSizing:"border-box"}}/>
        </div>

        {/* Category */}
        <div style={{marginBottom:14}}>
          <div style={{color:"#888",fontSize:11,marginBottom:8,textTransform:"uppercase",letterSpacing:1}}>Category</div>
          <div style={{display:"flex",gap:8,flexWrap:"wrap"}}>
            {Object.entries(categories).map(([key,cat])=>(
              <button key={key} onClick={()=>setCategory(key)} style={{padding:"6px 14px",borderRadius:99,border:`1.5px solid ${category===key?cat.color:"#2a2a5a"}`,background:category===key?cat.color+"33":"transparent",color:category===key?cat.color:"#888",cursor:"pointer",fontSize:13,fontWeight:700}}>{cat.emoji} {cat.label}</button>
            ))}
          </div>
        </div>

        {/* Priority */}
        <div style={{marginBottom:14}}>
          <div style={{color:"#888",fontSize:11,marginBottom:8,textTransform:"uppercase",letterSpacing:1}}>Priority</div>
          <div style={{display:"flex",gap:8}}>
            {Object.entries(XP_VALUES).map(([p,xp])=>(
              <button key={p} onClick={()=>setPriority(p)} style={{flex:1,padding:"8px",borderRadius:12,border:`1.5px solid ${priority===p?"#f7c948":"#2a2a5a"}`,background:priority===p?"#f7c94822":"transparent",color:priority===p?"#f7c948":"#888",cursor:"pointer",fontSize:13,fontWeight:700}}>{p}<br/><span style={{fontSize:11}}>+{xp} XP</span></button>
            ))}
          </div>
        </div>

        {/* Recurrence */}
        <div style={{marginBottom:14}}>
          <div style={{color:"#888",fontSize:11,marginBottom:8,textTransform:"uppercase",letterSpacing:1}}>Repeat schedule</div>
          <div style={{display:"flex",gap:6,flexWrap:"wrap",marginBottom:10}}>
            {[["daily","Daily"],["monthly-first","Monthly 1st"],["monthly-first-tuesday","Monthly 1st Tue"],["monthly-week-1","Wk 1"],["monthly-week-2","Wk 2"],["monthly-week-3","Wk 3"],["monthly-week-4","Wk 4"]].map(([r,l])=>(
              <button key={r} onClick={()=>setRecurrence(r)} style={{padding:"5px 12px",borderRadius:99,fontSize:12,fontWeight:700,cursor:"pointer",border:`1.5px solid ${recurrence===r?"#B98EFF":"#2a2a5a"}`,background:recurrence===r?"#B98EFF22":"transparent",color:recurrence===r?"#B98EFF":"#666"}}>{l}</button>
            ))}
          </div>
        </div>

        {/* Due time — only for daily */}
        {recurrence==="daily"&&(
          <div style={{marginBottom:20}}>
            <div style={{color:"#888",fontSize:11,marginBottom:8,textTransform:"uppercase",letterSpacing:1}}>Due time</div>
            <input type="time" value={dueTime} onChange={e=>setDueTime(e.target.value)}
              style={{background:"#0f0f23",border:"1.5px solid #B98EFF44",borderRadius:10,color:"#eee",padding:"9px 12px",fontSize:14,outline:"none",fontFamily:"'Nunito',sans-serif"}}/>
          </div>
        )}

        {/* Warning about streak */}
        <div style={{background:"#0f0f23",border:"1px solid #f7c94830",borderRadius:12,padding:"10px 14px",marginBottom:20}}>
          <div style={{fontSize:12,color:"#888"}}>💡 Editing won't affect your current streak or completion history — only future behavior changes.</div>
        </div>

        <div style={{display:"flex",gap:10}}>
          <button onClick={onClose} style={{flex:1,padding:12,borderRadius:12,border:"1.5px solid #2a2a5a",background:"transparent",color:"#888",cursor:"pointer",fontSize:15}}>Cancel</button>
          <button onClick={submit} disabled={!title.trim()} style={{flex:2,padding:12,borderRadius:12,border:"none",background:title.trim()?"linear-gradient(135deg,#B98EFF,#9b6fd4)":"#2a2a4a",color:title.trim()?"#1a1a2e":"#555",cursor:title.trim()?"pointer":"default",fontSize:15,fontWeight:900,fontFamily:"'Boogaloo',cursive"}}>Save Changes ✓</button>
        </div>
      </div>
    </div>
  );
}

// ── Mic Button ─────────────────────────────────────────────────
function MicButton({ onTranscript, disabled }) {
  const [listening,setListening]=useState(false);
  const ref=useRef(null);
  const toggle=()=>{
    if(!("webkitSpeechRecognition"in window)&&!("SpeechRecognition"in window)){alert("Voice input requires Chrome or Edge.");return;}
    if(listening){ref.current?.stop();setListening(false);return;}
    const SR=window.SpeechRecognition||window.webkitSpeechRecognition, r=new SR();
    r.lang="en-US";r.interimResults=false;r.maxAlternatives=1;
    r.onresult=e=>onTranscript(e.results[0][0].transcript);
    r.onerror=()=>setListening(false);r.onend=()=>setListening(false);
    ref.current=r;r.start();setListening(true);
  };
  return <button onClick={toggle} disabled={disabled} title={listening?"Stop":"Speak your task"} style={{width:48,height:48,borderRadius:"50%",flexShrink:0,border:`2px solid ${listening?"#FF6B6B":"#f7c948"}`,background:listening?"#FF6B6B22":"#f7c94822",color:listening?"#FF6B6B":"#f7c948",cursor:disabled?"default":"pointer",fontSize:22,display:"flex",alignItems:"center",justifyContent:"center",animation:listening?"pulse 1s infinite":"none",transition:"all 0.2s",opacity:disabled?0.5:1}}>{listening?"⏹":"🎤"}</button>;
}

// ── Add Task Modal (with notes, custom cats, recurring week options) ──
function AddTaskModal({ onAdd, onClose, categories }) {
  const [title,setTitle]=useState(""),  [category,setCategory]=useState("home");
  const [priority,setPriority]=useState("medium"), [note,setNote]=useState("");
  const [dueDate,setDueDate]=useState("");
  const [isRec,setIsRec]=useState(false), [recurrence,setRecurrence]=useState("daily"), [dueTime,setDueTime]=useState("18:30");
  const [voiceStatus,setVoiceStatus]=useState(null), [transcript,setTranscript]=useState("");

  const handleTranscript=async(text)=>{
    setTranscript(text);setVoiceStatus("parsing");
    try{ const p=await parseVoiceToTask(text,categories); if(p.title)setTitle(p.title); if(p.category&&categories[p.category])setCategory(p.category); if(p.priority&&XP_VALUES[p.priority]!==undefined)setPriority(p.priority); if(p.note)setNote(p.note); setVoiceStatus("done"); }
    catch{ setVoiceStatus("error"); }
  };
  const submit=()=>{ if(!title.trim())return; onAdd({title:title.trim(),category,priority,note,dueDate:dueDate||null,isRecurring:isRec,recurrence,dueTime,source:transcript?"voice":"manual"}); onClose(); };
  const si={parsing:{color:"#f7c948",msg:"🤖 AI reading your voice…"},done:{color:"#6BCB77",msg:"✅ Task extracted!"},error:{color:"#FF6B6B",msg:"❌ Couldn't parse. Try again."}};
  const dl = dueDate ? deadlineInfo(dueDate) : null;

  return (
    <div style={{position:"fixed",inset:0,background:"#000000cc",display:"flex",alignItems:"center",justifyContent:"center",zIndex:100,padding:16,overflowY:"auto"}}>
      <div style={{background:"#16213e",border:"1.5px solid #2a2a5a",borderRadius:24,padding:28,width:"100%",maxWidth:430,margin:"auto"}}>
        <h3 style={{color:"#f7c948",fontFamily:"'Boogaloo',cursive",fontSize:22,margin:"0 0 6px"}}>✨ New Quest</h3>
        <p style={{color:"#666",fontSize:12,margin:"0 0 16px"}}>Type or tap 🎤 to speak — AI will figure it out.</p>
        {voiceStatus&&<div style={{background:si[voiceStatus].color+"18",border:`1px solid ${si[voiceStatus].color}44`,borderRadius:10,padding:"9px 13px",marginBottom:14,color:si[voiceStatus].color,fontSize:13,fontWeight:700}}>{si[voiceStatus].msg}{transcript&&voiceStatus!=="parsing"&&<div style={{color:"#777",fontWeight:400,fontSize:12,marginTop:4,fontStyle:"italic"}}>"{transcript}"</div>}</div>}
        <div style={{display:"flex",gap:10,marginBottom:12,alignItems:"center"}}>
          <input autoFocus placeholder="What needs doing?" value={title} onChange={e=>setTitle(e.target.value)} onKeyDown={e=>e.key==="Enter"&&submit()} style={{flex:1,padding:"12px 14px",borderRadius:12,border:"1.5px solid #2a2a5a",background:"#0f0f23",color:"#eee",fontSize:15,fontFamily:"'Nunito',sans-serif",outline:"none"}}/>
          <MicButton onTranscript={handleTranscript} disabled={voiceStatus==="parsing"}/>
        </div>
        {/* Due date */}
        <div style={{marginBottom:14}}>
          <div style={{color:"#888",fontSize:11,marginBottom:8,textTransform:"uppercase",letterSpacing:1}}>Deadline <span style={{color:"#444",fontWeight:400,textTransform:"none",letterSpacing:0}}>(optional)</span></div>
          <div style={{display:"flex",alignItems:"center",gap:10}}>
            <input type="date" value={dueDate} onChange={e=>setDueDate(e.target.value)}
              min={new Date().toISOString().slice(0,10)}
              style={{flex:1,padding:"9px 12px",borderRadius:12,border:`1.5px solid ${dl?dl.color+"88":"#2a2a5a"}`,background:"#0f0f23",color:"#eee",fontSize:14,outline:"none",fontFamily:"'Nunito',sans-serif"}}/>
            {dueDate&&<button onClick={()=>setDueDate("")} style={{background:"transparent",border:"none",color:"#555",cursor:"pointer",fontSize:18}}>✕</button>}
          </div>
          {dl&&<div style={{fontSize:12,color:dl.color,marginTop:6,fontWeight:700}}>📅 {dl.label}</div>}
        </div>
        {/* Note field */}
        <textarea placeholder="📝 Add a note (optional) — phone numbers, details…" value={note} onChange={e=>setNote(e.target.value)} rows={2} style={{width:"100%",padding:"10px 14px",borderRadius:12,border:"1.5px solid #2a2a5a",background:"#0f0f23",color:"#aaa",fontSize:13,fontFamily:"'Nunito',sans-serif",outline:"none",resize:"vertical",boxSizing:"border-box",marginBottom:14}}/>
        {/* Category */}
        <div style={{marginBottom:14}}>
          <div style={{color:"#888",fontSize:11,marginBottom:8,textTransform:"uppercase",letterSpacing:1}}>Category</div>
          <div style={{display:"flex",gap:8,flexWrap:"wrap"}}>
            {Object.entries(categories).map(([key,cat])=>(
              <button key={key} onClick={()=>setCategory(key)} style={{padding:"6px 14px",borderRadius:99,border:`1.5px solid ${category===key?cat.color:"#2a2a5a"}`,background:category===key?cat.color+"33":"transparent",color:category===key?cat.color:"#888",cursor:"pointer",fontSize:13,fontWeight:700}}>{cat.emoji} {cat.label}</button>
            ))}
          </div>
        </div>
        {/* Priority */}
        <div style={{marginBottom:14}}>
          <div style={{color:"#888",fontSize:11,marginBottom:8,textTransform:"uppercase",letterSpacing:1}}>Priority</div>
          <div style={{display:"flex",gap:8}}>
            {Object.entries(XP_VALUES).map(([p,xp])=>(
              <button key={p} onClick={()=>setPriority(p)} style={{flex:1,padding:"8px",borderRadius:12,border:`1.5px solid ${priority===p?"#f7c948":"#2a2a5a"}`,background:priority===p?"#f7c94822":"transparent",color:priority===p?"#f7c948":"#888",cursor:"pointer",fontSize:13,fontWeight:700}}>{p}<br/><span style={{fontSize:11}}>+{xp} XP</span></button>
            ))}
          </div>
        </div>
        {/* Recurring */}
        <div style={{marginBottom:20}}>
          <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:isRec?12:0}}>
            <button onClick={()=>setIsRec(p=>!p)} style={{width:40,height:22,borderRadius:99,border:"none",cursor:"pointer",background:isRec?"#B98EFF":"#2a2a4a",position:"relative",transition:"background 0.2s"}}>
              <div style={{width:16,height:16,borderRadius:"50%",background:"#fff",position:"absolute",top:3,left:isRec?21:3,transition:"left 0.2s"}}/>
            </button>
            <span style={{color:isRec?"#B98EFF":"#888",fontSize:13,fontWeight:700}}>🔁 Recurring task</span>
          </div>
          {isRec&&(
            <div style={{background:"#0f0f23",border:"1px solid #B98EFF44",borderRadius:12,padding:"12px 14px"}}>
              <div style={{color:"#888",fontSize:11,marginBottom:8,textTransform:"uppercase",letterSpacing:1}}>Repeat</div>
              <div style={{display:"flex",gap:6,flexWrap:"wrap",marginBottom:10}}>
                {[["daily","Daily"],["monthly-first","Monthly 1st"],["monthly-first-tuesday","Monthly 1st Tue"],["monthly-week-1","Wk 1"],["monthly-week-2","Wk 2"],["monthly-week-3","Wk 3"],["monthly-week-4","Wk 4"]].map(([r,l])=>(
                  <button key={r} onClick={()=>setRecurrence(r)} style={{padding:"5px 12px",borderRadius:99,fontSize:12,fontWeight:700,cursor:"pointer",border:`1.5px solid ${recurrence===r?"#B98EFF":"#2a2a5a"}`,background:recurrence===r?"#B98EFF22":"transparent",color:recurrence===r?"#B98EFF":"#666"}}>{l}</button>
                ))}
              </div>
              {recurrence==="daily"&&<div><div style={{color:"#888",fontSize:11,marginBottom:6}}>Due time</div><input type="time" value={dueTime} onChange={e=>setDueTime(e.target.value)} style={{background:"#16213e",border:"1.5px solid #B98EFF44",borderRadius:8,color:"#eee",padding:"6px 10px",fontSize:14,outline:"none"}}/></div>}
            </div>
          )}
        </div>
        <div style={{display:"flex",gap:10}}>
          <button onClick={onClose} style={{flex:1,padding:12,borderRadius:12,border:"1.5px solid #2a2a5a",background:"transparent",color:"#888",cursor:"pointer",fontSize:15}}>Cancel</button>
          <button onClick={submit} disabled={!title.trim()} style={{flex:2,padding:12,borderRadius:12,border:"none",background:title.trim()?"linear-gradient(135deg,#f7c948,#e8a020)":"#2a2a4a",color:title.trim()?"#1a1a2e":"#555",cursor:title.trim()?"pointer":"default",fontSize:15,fontWeight:900,fontFamily:"'Boogaloo',cursive"}}>Add Quest ⚡</button>
        </div>
      </div>
    </div>
  );
}

// ── Custom Categories Modal ────────────────────────────────────
function CategoriesModal({ categories, onSave, onClose }) {
  const [cats,setCats]=useState({...categories});
  const [newLabel,setNewLabel]=useState(""), [newEmoji,setNewEmoji]=useState("🎯"), [newColor,setNewColor]=useState(CAT_COLORS[0]);
  const addCat=()=>{
    if(!newLabel.trim())return;
    const key=newLabel.trim().toLowerCase().replace(/\s+/g,"-").replace(/[^a-z0-9-]/g,"");
    setCats(p=>({...p,[key]:{label:newLabel.trim(),emoji:newEmoji,color:newColor,builtIn:false}}));
    setNewLabel(""); setNewEmoji("🎯");
  };
  const removeCat=(key)=>{ if(cats[key]?.builtIn)return; setCats(p=>{const n={...p};delete n[key];return n;}); };
  return (
    <div style={{position:"fixed",inset:0,background:"#000000cc",display:"flex",alignItems:"center",justifyContent:"center",zIndex:150,padding:16}}>
      <div style={{background:"#16213e",border:"1.5px solid #2a2a5a",borderRadius:24,padding:28,width:"100%",maxWidth:420,maxHeight:"85vh",display:"flex",flexDirection:"column"}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:20}}>
          <div style={{fontFamily:"'Boogaloo',cursive",fontSize:22,color:"#f7c948"}}>🏷️ Categories</div>
          <button onClick={onClose} style={{background:"transparent",border:"none",color:"#555",fontSize:20,cursor:"pointer"}}>✕</button>
        </div>
        <div style={{overflowY:"auto",flex:1}}>
          {Object.entries(cats).map(([key,cat])=>(
            <div key={key} style={{display:"flex",alignItems:"center",gap:10,padding:"10px 0",borderBottom:"1px solid #2a2a4a"}}>
              <span style={{fontSize:22}}>{cat.emoji}</span>
              <div style={{width:12,height:12,borderRadius:"50%",background:cat.color,flexShrink:0}}/>
              <span style={{flex:1,color:"#eee",fontSize:14,fontWeight:700}}>{cat.label}</span>
              {!cat.builtIn&&<button onClick={()=>removeCat(key)} style={{background:"transparent",border:"none",color:"#444",cursor:"pointer",fontSize:14}} onMouseOver={e=>e.target.style.color="#ff4444"} onMouseOut={e=>e.target.style.color="#444"}>✕</button>}
              {cat.builtIn&&<span style={{fontSize:11,color:"#444"}}>built-in</span>}
            </div>
          ))}
          <div style={{marginTop:16,background:"#0f0f23",borderRadius:14,padding:14}}>
            <div style={{color:"#888",fontSize:11,marginBottom:10,textTransform:"uppercase",letterSpacing:1}}>Add new category</div>
            <div style={{display:"flex",gap:8,marginBottom:10}}>
              <input placeholder="Name (e.g. Work)" value={newLabel} onChange={e=>setNewLabel(e.target.value)} onKeyDown={e=>e.key==="Enter"&&addCat()} style={{flex:1,padding:"8px 12px",borderRadius:10,border:"1.5px solid #2a2a5a",background:"#16213e",color:"#eee",fontSize:14,outline:"none"}}/>
              <input placeholder="😊" value={newEmoji} onChange={e=>setNewEmoji(e.target.value)} style={{width:52,padding:"8px",borderRadius:10,border:"1.5px solid #2a2a5a",background:"#16213e",color:"#eee",fontSize:20,outline:"none",textAlign:"center"}}/>
            </div>
            <div style={{display:"flex",gap:6,flexWrap:"wrap",marginBottom:10}}>
              {CAT_COLORS.map(c=><button key={c} onClick={()=>setNewColor(c)} style={{width:24,height:24,borderRadius:"50%",background:c,border:newColor===c?"3px solid #fff":"2px solid transparent",cursor:"pointer"}}/>)}
            </div>
            <button onClick={addCat} disabled={!newLabel.trim()} style={{width:"100%",padding:"9px",borderRadius:10,border:"none",background:newLabel.trim()?"linear-gradient(135deg,#f7c948,#e8a020)":"#2a2a4a",color:newLabel.trim()?"#1a1a2e":"#555",fontWeight:900,cursor:newLabel.trim()?"pointer":"default",fontFamily:"'Boogaloo',cursive",fontSize:14}}>+ Add Category</button>
          </div>
        </div>
        <button onClick={()=>onSave(cats)} style={{marginTop:16,padding:12,borderRadius:12,border:"none",background:"linear-gradient(135deg,#f7c948,#e8a020)",color:"#1a1a2e",fontWeight:900,cursor:"pointer",fontFamily:"'Boogaloo',cursive",fontSize:15}}>Save Changes ✓</button>
      </div>
    </div>
  );
}

// ── Shop Modal ─────────────────────────────────────────────────
function ShopModal({ xp, shopState, onBuy, onClose }) {
  const [tab,setTab]=useState("treat"), [confirm,setConfirm]=useState(null);
  const allItems=[...BASE_SHOP_ITEMS,...(shopState.customRewards||[])];
  const items=allItems.filter(i=>i.type===tab);
  const [newTitle,setNewTitle]=useState(""), [newEmoji,setNewEmoji]=useState("🎁"), [newCost,setNewCost]=useState(100);
  const handleBuy=(item)=>{ if(xp<item.cost)return; if(confirm?.id===item.id){onBuy(item);setConfirm(null);}else setConfirm(item); };
  const addCustomReward=()=>{
    if(!newTitle.trim())return;
    onBuy({id:"custom-"+Date.now(),type:"treat",emoji:newEmoji,title:newTitle.trim(),desc:"Your personal reward — you earned it!",cost:newCost,color:"#f7c948",isCustomDef:true});
    setNewTitle("");setNewEmoji("🎁");setNewCost(100);
  };
  const owned=(id)=>(shopState.owned||{})[id]||0;
  return (
    <div style={{position:"fixed",inset:0,background:"#000000cc",display:"flex",alignItems:"center",justifyContent:"center",zIndex:100,padding:16}}>
      <div style={{background:"#16213e",border:"1.5px solid #2a2a5a",borderRadius:24,width:"100%",maxWidth:440,maxHeight:"88vh",display:"flex",flexDirection:"column"}}>
        <div style={{padding:"22px 24px 16px",borderBottom:"1px solid #2a2a4a"}}>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:4}}>
            <div style={{fontFamily:"'Boogaloo',cursive",fontSize:22,color:"#f7c948"}}>🏪 Reward Shop</div>
            <button onClick={onClose} style={{background:"transparent",border:"none",color:"#555",fontSize:20,cursor:"pointer"}}>✕</button>
          </div>
          <span style={{fontSize:14,color:"#888"}}>Balance: </span><span style={{fontSize:16,fontWeight:900,color:"#f7c948",fontFamily:"'Boogaloo',cursive"}}>⚡ {xp} XP</span>
        </div>
        <div style={{display:"flex",borderBottom:"1px solid #2a2a4a"}}>
          {[["treat","✨ Treats"],["powerup","⚡ Power-ups"],["custom","➕ My Rewards"]].map(([t,l])=>(
            <button key={t} onClick={()=>{setTab(t);setConfirm(null);}} style={{flex:1,padding:"12px",border:"none",background:"transparent",color:tab===t?"#f7c948":"#666",borderBottom:tab===t?"2px solid #f7c948":"2px solid transparent",cursor:"pointer",fontSize:13,fontWeight:700,fontFamily:"'Nunito',sans-serif"}}>{l}</button>
          ))}
        </div>
        <div style={{overflowY:"auto",padding:"14px 16px",display:"flex",flexDirection:"column",gap:10}}>
          {tab==="custom"&&(
            <div style={{background:"#0f0f23",border:"1px solid #f7c94833",borderRadius:14,padding:14,marginBottom:4}}>
              <div style={{color:"#f7c948",fontSize:13,fontWeight:700,marginBottom:10}}>Create your own reward</div>
              <div style={{display:"flex",gap:8,marginBottom:8}}>
                <input placeholder="e.g. Get a pedicure" value={newTitle} onChange={e=>setNewTitle(e.target.value)} style={{flex:1,padding:"8px 12px",borderRadius:10,border:"1.5px solid #2a2a5a",background:"#16213e",color:"#eee",fontSize:13,outline:"none"}}/>
                <input value={newEmoji} onChange={e=>setNewEmoji(e.target.value)} style={{width:46,padding:"8px",borderRadius:10,border:"1.5px solid #2a2a5a",background:"#16213e",color:"#eee",fontSize:18,outline:"none",textAlign:"center"}}/>
              </div>
              <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:10}}>
                <span style={{color:"#888",fontSize:12}}>Cost:</span>
                <input type="range" min={25} max={500} step={25} value={newCost} onChange={e=>setNewCost(+e.target.value)} style={{flex:1}}/>
                <span style={{color:"#f7c948",fontWeight:800,fontSize:13,fontFamily:"'Boogaloo',cursive",minWidth:60}}>⚡{newCost} XP</span>
              </div>
              <button onClick={addCustomReward} disabled={!newTitle.trim()} style={{width:"100%",padding:"9px",borderRadius:10,border:"none",background:newTitle.trim()?"linear-gradient(135deg,#f7c948,#e8a020)":"#2a2a4a",color:newTitle.trim()?"#1a1a2e":"#555",fontWeight:900,cursor:newTitle.trim()?"pointer":"default",fontFamily:"'Boogaloo',cursive",fontSize:14}}>Add Reward</button>
            </div>
          )}
          {items.length===0&&tab!=="custom"&&<div style={{textAlign:"center",padding:"30px 0",color:"#444"}}>No items in this tab yet.</div>}
          {items.map(item=>{
            const canAfford=xp>=item.cost, isConf=confirm?.id===item.id, ownCount=owned(item.id);
            return(
              <div key={item.id} style={{background:isConf?item.color+"18":"#1a2744",border:`1.5px solid ${isConf?item.color:item.color+"33"}`,borderRadius:16,padding:"14px 16px",display:"flex",alignItems:"center",gap:12,opacity:canAfford?1:0.5,transition:"all 0.2s"}}>
                <div style={{fontSize:30,flexShrink:0}}>{item.emoji}</div>
                <div style={{flex:1,minWidth:0}}>
                  <div style={{fontWeight:700,color:"#eee",fontSize:14,fontFamily:"'Nunito',sans-serif"}}>{item.title}</div>
                  <div style={{color:"#666",fontSize:12,marginTop:2}}>{item.desc}</div>
                  {ownCount>0&&<div style={{fontSize:11,color:item.color,marginTop:4,fontWeight:700}}>{item.type==="powerup"?`🎒 ${ownCount} in inventory`:`✅ Redeemed ${ownCount}×`}</div>}
                </div>
                <div style={{textAlign:"right",flexShrink:0}}>
                  <div style={{color:"#f7c948",fontWeight:900,fontSize:13,fontFamily:"'Boogaloo',cursive",marginBottom:6}}>⚡{item.cost}</div>
                  <button onClick={()=>handleBuy(item)} disabled={!canAfford} style={{padding:"6px 14px",borderRadius:99,border:"none",background:isConf?item.color:canAfford?item.color+"33":"#2a2a4a",color:isConf?"#1a1a2e":canAfford?item.color:"#444",cursor:canAfford?"pointer":"default",fontSize:12,fontWeight:800,fontFamily:"'Boogaloo',cursive",transition:"all 0.15s",whiteSpace:"nowrap"}}>
                    {isConf?"Confirm ✓":canAfford?(item.type==="treat"?"Redeem":"Buy"):"Need XP"}
                  </button>
                </div>
              </div>
            );
          })}
          {tab==="treat"&&(shopState.redeemed||[]).length>0&&(
            <div style={{marginTop:8}}>
              <div style={{color:"#444",fontSize:11,textTransform:"uppercase",letterSpacing:1,marginBottom:8}}>Recent redeems</div>
              {[...(shopState.redeemed||[])].reverse().slice(0,5).map((r,i)=>(
                <div key={i} style={{display:"flex",gap:8,alignItems:"center",padding:"6px 0",borderTop:"1px solid #1a2744"}}>
                  <span style={{fontSize:16}}>{allItems.find(s=>s.id===r.id)?.emoji||"🎁"}</span>
                  <span style={{fontSize:12,color:"#666",flex:1}}>{r.title}</span>
                  <span style={{fontSize:11,color:"#444"}}>{r.date}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ── Weekly Recap Modal ─────────────────────────────────────────
function RecapModal({ recap, xpData, onClose }) {
  const w=recap||{tasksCompleted:0,xpEarned:0,streaksKept:0,topCategory:"—",bestDay:"—"};
  const stats=[
    {emoji:"✅",label:"Tasks crushed",value:w.tasksCompleted,color:"#6BCB77"},
    {emoji:"⚡",label:"XP earned",value:w.xpEarned,color:"#f7c948"},
    {emoji:"🔥",label:"Streaks kept",value:w.streaksKept,color:"#ff9500"},
    {emoji:"🏆",label:"Top category",value:w.topCategory,color:"#B98EFF"},
  ];
  const grade=w.tasksCompleted>=20?"S":w.tasksCompleted>=14?"A":w.tasksCompleted>=8?"B":w.tasksCompleted>=4?"C":"D";
  const gradeColor={"S":"#f7c948","A":"#6BCB77","B":"#5BC4F5","C":"#FFD93D","D":"#FF6B6B"}[grade];
  return (
    <div style={{position:"fixed",inset:0,background:"#000000cc",display:"flex",alignItems:"center",justifyContent:"center",zIndex:200,padding:16}}>
      <div style={{background:"#16213e",border:"1.5px solid #2a2a5a",borderRadius:24,padding:28,width:"100%",maxWidth:400}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:6}}>
          <div style={{fontFamily:"'Boogaloo',cursive",fontSize:22,color:"#f7c948"}}>📊 Weekly Recap</div>
          <button onClick={onClose} style={{background:"transparent",border:"none",color:"#555",fontSize:20,cursor:"pointer"}}>✕</button>
        </div>
        <div style={{color:"#666",fontSize:13,marginBottom:20}}>Your performance this week</div>
        {/* Grade */}
        <div style={{textAlign:"center",marginBottom:20}}>
          <div style={{fontSize:72,fontWeight:900,color:gradeColor,fontFamily:"'Boogaloo',cursive",lineHeight:1}}>{grade}</div>
          <div style={{color:"#666",fontSize:13,marginTop:4}}>Weekly grade</div>
        </div>
        {/* Stats grid */}
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10,marginBottom:20}}>
          {stats.map(s=>(
            <div key={s.label} style={{background:"#0f0f23",borderRadius:14,padding:"12px",border:`1px solid ${s.color}33`}}>
              <div style={{fontSize:20,marginBottom:4}}>{s.emoji}</div>
              <div style={{fontSize:20,fontWeight:900,color:s.color,fontFamily:"'Boogaloo',cursive"}}>{s.value}</div>
              <div style={{fontSize:11,color:"#555",textTransform:"uppercase",letterSpacing:0.5}}>{s.label}</div>
            </div>
          ))}
        </div>
        {w.tasksCompleted===0
          ? <div style={{background:"#0f0f23",borderRadius:12,padding:"12px 14px",color:"#666",fontSize:13,textAlign:"center"}}>No tasks completed yet this week. You got this! 💪</div>
          : <div style={{background:"#0f0f23",borderRadius:12,padding:"12px 14px",color:"#6BCB77",fontSize:13,textAlign:"center"}}>
              {grade==="S"?"🌟 Incredible week! You're on fire!":grade==="A"?"🎉 Great work this week!":grade==="B"?"👍 Solid effort — keep it up!":grade==="C"?"💪 Good start — aim for more next week!":"🌱 Every journey starts somewhere. You've got this!"}
            </div>
        }
        <div style={{marginTop:12,color:"#444",fontSize:11,textAlign:"center"}}>Total XP all-time: ⚡{xpData.xp}</div>
        <button onClick={onClose} style={{marginTop:16,width:"100%",padding:12,borderRadius:12,border:"none",background:"linear-gradient(135deg,#f7c948,#e8a020)",color:"#1a1a2e",fontWeight:900,cursor:"pointer",fontFamily:"'Boogaloo',cursive",fontSize:15}}>Keep Questing! ⚔️</button>
      </div>
    </div>
  );
}

// ── Settings Modal (notifications + backup) ────────────────────
function SettingsModal({ onClose, tasks, recurring, xpData, notifEnabled, onToggleNotif }) {
  const [exported,setExported]=useState(false);
  const doExportJSON=()=>{ exportJSON(tasks,recurring,xpData); setExported(true); setTimeout(()=>setExported(false),2000); };
  const doExportCSV=()=>{ exportCSV(tasks); setExported(true); setTimeout(()=>setExported(false),2000); };
  return (
    <div style={{position:"fixed",inset:0,background:"#000000cc",display:"flex",alignItems:"center",justifyContent:"center",zIndex:200,padding:16}}>
      <div style={{background:"#16213e",border:"1.5px solid #2a2a5a",borderRadius:24,padding:28,width:"100%",maxWidth:400}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:20}}>
          <div style={{fontFamily:"'Boogaloo',cursive",fontSize:22,color:"#f7c948"}}>⚙️ Settings</div>
          <button onClick={onClose} style={{background:"transparent",border:"none",color:"#555",fontSize:20,cursor:"pointer"}}>✕</button>
        </div>
        {/* Notifications */}
        <div style={{background:"#0f0f23",borderRadius:14,padding:16,marginBottom:12}}>
          <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:8}}>
            <div>
              <div style={{color:"#eee",fontWeight:700,fontSize:14}}>🔔 Browser Notifications</div>
              <div style={{color:"#666",fontSize:12,marginTop:2}}>Reminders for timed tasks like Feed Lilly</div>
            </div>
            <button onClick={onToggleNotif} style={{width:44,height:24,borderRadius:99,border:"none",cursor:"pointer",background:notifEnabled?"#6BCB77":"#2a2a4a",position:"relative",transition:"background 0.2s",flexShrink:0}}>
              <div style={{width:18,height:18,borderRadius:"50%",background:"#fff",position:"absolute",top:3,left:notifEnabled?23:3,transition:"left 0.2s"}}/>
            </button>
          </div>
          {!notifEnabled&&Notification.permission==="denied"&&<div style={{fontSize:11,color:"#FF6B6B",marginTop:4}}>⚠️ Notifications blocked in browser settings. Please enable them manually.</div>}
          {notifEnabled&&<div style={{fontSize:11,color:"#6BCB77"}}>✅ Notifications active — you'll be reminded when tasks are due.</div>}
        </div>
        {/* Backup */}
        <div style={{background:"#0f0f23",borderRadius:14,padding:16,marginBottom:12}}>
          <div style={{color:"#eee",fontWeight:700,fontSize:14,marginBottom:4}}>💾 Backup & Export</div>
          <div style={{color:"#666",fontSize:12,marginBottom:12}}>Download your data so you never lose it. Import coming soon.</div>
          <div style={{display:"flex",gap:10}}>
            <button onClick={doExportJSON} style={{flex:1,padding:"9px",borderRadius:10,border:"1.5px solid #5BC4F533",background:"#5BC4F511",color:"#5BC4F5",cursor:"pointer",fontSize:13,fontWeight:700}}>{exported?"✅ Saved!":"📦 Full backup (.json)"}</button>
            <button onClick={doExportCSV} style={{flex:1,padding:"9px",borderRadius:10,border:"1.5px solid #6BCB7733",background:"#6BCB7711",color:"#6BCB77",cursor:"pointer",fontSize:13,fontWeight:700}}>📋 Tasks (.csv)</button>
          </div>
        </div>
        <div style={{background:"#0f0f23",borderRadius:14,padding:12}}>
          <div style={{color:"#555",fontSize:12,textAlign:"center"}}>⚠️ Your data lives in this browser. Export regularly to avoid losing it if you clear cache or switch browsers.</div>
        </div>
        <button onClick={onClose} style={{marginTop:16,width:"100%",padding:12,borderRadius:12,border:"1.5px solid #2a2a5a",background:"transparent",color:"#888",cursor:"pointer",fontSize:15}}>Close</button>
      </div>
    </div>
  );
}

// ── Siri Guide Modal ───────────────────────────────────────────
function SiriGuideModal({ onClose }) {
  const [step,setStep]=useState(0);
  const steps=[
    {title:"Open Shortcuts on iPhone",icon:"📱",body:"Open the Shortcuts app (pre-installed). Tap + to create a new shortcut.",tip:"Can't find it? Search 'Shortcuts' in Spotlight."},
    {title:"Add 'Ask for Input'",icon:"💬",body:"Tap 'Add Action', search for 'Ask for Input'. Set the prompt to:\n\n\"What task do you want to add to Life Quest?\"",tip:"Siri will say this when you trigger the shortcut."},
    {title:"Add 'Get Contents of URL'",icon:"🌐",body:"Add action: 'Get Contents of URL'. Set Method to POST. In the body, add a JSON key 'task' with value: Shortcut Input.",tip:"This sends your spoken task to the app's shared queue."},
    {title:"Name it & add to Siri",icon:"🍎",body:"Name it 'Add Life Quest Task'. Tap settings → 'Add to Siri' and record:\n\n\"Add a Life Quest task\"",tip:"Works from anywhere — Lock Screen, AirPods, Apple Watch!"},
    {title:"You're all set! 🎉",icon:"✅",body:"Say: \"Hey Siri, Add a Life Quest task\"\n\nSiri asks what it is, you speak it, and it appears in your app within 30 seconds!",tip:"The app polls for Siri tasks automatically every 30 seconds."},
  ];
  const s=steps[step];
  return (
    <div style={{position:"fixed",inset:0,background:"#000000cc",display:"flex",alignItems:"center",justifyContent:"center",zIndex:200,padding:16}}>
      <div style={{background:"#16213e",border:"1.5px solid #2a2a5a",borderRadius:24,padding:28,width:"100%",maxWidth:420}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:20}}>
          <div style={{color:"#f7c948",fontFamily:"'Boogaloo',cursive",fontSize:20}}>🍎 Siri Setup</div>
          <div style={{color:"#555",fontSize:13}}>Step {step+1}/{steps.length}</div>
        </div>
        <div style={{height:4,background:"#2a2a4a",borderRadius:99,marginBottom:24}}><div style={{width:`${((step+1)/steps.length)*100}%`,height:"100%",background:"linear-gradient(90deg,#f7c948,#e8a020)",borderRadius:99,transition:"width 0.4s ease"}}/></div>
        <div style={{textAlign:"center",marginBottom:20}}>
          <div style={{fontSize:52,marginBottom:12}}>{s.icon}</div>
          <div style={{color:"#fff",fontWeight:800,fontSize:17,fontFamily:"'Nunito',sans-serif",marginBottom:12}}>{s.title}</div>
          <div style={{color:"#aaa",fontSize:14,lineHeight:1.6,whiteSpace:"pre-line"}}>{s.body}</div>
        </div>
        <div style={{background:"#0f0f23",border:"1px solid #f7c94830",borderRadius:12,padding:"10px 14px",marginBottom:24}}>
          <div style={{fontSize:11,color:"#f7c948",fontWeight:700,textTransform:"uppercase",letterSpacing:1,marginBottom:4}}>💡 Tip</div>
          <div style={{color:"#888",fontSize:13}}>{s.tip}</div>
        </div>
        <div style={{display:"flex",gap:10}}>
          {step>0?<button onClick={()=>setStep(s=>s-1)} style={{flex:1,padding:12,borderRadius:12,border:"1.5px solid #2a2a5a",background:"transparent",color:"#888",cursor:"pointer",fontSize:15}}>← Back</button>
                 :<button onClick={onClose} style={{flex:1,padding:12,borderRadius:12,border:"1.5px solid #2a2a5a",background:"transparent",color:"#888",cursor:"pointer",fontSize:15}}>Close</button>}
          {step<steps.length-1?<button onClick={()=>setStep(s=>s+1)} style={{flex:2,padding:12,borderRadius:12,border:"none",background:"linear-gradient(135deg,#f7c948,#e8a020)",color:"#1a1a2e",cursor:"pointer",fontSize:15,fontWeight:900,fontFamily:"'Boogaloo',cursive"}}>Next →</button>
                               :<button onClick={onClose} style={{flex:2,padding:12,borderRadius:12,border:"none",background:"linear-gradient(135deg,#6BCB77,#4aab57)",color:"#1a1a2e",cursor:"pointer",fontSize:15,fontWeight:900,fontFamily:"'Boogaloo',cursive"}}>Done! 🎉</button>}
        </div>
      </div>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════
// ── Main App ──────────────────────────────────────────────────
// ══════════════════════════════════════════════════════════════
export default function App() {
  const [tasks,setTasks]=useState(null);
  const [recurring,setRecurring]=useState(null);
  const [categories,setCategories]=useState(BASE_CATEGORIES);
  const [shopState,setShopState]=useState({owned:{},redeemed:[],customRewards:[]});
  const [xpData,setXpData]=useState({xp:175,completedToday:0,lastDate:todayStr()});
  const [weekRecap,setWeekRecap]=useState({tasksCompleted:0,xpEarned:0,streaksKept:0,topCategory:"—"});
  const [filter,setFilter]=useState("all");
  const [sortByDue,setSortByDue]=useState(false);
  const [showAdd,setShowAdd]=useState(false);
  const [editingTask,setEditingTask]=useState(null);
  const [editingRec,setEditingRec]=useState(null);
  const [showSiri,setShowSiri]=useState(false);
  const [showShop,setShowShop]=useState(false);
  const [showSettings,setShowSettings]=useState(false);
  const [showCats,setShowCats]=useState(false);
  const [showRecap,setShowRecap]=useState(false);
  const [notifEnabled,setNotifEnabled]=useState(false);
  const [toast,setToast]=useState(null);
  const [siriPulse,setSiriPulse]=useState(false);
  const toastRef=useRef(null);

  // Load all data on mount
  useEffect(()=>{
    (async()=>{
      const [t,r,x,sh,c,rc]=await Promise.all([load.tasks(),load.recurring(),load.xp(),load.shop(),load.cats(),load.recap()]);
      setTasks(t||SAMPLE_TASKS);
      setRecurring(r||DEFAULT_RECURRING);
      if(c) setCategories(c);
      if(sh) setShopState(sh);
      if(rc) setWeekRecap(rc);
      const xp=x||{xp:175,completedToday:0,lastDate:todayStr()};
      if(xp.lastDate!==todayStr()){xp.completedToday=0;xp.lastDate=todayStr();}
      setXpData(xp);
      // Check notification permission
      if("Notification"in window&&Notification.permission==="granted") setNotifEnabled(true);
    })();
  },[]);

  // Persist on change
  useEffect(()=>{if(tasks!==null)save.tasks(tasks);},[tasks]);
  useEffect(()=>{if(recurring!==null){save.recurring(recurring);if(notifEnabled)scheduleDailyRecurringNotifs(recurring);}},[recurring,notifEnabled]);
  useEffect(()=>{save.shop(shopState);},[shopState]);
  useEffect(()=>{save.cats(categories);},[categories]);
  useEffect(()=>{save.recap(weekRecap);},[weekRecap]);

  // Siri poll
  useEffect(()=>{
    const id=setInterval(async()=>{
      const q=await checkSiriQueue();
      if(q.length>0){
        setSiriPulse(true);setTimeout(()=>setSiriPulse(false),2000);
        setTasks(p=>[...q.map(t=>({id:Date.now()+Math.random(),title:t.title||t,category:t.category&&categories[t.category]?t.category:"errands",priority:t.priority&&XP_VALUES[t.priority]!==undefined?t.priority:"medium",done:false,streak:0,source:"siri",note:""})),...(p||[])]);
        showToast(`🍎 ${q.length} Siri task${q.length>1?"s":""} added!`,"#FF8FAB");
      }
    },30000);
    return()=>clearInterval(id);
  },[categories]);

  const level=LEVEL_THRESHOLDS.findIndex((t,i)=>xpData.xp<(LEVEL_THRESHOLDS[i+1]||Infinity))+1;
  const nextXp=LEVEL_THRESHOLDS[Math.min(level,LEVEL_THRESHOLDS.length-1)]||xpData.xp+500;

  const showToast=(msg,color="#6BCB77")=>{ clearTimeout(toastRef.current); setToast({msg,color}); toastRef.current=setTimeout(()=>setToast(null),2500); };

  const addXp=(earned)=>{
    const updated={...xpData,xp:xpData.xp+earned,completedToday:xpData.completedToday+1};
    setXpData(updated); save.xp(updated);
    // Update weekly recap
    setWeekRecap(p=>({...p,tasksCompleted:(p.tasksCompleted||0)+1,xpEarned:(p.xpEarned||0)+earned}));
  };

  const handleComplete=(id)=>{
    const task=(tasks||[]).find(t=>t.id===id); if(!task||task.done)return;
    setTasks(p=>p.map(t=>t.id===id?{...t,done:true}:t));
    addXp(XP_VALUES[task.priority]);
    showToast(`+${XP_VALUES[task.priority]} XP! Quest complete! 🎉`);
  };

  const handleRecurringComplete=(id)=>{
    const rec=(recurring||[]).find(r=>r.id===id); if(!rec||!isRecurringDue(rec))return;
    const earned=XP_VALUES[rec.priority];
    setRecurring(p=>p.map(r=>r.id===id?{...r,lastCompleted:todayStr(),streak:(r.streak||0)+1}:r));
    addXp(earned);
    const icon=rec.recurrence.startsWith("monthly-week")?"🧹":rec.recurrence.startsWith("monthly")?"💳":"🔁";
    showToast(`+${earned} XP! ${icon} ${rec.title} done! 🎉`,"#B98EFF");
  };

  const handleDelete=(id)=>setTasks(p=>p.filter(t=>t.id!==id));
  const handleEdit=(task)=>setEditingTask(task);
  const handleSaveEdit=(updated)=>{ setTasks(p=>p.map(t=>t.id===updated.id?updated:t)); showToast("✏️ Quest updated!","#5BC4F5"); };
  const handleEditRec=(rec)=>setEditingRec(rec);
  const handleSaveRec=(updated)=>{ setRecurring(p=>p.map(r=>r.id===updated.id?updated:r)); showToast("✏️ Recurring quest updated!","#B98EFF"); };
  const handleDeleteRec=(id)=>setRecurring(p=>p.filter(r=>r.id!==id));

  const handleAdd=({title,category,priority,note,dueDate,isRecurring:isRec,recurrence,dueTime,source})=>{
    if(isRec){
      setRecurring(p=>[...(p||[]),{id:"rec-"+Date.now(),title,category,priority,recurrence,dueTime:recurrence==="daily"?dueTime:null,lastCompleted:null,streak:0,source:"manual"}]);
      showToast("🔁 Recurring quest added!","#B98EFF");
    } else {
      setTasks(p=>[{id:Date.now(),title,category,priority,done:false,streak:0,source:source||"manual",note:note||"",dueDate:dueDate||null},...(p||[])]);
      showToast("New quest added! ⚡","#f7c948");
    }
  };

  const handleBuy=(item)=>{
    if(item.isCustomDef){
      // Adding a custom reward definition to the shop
      setShopState(p=>({...p,customRewards:[...(p.customRewards||[]),{...item,isCustomDef:false}]}));
      showToast(`${item.emoji} "${item.title}" added to your shop!`,"#f7c948");
      return;
    }
    if(xpData.xp<item.cost)return;
    const newXp={...xpData,xp:xpData.xp-item.cost};
    setXpData(newXp);save.xp(newXp);
    if(item.type==="treat"){
      const entry={id:item.id,title:item.title,date:new Date().toLocaleDateString("en-US",{month:"short",day:"numeric"})};
      setShopState(p=>({...p,redeemed:[...(p.redeemed||[]),entry],owned:{...(p.owned||{}),[item.id]:(p.owned?.[item.id]||0)+1}}));
      showToast(`${item.emoji} Enjoy your ${item.title}!`,item.color);
    } else {
      setShopState(p=>({...p,owned:{...(p.owned||{}),[item.id]:(p.owned?.[item.id]||0)+1}}));
      showToast(`${item.emoji} ${item.title} added to inventory!`,item.color);
    }
  };

  const handleToggleNotif=async()=>{
    if(notifEnabled){ setNotifEnabled(false); showToast("🔕 Notifications off","#FF6B6B"); return; }
    const granted=await requestNotifPermission();
    setNotifEnabled(granted);
    if(granted){ scheduleDailyRecurringNotifs(recurring||[]); showToast("🔔 Notifications enabled!","#6BCB77"); }
    else showToast("⚠️ Notifications blocked in browser","#FF6B6B");
  };

  const handleSaveCats=(newCats)=>{ setCategories(newCats); setShowCats(false); showToast("Categories saved! 🏷️","#f7c948"); };

  const filtered = (() => {
    let list = (tasks||[]).filter(t=>{ if(filter==="all")return !t.done; if(filter==="done")return t.done; return t.category===filter&&!t.done; });
    if(sortByDue && filter!=="done") list = sortByDeadline(list);
    return list;
  })();
  const overdueCount = (tasks||[]).filter(t=>!t.done&&t.dueDate&&deadlineInfo(t.dueDate)?.overdue).length;
  const filteredRecurring=(recurring||[]).filter(r=>{ if(filter==="done")return false; if(filter==="all")return true; return r.category===filter; });
  const pendingRecurring=(recurring||[]).filter(r=>isRecurringDue(r)).length;

  if(tasks===null||recurring===null) return (
    <div style={{minHeight:"100vh",background:"#0a0a1a",display:"flex",alignItems:"center",justifyContent:"center"}}>
      <div style={{color:"#f7c948",fontFamily:"'Boogaloo',cursive",fontSize:24}}>⚔️ Loading quests…</div>
    </div>
  );

  return (
    <div style={{minHeight:"100vh",background:"#0a0a1a",fontFamily:"'Nunito',sans-serif",padding:"0 0 80px"}}>
      <link href="https://fonts.googleapis.com/css2?family=Boogaloo&family=Nunito:wght@400;600;700;800;900&display=swap" rel="stylesheet"/>

      {toast&&<div style={{position:"fixed",top:24,left:"50%",transform:"translateX(-50%)",background:toast.color,color:"#1a1a2e",padding:"10px 22px",borderRadius:99,fontWeight:800,fontSize:15,zIndex:999,boxShadow:"0 4px 24px #0008",fontFamily:"'Boogaloo',cursive",animation:"fadeInDown 0.3s ease",whiteSpace:"nowrap"}}>{toast.msg}</div>}

      {/* Header */}
      <div style={{background:"linear-gradient(180deg,#0f0f23,#0a0a1a)",padding:"20px 20px 16px",borderBottom:"1px solid #1a1a3a"}}>
        <div style={{maxWidth:480,margin:"0 auto"}}>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:16}}>
            <div>
              <div style={{fontSize:24,fontWeight:900,color:"#fff",fontFamily:"'Boogaloo',cursive",lineHeight:1}}>⚔️ Life Quest</div>
              <div style={{color:"#666",fontSize:13,marginTop:4}}>Your daily adventure awaits</div>
            </div>
            <div style={{display:"flex",gap:8,alignItems:"center"}}>
              {/* Recap button */}
              <button onClick={()=>setShowRecap(true)} title="Weekly recap" style={{width:36,height:36,borderRadius:"50%",background:"#16213e",border:"1px solid #2a2a4a",color:"#B98EFF",cursor:"pointer",fontSize:16,display:"flex",alignItems:"center",justifyContent:"center"}}>📊</button>
              {/* Settings button */}
              <button onClick={()=>setShowSettings(true)} title="Settings" style={{width:36,height:36,borderRadius:"50%",background:"#16213e",border:"1px solid #2a2a4a",color:"#888",cursor:"pointer",fontSize:16,display:"flex",alignItems:"center",justifyContent:"center"}}>⚙️</button>
              <LevelBadge level={level} xp={xpData.xp} nextXp={nextXp}/>
            </div>
          </div>
          {/* Stats */}
          <div style={{display:"flex",gap:10}}>
            {[
              {label:"Pending",    value:(tasks||[]).filter(t=>!t.done).length+pendingRecurring, color:"#FF6B6B",emoji:"📋"},
              {label:"Done Today", value:xpData.completedToday, color:"#6BCB77",emoji:"✅"},
              {label:"XP · Shop",  value:xpData.xp, color:"#f7c948",emoji:"⚡",onClick:()=>setShowShop(true)},
            ].map(s=>(
              <div key={s.label} onClick={s.onClick} style={{flex:1,background:"#16213e",borderRadius:14,padding:"10px 12px",border:`1px solid ${s.color}33`,cursor:s.onClick?"pointer":"default"}}
                onMouseOver={e=>{if(s.onClick)e.currentTarget.style.borderColor=s.color+"88";}} onMouseOut={e=>{if(s.onClick)e.currentTarget.style.borderColor=s.color+"33";}}>
                <div style={{fontSize:18,marginBottom:2}}>{s.emoji}</div>
                <div style={{fontSize:18,fontWeight:900,color:s.color,fontFamily:"'Boogaloo',cursive"}}>{s.value}</div>
                <div style={{fontSize:11,color:"#666",textTransform:"uppercase",letterSpacing:0.5}}>{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div style={{maxWidth:480,margin:"0 auto",padding:"0 16px"}}>
        {/* Filter tabs */}
        <div style={{display:"flex",gap:8,overflowX:"auto",padding:"14px 0 10px",scrollbarWidth:"none"}}>
          {[{key:"all",label:"All",emoji:"🗺️"},...Object.entries(categories).map(([k,v])=>({key:k,label:v.label,emoji:v.emoji})),{key:"done",label:"Done",emoji:"🏆"}].map(f=>(
            <button key={f.key} onClick={()=>setFilter(f.key)} style={{padding:"7px 16px",borderRadius:99,whiteSpace:"nowrap",border:`1.5px solid ${filter===f.key?"#f7c948":"#2a2a4a"}`,background:filter===f.key?"#f7c94822":"transparent",color:filter===f.key?"#f7c948":"#888",cursor:"pointer",fontSize:13,fontWeight:700,flexShrink:0}}>{f.emoji} {f.label}</button>
          ))}
          {/* Manage cats button */}
          <button onClick={()=>setShowCats(true)} style={{padding:"7px 14px",borderRadius:99,whiteSpace:"nowrap",border:"1.5px solid #2a2a4a",background:"transparent",color:"#555",cursor:"pointer",fontSize:13,fontWeight:700,flexShrink:0}}>🏷️+</button>
        </div>

        {/* Lilly meter */}
        {(filter==="all"||filter==="pet")&&<LillyMeter recurring={recurring}/>}

        {/* Siri banner */}
        <div style={{background:"#16213e",border:`1px solid ${siriPulse?"#FF8FAB88":"#2a2a4a"}`,borderRadius:14,padding:"10px 14px",marginBottom:14,display:"flex",alignItems:"center",gap:12,transition:"all 0.4s",boxShadow:siriPulse?"0 0 16px #FF8FAB44":"none"}}>
          <div style={{fontSize:24}}>🍎</div>
          <div style={{flex:1}}>
            <div style={{color:"#eee",fontWeight:700,fontSize:13,marginBottom:1}}>Siri + Voice Active</div>
            <div style={{color:"#666",fontSize:12}}>Say <em style={{color:"#aaa"}}>"Hey Siri, Add a Life Quest task"</em> or tap ＋ to use 🎤</div>
          </div>
          <button onClick={()=>setShowSiri(true)} style={{background:"#f7c94822",border:"1px solid #f7c94855",borderRadius:10,color:"#f7c948",fontSize:12,fontWeight:700,cursor:"pointer",padding:"6px 10px",whiteSpace:"nowrap"}}>Setup →</button>
        </div>

        {/* Recurring section */}
        {filteredRecurring.length>0&&(
          <div style={{marginBottom:16}}>
            <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:10}}>
              <div style={{color:"#B98EFF",fontWeight:800,fontSize:13,textTransform:"uppercase",letterSpacing:1,fontFamily:"'Boogaloo',cursive"}}>🔁 Recurring Quests</div>
              {pendingRecurring>0&&<div style={{background:"#B98EFF22",border:"1px solid #B98EFF55",borderRadius:99,padding:"2px 8px",color:"#B98EFF",fontSize:11,fontWeight:700}}>{pendingRecurring} due</div>}
            </div>
            <div style={{display:"flex",flexDirection:"column",gap:10}}>
              {filteredRecurring.map(rec=><RecurringCard key={rec.id} rec={rec} onComplete={handleRecurringComplete} onEdit={handleEditRec} onDelete={handleDeleteRec} categories={categories}/>)}
            </div>
          </div>
        )}

        {/* Overdue alert */}
        {overdueCount>0&&filter!=="done"&&(
          <div style={{background:"#FF6B6B18",border:"1px solid #FF6B6B55",borderRadius:12,padding:"10px 14px",marginBottom:12,display:"flex",alignItems:"center",gap:10}}>
            <span style={{fontSize:18}}>🚨</span>
            <span style={{flex:1,color:"#FF6B6B",fontWeight:700,fontSize:13}}>{overdueCount} overdue task{overdueCount>1?"s":""} need your attention!</span>
            <button onClick={()=>setSortByDue(true)} style={{fontSize:11,color:"#FF6B6B",background:"transparent",border:"1px solid #FF6B6B55",borderRadius:8,padding:"4px 10px",cursor:"pointer",fontWeight:700}}>Sort by due</button>
          </div>
        )}

        {/* Sort toggle */}
        {filter!=="done"&&(
          <div style={{display:"flex",justifyContent:"flex-end",marginBottom:8}}>
            <button onClick={()=>setSortByDue(p=>!p)} style={{fontSize:12,color:sortByDue?"#f7c948":"#555",background:sortByDue?"#f7c94822":"transparent",border:`1px solid ${sortByDue?"#f7c94855":"#2a2a4a"}`,borderRadius:99,padding:"4px 12px",cursor:"pointer",fontWeight:700,transition:"all 0.2s"}}>
              📅 {sortByDue?"Sorted by deadline":"Sort by deadline"}
            </button>
          </div>
        )}

        {/* Regular tasks */}
        {filter!=="done"&&filtered.length>0&&<div style={{color:"#555",fontWeight:800,fontSize:12,textTransform:"uppercase",letterSpacing:1,fontFamily:"'Boogaloo',cursive",marginBottom:10}}>📋 Tasks</div>}
        <div style={{display:"flex",flexDirection:"column",gap:10}}>
          {filtered.length===0&&filteredRecurring.length===0&&(
            <div style={{textAlign:"center",padding:"48px 0"}}>
              <div style={{fontSize:48,marginBottom:12}}>{filter==="done"?"🏆":"🎯"}</div>
              <div style={{fontWeight:700,color:"#666",fontSize:16}}>{filter==="done"?"No completed quests yet!":"All clear! Add a new quest."}</div>
            </div>
          )}
          {filtered.map(task=><TaskCard key={task.id} task={task} onComplete={handleComplete} onDelete={handleDelete} onEdit={handleEdit} categories={categories}/>)}
        </div>
      </div>

      {/* FAB */}
      <button onClick={()=>setShowAdd(true)} style={{position:"fixed",bottom:28,right:24,width:60,height:60,borderRadius:"50%",background:"linear-gradient(135deg,#f7c948,#e8a020)",border:"none",fontSize:28,cursor:"pointer",boxShadow:"0 4px 24px #f7c94866",display:"flex",alignItems:"center",justifyContent:"center",transition:"transform 0.2s"}} onMouseOver={e=>e.currentTarget.style.transform="scale(1.1)"} onMouseOut={e=>e.currentTarget.style.transform="scale(1)"}>＋</button>

      {showAdd&&<AddTaskModal onAdd={handleAdd} onClose={()=>setShowAdd(false)} categories={categories}/>}
      {editingTask&&<EditTaskModal task={editingTask} onSave={handleSaveEdit} onClose={()=>setEditingTask(null)} categories={categories}/>}
      {editingRec&&<EditRecurringModal rec={editingRec} onSave={handleSaveRec} onClose={()=>setEditingRec(null)} categories={categories}/>}
      {showSiri&&<SiriGuideModal onClose={()=>setShowSiri(false)}/>}
      {showShop&&<ShopModal xp={xpData.xp} shopState={shopState} onBuy={handleBuy} onClose={()=>setShowShop(false)}/>}
      {showSettings&&<SettingsModal onClose={()=>setShowSettings(false)} tasks={tasks} recurring={recurring} xpData={xpData} notifEnabled={notifEnabled} onToggleNotif={handleToggleNotif}/>}
      {showCats&&<CategoriesModal categories={categories} onSave={handleSaveCats} onClose={()=>setShowCats(false)}/>}
      {showRecap&&<RecapModal recap={weekRecap} xpData={xpData} onClose={()=>setShowRecap(false)}/>}

      <style>{`
        @keyframes fadeInDown{from{opacity:0;transform:translateX(-50%) translateY(-10px)}to{opacity:1;transform:translateX(-50%) translateY(0)}}
        @keyframes pulse{0%,100%{box-shadow:0 0 0 0 #FF6B6B55}50%{box-shadow:0 0 0 10px #FF6B6B00}}
        @keyframes wiggle{0%,100%{transform:rotate(0deg)}25%{transform:rotate(-10deg)}75%{transform:rotate(10deg)}}
        ::-webkit-scrollbar{display:none}
      `}</style>
    </div>
  );
}
