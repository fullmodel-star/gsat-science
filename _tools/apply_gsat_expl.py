# -*- coding: utf-8 -*-
"""2026-12-13 學測生物／地科自寫解析：把帳本 _tools/gsat_expl/{biology,earth}/expl_{年}.json 灌進
biology/index.html、earth/index.html 的 const QB（與分科生物 apply_fenke_expl.py 同一套規則）。

- 帳本每題 status：done（寫入 expl）／mismatch（推理與官方答案對不上，不寫）／pending_fig（題庫缺圖或圖不完整，不寫）／failed。
- 只有 status=done 的題目寫入 expl；其餘清成空字串（畫面顯示「本題解析整理中」）。
- 選擇題：帳本 official 必須＝題庫 answer，不符就中止（不准改答案）。
- 只換 const QB 那一行，CRLF／其他內容原樣保留；可重複執行。
- 撰寫時題庫答案同時可見（非盲解），帳本 blind=false、first_try_agree=null。

用法： python _tools/apply_gsat_expl.py        （寫入）
       python _tools/apply_gsat_expl.py --dry  （只統計）
"""
import json, os, sys, glob
sys.stdout.reconfigure(encoding='utf-8')
ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
LEDGER_DIR = os.path.join(ROOT, '_tools', 'gsat_expl')
SUBS = ['biology', 'earth']
STATUSES = ('done', 'mismatch', 'pending_fig', 'failed')


def load_ledger(sub):
    L = {}
    for f in sorted(glob.glob(os.path.join(LEDGER_DIR, sub, 'expl_*.json'))):
        L.update(json.load(open(f, encoding='utf-8')))
    return L


def done_ids(sub):
    return {k for k, v in load_ledger(sub).items() if v.get('status') == 'done' and (v.get('expl') or '').strip()}


def apply(sub, dry=False):
    L = load_ledger(sub)
    path = os.path.join(ROOT, sub, 'index.html')
    text = open(path, 'rb').read().decode('utf-8')
    lines = text.split('\n')
    idx = [i for i, l in enumerate(lines) if l.startswith('const QB = ')]
    assert len(idx) == 1, 'const QB 行數不是 1'
    eol = '\r' if lines[idx[0]].endswith('\r') else ''
    qb = json.loads(lines[idx[0]][len('const QB = '):].rstrip('\r').rstrip(';'))
    allq = qb['reading'] + qb['nonchoice']
    ids = {q['id'] for q in allq}
    missing = sorted(ids - set(L)); extra = sorted(set(L) - ids)
    if extra: raise SystemExit(f'[{sub}] 帳本有題庫沒有的題號：{extra}')
    n = {s: 0 for s in STATUSES}; n['未入帳'] = len(missing)
    for q in allq:
        e = L.get(q['id'])
        if q['answer'] and e:
            off = ''.join(sorted(c for c in e.get('official', '') if c.isalpha() and c.isupper()))
            if off != ''.join(sorted(q['answer'])):
                raise SystemExit(f'{q["id"]} 帳本官方答案 {e.get("official")} ≠ 題庫 {q["answer"]}')
        if e and e.get('status') == 'done' and (e.get('expl') or '').strip():
            q['expl'] = e['expl'].strip(); n['done'] += 1
        else:
            q['expl'] = ''
            if e: n[e.get('status') if e.get('status') in STATUSES else 'failed'] += 1
    print(f'[{sub}] 題數 {len(allq)}：寫入解析 {n["done"]}、mismatch {n["mismatch"]}、待補圖 {n["pending_fig"]}、failed {n["failed"]}、未入帳 {n["未入帳"]} {missing[:10]}')
    if dry: return
    lines[idx[0]] = 'const QB = ' + json.dumps(qb, ensure_ascii=False) + ';' + eol
    out = '\n'.join(lines).encode('utf-8')
    open(path, 'wb').write(out)
    assert open(path, 'rb').read() == out
    print('已寫入', path)


if __name__ == '__main__':
    for s in SUBS: apply(s, dry='--dry' in sys.argv)
