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

s, med = req('POST', '/api/medications', {
    'name': '测试药A', 'color': '#AABBCC', 'note': '',
    'reminders': [{'timeOfDay': '08:30', 'sceneLabel': '早饭后'}]})
rid = med['reminders'][0]['id']
req('POST', '/api/dose-logs', {'reminderId': rid, 'scheduledDate': '2026-12-15', 'scheduledTime': '08:30'})

# 改名字但不改提醒内容 → 提醒行应保留，打卡记录应保留
s, upd = req('PUT', f"/api/medications/{med['id']}", {
    'name': '测试药A改', 'color': '#AABBCC', 'note': '半片',
    'reminders': [{'timeOfDay': '08:30', 'sceneLabel': '早饭后'},
                  {'timeOfDay': '12:30', 'sceneLabel': '午饭后'}]})
kept_id = upd['reminders'][0]['id']
s, logs = req('GET', '/api/dose-logs?from=2026-12-15&to=2026-12-15')
print('提醒行保留:', kept_id == rid, '| 打卡保留:', len(logs) == 1, '| 现提醒数:', len(upd['reminders']))
assert kept_id == rid and len(logs) == 1

# 清理：删除所有测试药品（名字以 测试药A 开头或之前冒烟残留的）
s, meds = req('GET', '/api/medications')
deleted = 0
for m in meds:
    if m['name'].startswith('测试药A') or m['name'] in ('维生素D', '维生素D3') or 'ά' in m['name']:
        req('DELETE', f"/api/medications/{m['id']}")
        deleted += 1
s, meds = req('GET', '/api/medications')
s2, logs = req('GET', '/api/dose-logs')
print(f'清理测试数据: 删除 {deleted} 个, 剩余 medications={len(meds)}, dose_logs={len(logs)}')
print('FOCUSED_TEST_DONE')
