# -*- coding: utf-8 -*-
import json, urllib.request

API = 'https://moodtrace-api.moodtrace.workers.dev'
proxy = urllib.request.ProxyHandler({'http': 'http://127.0.0.1:3067', 'https': 'http://127.0.0.1:3067'})
opener = urllib.request.build_opener(proxy)

def req(method, path, body=None):
    data = json.dumps(body, ensure_ascii=False).encode('utf-8') if body is not None else None
    r = urllib.request.Request(API + path, data=data, method=method)
    if data: r.add_header('Content-Type', 'application/json; charset=utf-8')
    resp = opener.open(r, timeout=20)
    raw = resp.read().decode('utf-8')
    return resp.status, json.loads(raw) if raw else None

s, h = req('GET', '/api/health')
print('health ->', s, h['ok'])
s, med = req('POST', '/api/medications', {
    'name': '云端冒烟', 'color': '#5C8A8A', 'note': '测试',
    'reminders': [{'timeOfDay': '08:30', 'sceneLabel': '早饭后'}]})
rid = med['reminders'][0]['id']
print('POST /medications ->', s, med['name'])
s, log = req('POST', '/api/dose-logs', {'reminderId': rid, 'scheduledDate': '2026-12-15', 'scheduledTime': '08:30'})
print('POST /dose-logs ->', s)
s, logs = req('GET', '/api/dose-logs')
print('GET /dose-logs ->', s, len(logs), '条')
s, _ = req('DELETE', f"/api/medications/{med['id']}")
s2, logs = req('GET', '/api/dose-logs')
print(f'DELETE -> {s}, 级联清空: {len(logs) == 0}')
print('CLOUD_SMOKE_DONE')
