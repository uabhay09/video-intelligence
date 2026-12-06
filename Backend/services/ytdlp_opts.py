import base64
import logging
import os
import tempfile

from config import settings

log = logging.getLogger(__name__)

_cookie_path = None


def get_cookie_file():
    # Returns the path of a cookies file, or None if no cookies are configured.
    global _cookie_path
    if _cookie_path and os.path.exists(_cookie_path):
        return _cookie_path
    if not settings.youtube_cookies_b64:
        return None
    try:
        data = base64.b64decode(settings.youtube_cookies_b64)
        path = os.path.join(tempfile.gettempdir(), 'yt_cookies.txt')
        with open(path, 'wb') as f:
            f.write(data)
        _cookie_path = path
        log.info('YouTube cookies file written')
        return path
    except Exception as e:
        log.warning('Could not decode YOUTUBE_COOKIES_B64: %s', e)
        return None


def ytdlp_extra_opts() -> dict:
    # Extra yt-dlp options: use Node for YouTube's JS challenges, plus cookies if we have them.
    opts = {'js_runtimes': {'node': {}}}
    cookie_file = get_cookie_file()
    if cookie_file:
        opts['cookiefile'] = cookie_file
    return opts