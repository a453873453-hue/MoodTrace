# -*- coding: utf-8 -*-
import json, urllib.request

API = 'http://127.0.0.1:4000'

def req(method, path, body=None):
    data = json.dumps(body, ensure_ascii=False).encode('utf-8') if body is not None else None
    r = urllib.request.Request(API + path, data=data, method=method)
    if data: r.add_header('Content-Type', 'application/json; charset=utf-8')
    resp = urllib.request.urlopen(r, timeout=10)
    raw = resp.read().decode('utf-8')
    return resp.status, json.loads(raw) if raw else None

# 1. 新建
s, med = req('POST', '/api/medications', {
    'name': '维生素D', 'color': '#5C8A8A', 'note': '一粒',
    'reminders': [{'timeOfDay': '08:30', 'sceneLabel': '早饭后'},
                  {'timeOfDay': '22:30', 'sceneLabel': '睡前'}]})
print('1 POST /medications ->', s, med['name'], med['note'], [(r['timeOfDay'], r['sceneLabel']) for r in med['reminders']])
assert med['name'] == '维生素D' and med['reminders'][0]['sceneLabel'] == '早饭后'
med_id = med['id']; rid1 = med['reminders'][0]['id']; rid2 = med['reminders'][1]['id']

# 2. 列表
s, meds = req('GET', '/api/medications')
print('2 GET /medications ->', s, len(meds), '个药品')

# 3. 打卡幂等
s, log1 = req('POST', '/api/dose-logs', {'reminderId': rid1, 'scheduledDate': '2026-12-15', 'scheduledTime': '08:30'})
s2, log2 = req('POST', '/api/dose-logs', {'reminderId': rid1, 'scheduledDate': '2026-12-15', 'scheduledTime': '08:30'})
print('3 POST /dose-logs 两次 ->', s, s2, '同一条记录:', log1['id'] == log2['id'])

# 4. 区间查询
s, logs = req('GET', '/api/dose-logs?from=2026-12-15&to=2026-12-15')
print('4 GET /dose-logs ->', s, len(logs), '条')

# 5. 更新（提醒全量替换，保留打卡）
s, upd = req('PUT', f'/api/medications/{med_id}', {
    'name': '维生素D3', 'color': '#5C8A8A', 'note': '一粒',
    'reminders': [{'timeOfDay': '09:00', 'sceneLabel': '早饭后'}]})
print('5 PUT /medications ->', s, upd['name'], len(upd['reminders']), '个提醒')
s, logs = req('GET', '/api/dose-logs')
print('  旧提醒的打卡保留:', len(logs), '条')

# 6. 删除（级联）
s, _ = req('DELETE', f'/api/medications/{med_id}')
print('6 DELETE ->', s)
s, logs = req('GET', '/api/dose-logs')
s2, meds = req('GET', '/api/medications')
print('  级联后 dose-logs:', len(logs), '条, medications:', len(meds), '个')

# 7. 校验错误
try:
    req('POST', '/api/medications', {'name': '', 'color': '#123456', 'reminders': [{'timeOfDay': '08:30'}]})
    print('7 校验失败: 未拦截!')
except urllib.error.HTTPError as e:
    print('7 空药名 ->', e.code, e.read().decode('utf-8'))

print('SMOKE_ALL_DONE')
