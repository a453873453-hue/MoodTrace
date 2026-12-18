/** MoodTrace 运营平台单页（挂在 Worker /admin 路由，直连同源 admin API） */
export const ADMIN_HTML = `<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>MoodTrace 运营平台</title>
<style>
  :root {
    --accent: #5b4b92; --accent-deep: #453775; --ink: #1c1b22; --ink2: #5a5766;
    --ink3: #8b8896; --line: #e6e4ec; --bg: #f6f5f2; --card: #ffffff;
    --danger: #c0392b; --ok: #1e8e5a;
  }
  * { margin: 0; padding: 0; box-sizing: border-box; }
  body { font-family: -apple-system, "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif;
         background: var(--bg); color: var(--ink); }
  .wrap { max-width: 1080px; margin: 0 auto; padding: 24px 20px 64px; }

  /* 登录 */
  #loginView { max-width: 380px; margin: 12vh auto 0; background: var(--card);
    border: 1px solid var(--line); border-radius: 16px; padding: 36px 32px; }
  #loginView h1 { font-size: 22px; margin-bottom: 4px; }
  #loginView .sub { color: var(--ink3); font-size: 13px; margin-bottom: 24px; }
  label { display: block; font-size: 13px; color: var(--ink2); margin: 14px 0 6px; }
  input, select { width: 100%; padding: 10px 12px; border: 1px solid var(--line);
    border-radius: 10px; font-size: 14px; background: #fff; color: var(--ink); }
  input:focus, select:focus { outline: 2px solid var(--accent); outline-offset: -1px; }
  button { cursor: pointer; border: none; border-radius: 10px; font-size: 14px; }
  .btn-primary { width: 100%; margin-top: 24px; padding: 12px; background: var(--accent);
    color: #fff; font-weight: 600; }
  .btn-primary:hover { background: var(--accent-deep); }
  .btn-primary:disabled { opacity: .5; cursor: default; }
  .err { color: var(--danger); font-size: 13px; margin-top: 12px; min-height: 18px; }

  /* 主界面 */
  header { display: flex; align-items: center; justify-content: space-between;
    padding: 18px 0 22px; }
  header h1 { font-size: 20px; }
  header .who { color: var(--ink3); font-size: 13px; margin-right: 12px; }
  .btn-ghost { padding: 8px 14px; background: transparent; border: 1px solid var(--line);
    color: var(--ink2); }

  .cards { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
    gap: 12px; margin-bottom: 20px; }
  .card { background: var(--card); border: 1px solid var(--line); border-radius: 14px;
    padding: 18px; }
  .card .num { font-size: 28px; font-weight: 700; margin-top: 4px; }
  .card .lbl { font-size: 12px; color: var(--ink3); }
  .card .num.accent { color: var(--accent); }

  .panel { background: var(--card); border: 1px solid var(--line); border-radius: 14px;
    padding: 20px; margin-bottom: 20px; }
  .panel h2 { font-size: 15px; margin-bottom: 14px; color: var(--ink); }
  .panel .tools { display: flex; gap: 10px; margin-bottom: 14px; align-items: center; }
  .panel select { width: auto; min-width: 160px; }

  table { width: 100%; border-collapse: collapse; font-size: 13px; }
  th, td { text-align: left; padding: 9px 10px; border-bottom: 1px solid var(--line); }
  th { color: var(--ink3); font-weight: 500; font-size: 12px; }
  td { color: var(--ink2); }
  td.mono { font-family: ui-monospace, Consolas, monospace; font-size: 12px; }
  .empty { color: var(--ink3); text-align: center; padding: 24px 0; }
  .note { color: var(--ink3); font-size: 12px; margin-top: 8px; }

  .chart-legend { display: flex; gap: 18px; font-size: 12px; color: var(--ink2);
    margin-bottom: 8px; }
  .dot { display: inline-block; width: 9px; height: 9px; border-radius: 50%;
    margin-right: 5px; }
</style>
</head>
<body>

<div id="loginView">
  <h1>MoodTrace 运营平台</h1>
  <div class="sub">管理员登录</div>
  <label>邮箱</label>
  <input id="loginEmail" type="email" autocomplete="username" placeholder="admin@example.com" />
  <label>密码</label>
  <input id="loginPassword" type="password" autocomplete="current-password" placeholder="密码" />
  <div class="err" id="loginErr"></div>
  <button class="btn-primary" id="loginBtn" onclick="doLogin()">登录</button>
</div>

<div id="mainView" style="display:none">
  <div class="wrap">
    <header>
      <h1>MoodTrace 运营平台</h1>
      <div>
        <span class="who" id="who"></span>
        <button class="btn-ghost" onclick="logout()">退出</button>
      </div>
    </header>

    <div class="cards" id="cards"></div>

    <div class="panel">
      <h2>近 14 天趋势</h2>
      <div class="chart-legend">
        <span><span class="dot" style="background:#5b4b92"></span>新增注册</span>
        <span><span class="dot" style="background:#1e8e5a"></span>活跃用户</span>
      </div>
      <div id="chart"></div>
    </div>

    <div class="panel">
      <h2>用户列表</h2>
      <table>
        <thead><tr><th>邮箱</th><th>注册时间</th><th>最后活跃</th><th>启动次数</th><th>事件总数</th></tr></thead>
        <tbody id="userRows"></tbody>
      </table>
      <div class="note" id="userNote"></div>
    </div>

    <div class="panel">
      <h2>事件流水</h2>
      <div class="tools">
        <select id="eventFilter" onchange="loadEvents()">
          <option value="">全部事件</option>
          <option value="app_open">App 启动</option>
          <option value="register">注册</option>
          <option value="login">登录</option>
          <option value="entry_saved">写日记</option>
          <option value="dose_checked">打卡</option>
          <option value="medication_added">添加药物</option>
        </select>
        <span class="note">最近 100 条</span>
      </div>
      <table>
        <thead><tr><th>时间</th><th>用户</th><th>事件</th><th>详情</th></tr></thead>
        <tbody id="eventRows"></tbody>
      </table>
    </div>
  </div>
</div>

<script>
const TOKEN_KEY = 'mt_admin_token';
const EVENT_LABEL = { app_open: 'App 启动', register: '注册', login: '登录',
  entry_saved: '写日记', dose_checked: '打卡', medication_added: '添加药物' };

function fmtTime(ms) {
  if (!ms) return '—';
  const d = new Date(Number(ms));
  const p = (n) => String(n).padStart(2, '0');
  return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()) + ' ' +
         p(d.getHours()) + ':' + p(d.getMinutes());
}
function token() { return localStorage.getItem(TOKEN_KEY) || ''; }

async function api(path, opts = {}) {
  const resp = await fetch(path, {
    ...opts,
    headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token(), ...(opts.headers || {}) },
  });
  if (resp.status === 401) { logout(); throw new Error('未授权'); }
  const body = await resp.json().catch(() => ({}));
  if (!resp.ok) throw new Error(body.error || ('HTTP ' + resp.status));
  return body;
}

async function doLogin() {
  const err = document.getElementById('loginErr');
  const btn = document.getElementById('loginBtn');
  err.textContent = '';
  btn.disabled = true;
  try {
    const resp = await fetch('/api/admin/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: document.getElementById('loginEmail').value.trim(),
        password: document.getElementById('loginPassword').value,
      }),
    });
    const body = await resp.json().catch(() => ({}));
    if (!resp.ok) { err.textContent = body.error || '登录失败'; return; }
    localStorage.setItem(TOKEN_KEY, body.token);
    showMain();
  } catch (e) {
    err.textContent = '网络异常';
  } finally {
    btn.disabled = false;
  }
}

function logout() {
  localStorage.removeItem(TOKEN_KEY);
  document.getElementById('mainView').style.display = 'none';
  document.getElementById('loginView').style.display = 'block';
}

async function showMain() {
  document.getElementById('loginView').style.display = 'none';
  document.getElementById('mainView').style.display = 'block';
  await Promise.all([loadStats(), loadSeries(), loadUsers(), loadEvents()]);
}

async function loadStats() {
  try {
    const s = await api('/api/admin/stats');
    const defs = [
      ['总用户', s.total_users, true],
      ['今日新增', s.new_users_today, true],
      ['今日活跃', s.active_users_today, true],
      ['日记总数', s.total_entries, false],
      ['打卡总数', s.total_dose_logs, false],
      ['埋点事件', s.total_events, false],
    ];
    document.getElementById('cards').innerHTML = defs.map(([lbl, num, accent]) =>
      '<div class="card"><div class="lbl">' + lbl + '</div><div class="num' + (accent ? ' accent' : '') + '">' + num + '</div></div>'
    ).join('');
  } catch (e) {
    document.getElementById('cards').innerHTML =
      '<div class="card"><div class="lbl">统计加载失败</div><div class="num">' +
      (e instanceof Error ? e.message : String(e)) + '</div></div>';
  }
}

async function loadSeries() {
  try {
    const series = await api('/api/admin/series?days=14');
    drawChart(series);
  } catch (e) {
    document.getElementById('chart').innerHTML =
      '<div class="empty">趋势加载失败：' + (e instanceof Error ? e.message : String(e)) + '</div>';
  }
}

function drawChart(data) {
  const W = 980, H = 220, PAD = { l: 34, r: 12, t: 12, b: 26 };
  const max = Math.max(2, ...data.map((d) => Math.max(d.registrations, d.active_users)));
  const x = (i) => PAD.l + (i * (W - PAD.l - PAD.r)) / Math.max(1, data.length - 1);
  const y = (v) => PAD.t + (H - PAD.t - PAD.b) * (1 - v / max);
  const line = (key) => data.map((d, i) => (i ? 'L' : 'M') + x(i).toFixed(1) + ',' + y(d[key]).toFixed(1)).join(' ');
  let grid = '';
  for (let g = 0; g <= 4; g += 1) {
    const gy = PAD.t + ((H - PAD.t - PAD.b) * g) / 4;
    grid += '<line x1="' + PAD.l + '" y1="' + gy + '" x2="' + (W - PAD.r) + '" y2="' + gy +
            '" stroke="#eee" stroke-width="1"/>' +
            '<text x="' + (PAD.l - 6) + '" y="' + (gy + 4) + '" font-size="10" fill="#aaa" text-anchor="end">' +
            Math.round(max * (1 - g / 4)) + '</text>';
  }
  const labels = data.map((d, i) => {
    if (data.length > 8 && i % 2 === 1) return '';
    return '<text x="' + x(i) + '" y="' + (H - 8) + '" font-size="10" fill="#aaa" text-anchor="middle">' +
           d.date.slice(5) + '</text>';
  }).join('');
  document.getElementById('chart').innerHTML =
    '<svg viewBox="0 0 ' + W + ' ' + H + '" style="width:100%">' +
    grid + labels +
    '<path d="' + line('registrations') + '" fill="none" stroke="#5b4b92" stroke-width="2"/>' +
    '<path d="' + line('active_users') + '" fill="none" stroke="#1e8e5a" stroke-width="2"/>' +
    '</svg>';
}

async function loadUsers() {
  const rows = await api('/api/admin/users?limit=100');
  const tbody = document.getElementById('userRows');
  tbody.innerHTML = rows.length
    ? rows.map((r) => '<tr><td>' + r.email + '</td><td>' + fmtTime(r.created_at) + '</td><td>' +
        fmtTime(r.last_active_at) + '</td><td>' + r.app_opens + '</td><td>' + r.event_count + '</td></tr>').join('')
    : '<tr><td colspan="5" class="empty">暂无用户</td></tr>';
  document.getElementById('userNote').textContent =
    '共 ' + rows.length + ' 条。日记/打卡数据保存在各用户设备本地，运营平台展示账号与活跃数据。';
}

async function loadEvents() {
  const type = document.getElementById('eventFilter').value;
  const rows = await api('/api/admin/events?limit=100' + (type ? '&type=' + encodeURIComponent(type) : ''));
  const tbody = document.getElementById('eventRows');
  tbody.innerHTML = rows.length
    ? rows.map((r) => '<tr><td class="mono">' + fmtTime(r.created_at) + '</td><td>' + r.user_email +
        '</td><td>' + (EVENT_LABEL[r.event_type] || r.event_type) + '</td><td class="mono">' +
        JSON.stringify(r.payload) + '</td></tr>').join('')
    : '<tr><td colspan="4" class="empty">暂无事件</td></tr>';
}

document.getElementById('loginPassword').addEventListener('keydown', (e) => {
  if (e.key === 'Enter') doLogin();
});

if (token()) showMain().catch(() => {});
</script>
</body>
</html>`;
