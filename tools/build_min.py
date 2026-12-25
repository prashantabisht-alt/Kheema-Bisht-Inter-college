#!/usr/bin/env python3
"""Makes the small files that visitors load.  Run it after every change in assets/**/*.css or *.js:

    python3 tools/build_min.py

Edit only the readable files (assets/css, assets/js, assets/*.css, assets/*.js). This writes their small twins to
assets/min and puts the right address, with a fresh version, into every page. The 3D tour is not touched.
Needs esbuild; ESBUILD=/path/to/esbuild tells it where."""
import os, re, glob, hashlib, subprocess, sys, shutil
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))) + '/'
SEEN = [os.environ.get('ESBUILD', ''), shutil.which('esbuild') or '', *glob.glob(os.path.expanduser('~/Documents/codex_first_project_making_school_website/redesign/*/node_modules/@esbuild/*/bin/esbuild'))]
ES = next((x for x in SEEN if x and os.path.exists(x)), None) or sys.exit('esbuild not found, set ESBUILD')
FILES = [f for p in ('assets/*.css', 'assets/*.js', 'assets/css/theme-c*.css', 'assets/css/laptop-frame.css', 'assets/css/home-year.css', 'assets/css/cricket.css', 'assets/css/year.css', 'assets/js/*.js', 'assets/js/dusk/*.js', 'assets/js/fx/*', 'assets/js/i18n/*.js') for f in sorted(glob.glob(p, root_dir=R)) if not re.search(r'/(dir|theme)-[abde]\b|theme-switch', f)]
V = {}
for f in FILES:
    kind = f.rsplit('.', 1)[1]; s = open(R + f, encoding='utf-8').read()
    if kind == 'css':  # addresses inside a style must still be right from the new folder
        s = re.sub(r'''url\((["']?)(?!data:|https?:|/|#)([^)"']+)\1\)''', lambda m: 'url("/' + os.path.normpath(os.path.dirname(f) + '/' + m[2]) + '")', s)
    r = subprocess.run([ES, '--minify', '--charset=utf8', '--loader=' + kind] + (['--target=safari14,chrome90'] if kind == 'css' else []), input=s.encode(), capture_output=True)
    if r.returncode: sys.exit(f + '\n' + r.stderr.decode())
    o = R + 'assets/min/' + f[7:]; os.makedirs(os.path.dirname(o), exist_ok=True); open(o, 'wb').write(r.stdout); V[f[7:]] = hashlib.md5(r.stdout).hexdigest()[:12]
def link(m):
    n = m[2]; return m[0] if n not in V else f'{m[1]}assets/min/{n}?v={V[n]}"'
for p in [R + 'index.html', R + '404.html', *glob.glob(R + 'pages/*.html')]:
    if p.endswith('campus-3d.html'): continue
    s = open(p, encoding='utf-8').read(); t = re.sub(r'((?:href|src)="(?:\.\./|/)?)assets/(?:min/)?([^"?]+\.(?:css|js))(?:\?v=[^"]*)?"', link, s)
    if t != s: open(p, 'w', encoding='utf-8').write(t)
a, b = sum(os.path.getsize(R + f) for f in FILES), sum(os.path.getsize(R + 'assets/min/' + f[7:]) for f in FILES)
print(len(FILES), 'files,', a // 1024, 'KB ->', b // 1024, 'KB')
