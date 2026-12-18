/* ===== 渠道管理 / 模型清单 · 共享数据与公共逻辑（V2026.4.141） =====
   渠道实体 CH_CHANNELS：渠道简称（主键）/ 渠道全称 / 对接状态（对接中、已上线、暂停合作）/ 付费模式（预付费、后付费）/ 渠道等级 lv（生成 [lv]简称）/ 备注
   模型渠道记录 CM_ROWS：13 字段（渠道信息表），第 4 列 [等级]渠道 形如 "[1]腾讯" 与渠道实体按简称关联
   变更日志 CM_LOGS：渠道与模型的每一次变动（动作 / 对象 / 变动前→后 / 操作人 / 时间），页面内日志按钮 → 抽屉查看 */

var CM_COLS = ["厂商","模型名称","端点类型","[等级]渠道","状态","渠道付费模式","并发/秒","TPM","RPM / IPM","渠道销售价","渠道折扣（渠道给的）","更新时间","备注"];
var CM_REQ = [0,1,2,3];

/* 渠道实体 */
var CH_CHANNELS = [
  { name:"腾讯", full:"腾讯云大模型 TokenPlan（腾讯云计算）", status:"已上线", pay:"后付费", lv:1, remark:"主合作渠道，TokenPlan 统一网关接入" },
  { name:"阿里", full:"阿里云百炼大模型服务平台", status:"已上线", pay:"后付费", lv:1, remark:"" },
  { name:"百度", full:"百度智能云千帆大模型平台", status:"已上线", pay:"后付费", lv:1, remark:"" },
  { name:"赞奇", full:"赞奇科技云渲染算力合作渠道", status:"已上线", pay:"预付费", lv:1, remark:"预付费资源包按季采购" },
  { name:"京东", full:"京东云言犀大模型平台", status:"已上线", pay:"后付费", lv:1, remark:"" },
  { name:"移动", full:"中国移动移动云九天大模型平台", status:"已上线", pay:"后付费", lv:1, remark:"" },
  { name:"字节", full:"火山引擎（字节跳动）大模型服务", status:"对接中", pay:"后付费", lv:1, remark:"商务谈判中，预计 1 月完成接入测试" },
  { name:"泰昌", full:"泰昌科技算力转售渠道", status:"暂停合作", pay:"预付费", lv:1, remark:"价格无优势且稳定性不达标，暂停合作观察" }
];

/* 模型渠道记录（13 字段：厂商/模型名称/端点类型/[等级]渠道/状态/渠道付费模式/并发·秒/TPM/RPM·IPM/渠道销售价/渠道折扣/更新时间/备注） */
var CM_ROWS = [
["deepseek","deepseek-v4.1-flash","文本/多模态","[1]赞奇","上线","预付费","-","-","-","输入-高峰:¥2元/百万 输出:-高峰¥8元/百万","3.5折","2026-12-01","-"],
["deepseek","deepseek-v4.1-flash-1017","文本","[1]京东","上线","后付费","-","-","-","忙时：2/8/4 8.00-22.00 闲时：1/4","4.8折","2026-12-05","-"],
["deepseek","deepseek-v4.1-flash-1017","文本","[1]百度","上线","后付费","-","-","-","输入-高峰:¥2元/百万 输出:-高峰¥8元/百万","4折","2026-11-20","-"],
["deepseek","deepseek-v4-pro-0813","文本","[1]腾讯","上线","后付费","-","-","-","输入-高峰:¥9元/百万 输出:-高峰¥27元/百万","忙时4折，闲时8折","2026-12-15","-"],
["deepseek","deepseek-v4-pro-0813","文本","[1]阿里","上线","后付费","-","-","-","输入-高峰：¥9元/百万 输出-高峰：¥27元/百万","7折","2026-11-28","-"],
["deepseek","deepseek-v4.1-flash","文本","[1]泰昌","下线","预付费","-","-","-","输入-高峰:¥2元/百万 输出:-高峰¥8元/百万","3.5折","2026-10-15","渠道已暂停合作，记录保留但模型下线"],
["glm","glm-5","文本","[1]腾讯","上线","后付费","-","-","-","(0,32k] 4/18/1；32k+ 6/22","7.5折","2026-12-02","-"],
["glm","glm-5.1","文本","[1]腾讯","上线","后付费","-","-","-","(0,32k] 6/24/1.3；32k+ 8/28","6.5折","2026-12-02","-"],
["glm","glm-5.2","文本","[1]腾讯","上线","后付费","-","-","-","输入:¥8元/百万 输出:¥28元/百万 缓存命中:¥2元/百万","5.5折","2026-12-08","-"],
["glm","glm-5.3","文本","[1]移动","上线","后付费","-","-","-","输入：¥8元/百万 输出：¥28元/百万 缓存命中:¥1元/百万","5.3折","2026-11-30","-"],
["glm","glm-5.3","文本","[1]百度","上线","后付费","-","-","-","输入：¥8元/百万 输出：¥28元/百万 缓存命中:¥1元/百万","4.5折","2026-11-30","-"],
["glm","glm-5.3-flash","文本/多模态","[1]腾讯","上线","后付费","-","-","-","输入:¥0.8元/百万 输出:¥2.8元/百万 缓存:¥0.2元/百万","7折","2026-11-18","-"],
["tencent","wand-vega-video-1.0-lite","视频","[1]腾讯","上线","后付费","-","-","-","480P：输入视频 29700 tokens/秒","-","2026-10-28","-"]
];

/* 变更日志：{t, who, type:'渠道'|'渠道模型', key, action, detail:[{f,old,nu}] | text} */
var CM_LOGS = [
  { t:"2026-12-15 10:24", who:"运营管理员 · 杨琛", type:"渠道模型", key:"deepseek-v4-pro-0813 · [1]腾讯", action:"编辑", detail:[ { f:"渠道折扣（渠道给的）", old:"忙时4折", nu:"忙时4折，闲时8折" } ] },
  { t:"2026-12-12 16:05", who:"运营管理员 · 杨琛", type:"渠道", key:"泰昌", action:"状态变更", detail:[ { f:"对接状态", old:"已上线", nu:"暂停合作" } ], text:"价格无优势且稳定性不达标，暂停合作观察" },
  { t:"2026-12-10 11:32", who:"运营管理员 · 杨琛", type:"渠道", key:"字节", action:"新增", detail:[ { f:"渠道简称", old:null, nu:"字节" }, { f:"渠道全称", old:null, nu:"火山引擎（字节跳动）大模型服务" }, { f:"对接状态", old:null, nu:"对接中" }, { f:"付费模式", old:null, nu:"后付费" } ] },
  { t:"2026-12-08 14:02", who:"运营管理员 · 杨琛", type:"渠道模型", key:"glm-5.2 · [1]腾讯", action:"编辑", detail:[ { f:"渠道销售价", old:"输入:¥10元/百万 输出:¥30元/百万", nu:"输入:¥8元/百万 输出:¥28元/百万 缓存命中:¥2元/百万" } ] },
  { t:"2026-12-05 09:40", who:"财务 · 李婷", type:"渠道模型", key:"deepseek-v4.1-flash-1017 · [1]京东", action:"导入", text:"导入报价单「京东云12月报价单.xlsx」：新增 1 条模型渠道记录" },
  { t:"2026-11-28 15:12", who:"运营管理员 · 杨琛", type:"渠道", key:"赞奇", action:"编辑", detail:[ { f:"付费模式", old:"后付费", nu:"预付费" } ], text:"改按季度预付费资源包结算" }
];

var CM_STATUS_META = {
  "对接中": { color:"#f59e0b", bg:"#fffbeb", border:"#fde68a" },
  "已上线": { color:"#059669", bg:"#f0fdf4", border:"#a7f3d0" },
  "暂停合作": { color:"#94a3b8", bg:"#f8fafc", border:"#e2e8f0" }
};
var CM_OPERATOR = "运营管理员 · 杨琛";

/* ---- 公共工具 ---- */
function cmEsc(s){ return String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;"); }
function cmDash(v){ return v === "-" || v === "—" || v === ""; }
function cmNow(){ var d=new Date(),p=function(n){return (n<10?'0':'')+n;}; return d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate())+' '+p(d.getHours())+':'+p(d.getMinutes()); }
function cmChanOf(rec){ var m = String(rec[3]||"").match(/^\[(\d+)\](.+)$/); return m ? { lv:Number(m[1]), name:m[2] } : { lv:1, name:String(rec[3]||"") }; }
function cmChanTag(lv, name){ return "[" + lv + "]" + name; }
function cmKeyOf(rec){ return [rec[0],rec[1],rec[2],rec[3]].join("|"); }

/* 记录按渠道简称聚合 */
function cmRowsOfChannel(name){ return CM_ROWS.filter(function(r){ return cmChanOf(r).name === name; }); }
/* 模型聚合：[{model, vendor, ep, rows}] */
function cmModelAgg(){
  var m = {};
  CM_ROWS.forEach(function(r){
    if (!m[r[1]]) m[r[1]] = { model:r[1], vendor:r[0], ep:r[2], rows:[] };
    m[r[1]].rows.push(r);
  });
  var arr = [];
  for (var k in m) arr.push(m[k]);
  arr.sort(function(a,b){ return a.model.localeCompare(b.model); });
  return arr;
}
/* 新增日志 */
function cmAddLog(entry){
  entry.t = cmNow();
  entry.who = CM_OPERATOR;
  CM_LOGS.unshift(entry);
}
/* 变更明细：两条 13 字段记录的 diff（跳过未变化字段） */
function cmDiffRows(oldR, newR){
  var d = [];
  for (var i = 0; i < CM_COLS.length; i++) {
    var o = oldR ? String(oldR[i]) : "", n = String(newR[i]);
    if (o !== n) d.push({ f:CM_COLS[i], old:o === "" ? null : (cmDash(o) ? "-" : o), nu:cmDash(n) ? "-" : n });
  }
  return d;
}

/* ---- 日志抽屉（两页共用，页面需提供 <div id="cmLogDrawer">…</div> 骨架） ---- */
function cmOpenLog(type, key){
  /* 模型维度：聚合该模型名下所有渠道记录的日志（key 前缀匹配，避免 glm-5.3 误配 glm-5.3-flash） */
  var list = CM_LOGS.filter(function(l){
    if (type === "模型") {
      if (l.type !== "渠道模型" && l.type !== "模型") return false;
      return l.key === key || l.key.indexOf(key + " · ") === 0;
    }
    return l.type === type && l.key === key;
  });
  document.getElementById("cmLogTitle").textContent = "变动日志 · " + key;
  document.getElementById("cmLogSub").textContent = (type === "模型" ? "模型维度（含其全部渠道记录变动）" : type + "维度") + " · 共 " + list.length + " 条记录（含变动前 → 变动后内容与操作人）";
  var box = document.getElementById("cmLogList");
  if (!list.length) {
    box.innerHTML = '<div style="padding:28px;text-align:center;color:var(--color-text-tertiary);font-size:13px;">该对象暂无变动记录<br><span style="font-size:11.5px;">后续每一次渠道 / 模型变动都会自动记录在此</span></div>';
  } else {
    box.innerHTML = list.map(function(l, i){
      var actColor = { "新增":"#059669", "编辑":"#1e40af", "状态变更":"#f59e0b", "删除":"#dc2626", "导入":"#0e7490" }[l.action] || "#64748b";
      var detail;
      if (l.detail && l.detail.length) {
        detail = l.detail.map(function(d){
          var before = d.old === null ? '<span style="color:#94a3b8;">（无）</span>' : '<span style="color:#b45309;text-decoration:line-through;">' + cmEsc(d.old) + '</span>';
          return '<div style="display:flex;gap:6px;align-items:baseline;padding:3px 0;"><span style="color:var(--color-text-secondary);font-weight:600;min-width:150px;display:inline-block;">' + cmEsc(d.f) + '</span><span>' + before + ' <span style="color:#94a3b8;">→</span> <b style="color:#059669;">' + cmEsc(d.nu) + '</b></span></div>';
        }).join("");
      } else {
        detail = '<div style="padding:3px 0;color:var(--color-text-secondary);">' + (l.text || "—") + '</div>';
      }
      return '<div style="display:flex;gap:12px;">'
        + '<div style="display:flex;flex-direction:column;align-items:center;flex-shrink:0;padding-top:4px;">'
        + '<span style="width:9px;height:9px;border-radius:50%;background:' + actColor + ';"></span>'
        + (i < list.length - 1 ? '<span style="flex:1;width:2px;background:#e8eef6;margin-top:4px;"></span>' : '')
        + '</div>'
        + '<div style="flex:1;padding-bottom:' + (i < list.length - 1 ? "16" : "0") + 'px;">'
        + '<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;"><span class="cm-badge" style="background:' + actColor + '1a;color:' + actColor + ';border:1px solid ' + actColor + '55;">' + l.action + '</span><b style="font-size:13px;">' + cmEsc(l.key) + '</b><span style="font-size:11.5px;color:var(--color-text-tertiary);font-family:var(--font-mono);">' + l.t + '</span></div>'
        + '<div style="font-size:12.5px;color:var(--color-text-secondary);margin-top:6px;background:var(--color-neutral-50,#f8fafc);border:1px solid var(--color-border-light);border-radius:8px;padding:8px 12px;line-height:1.8;">' + detail + '</div>'
        + '<div style="font-size:11.5px;color:var(--color-text-tertiary);margin-top:5px;">操作人：' + cmEsc(l.who) + '</div>'
        + '</div></div>';
    }).join("");
  }
  document.getElementById("cmLogDrawer").style.display = "flex";
}
function cmCloseLog(){ document.getElementById("cmLogDrawer").style.display = "none"; }

/* 日志抽屉骨架注入（两页共用，body 末尾调用） */
function cmMountLogDrawer(){
  var d = document.createElement("div");
  d.id = "cmLogDrawer";
  d.className = "modal-overlay";
  d.style.cssText = "display:none;justify-content:flex-end;align-items:stretch;background:rgba(15,23,42,.45);";
  d.onclick = function(ev){ if (ev.target === d) cmCloseLog(); };
  d.innerHTML =
    '<div style="width:560px;max-width:92vw;background:#fff;height:100%;display:flex;flex-direction:column;box-shadow:-12px 0 32px rgba(15,23,42,.18);">'
    + '<div style="padding:16px 20px;border-bottom:1px solid var(--color-border-light);display:flex;align-items:center;gap:10px;">'
    + '<b style="font-size:15px;" id="cmLogTitle">变动日志</b>'
    + '<span style="flex:1;"></span>'
    + '<button class="btn btn-sm btn-ghost" onclick="cmCloseLog()" style="font-size:16px;">✕</button></div>'
    + '<div id="cmLogSub" style="padding:10px 20px;font-size:12px;color:var(--color-text-tertiary);border-bottom:1px solid var(--color-border-light);"></div>'
    + '<div id="cmLogList" style="flex:1;overflow-y:auto;padding:16px 20px;"></div>'
    + '<div style="padding:10px 20px;border-top:1px solid var(--color-border-light);font-size:11.5px;color:var(--color-text-tertiary);line-height:1.7;">每一次渠道与模型的变动（新增 / 编辑 / 状态变更 / 删除 / 导入）均自动记录变动前后内容与操作人，日志不可修改删除。</div>'
    + '</div>';
  document.body.appendChild(d);
}

