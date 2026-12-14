"""Browser rehearsal of the actual Streamlit app with no school GitHub access."""
from pathlib import Path
import subprocess
import sys
import tempfile
import time
from urllib.request import urlopen

from playwright.sync_api import sync_playwright, expect

ROOT = Path(__file__).resolve().parents[1]
URL = 'http://127.0.0.1:8509'


def main():
    with tempfile.TemporaryFile(mode='w+') as log:
        server = subprocess.Popen([sys.executable,'-m','streamlit','run',str(ROOT/'streamlit_app.py'),'--server.headless=true','--server.address=127.0.0.1','--server.port=8509','--browser.gatherUsageStats=false'],cwd=ROOT,stdout=log,stderr=subprocess.STDOUT)
        try:
            for _ in range(60):
                try:
                    with urlopen(URL+'/_stcore/health',timeout=1) as reply:
                        if reply.status==200:
                            break
                except OSError:
                    time.sleep(.5)
            else:
                raise RuntimeError('Streamlit did not start')
            with sync_playwright() as p:
                browser=p.chromium.launch()
                page=browser.new_page(viewport={'width':1024,'height':768})
                blocked=[]
                def block(route):
                    blocked.append(route.request.url)
                    route.abort()
                for pattern in ('**://github.com/**','**://*.github.io/**','**://*.githubusercontent.com/**','**://api.github.com/**'):
                    page.route(pattern,block)
                page.goto(URL+'/?practice=7')
                frame=page.frame_locator('iframe').first
                expect(frame.locator('h1')).to_have_text('Ready to study?',timeout=30000)
                expect(frame.locator('.practice-tab')).to_have_count(7)
                expect(frame.locator('.practice-tab').nth(6)).to_have_attribute('aria-pressed','true')
                frame.locator('.practice-tab').first.click()
                expect(frame.locator('.practice-tab').first).to_have_attribute('aria-pressed','true')
                frame.locator('a.shortcut[href="#vocabulary"]').click()
                expect(frame.locator('#flash-count')).to_have_text('Card 1 of 27')
                frame.locator('#flip').click()
                frame.locator('#got-it').click()
                expect(frame.locator('#mastery-summary')).to_contain_text('1 of 27 required terms marked Got it')
                frame.locator('#vocab-set').select_option('all')
                expect(frame.locator('#flash-count')).to_contain_text('of 34')
                page.reload()
                frame=page.frame_locator('iframe').first
                expect(frame.locator('#mastery-summary')).to_contain_text('1 of 27 required terms marked Got it',timeout=30000)
                frame.locator('#workout-go').click()
                expect(frame.locator('#workout-counter')).to_have_text('Question 1 of 8')
                frame.locator('.workout-choice').first.click()
                expect(frame.locator('#workout-next')).to_be_enabled()
                frame.locator('#workout-next').click()
                expect(frame.locator('#workout-counter')).to_have_text('Question 2 of 8')
                frame.locator('#workout-stop').click()
                expect(frame.locator('#workout-score')).to_contain_text('of 1 answered correctly')
                expect(frame.locator('#challenge-button')).to_have_attribute('href','https://fci-science-bowl-challenge.streamlit.app/')
                assert not blocked, f'Unexpected browser dependency on GitHub: {blocked}'
                browser.close()
                print('Passed actual Streamlit rendering, deep links, navigation, flashcards, persisted mastery, and science workout without GitHub browser access.')
        finally:
            server.terminate()
            try:
                server.wait(timeout=10)
            except subprocess.TimeoutExpired:
                server.kill()
                server.wait()
            log.seek(0)
            print(log.read()[-5000:])


if __name__=='__main__':
    main()
