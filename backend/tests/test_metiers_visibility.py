"""Tests : administration « Nos métiers », masquer/afficher (CrudManager), menus (visibilité, colonnes, pages auto)."""
import os
import uuid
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
def auth(s):
    r = s.post(f"{API}/auth/login", json={"email": ADMIN_EMAIL, "password": ADMIN_PASSWORD})
    return {"Authorization": f"Bearer {r.json()['access_token']}"}


def _public_keys(s):
    return [m["key"] for m in s.get(f"{API}/metiers").json()["items"]]


class TestMetiers:
    def test_public_shape(self, s):
        d = s.get(f"{API}/metiers").json()
        assert {"eyebrow", "title", "subtitle", "font_headings", "font_body", "font_weights"} <= set(d["settings"])
        assert isinstance(d["items"], list)

    def test_admin_requires_auth(self, s):
        # requêtes sans session : la session partagée porte le cookie de connexion
        assert requests.get(f"{API}/admin/metiers").status_code == 401
        assert requests.post(f"{API}/admin/metiers", json={"title": "x"}).status_code == 401
        assert requests.patch(f"{API}/admin/metiers-settings", json={"title": "x"}).status_code == 401

    def test_crud_hide_and_duplicate_key(self, s, auth):
        title = f"TEST Métier {uuid.uuid4().hex[:6]}"
        r = s.post(f"{API}/admin/metiers", headers=auth, json={
            "title": title, "text": "court", "features": ["a", "b"], "related_category": "none"})
        assert r.status_code == 200, r.text
        m = r.json()
        try:
            assert m["key"].startswith("test-metier-") and m["related_category"] == "" and m["is_active"] is True
            assert m["key"] in _public_keys(s)
            assert s.get(f"{API}/metiers/{m['key']}").status_code == 200
            # clé déjà prise → 409
            assert s.post(f"{API}/admin/metiers", headers=auth, json={"title": title}).status_code == 409
            # modification : la clé est conservée, le masquage aussi
            r = s.patch(f"{API}/admin/metiers/{m['id']}/visibility", headers=auth, json={"is_active": False})
            assert r.status_code == 200 and r.json()["is_active"] is False
            r = s.put(f"{API}/admin/metiers/{m['id']}", headers=auth,
                      json={"title": title + " bis", "key": m["key"], "tagline": "t"})
            assert r.status_code == 200 and r.json()["key"] == m["key"] and r.json()["is_active"] is False
            assert m["key"] not in _public_keys(s)
            assert s.get(f"{API}/metiers/{m['key']}").status_code == 404
            assert any(x["id"] == m["id"] for x in s.get(f"{API}/admin/metiers", headers=auth).json())
        finally:
            assert s.delete(f"{API}/admin/metiers/{m['id']}", headers=auth).status_code == 200
        assert m["key"] not in _public_keys(s)

    def test_settings_update_validation_and_restore(self, s, auth):
        before = s.get(f"{API}/metiers").json()["settings"]
        try:
            r = s.patch(f"{API}/admin/metiers-settings", headers=auth,
                        json={"title": "TEST titre", "font_headings": "Lobster"})
            assert r.status_code == 200
            st = s.get(f"{API}/metiers").json()["settings"]
            assert st["title"] == "TEST titre" and st["font_headings"] == "Lobster"
            assert st["font_weights"].get("Lobster") == "400"
            assert st["subtitle"] == before["subtitle"]
            r = s.patch(f"{API}/admin/metiers-settings", headers=auth, json={"font_body": "Comic Sans MS"})
            assert r.status_code == 400
        finally:
            s.patch(f"{API}/admin/metiers-settings", headers=auth,
                    json={k: before[k] for k in ("eyebrow", "title", "subtitle", "font_headings", "font_body")})
        assert s.get(f"{API}/metiers").json()["settings"]["title"] == before["title"]


class TestVisibilityToggle:
    @pytest.mark.parametrize("coll", ["products", "categories", "partners", "realisations"])
    def test_admin_list_and_auth(self, s, auth, coll):
        assert requests.get(f"{API}/admin/{coll}").status_code == 401
        r = s.get(f"{API}/admin/{coll}", headers=auth)
        assert r.status_code == 200 and all("is_active" in x for x in r.json())

    def test_partner_hide_show(self, s, auth):
        p = s.post(f"{API}/admin/partners", headers=auth, json={"name": f"TEST {uuid.uuid4().hex[:6]}"}).json()
        try:
            url = f"{API}/admin/partners/{p['id']}/visibility"
            assert requests.patch(url, json={"is_active": False}).status_code == 401
            assert s.patch(url, headers=auth, json={"is_active": "non"}).status_code == 400
            assert s.patch(url, headers=auth, json={"is_active": False}).status_code == 200
            assert all(x["id"] != p["id"] for x in s.get(f"{API}/partners").json())
            # une modification ne ré-affiche pas l'élément
            s.put(f"{API}/admin/partners/{p['id']}", headers=auth, json={"name": p["name"], "type": "x"})
            assert all(x["id"] != p["id"] for x in s.get(f"{API}/partners").json())
            assert s.patch(url, headers=auth, json={"is_active": True}).status_code == 200
            assert any(x["id"] == p["id"] for x in s.get(f"{API}/partners").json())
        finally:
            s.delete(f"{API}/admin/partners/{p['id']}", headers=auth)

    def test_unknown_item_404(self, s, auth):
        r = s.patch(f"{API}/admin/products/does-not-exist/visibility", headers=auth, json={"is_active": False})
        assert r.status_code == 404


class TestPageInMenus:
    def test_published_page_joins_menus_then_leaves_on_delete(self, s, auth):
        r = s.post(f"{API}/admin/pages", headers=auth, json={"title": f"TEST Page {uuid.uuid4().hex[:6]}", "status": "draft"})
        page = r.json()
        url = f"/p/{page['slug']}"
        admin_urls = lambda loc: [i["url"] for i in s.get(f"{API}/admin/menus/{loc}", headers=auth).json()["items"]]
        public_items = lambda loc: [i for i in s.get(f"{API}/menus/{loc}").json()["items"] if i["url"] == url]
        try:
            assert url not in admin_urls("main") and url not in admin_urls("footer")
            s.post(f"{API}/admin/pages/{page['id']}/status", headers=auth, params={"status": "published"})
            assert len(public_items("main")) == 1
            footer = public_items("footer")
            assert len(footer) == 1 and footer[0]["column"] in (1, 2)
            # dépubliée : conservée côté admin, masquée côté public
            s.post(f"{API}/admin/pages/{page['id']}/status", headers=auth, params={"status": "draft"})
            assert url in admin_urls("main") and public_items("main") == [] and public_items("footer") == []
            # republiée : pas de doublon
            s.post(f"{API}/admin/pages/{page['id']}/status", headers=auth, params={"status": "published"})
            assert admin_urls("main").count(url) == 1 and admin_urls("footer").count(url) == 1
        finally:
            s.delete(f"{API}/admin/pages/{page['id']}", headers=auth)
        assert url not in admin_urls("main") and url not in admin_urls("footer")
