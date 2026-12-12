"""Stateless Vercel entrypoint. Never persists one visitor's projects for another."""
import os
import sys
from pathlib import Path
from urllib.parse import urlsplit

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
os.environ.setdefault('STUDIO_DB', '/tmp/mocof-portfolio-catalog.sqlite3')
from server import Handler, initialize

initialize()


class handler(Handler):
    def do_GET(self):
        path = urlsplit(self.path).path
        if path == '/api/health':
            return self.respond({'status': 'ok', 'edition': 'public', 'enquiries': 'webhook' if os.environ.get('LEAD_WEBHOOK_URL') else 'whatsapp-only', 'project_storage': 'visitor_browser'})
        if path == '/api/projects':
            return self.respond({'error': 'Projects are saved in your browser.'}, 400)
        if path != '/api/catalog':
            return self.respond({'error': 'Unknown API endpoint'}, 404)
        return super().do_GET()

    def do_POST(self):
        path = urlsplit(self.path).path
        if path == '/api/ai/edit':
            return self.respond({'error': 'AI layout suggestions are not enabled on this website.'}, 403)
        if path == '/api/enquiry':
            return super().do_POST()
        if path != '/api/quote':
            return self.respond({'error': 'This feature is not available on the website. Projects are saved in your browser.'}, 400)
        return super().do_POST()
