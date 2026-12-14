"""FCI Science Bowl Study Hub: Streamlit host for the existing full HTML site."""
import streamlit as st
from study_host import read_study_hub

st.set_page_config(page_title='FCI Science Bowl Study Hub', page_icon='🔬', layout='wide', initial_sidebar_state='collapsed')

# The existing HTML controls its own typography, responsive layout and navigation.
st.html("""<style>
[data-testid="stMainBlockContainer"] {padding:0 !important;max-width:none !important;}
[data-testid="stHeader"] {display:none;}
[data-testid="stDecoration"] {display:none;}
[data-testid="stVerticalBlock"] {gap:0 !important;}
</style>""")
raw = st.query_params.get('practice','')
practice = int(raw) if raw in ('1','2','3','4','5','6','7') else None
try:
    page = read_study_hub(practice=practice)
except (OSError, ValueError):
    st.error('The Study Hub could not load its published materials. Please refresh or let Mr. Teal know.')
else:
    st.iframe(page, width='stretch', height='content')
