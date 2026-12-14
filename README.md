# FCI Science Bowl Study Hub

One public, student-only repository for both hosting options. The canonical interactive site remains `index.html`; published student guides remain `practice-guides.js`. Do not duplicate the Study Hub or add student logins, ranked quiz questions, private coach materials or credentials to this repository.

## School-accessible Streamlit deployment

GitHub Pages is blocked on FCI student devices. Deploy the same repository on Streamlit Community Cloud:

- Repository: `TealMichael/fci-science-bowl-study-hub`
- Branch: `main`
- Entrypoint: `streamlit_app.py`
- Deployed subdomain: `fci-science-bowl-study` — https://fci-science-bowl-study.streamlit.app/ (coach confirmed school-device access)
- Python: 3.12
- Visibility: public; no student login or app secrets required.

The host uses the same Streamlit version as the Challenge app. `study_host.py` reads the checked-out HTML and public guide JSON on each app run, validates allowed student fields and dates, and safely embeds the due guide data into the HTML before sending it to the browser. It does not fetch GitHub or GitHub Pages from students' browsers, embed a remote GitHub page, or read private master files. The complete original site, including the expanded workout, diagrams, vocabulary mastery and review activities, remains the source of truth. Internal anchors work inside the embed; external resources and Challenge open separately. Deep links use `?practice=1` through `?practice=7` (legacy practice hash links are also supported).

## Automatic content updates — unchanged

The private Challenge repository's existing `publish-study-guides.yml` workflow reads approved master plans and publishes only student-safe, due guides to this public repository using the existing GitHub Actions secret. Its date calculation is America/Indiana/Indianapolis. Future guides must never enter this public repository or its commit history before their release date. Streamlit Community Cloud mirrors changes from this same main branch. No extra publication step, token, secret, separate copy of the content or manual app redeploy is intended for normal planning. A newly opened or refreshed Streamlit session reads the newest synced files; a session already displaying old HTML may need a refresh.

## Cutover checklist

1. Done: app deployed to https://fci-science-bowl-study.streamlit.app/; coach confirmed access from school device.
2. On a school-managed student device, test the new URL, flashcards, mastery after refresh, science workout, practice tabs/date locks, navigation, and Challenge link.
3. Confirm that the first due guide is published by the private workflow and appears on a fresh Streamlit page. Never publish future content to rehearse.
4. After the new host works, change the Challenge app Study Hub URL, private Coach Dashboard Quick Links/presentation resource mapping, student welcome handout/QR code, and handoff document. Do not delete the existing GitHub Pages fallback until the cutover is verified. Do not modify live quiz or enrollment records.
5. Browser-only study history is origin-specific. Old GitHub Pages vocabulary/workout progress cannot automatically follow students to a new domain. New marks and workout progress remain on the new Streamlit browser origin, where permitted by the school's browser settings.

## Verification

The workflow runs vocabulary tests, host validation, and an actual Streamlit browser rehearsal with GitHub URLs blocked. A school-device smoke test is still required because the automated browser cannot reproduce district filtering.

Official IASP files are linked rather than copied. No student information is stored by the Study Hub application; browser-only study history is not used for rankings.
