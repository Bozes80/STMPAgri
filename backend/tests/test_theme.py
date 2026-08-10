"""Tests pour la Personnalisation visuelle (couleurs + typographies) via site_settings.theme."""
import os
import pytest
import requests

BASE_URL = os.environ.get('REACT_APP_BACKEND_URL').rstrip('/')
API = f"{BASE_URL}/api"

ADMIN_EMAIL = "admin@stmpagri.ci"
ADMIN_PASSWORD = "StmpAgri2025!"


@pytest.fixture(scope="module")
def s():
    return requests.Session()


@pytest.fixture(scope="module")
def auth_headers(s):
    r = s.post(f"{API}/auth/login", json={"email": ADMIN_EMAIL, "password": ADMIN_PASSWORD})
    return {"Authorization": f"Bearer {r.json()['access_token']}"}


DEFAULT_THEME = {
    "primary_color": "#0E7A3A", "secondary_color": "#F2D400", "background_color": "#F7F8F5",
    "font_menu": "Manrope", "font_headings": "Outfit", "font_body": "Manrope",
}


class TestThemePublic:
    def test_default_theme_shape(self, s):
        r = s.get(f"{API}/site-settings")
        assert r.status_code == 200
        t = r.json().get("theme")
        assert t is not None
        for k in DEFAULT_THEME.keys():
            assert k in t


class TestThemeCRUD:
    def test_patch_all_colors(self, s, auth_headers):
        try:
            r = s.patch(f"{API}/admin/site-settings", headers=auth_headers, json={
                "theme": {"primary_color": "#123456", "secondary_color": "#abcdef", "background_color": "#fefefe"}
            })
            assert r.status_code == 200
            t = r.json()["theme"]
            assert t["primary_color"] == "#123456"
            assert t["secondary_color"] == "#abcdef"
            assert t["background_color"] == "#fefefe"
            # Public reflects
            pub = s.get(f"{API}/site-settings").json()["theme"]
            assert pub["primary_color"] == "#123456"
        finally:
            s.patch(f"{API}/admin/site-settings", headers=auth_headers, json={"theme": DEFAULT_THEME})

    def test_patch_all_fonts_from_whitelist(self, s, auth_headers):
        try:
            for font in ("Outfit", "Manrope", "Inter", "Playfair Display", "Space Grotesk", "DM Sans", "Fraunces"):
                r = s.patch(f"{API}/admin/site-settings", headers=auth_headers,
                            json={"theme": {"font_headings": font}})
                assert r.status_code == 200, f"font {font}: {r.text}"
                assert r.json()["theme"]["font_headings"] == font
        finally:
            s.patch(f"{API}/admin/site-settings", headers=auth_headers, json={"theme": DEFAULT_THEME})

    def test_rejects_font_not_in_whitelist(self, s, auth_headers):
        r = s.patch(f"{API}/admin/site-settings", headers=auth_headers,
                    json={"theme": {"font_headings": "Comic Sans MS"}})
        assert r.status_code == 400
        assert "police" in r.json()["detail"].lower()

    def test_rejects_invalid_color(self, s, auth_headers):
        r = s.patch(f"{API}/admin/site-settings", headers=auth_headers,
                    json={"theme": {"primary_color": "not-a-color"}})
        assert r.status_code == 400

    def test_theme_isolated_from_header_footer(self, s, auth_headers):
        original = s.get(f"{API}/site-settings").json()
        try:
            s.patch(f"{API}/admin/site-settings", headers=auth_headers,
                    json={"theme": {"primary_color": "#987654"}})
            after = s.get(f"{API}/site-settings").json()
            assert after["theme"]["primary_color"] == "#987654"
            assert after["header"] == original["header"]
            assert after["footer"] == original["footer"]
        finally:
            s.patch(f"{API}/admin/site-settings", headers=auth_headers, json={"theme": DEFAULT_THEME})

    def test_empty_font_falls_back_to_default(self, s, auth_headers):
        try:
            r = s.patch(f"{API}/admin/site-settings", headers=auth_headers,
                        json={"theme": {"font_menu": ""}})
            assert r.status_code == 200
            assert r.json()["theme"]["font_menu"] == DEFAULT_THEME["font_menu"]
        finally:
            s.patch(f"{API}/admin/site-settings", headers=auth_headers, json={"theme": DEFAULT_THEME})
