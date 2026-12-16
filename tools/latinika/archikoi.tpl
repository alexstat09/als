<!DOCTYPE html>
<html lang="el">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#1c1e23">
<title>{{TITLE}}</title>
<link rel="manifest" href="manifest.json">
<link rel="apple-touch-icon" href="apple-touch-icon.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Commissioner:wght@400;500;600;700&family=Literata:ital,opsz,wght@0,7..72,400;0,7..72,500;1,7..72,400&family=Instrument+Serif:ital@0;1&family=JetBrains+Mono:wght@400;500&display=swap">
<script src="vendor/supabase.min.js"></script>
<script src="sync.js" defer></script>
<script src="study-stamp.js"></script>
<style>
:root{
  --bg:oklch(23.5% .010 262);--s1:oklch(26.5% .010 262);--s2:oklch(29.5% .010 262);--s3:oklch(33% .010 262);
  --ink:#EEE9DF;--dim:rgba(238,233,223,.80);--faint:rgba(238,233,223,.56);
  --line:rgba(238,233,223,.08);--line2:rgba(238,233,223,.15);--line3:rgba(238,233,223,.24);
  --lat:92,206,198;--hit:232,178,92;--ok:159,216,154;
  --rd:"Literata","Noto Serif",Georgia,serif;--sans:"Commissioner",system-ui,-apple-system,sans-serif;
  --la:"Instrument Serif","Times New Roman",serif;--mono:"JetBrains Mono",ui-monospace,monospace;
  --ease:cubic-bezier(.16,1,.3,1);
}
*{box-sizing:border-box;margin:0;padding:0}
[hidden]{display:none!important}
html{background:var(--bg)}
body{background:var(--bg);color:var(--ink);font-family:var(--sans);font-size:15px;line-height:1.55;-webkit-font-smoothing:antialiased;min-height:100vh}
button{font:inherit;color:inherit;background:none;border:0;cursor:pointer}
.shell{max-width:1240px;margin:0 auto;padding:0 clamp(18px,3.4vw,48px) 120px}
.la{font-family:var(--la);letter-spacing:.005em}
.lbl{font-size:11.5px;font-weight:600;letter-spacing:.09em;color:var(--faint)}

/* ── πάνω γραμμή ── */
.top{display:flex;align-items:center;gap:16px;min-height:60px;border-bottom:1px solid var(--line);font-size:13.5px}
.top a{color:var(--ink);text-decoration:none;font-weight:500;display:inline-flex;align-items:center;gap:8px;min-height:44px}
.top a::before{content:"←";color:var(--faint)}
.top .wh{margin-left:auto;color:var(--faint);font-size:13px;display:flex;gap:8px;align-items:center}
.save{display:inline-flex;align-items:center;gap:7px}
.save i{width:6px;height:6px;border-radius:50%;background:rgb(var(--ok));opacity:.85}
.save.pulse i{animation:pulse .7s var(--ease)}
.save.s-wait i,.save.s-queued i{background:var(--faint)}
.save.s-fail i,.save.s-off i{background:rgb(var(--hit))}
.save.s-err i{background:#E8836F;opacity:1}
.save.s-fail,.save.s-off{color:var(--dim)}
.save.s-err{color:#E8836F}
#warn{padding-top:14px;display:flex;flex-direction:column;gap:8px}
.warn{border:1px solid rgba(232,131,111,.45);background:rgba(232,131,111,.08);color:var(--ink);border-radius:12px;padding:12px 16px;font-size:14px;line-height:1.5}
@keyframes pulse{0%{transform:scale(1)}40%{transform:scale(2.1)}100%{transform:scale(1)}}

/* ── εξώφυλλο ── */
.cover{display:grid;grid-template-columns:minmax(0,1fr) 300px;gap:64px;align-items:end;padding:44px 0 34px}
.eyebrow{font-size:13.5px;color:var(--dim);margin-bottom:12px}
.eyebrow b{color:rgb(var(--lat));font-weight:600}
h1{font-family:var(--rd);font-weight:400;font-size:52px;line-height:1.06;letter-spacing:-.012em}
h1 em{font-style:italic;color:rgb(var(--lat))}
.lead{font-family:var(--rd);font-size:18px;line-height:1.66;color:var(--dim);max-width:60ch;margin-top:16px}
.lead b{font-family:var(--sans);font-weight:600;font-size:15.5px;color:var(--ink)}
.face{text-align:right;border-left:1px solid var(--line);padding-left:28px}
.face .n{font-family:var(--la);font-size:96px;line-height:.86;color:rgb(var(--lat))}
.face .n small{font-size:40px;color:var(--faint)}
.face .l{margin-top:10px;font-size:13px;color:var(--dim);line-height:1.5}

/* ── ταινία ── */
.band{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));border-top:1px solid var(--line);border-bottom:1px solid var(--line)}
.band>div{padding:16px 22px 16px 0}
.band>div+div{padding-left:22px;border-left:1px solid var(--line)}
.band .bl{font-size:13px;color:var(--dim)}
.band .bn{font-size:26px;font-weight:600;margin-top:4px;font-variant-numeric:tabular-nums}
.band .bn small{font-size:14px;font-weight:400;color:var(--faint);margin-left:4px}
.band .bn.t{color:rgb(var(--lat))}.band .bn.h{color:rgb(var(--hit))}

/* ── κεφαλίδα ενότητας ── */
.sec{margin-top:64px}
.sh{display:flex;align-items:baseline;gap:18px;justify-content:space-between;flex-wrap:wrap;padding-bottom:14px;border-bottom:1px solid var(--line)}
.sh h2{font-family:var(--rd);font-weight:400;font-size:30px;line-height:1.15}
.sh h2 em{font-style:italic;color:var(--dim)}
.sh .r{display:flex;gap:10px;flex-wrap:wrap}

.chip{min-height:40px;padding:0 15px;border-radius:10px;border:1px solid var(--line2);font-size:13.5px;color:var(--dim);transition:border-color .2s,color .2s,background .2s,transform .12s}
.chip:hover{color:var(--ink);border-color:var(--line3)}
.chip:active{transform:scale(.97)}
.chip[aria-pressed=true]{color:var(--ink);border-color:rgba(var(--lat),.55);background:rgba(var(--lat),.08)}

/* ── χάρτης κειμένων ── */
.vol{margin-top:26px}
.vol>.lbl{display:flex;justify-content:space-between;margin-bottom:12px}
.vol>.lbl span{font-weight:400;letter-spacing:0}
.tg{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:10px}
.tx{position:relative;text-align:left;border:1px solid var(--line);border-radius:14px;padding:14px 16px 14px;min-height:132px;display:flex;flex-direction:column;gap:6px;
  background:linear-gradient(180deg,rgba(255,255,255,.03),rgba(255,255,255,.008));transition:border-color .2s,background .2s,transform .12s}
.tx:hover{border-color:var(--line3)}
.tx:active{transform:scale(.985)}
.tx .rn{display:flex;justify-content:space-between;align-items:baseline}
.tx .rn b{font-family:var(--la);font-weight:400;font-size:30px;line-height:1;color:var(--ink)}
.tx .ck{width:22px;height:22px;border-radius:7px;border:1px solid var(--line3);display:grid;place-items:center;transition:background .2s,border-color .2s}
.tx .ck svg{width:12px;height:12px;stroke:var(--bg);stroke-width:2.4;fill:none;opacity:0;transform:scale(.6);transition:opacity .2s,transform .25s var(--ease)}
.tx[aria-pressed=true]{border-color:rgba(var(--lat),.6);background:linear-gradient(180deg,rgba(var(--lat),.10),rgba(var(--lat),.03))}
.tx[aria-pressed=true] .ck{background:rgb(var(--lat));border-color:rgb(var(--lat))}
.tx[aria-pressed=true] .ck svg{opacity:1;transform:none}
.tx .t{font-family:var(--rd);font-size:14.5px;line-height:1.35;color:var(--dim)}
.tx .m{margin-top:auto;display:flex;flex-direction:column;gap:7px}
.ticks{display:flex;gap:2px}
.ticks i{flex:1 1 0;max-width:8px;min-width:2px;height:12px;border-radius:2px;background:var(--line2)}
.ticks i.k{background:rgb(var(--lat))}
.ticks i.h{background:rgb(var(--hit))}
.ticks i.s{background:rgba(var(--lat),.38)}
.tx .s{font-size:12.5px;color:var(--faint);font-variant-numeric:tabular-nums}
.tx.off{cursor:default;min-height:132px;border-style:dashed;background:none}
.tx.off:hover{border-color:var(--line)}
.tx.off:active{transform:none}
.tx.off .rn b{color:var(--faint)}
.tx.off .t{color:var(--faint);font-size:13.5px}

/* ── μπάρα έναρξης ── */
.go{position:sticky;bottom:18px;z-index:5;margin-top:28px;display:flex;align-items:center;gap:14px;flex-wrap:wrap;
  padding:12px 12px 12px 22px;border:1px solid var(--line2);border-radius:16px;background:oklch(27.5% .012 262);
  box-shadow:0 -14px 28px oklch(23.5% .010 262 / .9);transform:translateZ(0)}  /* ΑΔΙΑΦΑΝΗΣ, χωρίς blur: το backdrop-filter πάνω από 35 κάρτες ξαναζωγραφιζόταν σε κάθε καρέ του scroll */
.go .what{font-size:14.5px;color:var(--dim);flex:1 1 260px}
.go .what b{color:var(--ink);font-weight:600}
.tog{display:inline-flex;align-items:center;gap:10px;min-height:44px;font-size:13.5px;color:var(--dim)}
.tog .sw{width:34px;height:20px;border-radius:20px;background:var(--line2);position:relative;transition:background .2s}
.tog .sw::after{content:"";position:absolute;top:3px;left:3px;width:14px;height:14px;border-radius:50%;background:var(--ink);transition:transform .25s var(--ease)}
.tog[aria-pressed=true] .sw{background:rgb(var(--lat))}
.tog[aria-pressed=true] .sw::after{transform:translateX(14px);background:var(--bg)}
.btn{white-space:nowrap;flex:none;min-height:48px;padding:0 20px;border-radius:12px;font-weight:600;font-size:14.5px;display:inline-flex;align-items:center;gap:10px;transition:transform .12s,background .2s,opacity .2s}
.btn:active{transform:scale(.97)}
.btn.p{background:rgb(var(--lat));color:oklch(20% .02 200)}
.btn.p:hover{background:rgb(118,220,212)}
.btn.s{border:1px solid var(--line2);color:var(--ink)}
.btn.s:hover{border-color:var(--line3)}
.btn[disabled]{opacity:.38;cursor:not-allowed}
.btn .k{font-family:var(--mono);font-size:11px;font-weight:400;opacity:.65}

/* ── τα δύσκολα ── */
.hard{margin-top:22px;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:0 34px}
.hr{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:12px;align-items:baseline;padding:12px 0;border-bottom:1px solid var(--line)}
.hr .v{font-family:var(--la);font-size:20px}
.hr .v span{color:var(--faint)}
.hr .v .miss{color:rgb(var(--hit));text-decoration:underline;text-decoration-thickness:1px;text-underline-offset:4px}
.hr .w{font-size:12.5px;color:var(--faint);white-space:nowrap}
.empty{font-family:var(--rd);font-size:16px;color:var(--dim);padding:18px 0;max-width:62ch}

/* ══ ΚΑΡΤΕΣ ══ */
.view{padding-top:28px}
.vh{display:flex;align-items:center;gap:14px;justify-content:space-between;flex-wrap:wrap}
.back{min-height:44px;display:inline-flex;align-items:center;gap:8px;color:var(--dim);font-size:14px}
.back::before{content:"←";color:var(--faint)}
.back:hover{color:var(--ink)}
.vh .ttl{font-size:14px;color:var(--faint)}
.vh .ttl b{color:var(--ink);font-weight:600}
.rails{display:flex;gap:18px;margin:18px 0 0}
.seg{min-width:0;position:relative}
.seg .sl{display:flex;justify-content:space-between;gap:8px;align-items:baseline;margin-bottom:7px;font-size:12.5px;color:var(--faint);white-space:nowrap}
.seg .sl b{font-family:var(--la);font-weight:400;font-size:17px;color:var(--dim);transition:color .3s}
.seg.on .sl b{color:rgb(var(--lat))}
.seg.on .sl span{color:var(--dim)}
.rail{display:flex;gap:3px}
.rail i{flex:1;height:4px;border-radius:2px;background:var(--line2);transition:background .3s}
.rail i.k{background:rgb(var(--lat))}
.rail i.h{background:rgb(var(--hit))}
.rail i.c{background:var(--ink);opacity:.7}
/* 35 κείμενα: μόνο η ετικέτα του τρέχοντος, και αυτή γέρνει προς τα μέσα στο δεύτερο μισό */
.rails.many{gap:4px}
.rails.many .seg:not(.on) .sl{visibility:hidden}
.rails.many .seg.end .sl{justify-content:flex-end}
.rails.dense .rail{gap:0}
.rails.dense .rail i{border-radius:0;min-width:0}

.stage{max-width:760px;margin:40px auto 0}
.card{position:relative;border:1px solid var(--line2);border-radius:18px;background:linear-gradient(180deg,var(--s1),oklch(25% .010 262));min-height:440px;
  display:flex;flex-direction:column;box-shadow:inset 0 1px 0 rgba(255,255,255,.06)}
.chd{display:flex;justify-content:space-between;align-items:center;padding:16px 22px;border-bottom:1px solid var(--line);font-size:13px;color:var(--faint)}
.chd b{font-family:var(--la);font-weight:400;font-size:19px;color:rgb(var(--lat));margin-right:8px}
.cbody{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:34px 30px 26px;text-align:center}
.form{font-family:var(--la);font-size:88px;line-height:1;letter-spacing:.005em;transition:transform .5s var(--ease),font-size .5s var(--ease)}
.ctx{margin-top:26px;font-family:var(--la);font-size:21px;line-height:1.55;color:var(--dim);max-width:34em}
.ctx b{font-weight:400;color:var(--ink);background:linear-gradient(transparent 62%,rgba(var(--lat),.28) 62%)}
.ask{margin-top:26px;font-size:14px;color:var(--faint)}
.ask kbd{font-family:var(--mono);font-size:11.5px;border:1px solid var(--line2);border-radius:5px;padding:1px 6px;color:var(--dim)}

/* η πίσω όψη */
.card.rev .cbody{justify-content:flex-start;align-items:stretch;text-align:left;padding-top:26px}
.card.rev .form{font-size:44px}
.card.rev .ctx,.card.rev .ask{display:none}
.rhead{display:flex;align-items:baseline;gap:14px;flex-wrap:wrap}
.rhead .id{font-size:14px;color:var(--dim)}
.pp{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;margin-top:24px}
.pt{position:relative;text-align:left;border:1px solid var(--line2);border-radius:12px;padding:12px 14px 13px;min-height:84px;display:flex;flex-direction:column;justify-content:space-between;
  opacity:0;transform:translateY(8px);animation:pin .45s var(--ease) forwards;transition:border-color .2s,background .2s}
.pt:nth-child(2){animation-delay:.07s}.pt:nth-child(3){animation-delay:.14s}.pt:nth-child(4){animation-delay:.21s}
@keyframes pin{to{opacity:1;transform:none}}
.pt .pl{font-size:11.5px;color:var(--faint);letter-spacing:.02em}
.pt .pv{font-family:var(--la);font-size:25px;line-height:1.1;margin-top:8px;overflow-wrap:anywhere}
.pt .pv s{text-decoration:none;background:linear-gradient(rgb(var(--hit)),rgb(var(--hit))) no-repeat 0 58%/0 1.5px;transition:background-size .45s cubic-bezier(.65,0,.35,1)}
.pt:hover{border-color:var(--line3)}
.pt[aria-pressed=true]{border-color:rgba(var(--hit),.65);background:rgba(var(--hit),.07)}
.pt[aria-pressed=true] .pv s{background-size:100% 1.5px}
.pt[aria-pressed=true] .pl{color:rgb(var(--hit))}
.pt.none{cursor:default}
.pt.none .pv{color:var(--faint)}
.hint{margin-top:12px;font-size:13px;color:var(--faint)}
.facts{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:0 28px;margin-top:22px;border-top:1px solid var(--line)}
.facts>div{padding:12px 0;border-bottom:1px solid var(--line)}
.facts .fl{font-size:12px;color:var(--faint)}
.facts .fv{font-size:15px;color:var(--ink);margin-top:2px}
.note{margin-top:14px;font-family:var(--rd);font-size:15.5px;line-height:1.6;color:var(--dim)}
.note .la{font-size:17px;color:var(--ink)}
.cft{display:flex;gap:10px;padding:16px 22px;border-top:1px solid var(--line);justify-content:flex-end;flex-wrap:wrap}
.cft .btn{min-height:46px}
.btn.h{border:1px solid rgba(var(--hit),.55);color:rgb(var(--hit))}
.btn.h:hover{background:rgba(var(--hit),.07)}
.keys{text-align:center;margin-top:14px;font-size:12.5px;color:var(--faint)}
.keys kbd{font-family:var(--mono);font-size:11px;border:1px solid var(--line2);border-radius:5px;padding:1px 5px}

.flip-in{animation:fin .42s var(--ease)}
@keyframes fin{from{opacity:.0;transform:translateY(10px) scale(.99)}to{opacity:1;transform:none}}

/* τέλος γύρου */
.done{max-width:760px;margin:44px auto 0;text-align:center}
.done .sc{font-family:var(--la);font-size:120px;line-height:.9;color:rgb(var(--lat))}
.done .sc small{font-size:48px;color:var(--faint)}
.done p{font-family:var(--rd);font-size:18px;color:var(--dim);margin-top:14px}
.done .acts{display:flex;gap:10px;justify-content:center;margin-top:26px;flex-wrap:wrap}
.done .list{margin:30px auto 0;max-width:560px;text-align:left}

/* ══ ΦΥΛΛΟ ΓΡΑΜΜΑΤΙΚΗΣ ══ */
.sheet{display:grid;grid-template-columns:minmax(0,1fr) 300px;gap:48px;margin-top:30px;align-items:start}
.paper{border:1px solid var(--line2);border-radius:18px;background:var(--s1);box-shadow:inset 0 1px 0 rgba(255,255,255,.06)}
.ph{padding:24px 30px 20px;border-bottom:1px solid var(--line2)}
.ph h3{font-family:var(--rd);font-weight:400;font-size:26px}
.ph p{font-size:14px;color:var(--dim);margin-top:6px}
.tsec{padding:6px 30px 10px}
.tsec+.tsec{border-top:1px solid var(--line2)}
.tsec>.lbl{display:block;padding:16px 0 4px}
.q{display:grid;grid-template-columns:34px minmax(0,1fr) minmax(0,300px);gap:6px 18px;align-items:center;padding:14px 0;border-bottom:1px solid var(--line)}
.q:last-child{border-bottom:0}
.q .n{font-family:var(--mono);font-size:12px;color:var(--faint);padding-top:2px}
.q .src .w{font-family:var(--la);font-size:23px;line-height:1.1}
.q .src .w small{font-family:var(--sans);font-size:12.5px;color:var(--faint);margin-left:8px}
.q .src .tgt{display:block;font-size:14.5px;color:var(--dim);margin-top:3px;grid-template-columns:none}
.inp{position:relative}
.inp input{width:100%;height:46px;border:0;border-bottom:1.5px solid var(--line3);background:transparent;color:var(--ink);font-family:var(--la);font-size:23px;padding:6px 34px 4px 2px;outline:none;transition:border-color .2s}
.inp input::placeholder{color:rgba(238,233,223,.22);font-size:18px}
.inp input:focus{border-color:rgb(var(--lat))}
.inp .mk{position:absolute;right:2px;top:12px;width:22px;height:22px;opacity:0;transition:opacity .25s}
.q.ok .inp input{border-color:rgba(var(--ok),.7);color:rgb(var(--ok))}
.q.ok .mk.ok{opacity:1}
.q.bad .inp input{border-color:rgba(var(--hit),.7);color:var(--dim);text-decoration:line-through;text-decoration-color:rgba(var(--hit),.8);text-decoration-thickness:1.5px}
.q.bad .mk.bad{opacity:1}
.q.blank .inp input{text-decoration:none;border-color:var(--line3);border-bottom-style:dashed}
.q.blank .inp input::placeholder{color:transparent}
.q.blank .mk.bad{opacity:.45}
.fix .bl{display:none;color:var(--faint);margin-right:6px}
.q.blank .fix .bl{display:inline}
.fix{grid-column:3;display:none;font-size:13px;color:var(--faint);line-height:1.5}
.q.bad .fix,.q.ok.forced .fix{display:block}
.fix .la{font-size:22px;color:rgb(var(--hit));margin-right:6px}
.fix button{font-size:12.5px;color:var(--dim);text-decoration:underline;text-underline-offset:3px;min-height:32px}
.fix button:hover{color:var(--ink)}
.q.ok.forced .fix .la{color:rgb(var(--ok))}
.pf{display:flex;gap:10px;justify-content:space-between;align-items:center;flex-wrap:wrap;padding:18px 30px;border-top:1px solid var(--line2)}
.pf .st{font-size:14px;color:var(--dim)}

.side{position:sticky;top:20px;display:flex;flex-direction:column;gap:26px}
.sbox{border-top:1px solid var(--line2);padding-top:14px}
.sbox .big{font-family:var(--la);font-size:72px;line-height:.9;color:rgb(var(--lat));margin-top:8px}
.sbox .big small{font-size:30px;color:var(--faint)}
.sbox p{font-size:14px;color:var(--dim);margin-top:8px;line-height:1.5}
.cat{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:4px 10px;padding:9px 0;border-bottom:1px solid var(--line);font-size:14px}
.cat .c{color:var(--dim)}
.cat .c2{font-variant-numeric:tabular-nums;color:var(--faint);font-size:13px}
.cat .bar{grid-column:1/-1;height:4px;border-radius:2px;background:var(--line);overflow:hidden;display:flex}
.cat .bar i{height:100%;background:rgb(var(--lat))}
.cat .bar i.x{background:rgb(var(--hit))}
.cat.weak .c{color:rgb(var(--hit))}


@media (max-width:1040px){
  .tg{grid-template-columns:repeat(3,minmax(0,1fr))}
  .sheet{grid-template-columns:minmax(0,1fr)}
  .side{position:static}
  .hard{grid-template-columns:repeat(2,minmax(0,1fr))}
}
@media (max-width:760px){
  .cover{grid-template-columns:minmax(0,1fr);gap:22px}
  .face{text-align:left;border-left:0;padding-left:0;border-top:1px solid var(--line);padding-top:16px}
  h1{font-size:38px}
  .band{grid-template-columns:repeat(2,minmax(0,1fr))}
  .band>div:nth-child(3){padding-left:0;border-left:0;border-top:1px solid var(--line)}
  .band>div:nth-child(4){border-top:1px solid var(--line)}
  .tg{grid-template-columns:repeat(2,minmax(0,1fr))}
  .hard{grid-template-columns:minmax(0,1fr)}
  .pp{grid-template-columns:repeat(2,minmax(0,1fr))}
  .form{font-size:60px}
  .q{grid-template-columns:28px minmax(0,1fr)}
  .inp,.fix{grid-column:2}
  .ph,.tsec,.pf{padding-left:18px;padding-right:18px}
  .go{padding:12px;gap:10px}
  .go .what{flex:1 1 100%;font-size:14px}
  .go .btn{flex:1 1 0;justify-content:center;padding:0 10px;min-height:46px}
  .btn .k{display:none}
  .cft .btn{flex:1 1 0;justify-content:center;padding:0 10px}
  .chd{flex-direction:column;align-items:flex-start;gap:4px}
  .sh .r{width:100%}
}
@media (prefers-reduced-motion:reduce){
  *,*::before,*::after{animation-duration:.01ms!important;animation-delay:0s!important;transition-duration:.01ms!important}
}

/* ── ΕΝΘΕΣΗ (16/12/26): ?t=NN → η ΙΔΙΑ σελίδα μέσα στο latinika-lectioNN.html, σε ΕΝΑ κείμενο ── */
html.emb,html.emb body{background:transparent;min-height:0}
html.emb .shell{max-width:none;padding:0 0 24px}
html.emb .top{min-height:40px;border-bottom:0;justify-content:flex-end}
html.emb .top a{display:none}
html.emb .cover{padding:8px 0 28px}
html.emb h1{font-size:40px}
html.emb .sec{margin-top:44px}
@media (max-width:700px){ html.emb h1{font-size:32px} }
</style>
<script>if (/[?&]t=\d/.test(location.search)) document.documentElement.classList.add('emb');</script>
</head>
<body>
<div class="shell">
  <header class="top">
    <a href="latinika.html">Λατινικά</a>
    <span class="wh"><span class="save" id="save"><i></i><span id="saveT">Σώθηκε εδώ · συγχρονισμός…</span></span></span>
  </header>
  <div id="warn" hidden></div>
  <main id="app"></main>
</div>

<script>
/* ══ ΑΡΧΙΚΟΙ ΧΡΟΝΟΙ XVI–L — η σελίδα ΠΑΡΑΓΕΤΑΙ ═══════════════════════════════
   node tools/latinika/archikoi.js  (πρότυπο: tools/latinika/archikoi.tpl).
   ⛔ Ποτέ με το χέρι: το test απαιτεί build === αρχείο.

   Το look και οι λέξεις = η εγκεκριμένη μακέτα (design-mockups/latinika-archikoi-v2,
   30/11/26 «είναι τέλειο, το λατρεύω»). Τα δεδομένα: archikoi.js (XVI–XXXI) +
   archikoi-data.json (XXX, XXXII–L + το φύλλο, βγαλμένο από τη latin-engine.js).

   Η ΑΠΟΘΗΚΗ — `latarx:v2`, appKey `latinika-archikoi` (δικό της row: το sync
   σπρώχνει ΟΛΟ το row, άρα δεύτερη σελίδα στο ίδιο appKey θα το έσβηνε):
     { v:2, verbs:{ λήμμα:{okDays:[η μέρα του τελευταίου σωστού], miss:[4], hard, last, _ts} },
            sheet:{ κείμενο:{res:[…], ok, total, cat:{}, at, _ts} } }
   Κάθε εγγραφή φέρει `_ts` (σταθ. 31) — τη βάζει το study-stamp.js στο save().
   Τίποτα δεν σβήνεται ποτέ: «φεύγει από τα δύσκολα» = hard:false στην ΙΔΙΑ
   εγγραφή, με νέο `_ts`, μέσα από το κανονικό save (σταθ. 11/32).
   Η επιλογή κειμένων / «μόνο τα καινούργια» = `latarx_ui_v2`, μόνο εδώ.
   Η παλιά πρόοδος (`latarx_cards_v1`, `latarx_hard_v1`) ΔΙΑΒΑΖΕΤΑΙ μία φορά
   (σημάδι `latarx_mig_v2`) και δεν αγγίζεται ποτέ. */
{{DATA}}
const LIVE = DATA.TEXTS.map(t => t.n);
const LEX = DATA.LEX;
const TX = {}; DATA.TEXTS.forEach(t => { TX[t.n] = t; });
/* ΕΝΘΕΣΗ: ?t=NN = ένα κείμενο, μέσα στη σελίδα του (iframe). Ίδια πρόοδος (latarx:v2)·
   η επιλογή κειμένων της κανονικής σελίδας ΔΕΝ πειράζεται (saveUI σιωπά). */
const EMB = (n => LIVE.includes(n) ? n : 0)(+((/[?&]t=(\d+)/.exec((typeof location !== 'undefined' && location.search) || '') || [])[1] || 0));
const BACK = EMB ? 'Πίσω' : 'Κείμενα';
if (EMB) window.scrollTo = function(){ try { const t = parent.document.querySelector('.tabs'); if (t && t.getBoundingClientRect().top < 0) t.scrollIntoView({block:'start'}); } catch(e){} };
const ROMAN = n => { const m=[[50,'L'],[40,'XL'],[10,'X'],[9,'IX'],[5,'V'],[4,'IV'],[1,'I']]; let s=''; for(const [v,r] of m) while(n>=v){s+=r;n-=v;} return s; };
const esc = s => String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const $ = id => document.getElementById(id);

/* ══ Η ΑΠΟΘΗΚΗ ═══════════════════════════════════════════════════════════ */
const KEY = 'latarx:v2', UI_KEY = 'latarx_ui_v2', MIG_KEY = 'latarx_mig_v2';
const OLD_CARDS = 'latarx_cards_v1', OLD_HARD = 'latarx_hard_v1';
var BLOCK = '', SAVE_ERR = '', SYNC = 'wait';
const isMap = o => !!o && typeof o === 'object' && !Array.isArray(o);
const blank = () => ({ v:2, verbs:{}, sheet:{} });
function load(){
  let raw;
  try { raw = localStorage.getItem(KEY); }
  catch(e){ BLOCK = 'Δεν μπορώ να διαβάσω την αποθήκη αυτής της συσκευής (' + (e.name || 'σφάλμα') + '). Δεν γράφω τίποτα, για να μη σβήσω την πρόοδό σου.'; return blank(); }
  if (raw == null){ BLOCK = ''; return blank(); }
  let s = null; try { s = JSON.parse(raw); } catch(e){}
  if (!isMap(s) || s.v !== 2){ BLOCK = 'Η πρόοδός σου υπάρχει σε αυτή τη συσκευή αλλά δεν διαβάζεται. Δεν γράφω από πάνω της.'; return blank(); }
  BLOCK = '';
  /* σταθ. 35: κρατάμε ΟΛΑ τα πεδία· φτιάχνουμε μόνο όσα λείπουν */
  if (!isMap(s.verbs)) s.verbs = {};
  if (!isMap(s.sheet)) s.sheet = {};
  return s;
}
function loadUI(){
  let u = null; try { u = JSON.parse(localStorage.getItem(UI_KEY)); } catch(e){}
  u = isMap(u) ? u : {};
  if (EMB) return { sel:[EMB], onlyNew:false };
  return { sel: Array.isArray(u.sel) ? u.sel.filter(n => LIVE.includes(n)) : [LIVE[0]], onlyNew: !!u.onlyNew };
}
var P = blank(), UI = loadUI();
/* σταθ. 31, κανόνας 3: μια εγγραφή χωρίς `_ts` (η μεταφορά από το v1) παίρνει
   τον ΑΛΗΘΙΝΟ χρόνο της (last), όχι το τώρα. */
const STAMP = window.StudyStamp ? window.StudyStamp(() => [P.verbs, P.sheet], (i, k, rec) => +rec.last || +rec.at || 0) : null;
function reload(){
  P = load();
  if (!STAMP){ BLOCK = 'Δεν φόρτωσε το study-stamp.js, που κρατάει την πρόοδο ζωντανή στον συγχρονισμό. Ανανέωσε τη σελίδα· μέχρι τότε δεν γράφω τίποτα.'; return; }
  const moved = BLOCK ? 0 : migrate();
  STAMP.seed();
  if (moved && save()) lsMark();
}
/* ── η παλιά πρόοδος, ΜΙΑ φορά ανά συσκευή ──
   κλειδωμένη κάρτα (i ≥ 7) → ένα σωστό (= ξέρω, με τη μέρα της τελευταίας επανάληψης) ·
   δύσκολο → δύσκολο. Ρήμα που υπάρχει ήδη στο v2 (π.χ. ήρθε από την άλλη
   συσκευή) ΔΕΝ πειράζεται. Τα παλιά κλειδιά μόνο διαβάζονται. */
var MIGRATED = 0;
function migrate(){
  let done = null; try { done = localStorage.getItem(MIG_KEY); } catch(e){ return 0; }
  if (done) return 0;
  let cards = {}, hard = {};
  try { cards = JSON.parse(localStorage.getItem(OLD_CARDS)) || {}; } catch(e){}
  try { hard = JSON.parse(localStorage.getItem(OLD_HARD)) || {}; } catch(e){}
  if (!isMap(cards)) cards = {}; if (!isMap(hard)) hard = {};
  let n = 0;
  const add = (m, rec) => { if (!LEX[m] || P.verbs[m]) return; P.verbs[m] = rec; n++; };
  for (const m in hard){ const ms = +hard[m] || 0; if (ms) add(m, {okDays:[], miss:[0,0,0,0], hard:true, last:ms}); }
  for (const id in cards){
    const c = cards[id], m = id.replace(/^v:/, '');
    if (!isMap(c) || !(c.i >= 7) || typeof c.d !== 'number') continue;
    const day = c.d - c.i, iso = new Date(day * 864e5).toISOString().slice(0, 10);
    add(m, {okDays:[iso], miss:[0,0,0,0], hard:false, last:day * 864e5});
  }
  if (!n) lsMark();
  MIGRATED = n;
  return n;
}
function lsMark(){ try { localStorage.setItem(MIG_KEY, String(Date.now())); } catch(e){ SAVE_ERR = 'Δεν σώθηκε το σημάδι της μεταφοράς (' + (e.name || 'σφάλμα') + ').'; } }
function save(){
  if (BLOCK){ paintWarn(); return false; }
  STAMP.stamp();
  const txt = JSON.stringify(P); let back = null;
  try { localStorage.setItem(KEY, txt); back = localStorage.getItem(KEY); }
  catch(e){ SAVE_ERR = 'Δεν σώθηκε (' + (e.name || 'σφάλμα') + '). Η συσκευή μάλλον δεν έχει χώρο· ό,τι κάνεις τώρα δεν κρατιέται.'; paintWarn(); return false; }
  if (back !== txt){ SAVE_ERR = 'Δεν σώθηκε: η συσκευή δέχτηκε την εγγραφή αλλά δεν την κράτησε.'; paintWarn(); return false; }
  if (SAVE_ERR){ SAVE_ERR = ''; paintWarn(); }
  pulse();
  return true;
}
function saveUI(){
  if (EMB) return;
  try { localStorage.setItem(UI_KEY, JSON.stringify(UI)); }
  catch(e){ SAVE_ERR = 'Δεν σώθηκε η επιλογή κειμένων (' + (e.name || 'σφάλμα') + ').'; paintWarn(); }
}
/* «Σώζεται σε κάθε συσκευή» ΜΟΝΟ όταν το cloud το επιβεβαίωσε (sync.js → ok). */
const SAVE_T = {
  wait:  'Σώθηκε εδώ · συγχρονισμός…',
  ok:    'Σώζεται σε κάθε συσκευή',
  queued:'Σώθηκε εδώ · στέλνεται…',
  fail:  'Μόνο εδώ · ξαναδοκιμάζει',
  off:   'Σώζεται μόνο εδώ'
};
function paintSave(){
  const el = $('save'); if (!el) return;
  const st = SAVE_ERR || BLOCK ? 'err' : SYNC;
  el.className = 'save s-' + st;
  $('saveT').textContent = st === 'err' ? 'Δεν σώθηκε' : SAVE_T[st];
  el.title = { wait:'Σώθηκε σε αυτή τη συσκευή· περιμένει απάντηση από το cloud.', ok:'Το cloud επιβεβαίωσε την τελευταία εγγραφή.', queued:'Σώθηκε σε αυτή τη συσκευή και στέλνεται στο cloud.', fail:'Σώθηκε σε αυτή τη συσκευή, αλλά το cloud δεν τη δέχτηκε· ξαναδοκιμάζει κάθε 15″.', off:'Ο συγχρονισμός δεν ξεκίνησε (σύνδεση ή δίκτυο)· η πρόοδος μένει σε αυτή τη συσκευή.', err:'Δεν σώθηκε — δες το μήνυμα από πάνω.' }[st] || '';
}
function pulse(){ const el = $('save'); if (!el) return; el.classList.remove('pulse'); void el.offsetWidth; el.classList.add('pulse'); }
function paintWarn(){
  const box = $('warn'), msgs = [BLOCK, SAVE_ERR].filter(Boolean);
  box.hidden = !msgs.length;
  box.innerHTML = msgs.map(m => '<div class="warn">' + esc(m) + '</div>').join('');
  paintSave();
}
/* το sync.js αναφέρει queued/ok/fail· κρατάμε μόνο το δικό μας row */
(function(){
  const prev = window.ALSSyncStatus;
  const mine = a => a === 'latinika-archikoi';
  const on = (s) => (a, d) => { if (mine(a)){ SYNC = s; paintSave(); } if (prev && prev[s]) try { prev[s](a, d); } catch(e){} };
  window.ALSSyncStatus = { queued:on('queued'), ok:on('ok'), fail:on('fail') };
})();

/* ══ ρήματα ══ */
const today = () => { const d = new Date(); return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10); };
const PART_L = ['ενεστώτας','παρακείμενος','σουπίνος','απαρέμφατο'];
/* το βιβλίο δίνει 4, 3 (αποθετικά, χωρίς σουπίνο), 2 (ελλειπτικά) ή 1 (inquam, aio) */
function parts(m){
  const raw = LEX[m].l.split(',').map(s => s.trim());
  if (raw.length === 4) return raw;
  if (raw.length === 3) return [raw[0], raw[1], '—', raw[2]];
  if (raw.length === 2) return /i$/.test(raw[0].normalize('NFD').replace(/[̀-ͯ]/g, '')) ? ['—', raw[0], '—', raw[1]] : [raw[0], '—', '—', raw[1]];
  return [raw[0], '—', '—', '—'];
}
function vs(m){ return P.verbs[m] || null; }
/* 30/11/26 δική του εντολή: ΣΚΕΤΗ ΕΞΑΣΚΗΣΗ, χωρίς μέρες.
   σωστό → το ξέρεις · λάθος (και σε ρήμα που ήξερες) → δύσκολο · ένα σωστό σε ΑΛΛΟ γύρο → βγαίνει.
   Μέσα στον γύρο που το έχασες μένει δύσκολο (αλλιώς η επανάληψη 4 κάρτες μετά θα το «θεράπευε» αμέσως). */
function status(m){ const v = vs(m); if (!v) return 'new'; if (v.hard) return 'hard'; if (v.okDays && v.okDays.length) return 'known'; return 'new'; }
function rateVerb(m, missed){
  const o = P.verbs[m] || {};
  const v = {okDays:Array.isArray(o.okDays) ? o.okDays.slice() : [], miss:Array.isArray(o.miss) && o.miss.length === 4 ? o.miss.slice() : [0,0,0,0], hard:!!o.hard, last:o.last || 0};
  if (missed.length){ v.hard = true; v.okDays = []; missed.forEach(i => v.miss[i]++); }
  else { v.okDays = [today()]; v.hard = false; }
  v.last = Date.now(); if (o._ts) v._ts = o._ts;
  P.verbs[m] = v; save();
}
function textVerbs(n){ return [...new Set(TX[n].rows.map(r => r.m))]; }
function firstText(m){ for (const T of DATA.TEXTS) if (T.rows.some(r => r.m === m)) return T.n; }

/* ═════════ ΑΡΧΙΚΗ ═════════ */
function home(){
  if (EMB) return homeEmb();
  const all = Object.keys(LEX), known = all.filter(m => status(m) === 'known').length, hard = all.filter(m => status(m) === 'hard');
  const forms = DATA.TEXTS.reduce((a, t) => a + t.rows.length, 0);
  const sh = sheetStats(LIVE);
  const lead = !Object.keys(P.verbs).length
    ? 'Δεν έχεις ξεκινήσει ακόμα. <b>Ξεκίνα από το XVI</b>: ' + textVerbs(16).length + ' ρήματα, όπως είναι μέσα στο κείμενο.'
    : hard.length ? 'Ξέρεις <b>' + known + ' από ' + all.length + '</b> ρήματα. Σου ' + (hard.length === 1 ? 'μένει <b>1 δύσκολο</b>, το' : 'μένουν <b>' + hard.length + ' δύσκολα</b>, πρώτο το') + ' <span class="la">' + esc(parts(hard[0])[0] === '—' ? parts(hard[0])[1] : parts(hard[0])[0]) + '</span>.'
    : 'Ξέρεις <b>' + known + ' από ' + all.length + '</b> ρήματα. Κανένα δύσκολο αυτή τη στιγμή.';
  let h = '<section class="cover"><div><div class="eyebrow"><b>Λατινικά</b> · Αρχικοί χρόνοι και ρηματικοί τύποι</div>' +
    '<h1>Τα ρήματα <em>των κειμένων</em></h1><p class="lead">' + lead + '</p></div>' +
    '<div class="face"><div class="n">' + known + '<small>/' + all.length + '</small></div><div class="l">ρήματα που ξέρεις<br>' + (known === all.length ? 'όλα' : 'μένουν ' + (all.length - known)) + '</div></div></section>';
  h += '<section class="band"><div><div class="bl">Κείμενα</div><div class="bn">' + LIVE.length + '<small>' + ROMAN(LIVE[0]) + '–' + ROMAN(LIVE[LIVE.length - 1]) + '</small></div></div>' +
    '<div><div class="bl">Τύποι στα κείμενα</div><div class="bn">' + forms + '<small>' + all.length + ' ρήματα</small></div></div>' +
    '<div><div class="bl">Δύσκολα</div><div class="bn h">' + hard.length + '</div></div>' +
    '<div><div class="bl">Φύλλο γραμματικής</div><div class="bn t">' + (sh.done ? sh.ok + '<small>/ ' + sh.done + ' σωστά</small>' : '—<small>δεν ξεκίνησε</small>') + '</div></div></section>';

  h += '<section class="sec"><div class="sh"><h2>Διάλεξε κείμενα <em>— ένα, μερικά ή όλα</em></h2><div class="r">' +
    '<button class="chip" data-a="all" aria-pressed="' + (UI.sel.length === LIVE.length) + '">Όλα</button>' +
    '<button class="chip" data-a="none">Καθάρισε</button>' +
    '<button class="chip" id="onlyNew" aria-pressed="' + UI.onlyNew + '">Μόνο τα καινούργια κάθε κειμένου</button></div></div>';
  h += vol('Α΄ τεύχος', 16, 20) + vol('Β΄ τεύχος', 21, 50);
  const selV = [...new Set(UI.sel.flatMap(textVerbs))];
  const nv = UI.onlyNew ? selV.filter(m => UI.sel.includes(firstText(m))) : selV;
  const what = UI.sel.length ? '<b>' + selName(UI.sel) + '</b> · ' + nv.length + ' ρήματα · ' + UI.sel.reduce((a, n) => a + TARGETS[n].length, 0) + ' ασκήσεις' : 'Διάλεξε τουλάχιστον ένα κείμενο.';
  h += '<div class="go"><div class="what">' + what + '</div>' +
    '<button class="btn s" id="goSheet"' + (UI.sel.length ? '' : ' disabled') + '>Φύλλο γραμματικής</button>' +
    '<button class="btn p" id="goCards"' + (UI.sel.length ? '' : ' disabled') + '>Κάρτες αρχικών <span class="k">↵</span></button></div></section>';

  h += '<section class="sec"><div class="sh"><h2>Τα δύσκολα <em>— και ποιος χρόνος σου ξέφυγε</em></h2>' +
    (hard.length ? '<div class="r"><button class="chip" id="goHard">' + (hard.length === 1 ? 'Κάρτα μόνο με το 1 δύσκολο' : 'Κάρτες μόνο με τα ' + hard.length + ' δύσκολα') + '</button></div>' : '') + '</div>';
  if (!hard.length) h += '<p class="empty">Ακόμα κανένα. Όταν σε μια κάρτα πατήσεις τον χρόνο που δεν ήξερες, το ρήμα έρχεται εδώ — με τον χρόνο υπογραμμισμένο — και φεύγει μόλις το βρεις σωστό σε επόμενο γύρο.</p>';
  else h += '<div class="hard">' + hard.map(m => { const v = vs(m), p = parts(m); const mx = Math.max(...v.miss);
      return '<div class="hr"><div class="v">' + p.map((x, i) => v.miss[i] && v.miss[i] === mx ? '<span class="miss">' + esc(x) + '</span>' : esc(x)).join('<span>, </span>') + '</div><div class="w">' + ROMAN(firstText(m)) + '</div></div>'; }).join('') + '</div>';
  h += '</section>';
  app.innerHTML = h;
  app.querySelectorAll('.tx[data-n]').forEach(b => b.onclick = () => { const n = +b.dataset.n; UI.sel = UI.sel.includes(n) ? UI.sel.filter(x => x !== n) : [...UI.sel, n].sort((a, b) => a - b); saveUI(); home(); });
  app.querySelector('[data-a=all]').onclick = () => { UI.sel = LIVE.slice(); saveUI(); home(); };
  app.querySelector('[data-a=none]').onclick = () => { UI.sel = []; saveUI(); home(); };
  $('onlyNew').onclick = () => { UI.onlyNew = !UI.onlyNew; saveUI(); home(); };
  $('goCards').onclick = () => startCards(nv);
  $('goSheet').onclick = () => openSheet(UI.sel.slice(), false);
  const gh = $('goHard'); if (gh) gh.onclick = () => startCards(hard, 'Τα δύσκολα');
}
/* ═════════ ΑΡΧΙΚΗ ΣΕ ΕΝΘΕΣΗ — ίδια κομμάτια, ένα κείμενο ═════════ */
function homeEmb(){
  const n = EMB, vv = textVerbs(n), known = vv.filter(m => status(m) === 'known').length, hard = vv.filter(m => status(m) === 'hard');
  const nv = UI.onlyNew ? vv.filter(m => firstText(m) === n) : vv;
  const lead = !vv.some(m => vs(m))
    ? 'Δεν έχεις ξεκινήσει ακόμα. <b>' + vv.length + ' ρήματα</b>, όπως είναι μέσα στο κείμενο.'
    : 'Ξέρεις <b>' + known + ' από ' + vv.length + '</b> ρήματα του κειμένου.' + (hard.length ? ' Σου ' + (hard.length === 1 ? 'μένει <b>1 δύσκολο</b>.' : 'μένουν <b>' + hard.length + ' δύσκολα</b>.') : ' Κανένα δύσκολο αυτή τη στιγμή.');
  let h = '<section class="cover"><div><div class="eyebrow"><b>Lectio ' + ROMAN(n) + '</b> · Αρχικοί χρόνοι και ρηματικοί τύποι</div>' +
    '<h1>Τα ρήματα <em>του κειμένου</em></h1><p class="lead">' + lead + '</p></div>' +
    '<div class="face"><div class="n">' + known + '<small>/' + vv.length + '</small></div><div class="l">ρήματα που ξέρεις<br>' + (known === vv.length ? 'όλα' : 'μένουν ' + (vv.length - known)) + '</div></div></section>';
  const sh = sheetStats([n]);
  h += '<section class="band"><div><div class="bl">Τύποι στο κείμενο</div><div class="bn">' + TX[n].rows.length + '<small>' + vv.length + ' ρήματα</small></div></div>' +
    '<div><div class="bl">Καινούργια εδώ</div><div class="bn">' + vv.filter(m => firstText(m) === n).length + '<small>πρώτη φορά στο ' + ROMAN(n) + '</small></div></div>' +
    '<div><div class="bl">Δύσκολα</div><div class="bn h">' + hard.length + '</div></div>' +
    '<div><div class="bl">Φύλλο γραμματικής</div><div class="bn t">' + (sh.done ? sh.ok + '<small>/ ' + sh.done + ' σωστά</small>' : '—<small>δεν ξεκίνησε</small>') + '</div></div></section>';
  h += '<section class="sec"><div class="sh"><h2>Εξάσκηση <em>— μόνο το ' + ROMAN(n) + '</em></h2><div class="r">' +
    '<button class="chip" id="onlyNew" aria-pressed="' + UI.onlyNew + '">Μόνο τα καινούργια του κειμένου</button></div></div>';
  h += '<div class="go"><div class="what"><b>' + ROMAN(n) + '</b> · ' + nv.length + ' ρήματα · ' + TARGETS[n].length + ' ασκήσεις</div>' +
    '<button class="btn s" id="goSheet">Φύλλο γραμματικής</button>' +
    '<button class="btn p" id="goCards"' + (nv.length ? '' : ' disabled') + '>Κάρτες αρχικών <span class="k">↵</span></button></div></section>';
  h += '<section class="sec"><div class="sh"><h2>Τα δύσκολα <em>— και ποιος χρόνος σου ξέφυγε</em></h2>' +
    (hard.length ? '<div class="r"><button class="chip" id="goHard">' + (hard.length === 1 ? 'Κάρτα μόνο με το 1 δύσκολο' : 'Κάρτες μόνο με τα ' + hard.length + ' δύσκολα') + '</button></div>' : '') + '</div>';
  if (!hard.length) h += '<p class="empty">Ακόμα κανένα. Όταν σε μια κάρτα πατήσεις τον χρόνο που δεν ήξερες, το ρήμα έρχεται εδώ — με τον χρόνο υπογραμμισμένο — και φεύγει μόλις το βρεις σωστό σε επόμενο γύρο.</p>';
  else h += '<div class="hard">' + hard.map(m => { const v = vs(m), p = parts(m); const mx = Math.max(...v.miss);
      return '<div class="hr"><div class="v">' + p.map((x, i) => v.miss[i] && v.miss[i] === mx ? '<span class="miss">' + esc(x) + '</span>' : esc(x)).join('<span>, </span>') + '</div><div class="w">' + ROMAN(firstText(m)) + '</div></div>'; }).join('') + '</div>';
  h += '</section>';
  app.innerHTML = h;
  $('onlyNew').onclick = () => { UI.onlyNew = !UI.onlyNew; homeEmb(); };
  $('goCards').onclick = () => startCards(nv);
  $('goSheet').onclick = () => openSheet([n], false);
  const gh = $('goHard'); if (gh) gh.onclick = () => startCards(hard, 'Τα δύσκολα');
}
/* «XVI, XVII» — και συνεχόμενα ως διάστημα, για να χωράει το «Όλα» (XVI–L) */
function selName(ns){
  const out = []; let i = 0;
  while (i < ns.length){ let j = i; while (j + 1 < ns.length && ns[j + 1] === ns[j] + 1) j++;
    out.push(j - i >= 2 ? ROMAN(ns[i]) + '–' + ROMAN(ns[j]) : ns.slice(i, j + 1).map(ROMAN).join(', ')); i = j + 1; }
  return out.join(', ');
}
function vol(name, a, b){
  let cells = '';
  for (let n = a; n <= b; n++){
    const T = TX[n]; if (!T) continue;
    const vv = textVerbs(n), k = vv.filter(m => status(m) === 'known').length;
    cells += '<button class="tx" data-n="' + n + '" aria-pressed="' + UI.sel.includes(n) + '"><div class="rn"><b>' + ROMAN(n) + '</b><span class="ck"><svg viewBox="0 0 12 12"><path d="M2.2 6.4l2.4 2.3 5.2-5.4"/></svg></span></div>' +
      '<div class="t">' + esc(T.t) + '</div><div class="m"><div class="ticks">' + vv.map(m => '<i class="' + ({known:'k', hard:'h'}[status(m)] || '') + '"></i>').join('') + '</div>' +
      '<div class="s">' + k + ' / ' + vv.length + ' ρήματα' + sheetLine(n) + '</div></div></button>';
  }
  return '<div class="vol"><div class="lbl">' + name + '<span>' + (b - a + 1) + ' κείμενα</span></div><div class="tg">' + cells + '</div></div>';
}
function sheetLine(n){ const r = P.sheet[n]; return r && r.total ? ' · φύλλο ' + r.ok + '/' + r.total : ''; }

/* ═════════ ΚΑΡΤΕΣ ═════════ */
var Q = [], qi = 0, rev = false, marked = new Set(), round = [], deckName = '', missedNow = new Set();
function startCards(verbs, name){
  /* μία κάρτα ανά ΕΜΦΑΝΙΣΗ στο κείμενο: ο τύπος όπως πέφτει στο διαγώνισμα */
  Q = [];
  const texts = name ? DATA.TEXTS : DATA.TEXTS.filter(t => UI.sel.includes(t.n));
  for (const T of texts) for (const r of T.rows) if (verbs.includes(r.m)) Q.push(Object.assign({}, r, {n:T.n}));
  if (name){ const seen = new Set(); Q = Q.filter(c => !seen.has(c.m) && seen.add(c.m)); }
  deckName = name || selName(UI.sel).replace(/, /g, ' · ');
  qi = 0; round = []; rev = false; marked = new Set(); missedNow = new Set();
  if (!Q.length){ home(); return; }
  card(); scrollTo({top:0});
}
function card(){
  if (qi >= Q.length) return roundEnd();
  const c = Q[qi], p = parts(c.m), L = LEX[c.m];
  let h = '<div class="view"><div class="vh"><button class="back" id="bk">' + BACK + '</button><div class="ttl"><b>Κάρτες αρχικών</b> · ' + esc(deckName) + ' · ' + (qi + 1) + ' από ' + Q.length + '</div></div>' +
    railHTML(false);
  h += '<div class="stage"><div class="card flip-in' + (rev ? ' rev' : '') + '" id="card"><div class="chd"><span><b>' + ROMAN(c.n) + '</b>' + esc(TX[c.n].t) + '</span><span>' + (rev ? 'Πάτα όποιον χρόνο έχασες' : 'Αρχικοί χρόνοι;') + '</span></div><div class="cbody">';
  if (!rev){
    h += '<div class="form">' + esc(c.w) + '</div><div class="ctx">' + c.ctx + '</div><div class="ask">Πες τους 4 αρχικούς χρόνους φωναχτά, μετά γύρνα την κάρτα · <kbd>Space</kbd></div>';
  } else {
    h += '<div class="rhead"><div class="form">' + esc(c.w) + '</div><div class="id">' + esc(c.f) + '</div></div>' +
      '<div class="pp">' + p.map((x, i) => x === '—'
        ? '<div class="pt none"><span class="pl">' + PART_L[i] + '</span><span class="pv">—</span></div>'
        : '<button class="pt" data-i="' + i + '" aria-pressed="' + marked.has(i) + '"><span class="pl">' + PART_L[i] + ' · ' + (i + 1) + '</span><span class="pv"><s>' + esc(x) + '</s></span></button>').join('') + '</div>' +
      '<div class="facts"><div><div class="fl">Συζυγία</div><div class="fv">' + esc(L.k) + '</div></div><div><div class="fl">Εδώ σημαίνει</div><div class="fv">' + esc(c.d || '—') + '</div></div></div>' +
      (L.tr ? '<div class="note">' + esc(L.tr) + '</div>' : '');
  }
  h += '</div>';
  if (rev) h += '<div class="cft"><button class="btn h" id="miss"' + (marked.size ? '' : ' disabled') + '>Έχασα ' + (marked.size ? (marked.size === 1 ? '1 χρόνο' : marked.size + ' χρόνους') : 'τους σημαδεμένους') + ' <span class="k">2</span></button><button class="btn p" id="ok">Τα ήξερα όλα <span class="k">1</span></button></div>';
  h += '</div><div class="keys">' + (rev ? '<kbd>1</kbd> τα ήξερα · <kbd>2</kbd> έχασα · <kbd>Q</kbd><kbd>W</kbd><kbd>E</kbd><kbd>R</kbd> σημάδεψε χρόνο' : '<kbd>Space</kbd> γύρνα') + ' · <kbd>Esc</kbd> πίσω</div></div></div>';
  app.innerHTML = h;
  $('bk').onclick = () => home();
  $('card').onclick = e => { if (!rev && !e.target.closest('button')) flip(); };
  app.querySelectorAll('.pt[data-i]').forEach(b => b.onclick = () => toggleP(+b.dataset.i));
  if (rev){ $('ok').onclick = () => answer([]); $('miss').onclick = () => answer([...marked]); }
}
/* η μπάρα χωρισμένη ανά κείμενο: ένα κομμάτι για κάθε κείμενο, με το νούμερό του.
   Με πολλά κείμενα (ως 35) οι ετικέτες δεν χωράνε όλες: φαίνεται μόνο του τρέχοντος
   (`.many`), και με εκατοντάδες κάρτες τα κελιά κολλάνε (`.dense`). */
function railHTML(end){
  const ns = [...new Set(Q.map(c => c.n))].sort((a, b) => a - b);
  const curN = !end && Q[qi] ? Q[qi].n : null;
  const cls = (ns.length > 6 ? ' many' : '') + (Q.length > 120 ? ' dense' : '');
  return '<div class="rails' + cls + '">' + ns.map((n, si) => {
    const idx = Q.map((c, i) => c.n === n ? i : -1).filter(i => i >= 0);
    const left = end ? 0 : idx.filter(i => i >= qi).length;
    return '<div class="seg' + (n === curN ? ' on' : '') + (si >= ns.length / 2 ? ' end' : '') + '" style="flex:' + idx.length + ' 1 0"><div class="sl"><b>' + ROMAN(n) + '</b><span>' + (end || !left ? 'τέλος' : left === idx.length ? idx.length + ' κάρτες' : 'μένουν ' + left) + '</span></div>' +
      '<div class="rail">' + idx.map(i => '<i class="' + (end || i < qi ? (round[i] ? 'h' : 'k') : i === qi ? 'c' : '') + '"></i>').join('') + '</div></div>';
  }).join('') + '</div>';
}
function flip(){ rev = true; card(); }
function toggleP(i){
  if (parts(Q[qi].m)[i] === '—') return;
  marked.has(i) ? marked.delete(i) : marked.add(i);
  const b = app.querySelector('.pt[data-i="' + i + '"]'); if (b) b.setAttribute('aria-pressed', marked.has(i));
  const m = $('miss'); m.disabled = !marked.size;
  m.firstChild.textContent = 'Έχασα ' + (marked.size ? (marked.size === 1 ? '1 χρόνο' : marked.size + ' χρόνους') : 'τους σημαδεμένους') + ' ';
}
function answer(missed){
  const c = Q[qi];
  if (missed.length){ missedNow.add(c.m); rateVerb(c.m, missed); }
  else if (!missedNow.has(c.m)) rateVerb(c.m, []);      /* χαμένο σε ΑΥΤΟΝ τον γύρο: η επανάληψη είναι εξάσκηση, δεν το βγάζει */
  round[qi] = missed.length ? missed : null;
  if (missed.length) Q.splice(Math.min(qi + 4, Q.length), 0, Object.assign({}, c, {again:true}));  /* ξανάρχεται σε λίγο, στον ίδιο γύρο */
  qi++; rev = false; marked = new Set(); card();
}
function roundEnd(){
  const first = new Map(); Q.forEach((c, i) => { if (!c.again && !first.has(c.m)) first.set(c.m, round[i]); });
  const tot = first.size, ok = [...first.values()].filter(v => !v).length, missV = [...first.entries()].filter(([, v]) => v).map(([m]) => m);
  let h = '<div class="view"><div class="vh"><button class="back" id="bk">' + BACK + '</button><div class="ttl"><b>Κάρτες αρχικών</b> · ' + esc(deckName) + '</div></div>' +
    railHTML(true) +
    '<div class="done"><div class="sc">' + ok + '<small>/' + tot + '</small></div><p>' + (ok === tot ? 'Όλα σωστά με την πρώτη. Καθαρός γύρος.' : 'Με την πρώτη ήξερες ' + ok + '. ' + (tot - ok === 1 ? 'Το 1 που έχασες είναι' : 'Τα ' + (tot - ok) + ' που έχασες είναι') + ' πια στα δύσκολα.') + '</p>' +
    '<div class="acts">' + (missV.length ? '<button class="btn p" id="again">Ξανά ' + (missV.length === 1 ? 'μόνο το 1' : 'μόνο τα ' + missV.length) + '</button>' : '') + '<button class="btn s" id="sheet">Τώρα το φύλλο γραμματικής</button><button class="btn s" id="bk2">Πίσω στα κείμενα</button></div>';
  if (missV.length) h += '<div class="list">' + missV.map(m => { const p = parts(m), r = round[Q.findIndex(c => c.m === m && !c.again)] || []; return '<div class="hr"><div class="v">' + p.map((x, i) => r.includes(i) ? '<span class="miss">' + esc(x) + '</span>' : esc(x)).join('<span>, </span>') + '</div><div class="w">' + ROMAN(firstText(m)) + '</div></div>'; }).join('') + '</div>';
  h += '</div></div>';
  app.innerHTML = h;
  $('bk').onclick = $('bk2').onclick = () => home();
  $('sheet').onclick = () => openSheet(UI.sel.slice(), false);
  const a = $('again'); if (a) a.onclick = () => startCards(missV, 'Ξανά τα χαμένα');
}

/* ═════════ ΦΥΛΛΟ ΓΡΑΜΜΑΤΙΚΗΣ ═════════
   Οι απαντήσεις (TARGETS) ΤΙΣ ΒΓΑΖΕΙ Η ΜΗΧΑΝΗ (latin-engine.js, μέσω archikoi-sheet.js)·
   καμία δεν γράφτηκε με το χέρι. */
const norm = s => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[‐-―]/g, '-').replace(/\s*,\s*/g, ', ').replace(/\s+/g, ' ').trim();
var SH = null;
function sheetStats(ns){ let ok = 0, done = 0; for (const n of ns){ const r = P.sheet[n]; if (r && r.total){ ok += r.ok; done += r.total; } } return {ok, done}; }
function openSheet(ns, onlyWrong){
  if (!ns.length) ns = LIVE.slice();
  SH = {ns, onlyWrong, checked:false, ans:{}, forced:{}};
  renderSheet(); scrollTo({top:0});
}
function items(){
  const out = [];
  for (const n of SH.ns){ const T = TX[n];
    T.rows.forEach((r, i) => { const id = n + ':' + i, prev = P.sheet[n] && P.sheet[n].res && P.sheet[n].res[i];
      if (SH.onlyWrong && prev !== false) return;
      const [tg, acc, cat] = TARGETS[n][i]; out.push({id, n, i, w:r.w, m:r.m, tg, acc, cat}); }); }
  return out;
}
function renderSheet(){
  const it = items();
  const groups = SH.ns.map(n => ({n, q:it.filter(x => x.n === n)})).filter(g => g.q.length);
  let k = 0;
  let h = '<div class="view"><div class="vh"><button class="back" id="bk">' + BACK + '</button><div class="ttl"><b>Φύλλο γραμματικής</b> · ' + selName(SH.ns).replace(/, /g, ' · ') + (SH.onlyWrong ? ' · μόνο τα λάθη' : '') + '</div></div>';
  h += '<div class="sheet"><div class="paper"><div class="ph"><h3>Να γράψετε τους τύπους που ζητούνται</h3><p>' + it.length + ' ασκήσεις, κάθε λέξη όπως είναι στο κείμενο. Τα μακρά δεν μετράνε. <kbd style="font-family:var(--mono);font-size:11px;border:1px solid var(--line2);border-radius:5px;padding:1px 5px">↵</kbd> πάει στην επόμενη.</p></div>';
  if (!it.length) h += '<div class="tsec"><p class="empty">Κανένα λάθος στο τελευταίο φύλλο αυτών των κειμένων. Άνοιξε ολόκληρο το φύλλο για επανάληψη.</p></div>';
  for (const g of groups){
    h += '<div class="tsec"><span class="lbl">' + ROMAN(g.n) + ' · ' + esc(TX[g.n].t) + '</span>';
    for (const q of g.q){ k++;
      const a = SH.ans[q.id] || '', p0 = parts(q.m);
      h += '<div class="q" data-id="' + q.id + '"><div class="n">' + String(k).padStart(2, '0') + '</div>' +
        '<div class="src"><div class="w">' + esc(q.w) + '<small>' + esc(p0[0] === '—' ? p0[1] : p0[0]) + '</small></div><span class="tgt">' + esc(q.tg) + '</span></div>' +
        '<div class="inp"><input type="text" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="γράψε τον τύπο" value="' + esc(a) + '" aria-label="' + esc(q.w + ' → ' + q.tg) + '">' +
        '<svg class="mk ok" viewBox="0 0 22 22"><path d="M5 11.5l4 4 8-9" fill="none" stroke="rgb(159,216,154)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>' +
        '<svg class="mk bad" viewBox="0 0 22 22"><path d="M6 6l10 10M16 6L6 16" fill="none" stroke="rgb(232,178,92)" stroke-width="2" stroke-linecap="round"/></svg></div>' +
        '<div class="fix"><span class="bl">δεν γράφτηκε ·</span><span class="la">' + esc(q.acc[0]) + '</span>' + (q.acc.length > 1 && !/-am/.test(q.acc[1]) ? '<span style="color:var(--faint)">ή ' + esc(q.acc[1]) + '</span> ' : '') + '<button type="button" data-force="' + q.id + '">Το μετράω σωστό</button></div></div>';
    }
    h += '</div>';
  }
  h += '<div class="pf"><span class="st" id="st"></span><span style="display:flex;gap:10px;flex-wrap:wrap">' +
    '<button class="btn s" id="wrong">Μόνο τα λάθη μου</button><button class="btn s" id="clear">Καθαρό φύλλο</button><button class="btn p" id="check">Διόρθωσε</button></span></div></div>';
  h += '<aside class="side" id="side"></aside></div></div>';
  app.innerHTML = h;
  $('bk').onclick = () => home();
  $('check').onclick = () => check();
  $('clear').onclick = () => openSheet(SH.ns, false);
  $('wrong').onclick = () => openSheet(SH.ns, true);
  const inputs = [...app.querySelectorAll('.q input')];
  inputs.forEach((el, i) => {
    el.addEventListener('input', () => { SH.ans[el.closest('.q').dataset.id] = el.value; status2(items()); });
    el.addEventListener('keydown', e => { if (e.key === 'Enter'){ e.preventDefault(); const nx = inputs[i + 1]; nx ? nx.focus() : check(); } });
  });
  app.querySelectorAll('[data-force]').forEach(b => b.onclick = () => { SH.forced[b.dataset.force] = true; check(true); });
  side(it); status2(it);
}
function judge(q){ const a = norm(SH.ans[q.id] || ''); if (!a) return null; if (SH.forced[q.id]) return true; return q.acc.some(x => norm(x) === a); }
function check(keepScroll){
  SH.checked = true; const it = items();
  for (const q of it){
    const r = judge(q), el = app.querySelector('.q[data-id="' + q.id + '"]');
    if (el){ el.classList.toggle('ok', r === true); el.classList.toggle('bad', r !== true); el.classList.toggle('blank', r === null); el.classList.toggle('forced', !!SH.forced[q.id]); }
    const rec = P.sheet[q.n] || (P.sheet[q.n] = {res:[], ok:0, total:0, cat:{}, at:0});
    if (!Array.isArray(rec.res)) rec.res = [];
    rec.res[q.i] = r === true;
  }
  for (const n of SH.ns){ const rec = P.sheet[n]; if (!rec) continue;
    for (let i = 0; i < TARGETS[n].length; i++) if (rec.res[i] === undefined) rec.res[i] = null;   /* JSON: τρύπα → null, ρητά */
    rec.total = TARGETS[n].length; rec.ok = rec.res.filter(x => x === true).length; rec.at = Date.now();
    rec.cat = {}; TARGETS[n].forEach(([, , c], i) => { if (rec.res[i] == null) return; const o = rec.cat[c] || (rec.cat[c] = {ok:0, n:0}); o.n++; if (rec.res[i]) o.ok++; }); }
  save(); side(it); status2(it);
  if (!keepScroll){ const firstBad = app.querySelector('.q.bad'); if (firstBad && firstBad.scrollIntoView) firstBad.scrollIntoView({behavior:'smooth', block:'center'}); }
}
function status2(it){
  const st = $('st'); if (!st) return;
  const filled = it.filter(q => norm(SH.ans[q.id] || '')).length;
  st.textContent = SH.checked ? (it.filter(q => judge(q) === true).length + ' σωστά από ' + it.length) : (filled + ' από ' + it.length + ' γραμμένα');
}
function side(it){
  const el = $('side'); if (!el) return;
  const cats = {};
  for (const n of SH.ns){ const r = P.sheet[n]; if (!r || !r.cat) continue; for (const c in r.cat){ const o = cats[c] || (cats[c] = {ok:0, n:0}); o.ok += r.cat[c].ok; o.n += r.cat[c].n; } }
  const st = sheetStats(SH.ns), names = Object.keys(cats).filter(c => cats[c].n).sort((a, b) => (cats[a].ok / cats[a].n) - (cats[b].ok / cats[b].n));
  const weak = names.filter(c => cats[c].ok < cats[c].n);
  let h = '<div class="sbox"><div class="lbl">Τελευταία διόρθωση</div>' +
    (st.done ? '<div class="big">' + st.ok + '<small>/' + st.done + '</small></div><p>' + (weak.length ? 'Σου ξεφεύγει πιο πολύ: <b style="color:rgb(var(--hit));font-weight:600">' + esc(weak[0]) + '</b>.' : 'Όλα σωστά. Καθαρό φύλλο.') + '</p>'
             : '<p>Γράψε τους τύπους και πάτα «Διόρθωσε». Εδώ θα δεις τι είδος τύπου σου ξεφεύγει.</p>') + '</div>';
  if (names.length) h += '<div class="sbox"><div class="lbl">Ανά είδος τύπου</div>' + names.map(c => { const o = cats[c], w = o.ok < o.n;
      return '<div class="cat' + (w ? ' weak' : '') + '"><span class="c">' + esc(c) + '</span><span class="c2">' + o.ok + '/' + o.n + '</span><span class="bar"><i style="width:' + (o.ok / o.n * 100) + '%"></i><i class="x" style="width:' + ((o.n - o.ok) / o.n * 100) + '%"></i></span></div>'; }).join('') + '</div>';
  el.innerHTML = h;
}

/* πλήκτρα */
document.addEventListener('keydown', e => {
  if (e.target && e.target.tagName === 'INPUT') return;
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  const inCards = !!$('card');
  if (e.key === 'Escape' && $('bk')){ home(); return; }
  if (!inCards){ if (e.key === 'Enter' && $('goCards') && !$('goCards').disabled){ $('goCards').click(); } return; }
  if (!rev && (e.key === ' ' || e.key === 'Enter')){ e.preventDefault(); flip(); return; }
  if (rev){
    const qi2 = {q:0, w:1, e:2, r:3}[e.key.toLowerCase()]; if (qi2 !== undefined){ toggleP(qi2); return; }
    if (e.key === '1') answer([]);
    if (e.key === '2' && marked.size) answer([...marked]);
  }
});
const app = $('app');
reload();
paintWarn();
home();

/* Συγχρονισμός: μία μηχανή, ένα κλειδί, μία κλήση (σταθ. 32). Στην αρχική ξαναζωγραφίζει
   ό,τι ήρθε από την άλλη συσκευή· μέσα σε κάρτες/φύλλο δεν διακόπτει. */
(function(){
  let tries = 0;
  (function wait(){
    if (window.ALS_LOCAL_ONLY){ SYNC = 'off'; paintSave(); return; }
    if (typeof initCloudSync !== 'function' || !window.supabase){
      if (tries++ < 40) setTimeout(wait, 200);
      else { SYNC = 'off'; paintSave(); }
      return;
    }
    initCloudSync({
      appKey:'latinika-archikoi',
      syncedKeys:[KEY],
      onApplied:function(){ reload(); paintWarn(); if (!$('bk')) home(); }
    });
    /* χωρίς σύνδεση η μηχανή δεν απαντά ποτέ: δεν λέμε «κάθε συσκευή» στα τυφλά */
    setTimeout(function(){ if (SYNC === 'wait'){ SYNC = 'off'; paintSave(); } }, 15000);
  })();
})();
</script>
</body>
</html>
