"""Serve the existing public Study Hub as a self-contained HTML document.

The public repository is the only content source. No network requests, private
master-plan access, credentials or ranked quiz content are needed at runtime.
"""
from datetime import date, datetime
import json
from pathlib import Path
from zoneinfo import ZoneInfo

ROOT = Path(__file__).resolve().parent
DATES = ('2026-12-15','2026-12-18','2027-01-05','2027-01-08','2027-01-12','2027-01-15','2027-01-19')
PREFIX = 'window.PUBLISHED_GUIDES = '
SCRIPT_TAG = '<script src="practice-guides.js"></script>'
FIELDS = {'name','focus','goals','review','answer','links'}
ANCHORS = {'#format','#edp','#machines','#experiment','#vocabulary','#resources'}
INTRO = 'https://acrobat.adobe.com/id/urn:aaid:sc:US:9f667a52-e458-4138-9e8c-04ed3ea0cd35'


def due_guides(raw, today):
    """Parse the publisher's JSON, never execute arbitrary JavaScript."""
    body = '\n'.join(line for line in raw.splitlines() if not line.startswith('//')).strip()
    if not body.startswith(PREFIX) or not body.endswith(';'):
        raise ValueError('Unrecognized guide data')
    published = json.loads(body[len(PREFIX):-1])
    if not isinstance(published,dict):
        raise ValueError('Invalid guide data')
    result = {}
    for day, item in published.items():
        if day not in DATES or date.fromisoformat(day) > today:
            continue
        if not isinstance(item,dict) or set(item) not in (FIELDS,FIELDS | {'review_cards'}):
            raise ValueError('Unexpected guide fields')
        if any(not isinstance(item[k],str) or not item[k].strip() for k in ('name','focus','review','answer')):
            raise ValueError('Invalid guide text')
        if not isinstance(item['goals'],list) or not item['goals'] or not all(isinstance(x,str) and x.strip() for x in item['goals']):
            raise ValueError('Invalid guide goals')
        if not isinstance(item['links'],list) or any(not isinstance(link,list) or len(link)!=2 or not isinstance(link[0],str) or not isinstance(link[1],str) or link[1] not in ANCHORS | {INTRO} for link in item['links']):
            raise ValueError('Invalid guide links')
        if 'review_cards' in item:
            cards = item['review_cards']
            if not isinstance(cards,list) or not 1 <= len(cards) <= 30 or any(not isinstance(c,dict) or set(c) != {'prompt','answer','explanation'} or any(not isinstance(v,str) or not 1 <= len(v.strip()) <= 1200 for v in c.values()) for c in cards):
                raise ValueError('Invalid review cards')
        result[day] = item
    return result


# srcdoc documents use the embedding page as their base URL. Intercept internal
# hash links rather than letting them navigate the iframe back to Streamlit.
# External links open independently, preserving study progress and the app.
BRIDGE = r"""
<script>
(function(){
  function navigate(hash) {
    if (!/^#[a-z0-9-]+$/i.test(hash)) return false;
    const match=hash.match(/^#practice-([1-7])$/);
    if(match){selectPractice(Number(match[1])-1);document.getElementById('practices').scrollIntoView({block:'start'});return true;}
    const target=document.getElementById(hash.slice(1));
    if(target){target.scrollIntoView({block:'start'});return true;}
    return false;
  }
  document.addEventListener('click',function(event){
    const a=event.target.closest('a[href]');
    if(!a)return;
    const href=a.getAttribute('href')||'';
    if(href.startsWith('#')){event.preventDefault();navigate(href);}
    else if(/^https:\/\//i.test(href)){a.target='_blank';a.rel='noopener noreferrer';}
  },true);
  let entry=__FCI_ENTRY__;
  try{const hash=window.parent.location.hash;if(/^#[a-z0-9-]+$/i.test(hash))entry=hash;}catch{}
  if(entry)requestAnimationFrame(()=>navigate(entry));
})();
</script>
"""


def render_study_hub(html, raw, *, today=None, practice=None):
    today = today or datetime.now(ZoneInfo('America/Indiana/Indianapolis')).date()
    guides = due_guides(raw,today)
    # Escape HTML delimiters in JSON so guide text cannot close the script tag.
    data = json.dumps(guides,ensure_ascii=True,sort_keys=True).replace('<','\\u003c').replace('>','\\u003e').replace('&','\\u0026')
    if html.count(SCRIPT_TAG)!=1 or html.count('</body>')!=1:
        raise ValueError('The Study Hub HTML template has changed; inspect it before deployment')
    entry = f'#practice-{practice}' if isinstance(practice,int) and 1<=practice<=7 else ''
    bridge = BRIDGE.replace('__FCI_ENTRY__',json.dumps(entry))
    # A srcdoc iframe cannot reliably use replaceState on its own about: URL.
    # Keep the original practice tab behavior, updating the host fragment instead.
    html = html.replace("history.replaceState(null,'',`#practice-${i+1}`)",
                        "try{window.parent.history.replaceState(null,'',`#practice-${i+1}`)}catch{}")
    return html.replace(SCRIPT_TAG,'<script>'+PREFIX+data+';</script>').replace('</body>',bridge+'</body>')


def read_study_hub(*, practice=None, root=ROOT):
    html = (root/'index.html').read_text(encoding='utf-8')
    raw = (root/'practice-guides.js').read_text(encoding='utf-8')
    return render_study_hub(html,raw,practice=practice)
