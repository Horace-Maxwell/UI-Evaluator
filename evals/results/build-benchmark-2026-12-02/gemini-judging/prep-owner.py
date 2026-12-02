import re, json, shutil, os, sys, html
R, S = sys.argv[1], sys.argv[2]
h = open(f'{R}/judge-owner.html', encoding='utf8').read()
tmpl = open(f'{S}/j2/prompts/p1.line', encoding='utf8').read()
b0 = re.search(r'「(.*)」', tmpl).group(1)
out = f'{S}/owner'; os.makedirs(f'{out}/prompts', exist_ok=True)
man = []
for sec in re.findall(r'<section class="pair" id="(p\d+)">(.*?)</section>', h, re.S):
    pid, body = sec
    title = html.unescape(re.search(r'<h2>(.*?)</h2>', body).group(1))
    brief = html.unescape(re.search(r'<p class="req">(.*?)</p>', body, re.S).group(1))
    imgs = re.findall(r'<img src="(judge-owner-img/\d+\.png)" alt="页面 ([XY])，(手机|电脑)', body)
    os.makedirs(f'{out}/{pid}', exist_ok=True)
    files = {}
    for src, side, dev in imgs:
        name = f"{side}-{'phone-375' if dev=='手机' else 'desktop-1280'}.png"
        shutil.copy(f'{R}/{src}', f'{out}/{pid}/{name}'); files[name] = src
    assert len(files) == 4, (pid, files)
    open(f'{out}/prompts/{pid}.line', 'w', encoding='utf8').write(tmpl.replace(b0, brief))
    man.append({'pair': pid, 'title': title, 'files': files})
json.dump(man, open(f'{out}/manifest.json', 'w'), ensure_ascii=False, indent=1)
print(len(man), [m['pair'] for m in man])
