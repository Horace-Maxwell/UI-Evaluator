"""Turn Gemini's ANSWER lines into the result line the judge page would have produced.
usage: python3 make-line.py <judge> <round dir>   (reads <judge>/answers.json: {"p1": "<last line>", ...})"""
import json, re, sys

judge, rnd = sys.argv[1], sys.argv[2]
page = open(f'{rnd}/judge-{judge}.html', encoding='utf8').read()
META = json.loads(re.search(r'const META = (\{.*?\});\n', page).group(1))
W = json.loads(re.search(r'const W = (\{.*?\});\n', page).group(1))
answers = json.load(open(f'{judge}/answers.json', encoding='utf8'))

ZH = {'交付': 'deliver', '更美': 'more_beautiful', '更不像模板': 'less_generic', '理由': 'reason'}
TIES = {'差不多', 'about the same', 'tie'}


def parse(raw):
    body = re.split(r'(?i)answer[:：]|答案[:：]', raw)[-1]
    out = {}
    for part in re.split(r'[;；]\s*(?=[\w一-鿿_]+\s*=)', body.strip()):
        if '=' not in part:
            continue
        k, v = part.split('=', 1)
        k = ZH.get(k.strip(), k.strip().lower())
        out[k] = v.strip()
    for q in ('deliver', 'more_beautiful', 'less_generic'):
        v = out.get(q, '').strip().rstrip('。.').strip()
        if v.lower() in TIES:
            v = 'tie'
        if v not in ('X', 'Y', 'tie') or (q == 'deliver' and v == 'tie'):
            raise SystemExit(f'bad {q}: {raw!r}')
        out[q] = v
    return out


parts = [W['title']]
for pid, m in META.items():
    a = parse(answers[pid])
    words = [f"{word}={W['tie'] if a[q] == 'tie' else a[q]}" for q, word in W['questions'].items()]
    note = re.sub(r'[|\n]+', ' ', a.get('reason', '')).strip()
    parts.append(f"{pid}({m['short']}#{m['run']}) " + W['sep'].join(words) + (W['sep'] + W['notePrefix'] + note if note else ''))
print(' | '.join(parts))
