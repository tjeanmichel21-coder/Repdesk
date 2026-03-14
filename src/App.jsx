import { useState, useEffect } from "react";

const STORAGE_KEY = "repdesk_v2";
const defaultData = {
  users: [
    { id: "1", name: "Ted M.", email: "ted@example.com", role: "manager", quota: 8000 },
    { id: "2", name: "Sarah K.", email: "sarah@example.com", role: "rep", quota: 8000 },
    { id: "3", name: "Marcus R.", email: "marcus@example.com", role: "rep", quota: 6000 },
  ],
  activities: [
    { id: "a1", userId: "2", date: "2026-03-13", type: "Cold calls", count: 24, notes: "3 callbacks booked" },
    { id: "a2", userId: "3", date: "2026-03-13", type: "Emails sent", count: 41, notes: "Sequenced to fintech" },
    { id: "a3", userId: "2", date: "2026-03-12", type: "Demos booked", count: 2, notes: "Both inbound" },
    { id: "a4", userId: "3", date: "2026-03-11", type: "Cold calls", count: 18, notes: "Tough day" },
    { id: "a5", userId: "1", date: "2026-03-10", type: "Follow-ups", count: 12, notes: "Pipeline review" },
    { id: "a6", userId: "2", date: "2026-03-10", type: "Cold calls", count: 30, notes: "Best day this month" },
    { id: "a7", userId: "3", date: "2026-03-09", type: "Demos booked", count: 1, notes: "" },
    { id: "a8", userId: "1", date: "2026-03-08", type: "Emails sent", count: 22, notes: "Re-engagement sequence" },
  ],
  deals: [
    { id: "d1", name: "Acme Corp", stage: "Proposal Sent", value: 4800, closeDate: "2026-03-28", repId: "1", notes: "Decision by EOQ", lastMoved: "2026-03-06", winLossReason: "", dealNotes: [{ id: "n1", text: "Had intro call — strong fit", date: "2026-03-01", userId: "1" }, { id: "n2", text: "Sent proposal PDF", date: "2026-03-06", userId: "1" }] },
    { id: "d2", name: "BlueSky HVAC", stage: "Verbal Yes", value: 2400, closeDate: "2026-03-21", repId: "2", notes: "Contract being reviewed", lastMoved: "2026-03-11", winLossReason: "", dealNotes: [{ id: "n3", text: "Verbal yes on the call!", date: "2026-03-11", userId: "2" }] },
    { id: "d3", name: "Ridgeline Roofing", stage: "Discovery", value: 1200, closeDate: "2026-04-10", repId: "3", notes: "Needs demo", lastMoved: "2026-03-13", winLossReason: "", dealNotes: [] },
    { id: "d4", name: "Suncoast Plumbing", stage: "Closed Won", value: 3600, closeDate: "2026-03-05", repId: "2", notes: "", lastMoved: "2026-03-05", winLossReason: "Best price + fast onboarding", dealNotes: [{ id: "n4", text: "Signed contract!", date: "2026-03-05", userId: "2" }] },
    { id: "d5", name: "Harbor Freight", stage: "Prospecting", value: 7200, closeDate: "2026-04-30", repId: "3", notes: "Big opportunity", lastMoved: "2026-03-01", winLossReason: "", dealNotes: [] },
  ],
  quotaRecords: [
    { userId: "1", month: "2026-03", closed: 5200 },
    { userId: "2", month: "2026-03", closed: 9100 },
    { userId: "3", month: "2026-03", closed: 3600 },
  ],
  activityGoals: [
    { userId: "2", type: "Cold calls", dailyTarget: 25 },
    { userId: "2", type: "Emails sent", dailyTarget: 40 },
    { userId: "3", type: "Cold calls", dailyTarget: 20 },
    { userId: "3", type: "Emails sent", dailyTarget: 35 },
  ],
  currentUserId: "1",
};

function loadData() {
  try { const r = window._rd2; return r ? JSON.parse(r) : defaultData; } catch { return defaultData; }
}
function saveData(d) { window._rd2 = JSON.stringify(d); }

const styles = `
  @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;500;600;700&family=DM+Sans:wght@300;400;500&display=swap');
  *,*::before,*::after{box-sizing:border-box;margin:0;padding:0;}
  :root{
    --bg:#0e0f14;--bg2:#16181f;--bg3:#1e2029;--bg4:#252730;
    --border:rgba(255,255,255,0.07);--border2:rgba(255,255,255,0.13);
    --text:#f0ede8;--text2:#9896a0;--text3:#5a5868;
    --green:#3ddc84;--green2:rgba(61,220,132,0.1);--green3:rgba(61,220,132,0.06);
    --amber:#f5a623;--amber2:rgba(245,166,35,0.12);
    --red:#ff5f57;--red2:rgba(255,95,87,0.12);
    --blue:#4d9fff;--blue2:rgba(77,159,255,0.1);
    --purple:#b794f4;--purple2:rgba(183,148,244,0.1);
    --fh:'Syne',sans-serif;--fb:'DM Sans',sans-serif;
    --r:10px;--rl:14px;
  }
  body{font-family:var(--fb);background:var(--bg);color:var(--text);min-height:100vh;}
  input,select,textarea,button{font-family:var(--fb);}
  button{cursor:pointer;}
  .app{display:flex;min-height:100vh;}

  /* Sidebar */
  .sb{width:220px;background:var(--bg2);border-right:1px solid var(--border);display:flex;flex-direction:column;flex-shrink:0;}
  .sb-logo{padding:24px 20px 20px;border-bottom:1px solid var(--border);}
  .logo{font-family:var(--fh);font-size:20px;font-weight:700;letter-spacing:-.02em;}
  .logo span{color:var(--green);}
  .logo-sub{font-size:11px;color:var(--text3);margin-top:2px;letter-spacing:.04em;text-transform:uppercase;}
  .sb-nav{flex:1;padding:16px 12px;display:flex;flex-direction:column;gap:2px;}
  .ni{display:flex;align-items:center;gap:10px;padding:9px 12px;border-radius:8px;font-size:13px;font-weight:500;color:var(--text2);border:none;background:none;text-align:left;width:100%;transition:all .15s;}
  .ni:hover{background:var(--bg3);color:var(--text);}
  .ni.active{background:var(--green3);color:var(--green);}
  .ni-icon{font-size:14px;width:18px;text-align:center;flex-shrink:0;}
  .sb-user{padding:16px;border-top:1px solid var(--border);}
  .u-row{display:flex;align-items:center;gap:10px;}
  .avatar{border-radius:50%;background:rgba(61,220,132,0.15);display:flex;align-items:center;justify-content:center;font-weight:700;color:var(--green);flex-shrink:0;font-family:var(--fh);}
  .u-name{font-size:13px;font-weight:500;color:var(--text);}
  .u-role{font-size:11px;color:var(--text3);}

  /* Main */
  .main{flex:1;overflow:auto;}
  .topbar{padding:20px 28px 0;display:flex;align-items:flex-start;justify-content:space-between;gap:12px;}
  .page-title{font-family:var(--fh);font-size:22px;font-weight:700;letter-spacing:-.02em;}
  .page-sub{font-size:13px;color:var(--text3);margin-top:2px;}
  .topbar-actions{display:flex;gap:8px;flex-shrink:0;flex-wrap:wrap;justify-content:flex-end;}
  .btn{padding:9px 18px;border-radius:8px;font-size:13px;font-weight:500;border:none;transition:all .15s;display:inline-flex;align-items:center;gap:6px;white-space:nowrap;}
  .btn-primary{background:var(--green);color:#0a1f14;}
  .btn-primary:hover{background:#5de89a;}
  .btn-ghost{background:var(--bg3);color:var(--text2);border:1px solid var(--border2);}
  .btn-ghost:hover{color:var(--text);}
  .btn-danger{background:var(--red2);color:var(--red);border:1px solid rgba(255,95,87,0.2);}
  .btn-sm{padding:5px 11px;font-size:12px;}
  .content{padding:20px 28px 40px;}

  /* Cards */
  .card{background:var(--bg2);border:1px solid var(--border);border-radius:var(--rl);}
  .card-hd{padding:14px 20px;border-bottom:1px solid var(--border);display:flex;align-items:center;justify-content:space-between;}
  .card-title{font-family:var(--fh);font-size:14px;font-weight:600;}

  /* Stats */
  .stat-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:14px;margin-bottom:20px;}
  .stat-card{background:var(--bg2);border:1px solid var(--border);border-radius:var(--rl);padding:18px 20px;}
  .stat-lbl{font-size:11px;color:var(--text3);text-transform:uppercase;letter-spacing:.06em;margin-bottom:8px;}
  .stat-val{font-family:var(--fh);font-size:26px;font-weight:700;line-height:1;}
  .stat-d{font-size:12px;margin-top:5px;}
  .up{color:var(--green);} .down{color:var(--red);} .neutral{color:var(--text3);}

  /* Table */
  .tbl{width:100%;border-collapse:collapse;}
  .tbl th{font-size:11px;font-weight:500;color:var(--text3);text-transform:uppercase;letter-spacing:.06em;padding:10px 14px;text-align:left;border-bottom:1px solid var(--border);}
  .tbl td{padding:11px 14px;font-size:13px;color:var(--text2);border-bottom:1px solid var(--border);vertical-align:middle;}
  .tbl tr:last-child td{border-bottom:none;}
  .tbl tr:hover td{background:var(--bg3);}
  .name{color:var(--text);font-weight:500;}

  /* Tags */
  .tag{display:inline-block;font-size:11px;font-weight:500;padding:3px 9px;border-radius:99px;}
  .tg{background:var(--green2);color:var(--green);}
  .ta{background:var(--amber2);color:var(--amber);}
  .tr{background:var(--red2);color:var(--red);}
  .tb{background:var(--blue2);color:var(--blue);}
  .tp{background:var(--purple2);color:var(--purple);}
  .tn{background:var(--bg3);color:var(--text2);}

  /* Progress */
  .prog-wrap{background:var(--bg3);border-radius:99px;overflow:hidden;}
  .prog-fill{border-radius:99px;transition:width .4s;}

  /* Pipeline */
  .board{display:grid;grid-template-columns:repeat(5,1fr);gap:12px;}
  .pcol{background:var(--bg2);border:1px solid var(--border);border-radius:var(--rl);overflow:hidden;}
  .pcol-hd{padding:11px 14px;border-bottom:1px solid var(--border);display:flex;align-items:center;justify-content:space-between;}
  .pcol-title{font-size:12px;font-weight:600;font-family:var(--fh);}
  .pcol-cnt{font-size:11px;color:var(--text3);background:var(--bg3);padding:2px 7px;border-radius:99px;}
  .pcards{padding:8px;display:flex;flex-direction:column;gap:7px;min-height:100px;}
  .deal-card{background:var(--bg3);border:1px solid var(--border);border-radius:8px;padding:11px;cursor:pointer;transition:border-color .15s;}
  .deal-card:hover{border-color:var(--border2);}
  .deal-card.stale{border-color:rgba(255,95,87,0.3);background:rgba(255,95,87,0.04);}
  .deal-name{font-size:13px;font-weight:500;color:var(--text);margin-bottom:5px;}
  .deal-val{font-size:12px;color:var(--green);font-weight:500;}
  .deal-meta{font-size:11px;color:var(--text3);display:flex;justify-content:space-between;margin-top:5px;}
  .stale-badge{font-size:10px;color:var(--red);background:var(--red2);padding:1px 6px;border-radius:99px;margin-top:4px;display:inline-block;}

  /* Modal */
  .overlay{position:fixed;inset:0;background:rgba(0,0,0,.75);display:flex;align-items:center;justify-content:center;z-index:100;backdrop-filter:blur(4px);}
  .modal{background:var(--bg2);border:1px solid var(--border2);border-radius:var(--rl);width:480px;max-height:88vh;overflow-y:auto;}
  .modal-hd{padding:18px 24px 14px;border-bottom:1px solid var(--border);display:flex;align-items:center;justify-content:space-between;}
  .modal-title{font-family:var(--fh);font-size:16px;font-weight:600;}
  .modal-x{background:none;border:none;color:var(--text3);font-size:20px;cursor:pointer;line-height:1;}
  .modal-x:hover{color:var(--text);}
  .modal-body{padding:18px 24px;}
  .modal-ft{padding:14px 24px;border-top:1px solid var(--border);display:flex;gap:10px;justify-content:flex-end;}

  /* Form */
  .fg{margin-bottom:14px;}
  .fl{font-size:11px;font-weight:500;color:var(--text2);margin-bottom:5px;display:block;text-transform:uppercase;letter-spacing:.04em;}
  .fi{width:100%;background:var(--bg3);border:1px solid var(--border2);border-radius:8px;padding:9px 12px;font-size:13px;color:var(--text);outline:none;transition:border-color .15s;}
  .fi:focus{border-color:var(--green);}
  .fi::placeholder{color:var(--text3);}
  select.fi option{background:var(--bg2);}
  textarea.fi{resize:vertical;min-height:72px;line-height:1.5;}

  /* Login */
  .login-wrap{min-height:100vh;display:flex;align-items:center;justify-content:center;}
  .login-card{background:var(--bg2);border:1px solid var(--border);border-radius:var(--rl);padding:40px;width:380px;}
  .login-logo{font-family:var(--fh);font-size:26px;font-weight:700;margin-bottom:4px;}
  .login-logo span{color:var(--green);}
  .login-err{background:var(--red2);color:var(--red);font-size:13px;padding:10px 14px;border-radius:8px;margin-bottom:14px;}
  .demo-users{margin-top:22px;border-top:1px solid var(--border);padding-top:18px;}
  .demo-lbl{font-size:11px;color:var(--text3);text-transform:uppercase;letter-spacing:.06em;margin-bottom:10px;}
  .demo-u{display:flex;align-items:center;gap:10px;padding:8px 10px;border-radius:8px;background:var(--bg3);margin-bottom:6px;cursor:pointer;border:1px solid transparent;transition:border-color .15s;}
  .demo-u:hover{border-color:var(--green);}

  /* Goal bar */
  .goal-row{display:flex;align-items:center;gap:10px;padding:10px 0;border-bottom:1px solid var(--border);}
  .goal-row:last-child{border-bottom:none;}
  .goal-label{font-size:12px;color:var(--text2);width:120px;flex-shrink:0;}
  .goal-track{flex:1;height:7px;background:var(--bg3);border-radius:99px;overflow:hidden;}
  .goal-fill{height:100%;border-radius:99px;transition:width .3s;}
  .goal-pct{font-size:11px;color:var(--text3);width:36px;text-align:right;flex-shrink:0;}

  /* Notes feed */
  .note-item{display:flex;gap:10px;padding:10px 0;border-bottom:1px solid var(--border);}
  .note-item:last-child{border-bottom:none;}
  .note-dot{width:8px;height:8px;border-radius:50%;background:var(--green);flex-shrink:0;margin-top:5px;}
  .note-text{font-size:13px;color:var(--text2);line-height:1.5;flex:1;}
  .note-meta{font-size:11px;color:var(--text3);margin-top:2px;}

  /* Digest */
  .digest-box{background:var(--bg3);border-radius:var(--r);padding:20px;font-size:13px;color:var(--text2);line-height:1.9;white-space:pre-wrap;font-family:'DM Mono',monospace;border:1px solid var(--border);}

  /* Two col */
  .two-col{display:grid;grid-template-columns:1fr 1fr;gap:14px;}

  /* Empty */
  .empty{text-align:center;padding:32px 20px;color:var(--text3);font-size:13px;}
  .empty-icon{font-size:28px;margin-bottom:8px;}

  /* Win/loss */
  .wl-form{background:var(--bg3);border-radius:8px;padding:14px;border:1px solid var(--border);margin-top:12px;}
  .wl-title{font-size:12px;font-weight:500;color:var(--text2);margin-bottom:10px;text-transform:uppercase;letter-spacing:.04em;}
`;

const STAGES = ["Prospecting","Discovery","Proposal Sent","Verbal Yes","Closed Won"];
const ACT_TYPES = ["Cold calls","Emails sent","Demos booked","Follow-ups","LinkedIn messages","Proposals sent"];
const STAGE_WEIGHT = { "Prospecting":0.1,"Discovery":0.25,"Proposal Sent":0.5,"Verbal Yes":0.8,"Closed Won":1 };

const ini = n => n.split(' ').map(x=>x[0]).join('');
const fmt$ = n => '$'+Number(n).toLocaleString();
const today = () => new Date().toISOString().split('T')[0];
const monthNow = () => new Date().toISOString().slice(0,7);
const uid = () => Math.random().toString(36).slice(2,9);
const daysSince = d => Math.floor((Date.now()-new Date(d).getTime())/86400000);

// ── Login ────────────────────────────────────────────────────────────
function Login({users,onLogin}){
  const [email,setEmail]=useState('');
  const [err,setErr]=useState('');
  function go(e){e.preventDefault();const u=users.find(u=>u.email.toLowerCase()===email.trim().toLowerCase());u?onLogin(u.id):setErr('No account found.');}
  return(
    <div className="login-wrap">
      <div className="login-card">
        <div className="login-logo">Rep<span>Desk</span></div>
        <div style={{fontSize:13,color:'var(--text3)',marginBottom:28}}>Sales accountability for small teams</div>
        {err&&<div className="login-err">{err}</div>}
        <form onSubmit={go}>
          <div className="fg"><label className="fl">Email</label><input className="fi" type="email" placeholder="you@company.com" value={email} onChange={e=>setEmail(e.target.value)} autoFocus/></div>
          <button className="btn btn-primary" style={{width:'100%',justifyContent:'center'}} type="submit">Sign in →</button>
        </form>
        <div className="demo-users">
          <div className="demo-lbl">Demo accounts</div>
          {users.map(u=>(
            <div key={u.id} className="demo-u" onClick={()=>onLogin(u.id)}>
              <div className="avatar" style={{width:28,height:28,fontSize:11}}>{ini(u.name)}</div>
              <div style={{fontSize:12,color:'var(--text2)'}}><strong style={{display:'block',fontSize:13,color:'var(--text)'}}>{u.name}</strong>{u.role==='manager'?'Manager':'Sales Rep'} · {u.email}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ── Dashboard ────────────────────────────────────────────────────────
function Dashboard({data,currentUser}){
  const t=today(),m=monthNow();
  const todayActs=data.activities.filter(a=>a.date===t);
  const calls=todayActs.filter(a=>a.type==='Cold calls').reduce((s,a)=>s+a.count,0);
  const demos=todayActs.filter(a=>a.type==='Demos booked').reduce((s,a)=>s+a.count,0);
  const open=data.deals.filter(d=>d.stage!=='Closed Won');
  const pipeVal=open.reduce((s,d)=>s+d.value,0);
  const forecasted=data.deals.reduce((s,d)=>s+d.value*(STAGE_WEIGHT[d.stage]||0),0);
  const staleDeals=open.filter(d=>daysSince(d.lastMoved)>=7);

  const reps=data.users.filter(u=>u.role==='rep').map(u=>{
    const qr=data.quotaRecords.find(q=>q.userId===u.id&&q.month===m);
    const pct=qr?Math.round((qr.closed/u.quota)*100):0;
    const acts=data.activities.filter(a=>a.userId===u.id&&a.date===t);
    return{...u,closed:qr?.closed||0,pct,todayCount:acts.reduce((s,a)=>s+a.count,0)};
  });

  const recent=[...data.activities].sort((a,b)=>b.date.localeCompare(a.date)).slice(0,5);

  return(
    <div>
      <div className="topbar"><div><div className="page-title">Dashboard</div><div className="page-sub">Good morning, {currentUser.name.split(' ')[0]}</div></div></div>
      <div className="content">
        {staleDeals.length>0&&(
          <div style={{background:'rgba(255,95,87,0.08)',border:'1px solid rgba(255,95,87,0.2)',borderRadius:10,padding:'12px 16px',marginBottom:16,display:'flex',alignItems:'center',gap:10}}>
            <span style={{fontSize:16}}>⚠️</span>
            <span style={{fontSize:13,color:'var(--red)'}}><strong>{staleDeals.length} deal{staleDeals.length>1?'s':''}</strong> haven't moved in 7+ days: {staleDeals.map(d=>d.name).join(', ')}</span>
          </div>
        )}
        <div className="stat-grid">
          <div className="stat-card"><div className="stat-lbl">Calls today</div><div className="stat-val">{calls}</div><div className="stat-d neutral">all reps combined</div></div>
          <div className="stat-card"><div className="stat-lbl">Demos booked</div><div className="stat-val">{demos}</div><div className="stat-d up">today</div></div>
          <div className="stat-card"><div className="stat-lbl">Open pipeline</div><div className="stat-val" style={{fontSize:20}}>{fmt$(pipeVal)}</div><div className="stat-d neutral">{open.length} active deals</div></div>
          <div className="stat-card"><div className="stat-lbl">Forecasted close</div><div className="stat-val" style={{fontSize:20}}>{fmt$(Math.round(forecasted))}</div><div className="stat-d neutral">weighted by stage</div></div>
        </div>
        <div className="two-col" style={{marginBottom:14}}>
          <div className="card">
            <div className="card-hd"><span className="card-title">Quota progress</span><span style={{fontSize:11,color:'var(--text3)'}}>{m}</span></div>
            <div style={{padding:'14px 20px'}}>
              {reps.map(r=>(
                <div key={r.id} style={{marginBottom:14}}>
                  <div style={{display:'flex',justifyContent:'space-between',marginBottom:5,alignItems:'center'}}>
                    <div style={{display:'flex',alignItems:'center',gap:8}}><div className="avatar" style={{width:26,height:26,fontSize:10}}>{ini(r.name)}</div><span style={{fontSize:13,fontWeight:500,color:'var(--text)'}}>{r.name}</span></div>
                    <span style={{fontSize:12,color:r.pct>=100?'var(--green)':r.pct>=60?'var(--amber)':'var(--red)'}}>{r.pct}%</span>
                  </div>
                  <div className="prog-wrap" style={{height:6}}>
                    <div className="prog-fill" style={{width:Math.min(r.pct,100)+'%',height:6,background:r.pct>=100?'var(--green)':r.pct>=60?'var(--amber)':'var(--red)'}}/>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="card">
            <div className="card-hd"><span className="card-title">Recent activity</span></div>
            <div style={{overflowX:'auto'}}>
              <table className="tbl">
                <thead><tr><th>Rep</th><th>Type</th><th>Count</th><th>Date</th></tr></thead>
                <tbody>{recent.map(a=>{const u=data.users.find(u=>u.id===a.userId);return(<tr key={a.id}><td><span className="name">{u?.name}</span></td><td><span className="tag tn">{a.type}</span></td><td style={{color:'var(--text)',fontWeight:500}}>{a.count}</td><td>{a.date}</td></tr>);})}</tbody>
              </table>
            </div>
          </div>
        </div>
        <div className="card">
          <div className="card-hd"><span className="card-title">Today's rep status</span></div>
          <table className="tbl">
            <thead><tr><th>Rep</th><th>Activities today</th><th>Total count</th><th>Status</th></tr></thead>
            <tbody>{reps.map(r=>(<tr key={r.id}><td><div style={{display:'flex',alignItems:'center',gap:8}}><div className="avatar" style={{width:26,height:26,fontSize:10}}>{ini(r.name)}</div><span className="name">{r.name}</span></div></td><td>{data.activities.filter(a=>a.userId===r.id&&a.date===t).length} entries</td><td style={{color:'var(--text)',fontWeight:600}}>{r.todayCount}</td><td><span className={`tag ${r.todayCount>20?'tg':r.todayCount>5?'ta':'tr'}`}>{r.todayCount>20?'Active':r.todayCount>5?'Light':'No log'}</span></td></tr>))}</tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// ── Activity Log ─────────────────────────────────────────────────────
function ActivityLog({data,setData,currentUser}){
  const [show,setShow]=useState(false);
  const [form,setForm]=useState({userId:currentUser.id,date:today(),type:'Cold calls',count:'',notes:''});
  const sorted=[...data.activities].sort((a,b)=>b.date.localeCompare(a.date));

  function save(){
    if(!form.count)return;
    const a={id:uid(),...form,count:parseInt(form.count)};
    setData(d=>{const nd={...d,activities:[a,...d.activities]};saveData(nd);return nd;});
    setShow(false);setForm({userId:currentUser.id,date:today(),type:'Cold calls',count:'',notes:''});
  }
  function del(id){setData(d=>{const nd={...d,activities:d.activities.filter(a=>a.id!==id)};saveData(nd);return nd;});}

  function exportCSV(){
    const rows=[['Rep','Date','Type','Count','Notes'],...sorted.map(a=>{const u=data.users.find(u=>u.id===a.userId);return[u?.name,a.date,a.type,a.count,a.notes];})];
    const csv=rows.map(r=>r.map(c=>`"${String(c).replace(/"/g,'""')}"`).join(',')).join('\n');
    const b=new Blob([csv],{type:'text/csv'});const url=URL.createObjectURL(b);
    const a=document.createElement('a');a.href=url;a.download='repdesk-activity.csv';a.click();URL.revokeObjectURL(url);
  }

  // Goals for today
  const goals=data.activityGoals;
  const repGoals=goals.filter(g=>g.userId===currentUser.id);
  const todayActs=data.activities.filter(a=>a.userId===currentUser.id&&a.date===today());

  return(
    <div>
      <div className="topbar">
        <div><div className="page-title">Activity Log</div><div className="page-sub">Track daily outreach</div></div>
        <div className="topbar-actions">
          <button className="btn btn-ghost" onClick={exportCSV}>↓ Export CSV</button>
          <button className="btn btn-primary" onClick={()=>setShow(true)}>+ Log activity</button>
        </div>
      </div>
      <div className="content">
        {repGoals.length>0&&(
          <div className="card" style={{marginBottom:14}}>
            <div className="card-hd"><span className="card-title">Your daily goals — {today()}</span></div>
            <div style={{padding:'12px 20px'}}>
              {repGoals.map(g=>{
                const done=todayActs.filter(a=>a.type===g.type).reduce((s,a)=>s+a.count,0);
                const pct=Math.min(Math.round((done/g.dailyTarget)*100),100);
                return(
                  <div key={g.type} className="goal-row">
                    <div className="goal-label">{g.type}</div>
                    <div className="goal-track"><div className="goal-fill" style={{width:pct+'%',background:pct>=100?'var(--green)':pct>=60?'var(--amber)':'var(--blue)'}}/></div>
                    <div className="goal-pct">{done}/{g.dailyTarget}</div>
                    {pct>=100&&<span className="tag tg" style={{fontSize:10}}>✓ Done</span>}
                  </div>
                );
              })}
            </div>
          </div>
        )}
        <div className="card">
          <div style={{overflowX:'auto'}}>
            <table className="tbl">
              <thead><tr><th>Rep</th><th>Date</th><th>Type</th><th>Count</th><th>Notes</th><th></th></tr></thead>
              <tbody>
                {sorted.length===0&&<tr><td colSpan={6}><div className="empty"><div className="empty-icon">📋</div>No activities yet</div></td></tr>}
                {sorted.map(a=>{const u=data.users.find(u=>u.id===a.userId);return(
                  <tr key={a.id}>
                    <td><div style={{display:'flex',alignItems:'center',gap:8}}><div className="avatar" style={{width:26,height:26,fontSize:10}}>{ini(u?.name||'?')}</div><span className="name">{u?.name}</span></div></td>
                    <td>{a.date}</td><td><span className="tag tn">{a.type}</span></td>
                    <td style={{color:'var(--text)',fontWeight:600,fontSize:15}}>{a.count}</td>
                    <td style={{maxWidth:180,whiteSpace:'nowrap',overflow:'hidden',textOverflow:'ellipsis'}}>{a.notes}</td>
                    <td><button className="btn btn-danger btn-sm" onClick={()=>del(a.id)}>✕</button></td>
                  </tr>
                );})}
              </tbody>
            </table>
          </div>
        </div>
      </div>
      {show&&<Modal title="Log activity" onClose={()=>setShow(false)} onSave={save} saveLabel="Save">
        <div className="fg"><label className="fl">Rep</label><select className="fi" value={form.userId} onChange={e=>setForm(f=>({...f,userId:e.target.value}))}>{data.users.map(u=><option key={u.id} value={u.id}>{u.name}</option>)}</select></div>
        <div className="fg"><label className="fl">Date</label><input className="fi" type="date" value={form.date} onChange={e=>setForm(f=>({...f,date:e.target.value}))}/></div>
        <div className="fg"><label className="fl">Type</label><select className="fi" value={form.type} onChange={e=>setForm(f=>({...f,type:e.target.value}))}>{ACT_TYPES.map(t=><option key={t}>{t}</option>)}</select></div>
        <div className="fg"><label className="fl">Count</label><input className="fi" type="number" min="1" placeholder="24" value={form.count} onChange={e=>setForm(f=>({...f,count:e.target.value}))}/></div>
        <div className="fg"><label className="fl">Notes</label><input className="fi" placeholder="Optional context..." value={form.notes} onChange={e=>setForm(f=>({...f,notes:e.target.value}))}/></div>
      </Modal>}
    </div>
  );
}

// ── Pipeline ─────────────────────────────────────────────────────────
function Pipeline({data,setData,currentUser}){
  const [show,setShow]=useState(false);
  const [editing,setEditing]=useState(null);
  const [noteText,setNoteText]=useState('');
  const [form,setForm]=useState({name:'',stage:'Prospecting',value:'',closeDate:'',repId:currentUser.id,notes:'',winLossReason:''});

  function openNew(){setEditing(null);setForm({name:'',stage:'Prospecting',value:'',closeDate:'',repId:currentUser.id,notes:'',winLossReason:''});setShow(true);}
  function openEdit(d){setEditing(d.id);setForm({name:d.name,stage:d.stage,value:d.value,closeDate:d.closeDate,repId:d.repId,notes:d.notes,winLossReason:d.winLossReason||''});setShow(true);}

  function save(){
    if(!form.name||!form.value)return;
    const t=today();
    if(editing){
      setData(d=>{const nd={...d,deals:d.deals.map(dl=>dl.id===editing?{...dl,...form,value:parseInt(form.value),lastMoved:dl.stage!==form.stage?t:dl.lastMoved}:dl)};saveData(nd);return nd;});
    }else{
      setData(d=>{const nd={...d,deals:[...d.deals,{id:uid(),...form,value:parseInt(form.value),lastMoved:t,dealNotes:[]}]};saveData(nd);return nd;});
    }
    setShow(false);
  }

  function addNote(){
    if(!noteText.trim()||!editing)return;
    const n={id:uid(),text:noteText.trim(),date:today(),userId:currentUser.id};
    setData(d=>{const nd={...d,deals:d.deals.map(dl=>dl.id===editing?{...dl,dealNotes:[...(dl.dealNotes||[]),n]}:dl)};saveData(nd);return nd;});
    setNoteText('');
  }

  function del(id){setData(d=>{const nd={...d,deals:d.deals.filter(dl=>dl.id!==id)};saveData(nd);return nd;});setShow(false);}

  function move(deal,dir){
    const idx=STAGES.indexOf(deal.stage);const next=STAGES[idx+dir];if(!next)return;
    setData(d=>{const nd={...d,deals:d.deals.map(dl=>dl.id===deal.id?{...dl,stage:next,lastMoved:today()}:dl)};saveData(nd);return nd;});
  }

  function exportCSV(){
    const rows=[['Deal','Stage','Value','Close Date','Rep','Notes'],...data.deals.map(dl=>{const u=data.users.find(u=>u.id===dl.repId);return[dl.name,dl.stage,dl.value,dl.closeDate,u?.name,dl.notes];})];
    const csv=rows.map(r=>r.map(c=>`"${String(c||'').replace(/"/g,'""')}"`).join(',')).join('\n');
    const b=new Blob([csv],{type:'text/csv'});const url=URL.createObjectURL(b);
    const a=document.createElement('a');a.href=url;a.download='repdesk-pipeline.csv';a.click();URL.revokeObjectURL(url);
  }

  const editingDeal=editing?data.deals.find(d=>d.id===editing):null;
  const isTerminal=editingDeal&&(editingDeal.stage==='Closed Won'||editingDeal.stage==='Closed Lost');

  return(
    <div>
      <div className="topbar">
        <div><div className="page-title">Pipeline</div><div className="page-sub">{data.deals.filter(d=>d.stage!=='Closed Won').length} active · {fmt$(data.deals.filter(d=>d.stage!=='Closed Won').reduce((s,d)=>s+d.value,0))} open</div></div>
        <div className="topbar-actions">
          <button className="btn btn-ghost" onClick={exportCSV}>↓ Export CSV</button>
          <button className="btn btn-primary" onClick={openNew}>+ Add deal</button>
        </div>
      </div>
      <div className="content">
        <div className="board">
          {STAGES.map(stage=>{
            const deals=data.deals.filter(d=>d.stage===stage);
            return(
              <div key={stage} className="pcol">
                <div className="pcol-hd"><span className="pcol-title">{stage}</span><span className="pcol-cnt">{deals.length}</span></div>
                <div className="pcards">
                  {deals.map(deal=>{
                    const rep=data.users.find(u=>u.id===deal.repId);
                    const stale=daysSince(deal.lastMoved)>=7&&stage!=='Closed Won';
                    return(
                      <div key={deal.id} className={`deal-card${stale?' stale':''}`} onClick={()=>openEdit(deal)}>
                        <div className="deal-name">{deal.name}</div>
                        <div className="deal-val">{fmt$(deal.value)}</div>
                        <div className="deal-meta"><span>{rep?.name}</span><span>{deal.closeDate}</span></div>
                        {stale&&<div className="stale-badge">⚠ {daysSince(deal.lastMoved)}d stale</div>}
                        <div style={{display:'flex',gap:4,marginTop:8}} onClick={e=>e.stopPropagation()}>
                          {STAGES.indexOf(stage)>0&&<button className="btn btn-ghost btn-sm" style={{fontSize:10,padding:'3px 7px'}} onClick={()=>move(deal,-1)}>← Back</button>}
                          {STAGES.indexOf(stage)<STAGES.length-1&&<button className="btn btn-primary btn-sm" style={{fontSize:10,padding:'3px 7px'}} onClick={()=>move(deal,1)}>Next →</button>}
                        </div>
                      </div>
                    );
                  })}
                  {deals.length===0&&<div style={{textAlign:'center',padding:'18px 0',fontSize:12,color:'var(--text3)'}}>Empty</div>}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {show&&(
        <div className="overlay" onClick={e=>e.target===e.currentTarget&&setShow(false)}>
          <div className="modal">
            <div className="modal-hd">
              <span className="modal-title">{editing?'Edit deal':'Add deal'}</span>
              <div style={{display:'flex',gap:8,alignItems:'center'}}>
                {editing&&<button className="btn btn-danger btn-sm" onClick={()=>del(editing)}>Delete</button>}
                <button className="modal-x" onClick={()=>setShow(false)}>×</button>
              </div>
            </div>
            <div className="modal-body">
              <div className="fg"><label className="fl">Deal name</label><input className="fi" placeholder="Acme Corp" value={form.name} onChange={e=>setForm(f=>({...f,name:e.target.value}))}/></div>
              <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:12}}>
                <div className="fg"><label className="fl">Value ($)</label><input className="fi" type="number" placeholder="4800" value={form.value} onChange={e=>setForm(f=>({...f,value:e.target.value}))}/></div>
                <div className="fg"><label className="fl">Close date</label><input className="fi" type="date" value={form.closeDate} onChange={e=>setForm(f=>({...f,closeDate:e.target.value}))}/></div>
              </div>
              <div className="fg"><label className="fl">Stage</label><select className="fi" value={form.stage} onChange={e=>setForm(f=>({...f,stage:e.target.value}))}>{STAGES.map(s=><option key={s}>{s}</option>)}</select></div>
              <div className="fg"><label className="fl">Rep</label><select className="fi" value={form.repId} onChange={e=>setForm(f=>({...f,repId:e.target.value}))}>{data.users.map(u=><option key={u.id} value={u.id}>{u.name}</option>)}</select></div>
              <div className="fg"><label className="fl">Notes</label><input className="fi" placeholder="Any context..." value={form.notes} onChange={e=>setForm(f=>({...f,notes:e.target.value}))}/></div>
              {(form.stage==='Closed Won'||editingDeal?.stage==='Closed Won')&&(
                <div className="wl-form">
                  <div className="wl-title">🏆 Win reason</div>
                  <input className="fi" placeholder="Why did we win? (e.g. best price, fast setup, referral)" value={form.winLossReason} onChange={e=>setForm(f=>({...f,winLossReason:e.target.value}))}/>
                </div>
              )}
              {editing&&editingDeal&&(
                <div style={{marginTop:16}}>
                  <div className="fl" style={{marginBottom:10}}>Deal notes feed</div>
                  <div style={{maxHeight:180,overflowY:'auto',marginBottom:10}}>
                    {(editingDeal.dealNotes||[]).length===0&&<div style={{fontSize:12,color:'var(--text3)',padding:'8px 0'}}>No notes yet</div>}
                    {(editingDeal.dealNotes||[]).map(n=>{const u=data.users.find(u=>u.id===n.userId);return(
                      <div key={n.id} className="note-item">
                        <div className="note-dot"/>
                        <div><div className="note-text">{n.text}</div><div className="note-meta">{u?.name} · {n.date}</div></div>
                      </div>
                    );})}
                  </div>
                  <div style={{display:'flex',gap:8}}>
                    <input className="fi" placeholder="Add a note..." value={noteText} onChange={e=>setNoteText(e.target.value)} onKeyDown={e=>e.key==='Enter'&&addNote()} style={{flex:1}}/>
                    <button className="btn btn-ghost" onClick={addNote}>Add</button>
                  </div>
                </div>
              )}
            </div>
            <div className="modal-ft">
              <button className="btn btn-ghost" onClick={()=>setShow(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={save}>{editing?'Save changes':'Add deal'}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ── Quota Tracker ────────────────────────────────────────────────────
function QuotaTracker({data,setData}){
  const [show,setShow]=useState(false);
  const [form,setForm]=useState({userId:data.users[0]?.id,month:monthNow(),closed:''});
  const m=monthNow();
  const reps=data.users.filter(u=>u.role==='rep').map(u=>{
    const qr=data.quotaRecords.find(q=>q.userId===u.id&&q.month===m);
    const pct=qr?Math.round((qr.closed/u.quota)*100):0;
    const acts=data.activities.filter(a=>a.userId===u.id&&a.date.startsWith(m)).reduce((s,a)=>s+a.count,0);
    return{...u,closed:qr?.closed||0,pct,acts};
  });
  const tQ=reps.reduce((s,r)=>s+r.quota,0),tC=reps.reduce((s,r)=>s+r.closed,0);
  const tP=tQ?Math.round((tC/tQ)*100):0;

  function save(){
    if(!form.closed)return;
    const ex=data.quotaRecords.find(q=>q.userId===form.userId&&q.month===form.month);
    setData(d=>{const recs=ex?d.quotaRecords.map(q=>q.userId===form.userId&&q.month===form.month?{...q,closed:parseInt(form.closed)}:q):[...d.quotaRecords,{userId:form.userId,month:form.month,closed:parseInt(form.closed)}];const nd={...d,quotaRecords:recs};saveData(nd);return nd;});
    setShow(false);
  }

  return(
    <div>
      <div className="topbar">
        <div><div className="page-title">Quota Tracker</div><div className="page-sub">{m} · team at {tP}%</div></div>
        <button className="btn btn-primary" onClick={()=>setShow(true)}>+ Update</button>
      </div>
      <div className="content">
        <div className="stat-grid" style={{gridTemplateColumns:'repeat(3,1fr)'}}>
          <div className="stat-card"><div className="stat-lbl">Team quota</div><div className="stat-val" style={{fontSize:20}}>{fmt$(tQ)}</div></div>
          <div className="stat-card"><div className="stat-lbl">Total closed</div><div className="stat-val" style={{fontSize:20}}>{fmt$(tC)}</div><div className="stat-d up">{tP}% to goal</div></div>
          <div className="stat-card"><div className="stat-lbl">Remaining</div><div className="stat-val" style={{fontSize:20}}>{fmt$(Math.max(0,tQ-tC))}</div></div>
        </div>
        {reps.map(r=>(
          <div key={r.id} className="card" style={{marginBottom:12}}>
            <div style={{padding:'16px 20px'}}>
              <div style={{display:'flex',alignItems:'center',gap:12,marginBottom:14}}>
                <div className="avatar" style={{width:38,height:38,fontSize:13}}>{ini(r.name)}</div>
                <div style={{flex:1}}><div style={{fontFamily:'var(--fh)',fontWeight:600,fontSize:15}}>{r.name}</div><div style={{fontSize:12,color:'var(--text3)'}}>Sales Rep</div></div>
                <span className={`tag ${r.pct>=100?'tg':r.pct>=60?'ta':'tr'}`}>{r.pct>=100?'🎯 Above quota':r.pct>=60?'📈 On track':'⚠ Behind'}</span>
              </div>
              <div style={{display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:10,marginBottom:14}}>
                {[['Quota',fmt$(r.quota),'var(--text2)'],['Closed',fmt$(r.closed),'var(--green)'],['Activities',r.acts,'var(--blue)']].map(([l,v,c])=>(
                  <div key={l} style={{background:'var(--bg3)',borderRadius:8,padding:'10px 14px'}}>
                    <div style={{fontSize:11,color:'var(--text3)',textTransform:'uppercase',letterSpacing:'.06em',marginBottom:4}}>{l}</div>
                    <div style={{fontSize:17,fontWeight:700,color:c,fontFamily:'var(--fh)'}}>{v}</div>
                  </div>
                ))}
              </div>
              <div className="prog-wrap" style={{height:7}}>
                <div className="prog-fill" style={{width:Math.min(r.pct,100)+'%',height:7,background:r.pct>=100?'var(--green)':r.pct>=60?'var(--amber)':'var(--red)'}}/>
              </div>
              <div style={{fontSize:12,color:'var(--text3)',textAlign:'right',marginTop:4}}>{r.pct}% · {fmt$(Math.max(0,r.quota-r.closed))} remaining</div>
            </div>
          </div>
        ))}
      </div>
      {show&&<Modal title="Update quota" onClose={()=>setShow(false)} onSave={save} saveLabel="Save">
        <div className="fg"><label className="fl">Rep</label><select className="fi" value={form.userId} onChange={e=>setForm(f=>({...f,userId:e.target.value}))}>{data.users.filter(u=>u.role==='rep').map(u=><option key={u.id} value={u.id}>{u.name}</option>)}</select></div>
        <div className="fg"><label className="fl">Month</label><input className="fi" type="month" value={form.month} onChange={e=>setForm(f=>({...f,month:e.target.value}))}/></div>
        <div className="fg"><label className="fl">Closed revenue ($)</label><input className="fi" type="number" placeholder="5200" value={form.closed} onChange={e=>setForm(f=>({...f,closed:e.target.value}))}/></div>
      </Modal>}
    </div>
  );
}

// ── Activity Goals ────────────────────────────────────────────────────
function Goals({data,setData}){
  const [show,setShow]=useState(false);
  const [form,setForm]=useState({userId:data.users[0]?.id,type:'Cold calls',dailyTarget:''});

  function save(){
    if(!form.dailyTarget)return;
    const ex=data.activityGoals?.find(g=>g.userId===form.userId&&g.type===form.type);
    setData(d=>{
      const goals=d.activityGoals||[];
      const updated=ex?goals.map(g=>g.userId===form.userId&&g.type===form.type?{...g,dailyTarget:parseInt(form.dailyTarget)}:g):[...goals,{userId:form.userId,type:form.type,dailyTarget:parseInt(form.dailyTarget)}];
      const nd={...d,activityGoals:updated};saveData(nd);return nd;
    });
    setShow(false);
  }
  function del(userId,type){setData(d=>{const nd={...d,activityGoals:(d.activityGoals||[]).filter(g=>!(g.userId===userId&&g.type===type))};saveData(nd);return nd;});}

  const goals=data.activityGoals||[];
  const t=today();

  return(
    <div>
      <div className="topbar">
        <div><div className="page-title">Activity Goals</div><div className="page-sub">Set daily targets per rep</div></div>
        <button className="btn btn-primary" onClick={()=>setShow(true)}>+ Set goal</button>
      </div>
      <div className="content">
        {data.users.filter(u=>u.role==='rep').map(u=>{
          const ug=goals.filter(g=>g.userId===u.id);
          const todayActs=data.activities.filter(a=>a.userId===u.id&&a.date===t);
          return(
            <div key={u.id} className="card" style={{marginBottom:12}}>
              <div className="card-hd">
                <div style={{display:'flex',alignItems:'center',gap:10}}>
                  <div className="avatar" style={{width:28,height:28,fontSize:11}}>{ini(u.name)}</div>
                  <span className="card-title">{u.name}</span>
                </div>
                <span style={{fontSize:11,color:'var(--text3)'}}>{ug.length} goals set</span>
              </div>
              <div style={{padding:'8px 20px 16px'}}>
                {ug.length===0&&<div className="empty" style={{padding:'20px 0'}}><div className="empty-icon">🎯</div>No goals set yet</div>}
                {ug.map(g=>{
                  const done=todayActs.filter(a=>a.type===g.type).reduce((s,a)=>s+a.count,0);
                  const pct=Math.min(Math.round((done/g.dailyTarget)*100),100);
                  return(
                    <div key={g.type} style={{display:'flex',alignItems:'center',gap:12,padding:'10px 0',borderBottom:'1px solid var(--border)'}}>
                      <div style={{width:130,fontSize:13,color:'var(--text)'}}>{g.type}</div>
                      <div style={{flex:1}}>
                        <div className="goal-track"><div className="goal-fill" style={{width:pct+'%',height:7,background:pct>=100?'var(--green)':pct>=60?'var(--amber)':'var(--blue)'}}/></div>
                      </div>
                      <div style={{fontSize:12,color:'var(--text2)',width:80,textAlign:'right'}}>{done} / {g.dailyTarget}/day</div>
                      <span className={`tag ${pct>=100?'tg':pct>=60?'ta':'tr'}`} style={{fontSize:10,width:50,textAlign:'center'}}>{pct}%</span>
                      <button className="btn btn-danger btn-sm" onClick={()=>del(u.id,g.type)}>✕</button>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
      {show&&<Modal title="Set daily goal" onClose={()=>setShow(false)} onSave={save} saveLabel="Save goal">
        <div className="fg"><label className="fl">Rep</label><select className="fi" value={form.userId} onChange={e=>setForm(f=>({...f,userId:e.target.value}))}>{data.users.filter(u=>u.role==='rep').map(u=><option key={u.id} value={u.id}>{u.name}</option>)}</select></div>
        <div className="fg"><label className="fl">Activity type</label><select className="fi" value={form.type} onChange={e=>setForm(f=>({...f,type:e.target.value}))}>{ACT_TYPES.map(t=><option key={t}>{t}</option>)}</select></div>
        <div className="fg"><label className="fl">Daily target</label><input className="fi" type="number" min="1" placeholder="e.g. 25" value={form.dailyTarget} onChange={e=>setForm(f=>({...f,dailyTarget:e.target.value}))}/></div>
      </Modal>}
    </div>
  );
}

// ── Weekly Digest ─────────────────────────────────────────────────────
function Digest({data}){
  const m=monthNow();
  const t=today();
  const lastWeek=Array.from({length:7},(_,i)=>{const d=new Date();d.setDate(d.getDate()-i);return d.toISOString().split('T')[0];});

  const reps=data.users.filter(u=>u.role==='rep');
  const weekActs=data.activities.filter(a=>lastWeek.includes(a.date));

  const lines=[];
  lines.push(`REPDESK — WEEKLY DIGEST`);
  lines.push(`Generated: ${t}`);
  lines.push(`─────────────────────────────────────`);
  lines.push('');
  lines.push('PIPELINE SUMMARY');
  STAGES.forEach(s=>{
    const deals=data.deals.filter(d=>d.stage===s);
    if(deals.length)lines.push(`  ${s}: ${deals.length} deal(s) · ${fmt$(deals.reduce((sum,d)=>sum+d.value,0))}`);
  });
  lines.push('');
  lines.push('QUOTA STANDINGS');
  reps.forEach(u=>{
    const qr=data.quotaRecords.find(q=>q.userId===u.id&&q.month===m);
    const pct=qr?Math.round((qr.closed/u.quota)*100):0;
    const bar='█'.repeat(Math.floor(pct/10))+'░'.repeat(10-Math.floor(pct/10));
    lines.push(`  ${u.name.padEnd(12)} ${bar} ${pct}%  (${fmt$(qr?.closed||0)} / ${fmt$(u.quota)})`);
  });
  lines.push('');
  lines.push('ACTIVITY THIS WEEK');
  reps.forEach(u=>{
    const acts=weekActs.filter(a=>a.userId===u.id);
    const total=acts.reduce((s,a)=>s+a.count,0);
    const byType={};acts.forEach(a=>{byType[a.type]=(byType[a.type]||0)+a.count;});
    lines.push(`  ${u.name}: ${total} total`);
    Object.entries(byType).forEach(([type,cnt])=>lines.push(`    · ${type}: ${cnt}`));
  });
  lines.push('');
  const stale=data.deals.filter(d=>d.stage!=='Closed Won'&&daysSince(d.lastMoved)>=7);
  if(stale.length){
    lines.push('⚠ STALE DEALS (7+ days no movement)');
    stale.forEach(d=>lines.push(`  · ${d.name} — ${daysSince(d.lastMoved)} days in "${d.stage}"`));
    lines.push('');
  }
  const won=data.deals.filter(d=>d.stage==='Closed Won'&&d.winLossReason);
  if(won.length){
    lines.push('🏆 WIN REASONS');
    won.forEach(d=>lines.push(`  · ${d.name}: "${d.winLossReason}"`));
    lines.push('');
  }
  lines.push('─────────────────────────────────────');
  lines.push('Powered by RepDesk · getrepdesk.com');

  const digest=lines.join('\n');

  function copy(){navigator.clipboard?.writeText(digest);}

  return(
    <div>
      <div className="topbar">
        <div><div className="page-title">Weekly Digest</div><div className="page-sub">Copy and send to your team every Monday</div></div>
        <button className="btn btn-ghost" onClick={copy}>⎘ Copy to clipboard</button>
      </div>
      <div className="content">
        <div className="digest-box">{digest}</div>
        <div style={{marginTop:12,fontSize:12,color:'var(--text3)'}}>Tip: paste this into an email or Slack message every Monday morning to keep the team aligned.</div>
      </div>
    </div>
  );
}

// ── Team ──────────────────────────────────────────────────────────────
function Team({data,setData}){
  const [show,setShow]=useState(false);
  const [form,setForm]=useState({name:'',email:'',role:'rep',quota:'8000'});
  function save(){
    if(!form.name||!form.email)return;
    setData(d=>{const nd={...d,users:[...d.users,{id:uid(),...form,quota:parseInt(form.quota)}]};saveData(nd);return nd;});
    setShow(false);setForm({name:'',email:'',role:'rep',quota:'8000'});
  }
  return(
    <div>
      <div className="topbar"><div><div className="page-title">Team</div><div className="page-sub">{data.users.length} members</div></div><button className="btn btn-primary" onClick={()=>setShow(true)}>+ Add rep</button></div>
      <div className="content">
        <div className="card">
          <table className="tbl">
            <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Quota</th></tr></thead>
            <tbody>{data.users.map(u=>(
              <tr key={u.id}>
                <td><div style={{display:'flex',alignItems:'center',gap:10}}><div className="avatar" style={{width:30,height:30,fontSize:12}}>{ini(u.name)}</div><span className="name">{u.name}</span></div></td>
                <td>{u.email}</td>
                <td><span className={`tag ${u.role==='manager'?'tp':'tb'}`}>{u.role}</span></td>
                <td style={{color:'var(--text)',fontWeight:500}}>{u.role==='manager'?'—':fmt$(u.quota)}</td>
              </tr>
            ))}</tbody>
          </table>
        </div>
      </div>
      {show&&<Modal title="Add team member" onClose={()=>setShow(false)} onSave={save} saveLabel="Add member">
        <div className="fg"><label className="fl">Full name</label><input className="fi" placeholder="Jane Smith" value={form.name} onChange={e=>setForm(f=>({...f,name:e.target.value}))}/></div>
        <div className="fg"><label className="fl">Email</label><input className="fi" type="email" placeholder="jane@company.com" value={form.email} onChange={e=>setForm(f=>({...f,email:e.target.value}))}/></div>
        <div className="fg"><label className="fl">Role</label><select className="fi" value={form.role} onChange={e=>setForm(f=>({...f,role:e.target.value}))}><option value="rep">Sales Rep</option><option value="manager">Manager</option></select></div>
        <div className="fg"><label className="fl">Monthly quota ($)</label><input className="fi" type="number" value={form.quota} onChange={e=>setForm(f=>({...f,quota:e.target.value}))}/></div>
      </Modal>}
    </div>
  );
}

// ── Shared Modal ──────────────────────────────────────────────────────
function Modal({title,children,onClose,onSave,saveLabel='Save'}){
  return(
    <div className="overlay" onClick={e=>e.target===e.currentTarget&&onClose()}>
      <div className="modal">
        <div className="modal-hd"><span className="modal-title">{title}</span><button className="modal-x" onClick={onClose}>×</button></div>
        <div className="modal-body">{children}</div>
        <div className="modal-ft"><button className="btn btn-ghost" onClick={onClose}>Cancel</button><button className="btn btn-primary" onClick={onSave}>{saveLabel}</button></div>
      </div>
    </div>
  );
}

// ── App Shell ─────────────────────────────────────────────────────────
const NAV=[
  {id:'dashboard',label:'Dashboard',icon:'⬛'},
  {id:'activity',label:'Activity Log',icon:'📋'},
  {id:'pipeline',label:'Pipeline',icon:'🎯'},
  {id:'quota',label:'Quota Tracker',icon:'📊'},
  {id:'goals',label:'Activity Goals',icon:'🏅'},
  {id:'digest',label:'Weekly Digest',icon:'📧'},
  {id:'team',label:'Team',icon:'👥'},
];

export default function App(){
  const [data,setData]=useState(()=>loadData());
  const [tab,setTab]=useState('dashboard');
  const [loggedIn,setLoggedIn]=useState(!!data.currentUserId);
  const currentUser=data.users.find(u=>u.id===data.currentUserId)||data.users[0];

  function login(id){setData(d=>{const nd={...d,currentUserId:id};saveData(nd);return nd;});setLoggedIn(true);}
  function logout(){setData(d=>{const nd={...d,currentUserId:null};saveData(nd);return nd;});setLoggedIn(false);}

  if(!loggedIn||!currentUser)return <><style>{styles}</style><Login users={data.users} onLogin={login}/></>;

  return(
    <>
      <style>{styles}</style>
      <div className="app">
        <div className="sb">
          <div className="sb-logo"><div className="logo">Rep<span>Desk</span></div><div className="logo-sub">Sales OS</div></div>
          <nav className="sb-nav">
            {NAV.map(n=>(
              <button key={n.id} className={`ni${tab===n.id?' active':''}`} onClick={()=>setTab(n.id)}>
                <span className="ni-icon">{n.icon}</span>{n.label}
              </button>
            ))}
          </nav>
          <div className="sb-user">
            <div className="u-row">
              <div className="avatar" style={{width:32,height:32,fontSize:12}}>{ini(currentUser.name)}</div>
              <div style={{flex:1,minWidth:0}}><div className="u-name" style={{whiteSpace:'nowrap',overflow:'hidden',textOverflow:'ellipsis'}}>{currentUser.name}</div><div className="u-role">{currentUser.role}</div></div>
              <button style={{background:'none',border:'none',color:'var(--text3)',fontSize:16,cursor:'pointer'}} onClick={logout} title="Sign out">↩</button>
            </div>
          </div>
        </div>
        <div className="main">
          {tab==='dashboard'&&<Dashboard data={data} currentUser={currentUser}/>}
          {tab==='activity'&&<ActivityLog data={data} setData={setData} currentUser={currentUser}/>}
          {tab==='pipeline'&&<Pipeline data={data} setData={setData} currentUser={currentUser}/>}
          {tab==='quota'&&<QuotaTracker data={data} setData={setData}/>}
          {tab==='goals'&&<Goals data={data} setData={setData}/>}
          {tab==='digest'&&<Digest data={data}/>}
          {tab==='team'&&<Team data={data} setData={setData}/>}
        </div>
      </div>
    </>
  );
}
