import json
from datetime import date
from pathlib import Path
from tempfile import TemporaryDirectory
import unittest

from study_host import due_guides, render_study_hub, read_study_hub, ROOT, PREFIX


def fixture(name='Synthetic published guide'):
    return dict(name=name,focus='Public student review',goals=['Read the terms'],review='What is a prototype?',answer='Early model',links=[['Vocabulary','#vocabulary']],review_cards=[dict(prompt='What is a lever?',answer='A pivoting bar',explanation='It rotates around a fulcrum.')])


def data(guides):
    return '// Generated public data.\n'+PREFIX+json.dumps(guides)+';\n'


class HostingTests(unittest.TestCase):
    def test_due_dates_and_template_preserved(self):
        html=(ROOT/'index.html').read_text()
        raw=data({'2026-12-15':fixture(), '2026-12-18':fixture('NEVER_RENDER_FUTURE'), '2027-01-06':fixture('INVALID_DATE')})
        self.assertEqual(due_guides(raw,date(2026,12,14)),{})
        rendered=render_study_hub(html,raw,today=date(2026,12,15),practice=1)
        self.assertIn('Synthetic published guide',rendered)
        self.assertNotIn('NEVER_RENDER_FUTURE',rendered)
        self.assertNotIn('INVALID_DATE',rendered)
        self.assertNotIn('src="practice-guides.js"',rendered)
        for marker in ['id="workout-go"','id="got-it"','id="vocab-search"','id="machines"','id="edp"','id="experiment"','id="practice-list"','function reviewDeck','localStorage','window.parent.history.replaceState']:
            self.assertIn(marker,rendered)
        self.assertIn('let entry="#practice-1"',rendered)

    def test_no_script_injection_or_private_fields(self):
        html=(ROOT/'index.html').read_text()
        special='</script><script>alert(42)</script>'
        rendered=render_study_hub(html,data({'2026-12-15':fixture(special)}),today=date(2026,12,15))
        self.assertNotIn(special,rendered)
        self.assertIn('\\u003c/script\\u003e',rendered)
        for bad in [dict(fixture(),ranked_questions=[]),dict(fixture(),links=[['Oops','javascript:alert(1)']])]:
            with self.assertRaises(ValueError):
                due_guides(data({'2026-12-15':bad}),date(2026,12,15))
        with self.assertRaises(ValueError):
            due_guides('alert(42);',date(2026,12,15))

    def test_latest_file_read_each_time(self):
        with TemporaryDirectory() as tmp:
            root=Path(tmp)
            (root/'index.html').write_text((ROOT/'index.html').read_text())
            (root/'practice-guides.js').write_text(data({}))
            before=read_study_hub(root=root)
            (root/'index.html').write_text((ROOT/'index.html').read_text().replace('Ready to study?','Ready for updated content?'))
            self.assertNotIn('Ready for updated content?',before)
            self.assertIn('Ready for updated content?',read_study_hub(root=root))

if __name__=='__main__':
    unittest.main()
