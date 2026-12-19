"""Run from a trusted checkout. Only aggregate counts go to stdout."""
import datetime as dt
import json, subprocess, sys
from collections import Counter
from pathlib import Path

def git(*args):
    return subprocess.check_output(['git','--no-pager',*args]).decode(errors='replace')

langs=dict(js='JavaScript',jsx='JavaScript',mjs='JavaScript',ts='TypeScript',tsx='TypeScript',py='Python',swift='Swift',rs='Rust',go='Go',java='Java',kt='Kotlin',c='C',cpp='C++',cs='C#',rb='Ruby',php='PHP',vue='Vue',html='HTML',css='CSS',sh='Shell',dart='Dart')
year=int(sys.argv[1]) if len(sys.argv)>1 else dt.date.today().year
email=git('config','user.email').strip().casefold()
if not email:sys.exit('Missing git user.email')
hours=[0]*24
days=Counter()
files=Counter()
# NUL-delimited names preserve whitespace. Empty record separates commits.
raw=git('log','--no-merges','--no-renames','--no-ext-diff','--format=%x00%aI%x00%ae','--name-only','-z','HEAD')
for record in raw.split('\0\0'):
    fields=record.strip('\0').split('\0')
    if len(fields)<2 or fields[1].casefold()!=email:continue
    stamp=dt.datetime.fromisoformat(fields[0])
    if stamp.year!=year:continue
    days[stamp.date().isoformat()]+=1
    hours[stamp.hour]+=1
    for name in fields[2:]:
        lang=langs.get(Path(name).suffix[1:].lower())
        if lang:files[lang]+=1
if not days:sys.exit('No matching commits. Check year and git user.email.')
print(json.dumps(dict(year=year,hours=hours,days=days,files=files)))
