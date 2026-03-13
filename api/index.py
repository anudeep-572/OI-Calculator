import sys
import os

# Add the project root to sys.path
# This allows us to import the 'backend' package
sys.path.append(os.path.dirname(os.path.dirname(__file__)))

# Now we can import the app from the backend
from backend.src.main import app

# Vercel needs the app instance exposed as 'app' or 'index'
# but 'app' is the standard for Flask in Vercel
app = app
