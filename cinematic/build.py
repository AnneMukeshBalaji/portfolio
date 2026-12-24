"""Package the portfolio as one offline HTML file with no network dependencies."""
from base64 import b64encode
from pathlib import Path
import re

src = Path(__file__).resolve().parent
root = src.parent


def read(name):
    return (src / name).read_text(encoding='utf-8')


def embed(match):
    name = match[1]
    mime = {'woff2':'font/woff2','pdf':'application/pdf','webp':'image/webp','jpg':'image/jpeg','svg':'image/svg+xml'}[name.split('.')[-1]]
    data = (src/'assets'/name).read_bytes()
    return 'data:'+mime+';base64,'+b64encode(data).decode('ascii')


page = read('page.html').replace('<!-- styles -->', '<style>\n'+read('style.css')+'\n</style>')
scripts = ('motion.js', 'particles.js', 'game.js')
page = page.replace('<!-- behavior -->', '\n'.join(
    '<script>\n' + read(script) + '\n</script>' for script in scripts))
license_text = '\n'.join(line.rstrip() for line in read('assets/OFL.txt').splitlines())
page = page.replace('<!-- font license -->','<!--\n'+license_text.replace('--','- -')+'\n-->')
page = re.sub(r'@asset:([\w.-]+)@',embed,page)
assert '@asset:' not in page and page.count('data:application/pdf;base64,') == 1
assert len(re.findall(r'<img ',page)) == 4
path = root / 'index.html'
if path.is_symlink():
    raise ValueError('Refusing to replace a symlink')
temporary = path.with_suffix('.html.building')
with temporary.open('x', encoding='utf-8') as stream:
    stream.write(page)
temporary.replace(path)
print(path.name, path.stat().st_size, 'bytes')
