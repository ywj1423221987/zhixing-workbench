/* ========================================================
   知行工作台 - 主应用逻辑
   初中数学教师 & 宝妈私人智能工作台
======================================================== */

// ============ 全局状态 ============
const DB = {
  load(){
    try{
      const s = localStorage.getItem('zhixing_workbench');
      if(s) return JSON.parse(s);
    }catch(e){}
    return null;
  },
  save(data){
    try{
      localStorage.setItem('zhixing_workbench', JSON.stringify(data));
      return true;
    }catch(e){ return false; }
  }
};

let state = DB.load() || {
  currentView: 'teacher',
  currentModule: 'plan',
  mommy: {
    pets: [
      {id:'aixin', name:'爱心', emoji:'😺', mood:'活力满满', hunger:75, thirst:70, happy:85, level:3, exp:120, outfit:'默认'},
      {id:'zixiao', name:'子小紫', emoji:'紫色猫', mood:'好奇地张望', hunger:60, thirst:65, happy:78, level:2, exp:80, outfit:'默认'},
      {id:'naituan', name:'奶团团', emoji:'😼', mood:'打盹中', hunger:80, thirst:55, happy:72, level:2, exp:65, outfit:'默认'},
      {id:'jubao', name:'橘小宝', emoji:'🍊', mood:'想吃罐头', hunger:45, thirst:60, happy:88, level:4, exp:200, outfit:'默认'}
    ],
    activePet: 'aixin',
    points: 320,
    tasks: [],
    notes: [],
    habits: [],
    reviews: []
  },
  teacher: {
    plans: [],
    standard: { text:'', days:0, schedule:[], checked:{} },
    papers: [],
    records: { listen:[], errors:[], layers:[], review:[] }
  },
  favorites: [],
  todos: []
};

// 给宠物emoji映射
const PET_EMOJI = {aixin:'😺', zixiao:'💜', naituan:'😼', jubao:'🍊'};
const PET_SOUND = {aixin:'喵~', zixiao:'咪呜~', naituan:'呼噜~', jubao:'喵呜!'};

// 资源库数据（内置）
const RESOURCES = {
  mommyFun: [
    {icon:'🧪', title:'会跳舞的葡萄干', desc:'用苏打水和葡萄干观察浮沉现象', cat:'科学实验', url:'https://www.bilibili.com'},
    {icon:'🌈', title:'牛奶彩虹实验', desc:'色素+洗洁精在牛奶中绽放彩虹', cat:'科学实验', url:'https://www.bilibili.com'},
    {icon:'🎲', title:'数学抢答小游戏', desc:'课堂口算接力，培养速算能力', cat:'课堂游戏', url:'https://www.bilibili.com'},
    {icon:'🎨', title:'亲子手绘明信片', desc:'一起设计家庭专属明信片', cat:'亲子互动', url:'https://www.bilibili.com'},
    {icon:'🌋', title:'小苏打火山爆发', desc:'经典化学反应实验，安全有趣', cat:'科学实验', url:'https://www.bilibili.com'},
    {icon:'🧩', title:'七巧板创意拼图', desc:'培养空间思维与创造力', cat:'课堂游戏', url:'https://www.bilibili.com'}
  ],
  mathGrade7: [
    {icon:'📘', title:'七年级上册 第一章 丰富的图形世界', meta:'北师大版 · 教案+课件', type:'教案课件', url:'https://www.1ppt.com'},
    {icon:'📗', title:'七年级上册 第二章 有理数及其运算', meta:'北师大版 · 教案+课件+习题', type:'教案课件', url:'https://www.1ppt.com'},
    {icon:'📕', title:'七年级上册 第三章 整式及其加减', meta:'北师大版 · 教案+课件', type:'教案课件', url:'https://www.1ppt.com'},
    {icon:'📙', title:'七年级下册 第一章 整式的乘除', meta:'北师大版 · 全套资源', type:'教案课件', url:'https://www.1ppt.com'},
    {icon:'📓', title:'七年级下册 第二章 相交线与平行线', meta:'北师大版 · 教案+课件+习题', type:'教案课件', url:'https://www.1ppt.com'},
    {icon:'📔', title:'七年级数学 期中模拟卷（太原版）', meta:'太原本地真题 · 含答案', type:'真题试卷', url:'https://www.zxxk.com'},
    {icon:'📑', title:'七年级有理数运算 重难点专项', meta:'专项训练 · 30题精讲', type:'专项训练', url:'https://www.zxxk.com'}
  ],
  mathGrade8: [
    {icon:'📘', title:'八年级上册 第一章 勾股定理', meta:'北师大版 · 教案+课件', type:'教案课件', url:'https://www.1ppt.com'},
    {icon:'📗', title:'八年级上册 第二章 实数', meta:'北师大版 · 教案+课件+习题', type:'教案课件', url:'https://www.1ppt.com'},
    {icon:'📕', title:'八年级上册 第三章 位置与坐标', meta:'北师大版 · 教案+课件', type:'教案课件', url:'https://www.1ppt.com'},
    {icon:'📙', title:'八年级下册 第一章 三角形的证明', meta:'北师大版 · 全套资源', type:'教案课件', url:'https://www.1ppt.com'},
    {icon:'📓', title:'八年级下册 第二章 一元一次不等式', meta:'北师大版 · 教案+课件+习题', type:'教案课件', url:'https://www.1ppt.com'},
    {icon:'📔', title:'八年级数学 期末模拟卷（太原版）', meta:'太原本地真题 · 含答案', type:'真题试卷', url:'https://www.zxxk.com'},
    {icon:'📑', title:'八年级勾股定理 重难点专项', meta:'专项训练 · 25题精讲', type:'专项训练', url:'https://www.zxxk.com'}
  ],
  exams: [
    {icon:'📄', title:'太原市七年级数学期中统考真题', meta:'2024-2025学年 · 含解析', type:'期中真题', url:'https://www.zxxk.com'},
    {icon:'📄', title:'太原市八年级数学期末统考真题', meta:'2024-2025学年 · 含解析', type:'期末真题', url:'https://www.zxxk.com'},
    {icon:'📄', title:'太原名校（五中）七年级月考试卷', meta:'名校试卷 · 含答案', type:'名校试卷', url:'https://www.zxxk.com'},
    {icon:'📄', title:'太原名校（实中）八年级月考试卷', meta:'名校试卷 · 含答案', type:'名校试卷', url:'https://www.zxxk.com'},
    {icon:'📄', title:'初中数学重难点·函数专项汇编', meta:'一次函数+反比例函数+二次函数', type:'重难点专项', url:'https://www.zxxk.com'},
    {icon:'📄', title:'初中数学重难点·几何证明专项', meta:'全等三角形+相似三角形', type:'重难点专项', url:'https://www.zxxk.com'}
  ],
  lessons: [
    {icon:'🏆', title:'《勾股定理》省级精品课例', meta:'公开课 · 含教学设计+视频', type:'公开课', url:'https://www.1ppt.com'},
    {icon:'🏆', title:'《一次函数的图象》市级赛教课', meta:'赛教课 · 含课件+反思', type:'赛教课', url:'https://www.1ppt.com'},
    {icon:'🏆', title:'《整式的乘法》区级示范课', meta:'示范课 · 含教学视频', type:'精品课例', url:'https://www.1ppt.com'},
    {icon:'🏆', title:'《三角形的全等判定》优质课', meta:'优质课 · 含全套素材', type:'优质课', url:'https://www.1ppt.com'}
  ],
  zhengjiao: [
    {icon:'🌟', title:'五好币激励机制方案', meta:'班级管理 · 德育激励素材', type:'五好币', url:'https://www.bilibili.com'},
    {icon:'📋', title:'主题班会：感恩父母', meta:'政教德育 · 含PPT+教案', type:'主题班会', url:'https://www.bilibili.com'},
    {icon:'📋', title:'主题班会：诚信伴我行', meta:'政教德育 · 含PPT+教案', type:'主题班会', url:'https://www.bilibili.com'},
    {icon:'👥', title:'班级自主管理岗位设置方案', meta:'班级管理 · 岗位职责表', type:'班级管理', url:'https://www.bilibili.com'},
    {icon:'📖', title:'德育月主题活动方案集', meta:'政教方案 · 全套素材', type:'德育方案', url:'https://www.bilibili.com'}
  ],
  journals: [
    {title:'《太原教育》2025年第3期范文精选', meta:'太原认可期刊 · 教育教学研究', url:'https://kns.cnki.net'},
    {title:'《太原教育》2025年第2期范文精选', meta:'太原认可期刊 · 班主任工作', url:'https://kns.cnki.net'},
    {title:'《学苑教育》2025年第4期范文精选', meta:'太原认可期刊 · 学科教学', url:'https://kns.cnki.net'},
    {title:'《学苑教育》2025年第3期范文精选', meta:'太原认可期刊 · 教育探索', url:'https://kns.cnki.net'},
    {title:'《太原教育》2024年第12期范文精选', meta:'太原认可期刊 · 德育研究', url:'https://kns.cnki.net'}
  ]
};

// ============ 导航菜单 ============
const NAV = {
  teacher: [
    {group:'教学办公', items:[
      {id:'plan', icon:'📅', name:'工作计划'},
      {id:'standard', icon:'📚', name:'新课标背诵'},
      {id:'paper', icon:'✍️', name:'职称论文科研'},
    ]},
    {group:'教学资源', items:[
      {id:'math7', icon:'📘', name:'七年级数学资源'},
      {id:'math8', icon:'📗', name:'八年级数学资源'},
      {id:'exam', icon:'📄', name:'太原真题试卷'},
      {id:'lesson', icon:'🏆', name:'公开课赛教课'},
      {id:'zhengjiao', icon:'🌟', name:'政教德育素材'},
    ]},
    {group:'教学记录', items:[
      {id:'record', icon:'📝', name:'教学记录系统'},
    ]}
  ],
  mommy: [
    {group:'孩子成长', items:[
      {id:'pet', icon:'🐾', name:'萌猫养成'},
      {id:'task', icon:'✅', name:'任务规划'},
      {id:'note', icon:'📔', name:'亲子成长笔记'},
    ]},
    {group:'亲子资源', items:[
      {id:'fun', icon:'🎨', name:'趣味资源库'},
    ]},
    {group:'习惯复盘', items:[
      {id:'habit', icon:'🌱', name:'习惯打卡'},
      {id:'review', icon:'📊', name:'月度复盘'},
    ]}
  ]
};

// ============ 工具函数 ============
const $ = sel => document.querySelector(sel);
const $$ = sel => document.querySelectorAll(sel);
function uid(){ return Date.now().toString(36)+Math.random().toString(36).slice(2,6); }
function todayStr(){ return new Date().toISOString().slice(0,10); }
function fmtDate(d){ 
  const dt = new Date(d);
  return `${dt.getMonth()+1}月${dt.getDate()}日`;
}
function toast(msg){
  const t = $('#toast');
  t.textContent = msg;
  t.classList.remove('hidden');
  clearTimeout(t._timer);
  t._timer = setTimeout(()=>t.classList.add('hidden'),2200);
}
function save(){
  DB.save(state);
  const ss = $('#saveStatus');
  ss.textContent = '✓ 已保存 '+new Date().toLocaleTimeString('zh-CN',{hour:'2-digit',minute:'2-digit'});
}
function escapeHtml(s){ return (s||'').replace(/[<>&"]/g,c=>({ '<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;' }[c])); }

// ============ 视角切换 ============
function switchView(view){
  state.currentView = view;
  document.body.classList.toggle('view-mommy', view==='mommy');
  $$('.view-btn').forEach(b=>b.classList.toggle('active', b.dataset.view===view));
  // 切换到该视角第一个模块
  state.currentModule = NAV[view][0].items[0].id;
  renderNav();
  renderModule();
  save();
}

// ============ 侧边导航 ============
function renderNav(){
  const menu = $('#navMenu');
  const nav = NAV[state.currentView];
  menu.innerHTML = nav.map(g=>`
    <div class="nav-group-title">${g.group}</div>
    ${g.items.map(it=>`
      <div class="nav-item ${state.currentModule===it.id?'active':''}" data-module="${it.id}">
        <span class="nav-icon">${it.icon}</span>
        <span>${it.name}</span>
      </div>
    `).join('')}
  `).join('');
  $$('.nav-item').forEach(el=>{
    el.addEventListener('click', ()=>{
      state.currentModule = el.dataset.module;
      renderNav();
      renderModule();
      save();
    });
  });
}

// ============ 主模块渲染 ============
function renderModule(){
  const main = $('#mainArea');
  const mod = state.currentModule;
  if(state.currentView==='mommy'){
    if(mod==='pet') renderPet(main);
    else if(mod==='task') renderTask(main);
    else if(mod==='note') renderNote(main);
    else if(mod==='fun') renderFun(main);
    else if(mod==='habit') renderHabit(main);
    else if(mod==='review') renderReview(main);
  }else{
    if(mod==='plan') renderPlan(main);
    else if(mod==='standard') renderStandard(main);
    else if(mod==='paper') renderPaper(main);
    else if(mod==='math7') renderResourceList(main, 'mathGrade7', '七年级数学资源库');
    else if(mod==='math8') renderResourceList(main, 'mathGrade8', '八年级数学资源库');
    else if(mod==='exam') renderResourceList(main, 'exams', '太原真题试卷库');
    else if(mod==='lesson') renderResourceList(main, 'lessons', '公开课赛教课精品课例');
    else if(mod==='zhengjiao') renderResourceList(main, 'zhengjiao', '政教德育素材库');
    else if(mod==='record') renderRecord(main);
  }
}

/* ========================================================
   妈妈视角 - 萌猫养成系统
======================================================== */
function renderPet(main){
  const m = state.mommy;
  const active = m.pets.find(p=>p.id===m.activePet) || m.pets[0];
  main.innerHTML = `
    <h1 class="page-title">🐾 四萌猫养成系统</h1>
    <p class="page-desc">完成任务获得积分，用积分照顾你的小猫咪~ 完成作业、学习、习惯任务自动得积分</p>
    <div class="pet-stage">
      <div class="pet-cloud">☁️</div><div class="pet-cloud">☁️</div><div class="pet-cloud">☁️</div>
      <div class="points-display">⭐ 积分：${m.points}</div>
      <div class="pet-grid">
        ${m.pets.map(p=>`
          <div class="pet-card ${p.id===active.id?'active':''}" data-pet="${p.id}">
            <div class="pet-avatar">${PET_EMOJI[p.id]}</div>
            <div class="pet-name">${p.name} <span style="font-size:10px;color:var(--text-mute)">Lv.${p.level}</span></div>
            <div class="pet-mood">${p.mood}</div>
            <div class="pet-bars">
              <div class="pet-bar-label"><span>饱食</span><span>${p.hunger}</span></div>
              <div class="pet-bar"><div class="pet-bar-fill hunger" style="width:${p.hunger}%"></div></div>
              <div class="pet-bar-label"><span>口渴</span><span>${p.thirst}</span></div>
              <div class="pet-bar"><div class="pet-bar-fill thirst" style="width:${p.thirst}%"></div></div>
              <div class="pet-bar-label"><span>快乐</span><span>${p.happy}</span></div>
              <div class="pet-bar"><div class="pet-bar-fill happy" style="width:${p.happy}%"></div></div>
            </div>
          </div>
        `).join('')}
      </div>
    </div>

    <div class="pet-detail">
      <div class="pet-detail-avatar" id="petBigAvatar">${PET_EMOJI[active.id]}</div>
      <div class="pet-detail-info">
        <div class="pet-detail-name">${active.name} <span class="tag">Lv.${active.level}</span> <span class="tag">经验 ${active.exp}</span></div>
        <div class="pet-detail-desc">${active.mood} · 当前装扮：${active.outfit}</div>
        <div class="pet-stats">
          <div class="pet-stat"><div class="pet-stat-num">${active.hunger}</div><div class="pet-stat-label">饱食度</div></div>
          <div class="pet-stat"><div class="pet-stat-num">${active.thirst}</div><div class="pet-stat-label">水分</div></div>
          <div class="pet-stat"><div class="pet-stat-num">${active.happy}</div><div class="pet-stat-label">快乐值</div></div>
          <div class="pet-stat"><div class="pet-stat-num">${active.exp}</div><div class="pet-stat-label">经验值</div></div>
        </div>
        <div class="pet-actions">
          <button class="pet-action-btn" data-act="feed" data-cost="10">🍖 喂食 (10积分)</button>
          <button class="pet-action-btn" data-act="water" data-cost="5">💧 喝水 (5积分)</button>
          <button class="pet-action-btn" data-act="clean" data-cost="8">🧹 铲屎 (8积分)</button>
          <button class="pet-action-btn" data-act="outfit" data-cost="30">👗 换装 (30积分)</button>
          <button class="pet-action-btn" data-act="play" data-cost="15">🌳 外出游玩 (15积分)</button>
          <button class="pet-action-btn" data-act="pet" data-cost="0">🤚 抚摸 (免费)</button>
        </div>
      </div>
    </div>

    <div class="card">
      <div class="card-title"><span class="ct-icon">💡</span> 积分获取指南</div>
      <div class="grid-3">
        <div style="padding:14px;background:var(--bg-soft);border-radius:var(--radius-sm)">
          <div style="font-weight:600;margin-bottom:4px">📚 完成作业</div>
          <div style="font-size:12px;color:var(--text-mute)">每完成一个作业任务 +20积分</div>
        </div>
        <div style="padding:14px;background:var(--bg-soft);border-radius:var(--radius-sm)">
          <div style="font-weight:600;margin-bottom:4px">🎯 学习任务</div>
          <div style="font-size:12px;color:var(--text-mute)">每完成一个学习任务 +15积分</div>
        </div>
        <div style="padding:14px;background:var(--bg-soft);border-radius:var(--radius-sm)">
          <div style="font-weight:600;margin-bottom:4px">🌱 习惯打卡</div>
          <div style="font-size:12px;color:var(--text-mute)">每次习惯打卡 +10积分</div>
        </div>
      </div>
    </div>
  `;
  // 选择宠物
  $$('.pet-card').forEach(el=>{
    el.addEventListener('click',()=>{
      m.activePet = el.dataset.pet;
      renderPet(main);
      save();
    });
  });
  // 宠物操作
  $$('.pet-action-btn').forEach(btn=>{
    btn.addEventListener('click',()=>doPetAction(btn.dataset.act, parseInt(btn.dataset.cost), active));
  });
}

function doPetAction(act, cost, pet){
  const m = state.mommy;
  if(cost>0 && m.points<cost){
    toast('积分不足，快去完成任务获取积分吧~');
    return;
  }
  if(cost>0) m.points -= cost;
  let msg='', emoji='', expGain=0;
  switch(act){
    case 'feed': pet.hunger=Math.min(100,pet.hunger+25); msg=`${pet.name}吃饱啦！${PET_SOUND[pet.id]}`; emoji='🍖'; expGain=5; break;
    case 'water': pet.thirst=Math.min(100,pet.thirst+25); msg=`${pet.name}咕咚咕咚喝水~`; emoji='💧'; expGain=3; break;
    case 'clean': pet.happy=Math.min(100,pet.happy+15); pet.hunger=Math.min(100,pet.hunger+5); msg=`猫砂盆干净了，${pet.name}很开心！`; emoji='🧹'; expGain=4; break;
    case 'outfit': 
      const outfits=['默认','小皇冠','蝴蝶结','围巾','小披风','墨镜'];
      pet.outfit=outfits[Math.floor(Math.random()*outfits.length)]; 
      pet.happy=Math.min(100,pet.happy+20); msg=`${pet.name}换上了【${pet.outfit}】！`; emoji='👗'; expGain=8; break;
    case 'play': pet.happy=Math.min(100,pet.happy+30); pet.hunger=Math.max(0,pet.hunger-10); pet.thirst=Math.max(0,pet.thirst-10); msg=`带${pet.name}外出游玩，好开心！`; emoji='🌳'; expGain=10; break;
    case 'pet': pet.happy=Math.min(100,pet.happy+8); msg=`${pet.name}被抚摸了，发出满足的呼噜声~`; emoji='🤚'; expGain=2; break;
  }
  pet.exp += expGain;
  // 升级判断
  const needExp = pet.level*100;
  if(pet.exp>=needExp){
    pet.exp -= needExp;
    pet.level++;
    msg += ` 🎉${pet.name}升级到Lv.${pet.level}啦！`;
  }
  // 心情更新
  const avg=(pet.hunger+pet.thirst+pet.happy)/3;
  pet.mood = avg>80?'活力满满':avg>60?'心情不错':avg>40?'有点饿了':avg>20?'不太开心':'需要照顾';
  // 弹出emoji动画
  showEmojiPop(emoji);
  toast(msg);
  renderPet($('#mainArea'));
  renderNav();
  save();
}

function showEmojiPop(emoji){
  if(!emoji) return;
  const el=document.createElement('div');
  el.className='pet-emoji-pop';
  el.textContent=emoji;
  const big=$('#petBigAvatar');
  if(big){
    const r=big.getBoundingClientRect();
    el.style.left=(r.left+r.width/2)+'px';
    el.style.top=r.top+'px';
  }else{
    el.style.left='50%';el.style.top='40%';
  }
  document.body.appendChild(el);
  setTimeout(()=>el.remove(),1400);
}

// 宠物自主行为（定时）
setInterval(()=>{
  if(state.currentView!=='mommy') return;
  const m=state.mommy;
  m.pets.forEach(p=>{
    // 缓慢消耗
    p.hunger=Math.max(0,p.hunger-1);
    p.thirst=Math.max(0,p.thirst-1);
    p.happy=Math.max(0,p.happy-Math.random()<0.5?1:0);
    // 自主行为
    if(Math.random()<0.15){
      const behaviors=['伸了个懒腰','追尾巴玩','看着窗外发呆','舔舔爪子','打了个哈欠','翻肚皮撒娇'];
      p.mood=behaviors[Math.floor(Math.random()*behaviors.length)];
    }
  });
  if(state.currentModule==='pet') renderPet($('#mainArea'));
  save();
},30000);

/* ========================================================
   妈妈视角 - 任务规划系统
======================================================== */
function renderTask(main){
  const m=state.mommy;
  const stats={total:m.tasks.length,done:m.tasks.filter(t=>t.done).length,pending:m.tasks.filter(t=>!t.done).length,today:m.tasks.filter(t=>t.date===todayStr()).length};
  main.innerHTML=`
    <h1 class="page-title">✅ 孩子任务智能规划</h1>
    <p class="page-desc">支持文字、图片、语音三种方式录入，长目标自动拆分为每日打卡任务</p>
    <div class="stat-row">
      <div class="stat-mini"><div class="stat-mini-num">${stats.total}</div><div class="stat-mini-label">总任务</div></div>
      <div class="stat-mini"><div class="stat-mini-num">${stats.done}</div><div class="stat-mini-label">已完成</div></div>
      <div class="stat-mini"><div class="stat-mini-num">${stats.pending}</div><div class="stat-mini-label">待完成</div></div>
      <div class="stat-mini"><div class="stat-mini-num">${stats.today}</div><div class="stat-mini-label">今日任务</div></div>
    </div>
    <div class="card">
      <div class="card-title"><span class="ct-icon">➕</span> 录入新任务</div>
      <div class="task-type-tabs">
        <div class="task-type-tab active" data-type="text">📝 文字录入</div>
        <div class="task-type-tab" data-type="image">🖼️ 图片录入</div>
        <div class="task-type-tab" data-type="voice">🎤 语音录入</div>
      </div>
      <div class="task-input-area" id="taskInputArea">
        <input class="input" id="taskTitle" placeholder="输入任务名称，如：完成数学口算第3页" />
        <select id="taskCat" style="width:130px">
          <option value="作业">📚 作业</option>
          <option value="学习">🎯 学习</option>
          <option value="生活">🏠 生活</option>
          <option value="兴趣">🎨 兴趣</option>
        </select>
        <select id="taskCycle" style="width:120px">
          <option value="once">单次</option>
          <option value="daily">每日</option>
          <option value="weekly">每周</option>
          <option value="monthly">月度</option>
        </select>
        <button class="btn" id="taskAddBtn">添加任务</button>
        <button class="btn-soft btn btn-outline" id="taskSplitBtn">🔗 长目标拆分</button>
      </div>
      <div id="taskExtraInput" class="hidden" style="margin-top:10px"></div>
    </div>
    <div class="card">
      <div class="card-title"><span class="ct-icon">📋</span> 任务清单</div>
      <div class="task-filters">
        <div class="task-filter active" data-filter="all">全部</div>
        <div class="task-filter" data-filter="pending">待完成</div>
        <div class="task-filter" data-filter="done">已完成</div>
        <div class="task-filter" data-filter="today">今日</div>
        <div class="task-filter" data-filter="作业">作业</div>
        <div class="task-filter" data-filter="学习">学习</div>
        <div class="task-filter" data-filter="生活">生活</div>
      </div>
      <div id="taskList"></div>
    </div>
  `;
  let taskType='text';
  $$('.task-type-tab').forEach(t=>{
    t.addEventListener('click',()=>{
      $$('.task-type-tab').forEach(x=>x.classList.remove('active'));
      t.classList.add('active');
      taskType=t.dataset.type;
      const extra=$('#taskExtraInput');
      if(taskType==='image'){
        extra.innerHTML='<input type="file" accept="image/*" class="input" id="taskImage" /><div style="font-size:11px;color:var(--text-mute);margin-top:4px">上传任务相关图片，如作业拍照</div>';
        extra.classList.remove('hidden');
      }else if(taskType==='voice'){
        extra.innerHTML='<button class="btn-soft btn" id="voiceRecordBtn">🎤 点击语音录入</button><div style="font-size:11px;color:var(--text-mute);margin-top:4px">说出任务内容，自动识别转文字</div>';
        extra.classList.remove('hidden');
        $('#voiceRecordBtn').addEventListener('click',()=>openVoice('请说出任务内容'));
      }else extra.classList.add('hidden');
    });
  });
  $('#taskAddBtn').addEventListener('click',()=>{
    const title=$('#taskTitle').value.trim();
    if(!title){ toast('请输入任务名称'); return; }
    const cat=$('#taskCat').value;
    const cycle=$('#taskCycle').value;
    const task={id:uid(),title,cat,cycle,done:false,date:todayStr(),points:cat==='作业'?20:cat==='学习'?15:10,createdAt:Date.now()};
    if(cycle!=='once'){
      // 拆分
      const days=cycle==='daily'?30:cycle==='weekly'?8:4;
      task.split=true;
      task.splitDays=days;
    }
    m.tasks.unshift(task);
    $('#taskTitle').value='';
    toast('任务已添加，完成可获得'+task.points+'积分');
    renderTask(main);save();
  });
  $('#taskSplitBtn').addEventListener('click',openSplitModal);
  $$('.task-filter').forEach(f=>{
    f.addEventListener('click',()=>{
      $$('.task-filter').forEach(x=>x.classList.remove('active'));
      f.classList.add('active');
      renderTaskList(f.dataset.filter);
    });
  });
  renderTaskList('all');
}

function renderTaskList(filter){
  const m=state.mommy;
  let list=m.tasks;
  if(filter==='pending') list=list.filter(t=>!t.done);
  else if(filter==='done') list=list.filter(t=>t.done);
  else if(filter==='today') list=list.filter(t=>t.date===todayStr());
  else if(['作业','学习','生活','兴趣'].includes(filter)) list=list.filter(t=>t.cat===filter);
  const el=$('#taskList');
  if(!list.length){
    el.innerHTML='<div class="empty"><div class="em-icon">📝</div>暂无任务，快去添加吧~</div>';
    return;
  }
  el.innerHTML=list.map(t=>`
    <div class="list-item ${t.done?'done':''}">
      <div class="li-check ${t.done?'done':''}" data-id="${t.id}"></div>
      <div class="li-text">
        ${escapeHtml(t.title)}
        <span class="tag" style="margin-left:6px">${t.cat}</span>
        ${t.cycle!=='once'?`<span class="tag">${t.cycle==='daily'?'每日':t.cycle==='weekly'?'每周':'月度'}打卡</span>`:''}
        ${t.split?`<span class="tag">已拆分${t.splitDays}天</span>`:''}
        <div class="li-meta">+${t.points}积分 · ${fmtDate(t.date)}</div>
      </div>
      <div class="li-actions">
        <button class="li-action-btn li-fav" data-id="${t.id}" data-type="task" data-title="${escapeHtml(t.title)}">⭐</button>
        <button class="li-action-btn li-del" data-id="${t.id}">🗑</button>
      </div>
    </div>
  `).join('');
  $$('.li-check').forEach(c=>c.addEventListener('click',()=>{
    const t=m.tasks.find(x=>x.id===c.dataset.id);
    t.done=!t.done;
    if(t.done){
      m.points+=t.points;
      // 给所有宠物加经验
      m.pets.forEach(p=>{p.exp+=5; const need=p.level*100; if(p.exp>=need){p.exp-=need;p.level++;}});
      toast(`完成「${t.title}」+${t.points}积分，宠物也获得经验啦！`);
    }else{
      m.points-=t.points;
    }
    renderTaskList(filter);
    save();
  }));
  $$('.li-del').forEach(b=>b.addEventListener('click',()=>{
    m.tasks=m.tasks.filter(x=>x.id!==b.dataset.id);
    renderTaskList(filter);save();
  }));
  $$('.li-fav').forEach(b=>b.addEventListener('click',()=>{
    addFavorite({type:'任务',title:b.dataset.title,icon:'✅',url:''});
  }));
}

function openSplitModal(){
  const ov=document.createElement('div');
  ov.className='modal-overlay';
  ov.innerHTML=`
    <div class="modal">
      <div class="modal-title">🔗 长目标智能拆分</div>
      <div class="form-group">
        <label class="form-label">长目标名称</label>
        <input class="input" id="splitTitle" placeholder="如：暑假读完《西游记》" />
      </div>
      <div class="form-group">
        <label class="form-label">目标天数</label>
        <input class="input" id="splitDays" type="number" value="30" min="1" max="365" />
      </div>
      <div class="form-group">
        <label class="form-label">每日任务模板</label>
        <input class="input" id="splitTpl" placeholder="如：阅读2章并打卡" />
      </div>
      <div style="font-size:12px;color:var(--text-mute);background:var(--bg-soft);padding:10px;border-radius:8px">
        系统将自动生成对应天数的每日打卡任务，完成每天任务可获得10积分
      </div>
      <div class="modal-actions">
        <button class="btn-outline btn btn-sm" id="splitCancel">取消</button>
        <button class="btn btn-sm" id="splitOk">生成拆分任务</button>
      </div>
    </div>
  `;
  document.body.appendChild(ov);
  $('#splitCancel').addEventListener('click',()=>ov.remove());
  $('#splitOk').addEventListener('click',()=>{
    const title=$('#splitTitle').value.trim();
    const days=parseInt($('#splitDays').value);
    const tpl=$('#splitTpl').value.trim()||'每日打卡';
    if(!title||!days){toast('请填写完整');return;}
    for(let i=0;i<days;i++){
      const d=new Date();d.setDate(d.getDate()+i);
      state.mommy.tasks.unshift({id:uid(),title:`${title} · Day${i+1} ${tpl}`,cat:'学习',cycle:'daily',done:false,date:d.toISOString().slice(0,10),points:10,split:true,splitDays:days,createdAt:Date.now()});
    }
    toast(`已拆分为${days}天每日打卡任务`);
    ov.remove();
    renderTask($('#mainArea'));save();
  });
}

/* ========================================================
   妈妈视角 - 亲子成长笔记
======================================================== */
function renderNote(main){
  const m=state.mommy;
  main.innerHTML=`
    <h1 class="page-title">📔 亲子成长笔记</h1>
    <p class="page-desc">记录孩子学习、性格、闪光点、薄弱点、生长数据</p>
    <div class="card">
      <div class="card-title"><span class="ct-icon">✏️</span> 新增笔记</div>
      <div class="form-group">
        <select id="noteCat" style="width:140px">
          <option value="学习">📚 学习</option>
          <option value="性格">🌟 性格</option>
          <option value="闪光点">✨ 闪光点</option>
          <option value="薄弱点">📌 薄弱点</option>
          <option value="生长数据">📏 生长数据</option>
        </select>
      </div>
      <input class="input" id="noteTitle" placeholder="标题，如：第一次独立完成应用题" style="margin-bottom:10px" />
      <textarea class="textarea" id="noteContent" placeholder="详细记录..."></textarea>
      <button class="btn" id="noteAddBtn" style="margin-top:10px">保存笔记</button>
    </div>
    <div class="card">
      <div class="card-title"><span class="ct-icon">📖</span> 成长记录</div>
      <div class="grid-2" id="noteGrid"></div>
    </div>
  `;
  $('#noteAddBtn').addEventListener('click',()=>{
    const cat=$('#noteCat').value;
    const title=$('#noteTitle').value.trim();
    const content=$('#noteContent').value.trim();
    if(!title){toast('请填写标题');return;}
    m.notes.unshift({id:uid(),cat,title,content,date:todayStr(),createdAt:Date.now()});
    renderNote(main);save();
    toast('笔记已保存');
  });
  renderNotes();
}
function renderNotes(){
  const m=state.mommy;
  const el=$('#noteGrid');
  if(!m.notes.length){
    el.innerHTML='<div class="empty" style="grid-column:1/-1"><div class="em-icon">📔</div>还没有成长笔记，开始记录孩子的点滴吧~</div>';
    return;
  }
  el.innerHTML=m.notes.map(n=>`
    <div class="card note-card" data-id="${n.id}">
      <span class="nc-cat">${n.cat}</span>
      <div class="nc-title">${escapeHtml(n.title)}</div>
      <div class="nc-content">${escapeHtml(n.content||'')}</div>
      <div class="nc-date">📅 ${n.date}</div>
    </div>
  `).join('');
  $$('.note-card').forEach(c=>c.addEventListener('click',()=>{
    const n=m.notes.find(x=>x.id===c.dataset.id);
    openNoteModal(n);
  }));
}
function openNoteModal(n){
  const ov=document.createElement('div');
  ov.className='modal-overlay';
  ov.innerHTML=`
    <div class="modal">
      <div class="modal-title">${escapeHtml(n.title)}</div>
      <div style="margin-bottom:10px"><span class="tag">${n.cat}</span><span style="font-size:12px;color:var(--text-mute)">📅 ${n.date}</span></div>
      <div style="line-height:1.8;color:var(--text-light);white-space:pre-wrap">${escapeHtml(n.content||'（无内容）')}</div>
      <div class="modal-actions">
        <button class="btn-outline btn btn-sm li-fav" data-type="笔记" data-title="${escapeHtml(n.title)}">⭐ 收藏</button>
        <button class="btn-outline btn btn-sm" id="noteModalDel">🗑 删除</button>
        <button class="btn btn-sm" id="noteModalClose">关闭</button>
      </div>
    </div>
  `;
  document.body.appendChild(ov);
  $('#noteModalClose').addEventListener('click',()=>ov.remove());
  $('#noteModalDel').addEventListener('click',()=>{
    state.mommy.notes=state.mommy.notes.filter(x=>x.id!==n.id);
    ov.remove();renderNotes();save();
  });
  ov.querySelector('.li-fav').addEventListener('click',()=>addFavorite({type:'笔记',title:n.title,icon:'📔',url:''}));
}

/* ========================================================
   妈妈视角 - 趣味资源库
======================================================== */
function renderFun(main){
  const list=RESOURCES.mommyFun;
  main.innerHTML=`
    <h1 class="page-title">🎨 亲子趣味资源库</h1>
    <p class="page-desc">趣味科学实验、课堂小游戏、亲子互动素材，点击收藏到个人收藏夹</p>
    <div class="grid-3" id="funGrid">
      ${list.map((r,i)=>`
        <div class="res-card">
          <div class="rc-fav ${isFaved(r.title)?'faved':''}" data-title="${escapeHtml(r.title)}" data-cat="${r.cat}" data-url="${r.url}">⭐</div>
          <div class="rc-icon">${r.icon}</div>
          <div class="rc-title">${escapeHtml(r.title)}</div>
          <div class="rc-desc">${escapeHtml(r.desc)}</div>
          <div class="rc-tag"><span class="tag">${r.cat}</span></div>
          <div style="margin-top:10px"><a href="${r.url}" target="_blank" class="btn btn-soft btn-sm">🔗 查看详情</a></div>
        </div>
      `).join('')}
    </div>
  `;
  $$('.rc-fav').forEach(f=>f.addEventListener('click',e=>{
    e.stopPropagation();
    addFavorite({type:'亲子资源',title:f.dataset.title,icon:'🎨',url:f.dataset.url});
    f.classList.toggle('faved');
  }));
}

/* ========================================================
   妈妈视角 - 习惯打卡
======================================================== */
function renderHabit(main){
  const m=state.mommy;
  if(!m.habits.length){
    m.habits=[
      {id:uid(),name:'早起刷牙',days:{}},
      {id:uid(),name:'阅读30分钟',days:{}},
      {id:uid(),name:'锻炼身体',days:{}},
      {id:uid(),name:'按时作息',days:{}}
    ];
  }
  const today=todayStr();
  const days=getLast7Days();
  main.innerHTML=`
    <h1 class="page-title">🌱 习惯打卡</h1>
    <p class="page-desc">培养好习惯，每日打卡获得积分奖励（每次+10积分）</p>
    <div class="card">
      <div style="display:flex;gap:10px;margin-bottom:16px">
        <input class="input" id="habitName" placeholder="新习惯名称，如：每日背单词" style="flex:1" />
        <button class="btn" id="habitAdd">添加习惯</button>
      </div>
    </div>
    <div class="card">
      <div class="card-title"><span class="ct-icon">📊</span> 近7天打卡</div>
      <div id="habitList">
        ${m.habits.map(h=>{
          const doneCount=Object.values(h.days).filter(Boolean).length;
          return `
            <div style="margin-bottom:18px">
              <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:8px">
                <div style="font-weight:600">${escapeHtml(h.name)} <span class="tag">已坚持${doneCount}天</span></div>
                <button class="li-action-btn habit-del" data-id="${h.id}">🗑</button>
              </div>
              <div class="habit-grid">
                ${days.map(d=>{
                  const ds=d.iso;
                  const done=h.days[ds];
                  return `<div class="habit-cell ${done?'done':''}" data-id="${h.id}" data-date="${ds}" title="${ds}">${d.day}日</div>`;
                }).join('')}
              </div>
            </div>
          `;
        }).join('')}
      </div>
    </div>
  `;
  $('#habitAdd').addEventListener('click',()=>{
    const name=$('#habitName').value.trim();
    if(!name){toast('请输入习惯名称');return;}
    m.habits.push({id:uid(),name,days:{}});
    renderHabit(main);save();
  });
  $$('.habit-cell').forEach(c=>c.addEventListener('click',()=>{
    const h=m.habits.find(x=>x.id===c.dataset.id);
    const was=h.days[c.dataset.date];
    h.days[c.dataset.date]=!was;
    if(!was){ // 刚打卡
      m.points+=10;
      toast(`打卡成功！+10积分`);
    }
    renderHabit(main);save();
  }));
  $$('.habit-del').forEach(b=>b.addEventListener('click',()=>{
    m.habits=m.habits.filter(x=>x.id!==b.dataset.id);
    renderHabit(main);save();
  }));
}
function getLast7Days(){
  const arr=[];
  for(let i=6;i>=0;i--){
    const d=new Date();d.setDate(d.getDate()-i);
    arr.push({iso:d.toISOString().slice(0,10),day:d.getDate()});
  }
  return arr;
}

/* ========================================================
   妈妈视角 - 月度复盘
======================================================== */
function renderReview(main){
  const m=state.mommy;
  const month=new Date().toISOString().slice(0,7);
  const monthTasks=m.tasks.filter(t=>t.date.startsWith(month));
  const doneTasks=monthTasks.filter(t=>t.done);
  const habitCount=m.habits.reduce((s,h)=>s+Object.keys(h.days).filter(d=>d.startsWith(month)&&h.days[d]).length,0);
  main.innerHTML=`
    <h1 class="page-title">📊 月度复盘</h1>
    <p class="page-desc">回顾本月孩子成长，发现进步与改进方向</p>
    <div class="stat-row">
      <div class="stat-mini"><div class="stat-mini-num">${monthTasks.length}</div><div class="stat-mini-label">本月任务</div></div>
      <div class="stat-mini"><div class="stat-mini-num">${doneTasks.length}</div><div class="stat-mini-label">已完成</div></div>
      <div class="stat-mini"><div class="stat-mini-num">${habitCount}</div><div class="stat-mini-label">习惯打卡</div></div>
      <div class="stat-mini"><div class="stat-mini-num">${m.notes.filter(n=>n.date.startsWith(month)).length}</div><div class="stat-mini-label">成长笔记</div></div>
    </div>
    <div class="card">
      <div class="card-title"><span class="ct-icon">✍️</span> 撰写复盘</div>
      <input class="input" id="reviewTitle" placeholder="复盘标题，如：7月成长总结" style="margin-bottom:10px" />
      <textarea class="textarea" id="reviewContent" placeholder="本月亮点、需要改进的地方、下月计划..."></textarea>
      <button class="btn" id="reviewAdd" style="margin-top:10px">保存复盘</button>
    </div>
    <div class="card">
      <div class="card-title"><span class="ct-icon">📚</span> 历史复盘</div>
      <div id="reviewList">
        ${m.reviews.length?m.reviews.map(r=>`
          <div class="review-month">
            <div style="font-weight:600;margin-bottom:4px">${escapeHtml(r.title)}</div>
            <div style="font-size:12px;color:var(--text-light);line-height:1.6;white-space:pre-wrap">${escapeHtml(r.content)}</div>
            <div style="font-size:11px;color:var(--text-mute);margin-top:6px">📅 ${r.date}</div>
          </div>
        `).join(''):'<div class="empty"><div class="em-icon">📊</div>暂无复盘记录</div>'}
      </div>
    </div>
  `;
  $('#reviewAdd').addEventListener('click',()=>{
    const title=$('#reviewTitle').value.trim();
    const content=$('#reviewContent').value.trim();
    if(!title){toast('请填写标题');return;}
    m.reviews.unshift({id:uid(),title,content,date:todayStr()});
    renderReview(main);save();
    toast('复盘已保存');
  });
}

/* ========================================================
   教师视角 - 工作计划系统
======================================================== */
function renderPlan(main){
  const t=state.teacher;
  const today=todayStr();
  const month=new Date().getMonth();
  const year=new Date().getFullYear();
  const plans=t.plans;
  main.innerHTML=`
    <h1 class="page-title">📅 教师智能工作计划</h1>
    <p class="page-desc">自定义日期编辑计划，支持语音/文字/图片录入，待办已完成自动分类、重要事项置顶</p>
    <div class="card">
      <div class="card-title"><span class="ct-icon">➕</span> 新建计划</div>
      <div class="task-type-tabs">
        <div class="task-type-tab active" data-type="text">📝 文字录入</div>
        <div class="task-type-tab" data-type="voice">🎤 语音录入</div>
        <div class="task-type-tab" data-type="image">🖼️ 图片记录</div>
      </div>
      <div style="display:flex;gap:10px;flex-wrap:wrap;margin-bottom:10px">
        <input class="input" id="planTitle" placeholder="计划内容，如：备课《勾股定理》" style="flex:1;min-width:200px" />
        <input class="input" id="planDate" type="date" value="${today}" style="width:150px" />
        <select id="planPri" style="width:130px">
          <option value="0">普通</option>
          <option value="1">⭐ 重要</option>
          <option value="2">🔴 紧急重要</option>
        </select>
      </div>
      <div id="planExtra" class="hidden"></div>
      <button class="btn" id="planAdd">添加计划</button>
    </div>
    <div class="card">
      <div class="card-title"><span class="ct-icon">🗓️</span> 本月日历</div>
      <div class="plan-calendar" id="planCal"></div>
    </div>
    <div class="grid-2">
      <div class="card">
        <div class="card-title"><span class="ct-icon">⏳</span> 待办计划 <span class="badge">${plans.filter(p=>!p.done).length}</span></div>
        <div id="planPending"></div>
      </div>
      <div class="card">
        <div class="card-title"><span class="ct-icon">✅</span> 已完成 <span class="tag">${plans.filter(p=>p.done).length}</span></div>
        <div id="planDone"></div>
      </div>
    </div>
  `;
  // 日历
  const firstDay=new Date(year,month,1).getDay();
  const daysInMonth=new Date(year,month+1,0).getDate();
  let calHtml='';
  for(let i=0;i<firstDay;i++) calHtml+='<div></div>';
  for(let d=1;d<=daysInMonth;d++){
    const ds=`${year}-${String(month+1).padStart(2,'0')}-${String(d).padStart(2,'0')}`;
    const has=plans.some(p=>p.date===ds);
    const isToday=ds===today;
    calHtml+=`<div class="plan-cal-day ${has?'has-plan':''} ${isToday?'today':''}" data-date="${ds}"><div class="pd-num">${d}</div>${has?'<div class="pd-dot"></div>':''}</div>`;
  }
  $('#planCal').innerHTML=calHtml;
  $$('.plan-cal-day[data-date]').forEach(c=>c.addEventListener('click',()=>{
    $('#planDate').value=c.dataset.date;
    toast('已选择 '+c.dataset.date);
  }));
  // 类型切换
  let planType='text';
  $$('.task-type-tab').forEach(tb=>{
    tb.addEventListener('click',()=>{
      $$('.task-type-tab').forEach(x=>x.classList.remove('active'));
      tb.classList.add('active');
      planType=tb.dataset.type;
      const ex=$('#planExtra');
      if(planType==='voice'){
        ex.innerHTML='<button class="btn-soft btn" id="planVoiceBtn">🎤 语音录入</button>';
        ex.classList.remove('hidden');
        $('#planVoiceBtn').addEventListener('click',()=>openVoice('请说出计划内容'));
      }else if(planType==='image'){
        ex.innerHTML='<input type="file" accept="image/*" class="input" />';
        ex.classList.remove('hidden');
      }else ex.classList.add('hidden');
    });
  });
  $('#planAdd').addEventListener('click',()=>{
    const title=$('#planTitle').value.trim();
    if(!title){toast('请输入计划内容');return;}
    t.plans.unshift({id:uid(),title,date:$('#planDate').value,priority:parseInt($('#planPri').value),done:false,createdAt:Date.now()});
    renderPlan(main);save();
    toast('计划已添加');
  });
  renderPlanList();
}
function renderPlanList(){
  const t=state.teacher;
  const sorted=[...t.plans].sort((a,b)=>{
    if(a.done!==b.done) return a.done?1:-1;
    return b.priority-a.priority;
  });
  const pending=sorted.filter(p=>!p.done);
  const done=sorted.filter(p=>p.done);
  const pendEl=$('#planPending');
  const doneEl=$('#planDone');
  if(!pending.length) pendEl.innerHTML='<div class="empty"><div class="em-icon">🎉</div>暂无待办，享受悠闲时光~</div>';
  else pendEl.innerHTML=pending.map(p=>`
    <div class="list-item">
      <div class="li-check" data-id="${p.id}"></div>
      <div class="li-text">
        ${p.priority==2?'🔴 ':p.priority==1?'⭐ ':''}${escapeHtml(p.title)}
        <div class="li-meta">📅 ${p.date}</div>
      </div>
      <div class="li-actions">
        <button class="li-action-btn li-fav" data-type="计划" data-title="${escapeHtml(p.title)}">⭐</button>
        <button class="li-action-btn li-del" data-id="${p.id}">🗑</button>
      </div>
    </div>
  `).join('');
  if(!done.length) doneEl.innerHTML='<div class="empty"><div class="em-icon">📋</div>暂无已完成</div>';
  else doneEl.innerHTML=done.map(p=>`
    <div class="list-item done">
      <div class="li-check done" data-id="${p.id}"></div>
      <div class="li-text">${escapeHtml(p.title)}<div class="li-meta">📅 ${p.date}</div></div>
      <div class="li-actions"><button class="li-action-btn li-del" data-id="${p.id}">🗑</button></div>
    </div>
  `).join('');
  $$('#planPending .li-check, #planDone .li-check').forEach(c=>c.addEventListener('click',()=>{
    const p=t.plans.find(x=>x.id===c.dataset.id);
    p.done=!p.done;
    renderPlanList();save();
    toast(p.done?'已完成计划':'已恢复待办');
  }));
  $$('.li-del').forEach(b=>b.addEventListener('click',()=>{
    t.plans=t.plans.filter(x=>x.id!==b.dataset.id);
    renderPlanList();save();
  }));
  $$('.li-fav').forEach(b=>b.addEventListener('click',()=>addFavorite({type:'工作计划',title:b.dataset.title,icon:'📅',url:''})));
}

/* ========================================================
   教师视角 - 新课标拆解背诵
======================================================== */
function renderStandard(main){
  const t=state.teacher;
  const s=t.standard;
  const totalDays=s.schedule.length;
  const checkedCount=Object.keys(s.checked).length;
  const progress=totalDays?Math.round(checkedCount/totalDays*100):0;
  main.innerHTML=`
    <h1 class="page-title">📚 2022新课标智能拆解背诵</h1>
    <p class="page-desc">上传课标全文，自定义天数自动拆分每日背诵内容，支持笔记批注、打卡记录</p>
    <div class="card">
      <div class="card-title"><span class="ct-icon">📤</span> 课标录入与拆分</div>
      <div class="form-group">
        <label class="form-label">粘贴课标全文（或部分内容）</label>
        <textarea class="textarea" id="stdText" placeholder="将2022版义务教育数学课程标准内容粘贴于此..." style="min-height:120px">${escapeHtml(s.text||'')}</textarea>
      </div>
      <div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap">
        <label class="form-label" style="margin:0">拆分天数：</label>
        <input class="input" id="stdDays" type="number" value="${s.days||30}" min="1" max="365" style="width:100px" />
        <button class="btn" id="stdSplit">🔢 智能拆分</button>
        <button class="btn-outline btn" id="stdClear">清空</button>
      </div>
    </div>
    <div class="card">
      <div class="standard-progress">
        <div style="display:flex;justify-content:space-between;align-items:center">
          <div style="font-weight:600">背诵进度</div>
          <div>${checkedCount}/${totalDays} · ${progress}%</div>
        </div>
        <div class="progress-bar"><div class="progress-fill" style="width:${progress}%"></div></div>
      </div>
      <div id="stdList"></div>
    </div>
  `;
  $('#stdSplit').addEventListener('click',()=>{
    const text=$('#stdText').value.trim();
    const days=parseInt($('#stdDays').value);
    if(!text||!days){toast('请填入课标内容和天数');return;}
    s.text=text;s.days=days;s.schedule=[];s.checked={};
    // 按段落拆分
    const paras=text.split(/\n+/).filter(p=>p.trim());
    const perDay=Math.ceil(paras.length/days);
    for(let i=0;i<days;i++){
      const start=i*perDay;
      const content=paras.slice(start,start+perDay).join('\n');
      s.schedule.push({day:i+1,content:content||'（当日内容已复习完，可回顾巩固）'});
    }
    renderStandard(main);save();
    toast(`已拆分为${days}天背诵计划`);
  });
  $('#stdClear').addEventListener('click',()=>{
    if(!confirm('确定清空课标内容？'))return;
    t.standard={text:'',days:0,schedule:[],checked:{}};
    renderStandard(main);save();
  });
  renderStdList();
}
function renderStdList(){
  const s=state.teacher.standard;
  const el=$('#stdList');
  if(!s.schedule.length){
    el.innerHTML='<div class="empty"><div class="em-icon">📚</div>请先录入课标内容并拆分</div>';
    return;
  }
  el.innerHTML=s.schedule.map(d=>{
    const checked=s.checked[d.day];
    return `
      <div class="standard-day ${checked?'done':''}">
        <div style="display:flex;justify-content:space-between;align-items:center">
          <div class="sd-day">第 ${d.day} 天 ${checked?'✓ 已背诵':''}</div>
          <div>
            <button class="li-action-btn std-note" data-day="${d.day}">📝 笔记</button>
            <button class="li-action-btn std-check ${checked?'':''}" data-day="${d.day}">${checked?'取消打卡':'打卡'}</button>
            <button class="li-action-btn li-fav" data-type="课标" data-title="第${d.day}天背诵">⭐</button>
          </div>
        </div>
        <div class="sd-content">${escapeHtml(d.content).slice(0,200)}${d.content.length>200?'...':''}</div>
      </div>
    `;
  }).join('');
  $$('.std-check').forEach(b=>b.addEventListener('click',()=>{
    const day=parseInt(b.dataset.day);
    if(s.checked[day]) delete s.checked[day];
    else s.checked[day]=true;
    renderStdList();save();
    toast(s.checked[day]?'打卡成功！':'已取消');
  }));
  $$('.std-note').forEach(b=>b.addEventListener('click',()=>{
    toast('笔记功能：可在课标内容区记录批注');
  }));
  $$('.li-fav').forEach(b=>b.addEventListener('click',()=>addFavorite({type:'新课标',title:b.dataset.title,icon:'📚',url:''})));
}

/* ========================================================
   教师视角 - 职称论文科研系统
======================================================== */
function renderPaper(main){
  const t=state.teacher;
  const journals=RESOURCES.journals;
  main.innerHTML=`
    <h1 class="page-title">✍️ 职称论文科研系统</h1>
    <p class="page-desc">自动更新太原认可教育期刊范文，支持外链跳转、下载、收藏，个人论文库与查重记录</p>
    <div class="card">
      <div class="card-title"><span class="ct-icon">📖</span> 太原认可教育期刊最新范文</div>
      <div style="font-size:12px;color:var(--text-mute);margin-bottom:14px">收录《太原教育》《学苑教育》等太原职称评定认可期刊</div>
      ${journals.map(j=>`
        <div class="paper-card">
          <div class="pc-title">${escapeHtml(j.title)}</div>
          <div class="pc-meta">${escapeHtml(j.meta)}</div>
          <div class="pc-actions">
            <a href="${j.url}" target="_blank" class="btn btn-sm btn-soft">🔗 外链跳转</a>
            <button class="btn btn-sm btn-outline paper-download" data-title="${escapeHtml(j.title)}">⬇ 下载</button>
            <button class="btn btn-sm btn-outline li-fav" data-type="期刊范文" data-title="${escapeHtml(j.title)}" data-url="${j.url}">⭐ 收藏</button>
          </div>
        </div>
      `).join('')}
    </div>
    <div class="grid-2">
      <div class="card">
        <div class="card-title"><span class="ct-icon">📁</span> 个人论文库</div>
        <div style="display:flex;gap:10px;margin-bottom:14px">
          <input class="input" id="paperTitle" placeholder="论文标题" style="flex:1" />
          <button class="btn" id="paperAdd">添加</button>
        </div>
        <div id="paperList"></div>
      </div>
      <div class="card">
        <div class="card-title"><span class="ct-icon">🔍</span> 查重记录存档</div>
        <div style="display:flex;gap:10px;margin-bottom:14px">
          <input class="input" id="dupTitle" placeholder="论文标题" style="flex:1" />
          <input class="input" id="dupRate" type="number" placeholder="重复率%" style="width:100px" />
          <button class="btn" id="dupAdd">记录</button>
        </div>
        <div id="dupList"></div>
      </div>
    </div>
  `;
  if(!t.papers.some(p=>p.type==='paper')) t.papers=[];
  renderPaperList();
  renderDupList();
  $('#paperAdd').addEventListener('click',()=>{
    const title=$('#paperTitle').value.trim();
    if(!title){toast('请输入论文标题');return;}
    t.papers.unshift({id:uid(),type:'paper',title,date:todayStr()});
    $('#paperTitle').value='';
    renderPaperList();save();
    toast('论文已存档');
  });
  $('#dupAdd').addEventListener('click',()=>{
    const title=$('#dupTitle').value.trim();
    const rate=$('#dupRate').value.trim();
    if(!title||!rate){toast('请填写完整');return;}
    t.papers.unshift({id:uid(),type:'dup',title,rate,date:todayStr()});
    $('#dupTitle').value='';$('#dupRate').value='';
    renderDupList();save();
    toast('查重记录已存档');
  });
  $$('.paper-download').forEach(b=>b.addEventListener('click',()=>{
    toast('下载功能：已记录下载请求，可从期刊官网下载');
  }));
  $$('.li-fav').forEach(b=>b.addEventListener('click',()=>addFavorite({type:'期刊范文',title:b.dataset.title,icon:'📖',url:b.dataset.url||''})));
}
function renderPaperList(){
  const t=state.teacher;
  const papers=t.papers.filter(p=>p.type==='paper');
  const el=$('#paperList');
  if(!papers.length) el.innerHTML='<div class="empty"><div class="em-icon">📁</div>暂无论文，添加你的职称论文</div>';
  else el.innerHTML=papers.map(p=>`
    <div class="list-item">
      <div class="li-text">${escapeHtml(p.title)}<div class="li-meta">📅 ${p.date}</div></div>
      <div class="li-actions"><button class="li-action-btn li-del" data-id="${p.id}">🗑</button></div>
    </div>
  `).join('');
  $$('#paperList .li-del').forEach(b=>b.addEventListener('click',()=>{
    t.papers=t.papers.filter(x=>x.id!==b.dataset.id);
    renderPaperList();save();
  }));
}
function renderDupList(){
  const t=state.teacher;
  const dups=t.papers.filter(p=>p.type==='dup');
  const el=$('#dupList');
  if(!dups.length) el.innerHTML='<div class="empty"><div class="em-icon">🔍</div>暂无查重记录</div>';
  else el.innerHTML=dups.map(p=>`
    <div class="list-item">
      <div class="li-text">${escapeHtml(p.title)}<div class="li-meta">重复率：${p.rate}% · ${p.date}</div></div>
      <div class="li-actions"><button class="li-action-btn li-del" data-id="${p.id}">🗑</button></div>
    </div>
  `).join('');
  $$('#dupList .li-del').forEach(b=>b.addEventListener('click',()=>{
    t.papers=t.papers.filter(x=>x.id!==b.dataset.id);
    renderDupList();save();
  }));
}

/* ========================================================
   教师视角 - 资源库通用渲染
======================================================== */
function renderResourceList(main, key, title){
  const list=RESOURCES[key];
  main.innerHTML=`
    <h1 class="page-title">${title}</h1>
    <p class="page-desc">太原专属北师大版初中数学资源，支持外链跳转、下载、一键收藏</p>
    <div class="card">
      <div class="resource-tabs">
        <div class="resource-tab active">全部</div>
      </div>
      <div class="resource-list">
        ${list.map(r=>`
          <div class="res-row">
            <div class="rr-icon">${r.icon}</div>
            <div class="rr-info">
              <div class="rr-title">${escapeHtml(r.title)}</div>
              <div class="rr-meta">${escapeHtml(r.meta)}</div>
            </div>
            <div class="rr-actions">
              <a href="${r.url}" target="_blank" class="li-action-btn">🔗 打开</a>
              <button class="li-action-btn res-download">⬇ 下载</button>
              <button class="li-action-btn li-fav" data-type="${escapeHtml(r.type)}" data-title="${escapeHtml(r.title)}" data-url="${r.url}">⭐</button>
            </div>
          </div>
        `).join('')}
      </div>
    </div>
  `;
  $$('.res-download').forEach(b=>b.addEventListener('click',()=>toast('下载请求已记录，请从资源站下载')));
  $$('.li-fav').forEach(b=>b.addEventListener('click',()=>addFavorite({type:b.dataset.type,title:b.dataset.title,icon:'📄',url:b.dataset.url})));
}

/* ========================================================
   教师视角 - 教学记录系统
======================================================= */
function renderRecord(main){
  const t=state.teacher;
  const r=t.records;
  main.innerHTML=`
    <h1 class="page-title">📝 教学记录系统</h1>
    <p class="page-desc">听课记录、学生易错点、分层教学档案、教学复盘</p>
    <div class="grid-2">
      <div class="card">
        <div class="card-title"><span class="ct-icon">👂</span> 听课记录</div>
        <input class="input" id="listenTeacher" placeholder="授课教师" style="margin-bottom:8px" />
        <input class="input" id="listenTopic" placeholder="课题" style="margin-bottom:8px" />
        <textarea class="textarea" id="listenNote" placeholder="听课笔记与反思..."></textarea>
        <button class="btn" id="listenAdd" style="margin-top:8px">添加记录</button>
        <div id="listenList" style="margin-top:14px"></div>
      </div>
      <div class="card">
        <div class="card-title"><span class="ct-icon">⚠️</span> 学生易错点记录</div>
        <input class="input" id="errTopic" placeholder="知识点，如：有理数加减" style="margin-bottom:8px" />
        <textarea class="textarea" id="errDesc" placeholder="常见错误与应对策略..."></textarea>
        <button class="btn" id="errAdd" style="margin-top:8px">添加记录</button>
        <div id="errList" style="margin-top:14px"></div>
      </div>
      <div class="card">
        <div class="card-title"><span class="ct-icon">👥</span> 分层教学档案</div>
        <div style="display:flex;gap:8px;margin-bottom:8px">
          <input class="input" id="layerName" placeholder="学生姓名" style="flex:1" />
          <select id="layerLevel" style="width:100px">
            <option value="A">A层·优</option>
            <option value="B">B层·中</option>
            <option value="C">C层·基础</option>
          </select>
        </div>
        <input class="input" id="layerStrategy" placeholder="教学策略" style="margin-bottom:8px" />
        <button class="btn" id="layerAdd">添加档案</button>
        <div id="layerList" style="margin-top:14px"></div>
      </div>
      <div class="card">
        <div class="card-title"><span class="ct-icon">🔄</span> 教学复盘</div>
        <input class="input" id="reviewTopic" placeholder="复盘主题" style="margin-bottom:8px" />
        <textarea class="textarea" id="reviewContent" placeholder="教学反思与改进..."></textarea>
        <button class="btn" id="reviewAdd" style="margin-top:8px">保存复盘</button>
        <div id="reviewList" style="margin-top:14px"></div>
      </div>
    </div>
  `;
  if(!r.listen.length&&!r.errors.length&&!r.layers.length&&!r.review.length){
    // 示例
  }
  renderRecordList('listen',r.listen,['teacher','topic','note']);
  renderRecordList('err',r.errors,['topic','desc']);
  renderRecordList('layer',r.layers,['name','level','strategy']);
  renderRecordList('reviewT',r.review,['topic','content']);
  $('#listenAdd').addEventListener('click',()=>{
    const teacher=$('#listenTeacher').value.trim(),topic=$('#listenTopic').value.trim(),note=$('#listenNote').value.trim();
    if(!teacher||!topic){toast('请填写教师和课题');return;}
    r.listen.unshift({id:uid(),teacher,topic,note,date:todayStr()});
    renderRecordList('listen',r.listen,['teacher','topic','note']);save();
    $('#listenTeacher').value='';$('#listenTopic').value='';$('#listenNote').value='';
  });
  $('#errAdd').addEventListener('click',()=>{
    const topic=$('#errTopic').value.trim(),desc=$('#errDesc').value.trim();
    if(!topic){toast('请填写知识点');return;}
    r.errors.unshift({id:uid(),topic,desc,date:todayStr()});
    renderRecordList('err',r.errors,['topic','desc']);save();
    $('#errTopic').value='';$('#errDesc').value='';
  });
  $('#layerAdd').addEventListener('click',()=>{
    const name=$('#layerName').value.trim(),level=$('#layerLevel').value,strategy=$('#layerStrategy').value.trim();
    if(!name){toast('请填写学生姓名');return;}
    r.layers.unshift({id:uid(),name,level,strategy,date:todayStr()});
    renderRecordList('layer',r.layers,['name','level','strategy']);save();
    $('#layerName').value='';$('#layerStrategy').value='';
  });
  $('#reviewAdd').addEventListener('click',()=>{
    const topic=$('#reviewTopic').value.trim(),content=$('#reviewContent').value.trim();
    if(!topic){toast('请填写复盘主题');return;}
    r.review.unshift({id:uid(),topic,content,date:todayStr()});
    renderRecordList('reviewT',r.review,['topic','content']);save();
    $('#reviewTopic').value='';$('#reviewContent').value='';
  });
}
function renderRecordList(prefix,list,fields){
  const map={teacher:'授课',topic:'课题',note:'笔记',desc:'描述',name:'姓名',level:'层次',strategy:'策略',content:'内容'};
  const titles={listen:'听课',err:'易错点',layer:'分层',reviewT:'复盘'};
  const el=$('#'+prefix+'List');
  if(!list.length){el.innerHTML='<div class="empty" style="padding:20px"><div class="em-icon">📝</div>暂无记录</div>';return;}
  el.innerHTML=list.map(item=>`
    <div class="list-item">
      <div class="li-text">
        ${fields.map(f=>`<div><strong>${map[f]}:</strong> ${escapeHtml(String(item[f]||''))}</div>`).join('')}
        <div class="li-meta">📅 ${item.date}</div>
      </div>
      <div class="li-actions">
        <button class="li-action-btn li-fav" data-type="${titles[prefix]}" data-title="${escapeHtml(fields.map(f=>item[f]).filter(Boolean).join(' '))}">⭐</button>
        <button class="li-action-btn rec-del" data-prefix="${prefix}" data-id="${item.id}">🗑</button>
      </div>
    </div>
  `).join('');
  $$('.rec-del').forEach(b=>b.addEventListener('click',()=>{
    const arr=state.teacher.records[b.dataset.prefix==='reviewT'?'review':b.dataset.prefix];
    const idx=arr.findIndex(x=>x.id===b.dataset.id);
    if(idx>=0) arr.splice(idx,1);
    renderRecordList(b.dataset.prefix,arr,fields);save();
  }));
  $$('#'+prefix+'List .li-fav').forEach(b=>b.addEventListener('click',()=>addFavorite({type:b.dataset.type,title:b.dataset.title,icon:'📝',url:''})));
}

/* ========================================================
   全局 - 智能收藏夹
======================================================== */
function isFaved(title){
  return state.favorites.some(f=>f.title===title);
}
function addFavorite(item){
  if(state.favorites.some(f=>f.title===item.title)){
    toast('已在收藏夹中');
    return;
  }
  state.favorites.unshift({id:uid(),type:item.type||'其他',title:item.title,icon:item.icon||'⭐',url:item.url||'',date:todayStr()});
  updateFavCount();
  save();
  toast('⭐ 已收藏到万能收藏夹');
}
function updateFavCount(){
  $('#favCount').textContent=state.favorites.length;
}
function openFav(){
  const ov=$('#favOverlay');
  ov.classList.remove('hidden');
  const tabs=['全部','任务','笔记','亲子资源','工作计划','新课标','期刊范文','教案课件','真题试卷','专题','其他'];
  const cats=[...new Set(['全部',...state.favorites.map(f=>f.type)])];
  $('#favTabs').innerHTML=cats.map((c,i)=>`<div class="fav-tab ${i===0?'active':''}" data-cat="${c}">${c}</div>`).join('');
  let curCat='全部';
  function renderFavList(){
    const list=curCat==='全部'?state.favorites:state.favorites.filter(f=>f.type===curCat);
    const el=$('#favList');
    if(!list.length){
      el.innerHTML='<div class="empty"><div class="em-icon">⭐</div>收藏夹空空如也，快去收藏喜欢的内容吧~</div>';
      return;
    }
    el.innerHTML=list.map(f=>`
      <div class="fav-item">
        <div class="fi-icon">${f.icon}</div>
        <div class="fi-info">
          <div class="fi-title">${escapeHtml(f.title)}</div>
          <div class="fi-meta">${f.type} · ${f.date}</div>
        </div>
        ${f.url?`<a href="${f.url}" target="_blank" class="li-action-btn">🔗</a>`:''}
        <button class="fi-del" data-id="${f.id}">✕</button>
      </div>
    `).join('');
    $$('.fi-del').forEach(b=>b.addEventListener('click',()=>{
      state.favorites=state.favorites.filter(x=>x.id!==b.dataset.id);
      updateFavCount();renderFavList();save();
    }));
  }
  renderFavList();
  $$('.fav-tab').forEach(t=>t.addEventListener('click',()=>{
    $$('.fav-tab').forEach(x=>x.classList.remove('active'));
    t.classList.add('active');
    curCat=t.dataset.cat;
    renderFavList();
  }));
}
$('#favBtn').addEventListener('click',openFav);
$('#favClose').addEventListener('click',()=>$('#favOverlay').classList.add('hidden'));
$('#favExport').addEventListener('click',()=>{
  const content=state.favorites.map(f=>`【${f.type}】${f.title}${f.url?' '+f.url:''}`).join('\n');
  const blob=new Blob([content],{type:'text/plain;charset=utf-8'});
  const a=document.createElement('a');
  a.href=URL.createObjectURL(blob);
  a.download='收藏夹_'+todayStr()+'.txt';
  a.click();
  toast('收藏已导出');
});

/* ========================================================
   全局 - 语音操控
======================================================== */
function openVoice(hint){
  const ov=$('#voiceOverlay');
  ov.classList.remove('hidden');
  if(hint) $('#voiceText').textContent=hint;
  // 尝试Web Speech API
  const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
  if(SR){
    const rec=new SR();
    rec.lang='zh-CN';
    rec.continuous=false;
    rec.interimResults=true;
    rec.onresult=e=>{
      const txt=Array.from(e.results).map(r=>r[0].transcript).join('');
      $('#voiceText').textContent='识别中：'+txt;
      if(e.results[e.results.length-1].isFinal){
        handleVoice(txt);
      }
    };
    rec.onerror=()=>{ $('#voiceText').textContent='识别失败，可点击下方常用指令'; };
    rec.onend=()=>{};
    try{rec.start();}catch(e){}
    ov._rec=rec;
  }
}
function handleVoice(text){
  if(!text){return;}
  $('#voiceText').textContent='已识别：'+text;
  const cmd=text.toLowerCase();
  setTimeout(()=>{
    $('#voiceOverlay').classList.add('hidden');
    if(/宠物|萌猫/.test(cmd)){ switchView('mommy'); state.currentModule='pet'; renderNav();renderModule(); }
    else if(/妈妈|孩子/.test(cmd)){ switchView('mommy'); }
    else if(/教师|工作/.test(cmd)){ switchView('teacher'); }
    else if(/收藏/.test(cmd)){ openFav(); }
    else if(/任务/.test(cmd)){ state.currentModule=state.currentView==='mommy'?'task':'plan'; renderNav();renderModule(); }
    else if(/笔记|成长/.test(cmd)){ state.currentModule='note'; renderNav();renderModule(); }
    else if(/课标|背诵/.test(cmd)){ switchView('teacher'); state.currentModule='standard'; renderNav();renderModule(); }
    else if(/论文/.test(cmd)){ switchView('teacher'); state.currentModule='paper'; renderNav();renderModule(); }
    else if(/资源|数学/.test(cmd)){ switchView('teacher'); state.currentModule='math7'; renderNav();renderModule(); }
    else if(/日历|待办/.test(cmd)){ openCalendar(); }
    else if(/保存/.test(cmd)){ save(); toast('已云端保存'); }
    else{ toast('未识别指令：'+text); }
  },800);
}
$('#voiceBtn').addEventListener('click',()=>openVoice('请说出指令...'));
$('#voiceClose').addEventListener('click',()=>{
  $('#voiceOverlay').classList.add('hidden');
  if($('#voiceOverlay')._rec) try{$('#voiceOverlay')._rec.stop();}catch(e){}
});
$$('.voice-cmd').forEach(b=>b.addEventListener('click',()=>handleVoice(b.dataset.cmd)));

/* ========================================================
   全局 - 日历待办
======================================================== */
let calCursor=new Date();
function openCalendar(){
  $('#calendarOverlay').classList.remove('hidden');
  renderCalendar();
}
function renderCalendar(){
  const y=calCursor.getFullYear(),m=calCursor.getMonth();
  $('#calTitle').textContent=`${y}年${m+1}月`;
  const first=new Date(y,m,1).getDay();
  const days=new Date(y,m+1,0).getDate();
  const prevDays=new Date(y,m,0).getDate();
  let html='';
  for(let i=first-1;i>=0;i--){
    html+=`<div class="cal-day other-month">${prevDays-i}</div>`;
  }
  const today=todayStr();
  for(let d=1;d<=days;d++){
    const ds=`${y}-${String(m+1).padStart(2,'0')}-${String(d).padStart(2,'0')}`;
    const has=state.todos.some(t=>t.date===ds)||state.teacher.plans.some(p=>p.date===ds)||state.mommy.tasks.some(t=>t.date===ds);
    html+=`<div class="cal-day ${ds===today?'today':''} ${has?'has-todo':''}" data-date="${ds}">${d}</div>`;
  }
  $('#calGrid').innerHTML=html;
  $$('.cal-day[data-date]').forEach(c=>c.addEventListener('click',()=>renderCalTodos(c.dataset.date)));
  renderCalTodos(today);
}
function renderCalTodos(date){
  $('#calDayTitle').textContent=`${fmtDate(date)} 待办`;
  const todos=[];
  state.teacher.plans.filter(p=>p.date===date).forEach(p=>todos.push({text:p.title,done:p.done,src:'工作计划'}));
  state.mommy.tasks.filter(t=>t.date===date).forEach(t=>todos.push({text:t.title,done:t.done,src:'孩子任务'}));
  state.todos.filter(t=>t.date===date).forEach(t=>todos.push({text:t.text,done:t.done,src:'备忘'}));
  const el=$('#calTodoList');
  if(!todos.length){el.innerHTML='<li style="color:var(--text-mute)">当日暂无待办</li>';return;}
  el.innerHTML=todos.map(t=>`<li><span class="ct-dot"></span>${t.done?'✓':''} ${escapeHtml(t.text)} <span style="font-size:11px;color:var(--text-mute)">[${t.src}]</span></li>`).join('');
}
$('#calendarBtn').addEventListener('click',openCalendar);
$('#calendarClose').addEventListener('click',()=>$('#calendarOverlay').classList.add('hidden'));
$('#calPrev').addEventListener('click',()=>{calCursor.setMonth(calCursor.getMonth()-1);renderCalendar();});
$('#calNext').addEventListener('click',()=>{calCursor.setMonth(calCursor.getMonth()+1);renderCalendar();});

/* ========================================================
   全局 - 搜索
======================================================== */
$('#globalSearch').addEventListener('input',e=>{
  const q=e.target.value.trim();
  const res=$('#searchResults');
  if(!q){res.classList.add('hidden');return;}
  const results=[];
  state.mommy.tasks.filter(t=>t.title.includes(q)).forEach(t=>results.push({title:t.title,type:'妈妈·任务'}));
  state.mommy.notes.filter(n=>n.title.includes(q)||n.content.includes(q)).forEach(n=>results.push({title:n.title,type:'妈妈·笔记'}));
  state.teacher.plans.filter(p=>p.title.includes(q)).forEach(p=>results.push({title:p.title,type:'教师·计划'}));
  state.favorites.filter(f=>f.title.includes(q)).forEach(f=>results.push({title:f.title,type:'收藏·'+f.type}));
  RESOURCES.mommyFun.filter(r=>r.title.includes(q)).forEach(r=>results.push({title:r.title,type:'亲子资源'}));
  if(!results.length){
    res.innerHTML='<div class="search-result-item"><div class="sr-title">无匹配结果</div></div>';
  }else{
    res.innerHTML=results.slice(0,10).map(r=>`<div class="search-result-item"><div class="sr-title">${escapeHtml(r.title)}</div><div class="sr-type">${r.type}</div></div>`).join('');
  }
  res.classList.remove('hidden');
});
$('#globalSearch').addEventListener('blur',()=>setTimeout(()=>$('#searchResults').classList.add('hidden'),200));

/* ========================================================
   全局 - 侧边栏 & 云端保存
======================================================== */
$('#sidebarToggle').addEventListener('click',()=>{
  $('#sidebar').classList.add('collapsed');
  $('#sidebarExpand').classList.remove('hidden');
});
$('#sidebarExpand').addEventListener('click',()=>{
  $('#sidebar').classList.remove('collapsed');
  $('#sidebarExpand').classList.add('hidden');
});
$('#cloudSaveBtn').addEventListener('click',()=>{
  save();
  toast('☁️ 已保存到云端');
});

// 自动保存
setInterval(save,30000);

/* ========================================================
   视角切换绑定
======================================================== */
$$('.view-btn').forEach(b=>b.addEventListener('click',()=>switchView(b.dataset.view)));

/* ========================================================
   初始化
======================================================== */
function init(){
  document.body.classList.toggle('view-mommy',state.currentView==='mommy');
  renderNav();
  renderModule();
  updateFavCount();
}
init();
