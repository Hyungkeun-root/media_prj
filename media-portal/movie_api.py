import urllib.parse

import movie_bridge_api
import movie_direct_api


def _movie_mode(parsed_url):
    query = urllib.parse.parse_qs(parsed_url.query)
    mode = query.get("mode", ["direct"])[0].lower()
    return "bridge" if mode == "bridge" else "direct"


def _backend(parsed_url):
    return movie_bridge_api if _movie_mode(parsed_url) == "bridge" else movie_direct_api


def resolve_tvwiki_base_url(force_refresh=False):
    movie_direct_api.resolve_tvwiki_base_url(force_refresh=force_refresh)
    return movie_bridge_api.resolve_tvwiki_base_url(force_refresh=force_refresh)


def get_tvwiki_base():
    return movie_bridge_api.get_tvwiki_base()


def handle_movie_api(handler, parsed_url):
    return _backend(parsed_url).handle_movie_api(handler, parsed_url)
