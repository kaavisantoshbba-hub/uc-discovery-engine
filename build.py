"""Build standalone and Cloudflare assets from editable sources. Never edit outputs."""
from pathlib import Path
import re,json
p=Path(__file__).resolve().parent
shell=(p/'ui/shell.html').read_text()
# Keep survey content identical to the supplied module.
survey=(p/'backend/survey.mjs').read_text().strip()
survey=survey.removeprefix('export default ').rstrip(';')
json.loads(survey)
values={'DATASET':(p/'records.json').read_text(),'SURVEY':survey,'AUDIT':(p/'audit.json').read_text(),'STYLES':(p/'ui/styles.css').read_text()}
parts=['ui/core.js','backend/labels.mjs','golden.js','workbench.js','flows.js','problems.js','ui/studio.js','fixes.js']
values['APP']='\n'.join(re.sub(r'\bexport\s+','',(p/f).read_text()) if f.endswith('.mjs') else (p/f).read_text() for f in parts)
for key,value in values.items(): shell=shell.replace('{{'+key+'}}',value)
(p/'dist').mkdir(exist_ok=True)
for target in ['index.html','dist/index.html']:(p/target).write_text(shell)
print('Built identical standalone and hosted assets from ui/ and research modules')
