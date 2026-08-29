"""Backend tests for Find-Your-Millet feature.

Coverage:
- Analytics events endpoint (POST /api/analytics/events) — used by finder & passport pages
- Products listing (GET /api/products) — the finder scoring engine loads all products from this endpoint
"""
import os
import pytest
import requests

BASE_URL = os.environ.get("REACT_APP_BACKEND_URL", "https://shath-organics.preview.emergentagent.com").rstrip("/")


@pytest.fixture(scope="module")
def api():
    s = requests.Session()
    s.headers.update({"Content-Type": "application/json"})
    return s


# ---------- Analytics ----------
class TestAnalyticsEvents:
    def test_basic_event(self, api):
        r = api.post(f"{BASE_URL}/api/analytics/events", json={"event": "finder_started", "source": "test"})
        assert r.status_code == 200
        assert r.json().get("ok") is True

    def test_finder_completed_event(self, api):
        r = api.post(f"{BASE_URL}/api/analytics/events", json={
            "event": "finder_completed",
            "answer_hash": "dosa.quick.first_time.mild.",
        })
        assert r.status_code == 200
        assert r.json().get("ok") is True

    def test_empty_payload(self, api):
        r = api.post(f"{BASE_URL}/api/analytics/events", json={})
        assert r.status_code == 200

    def test_arbitrary_payload_fields(self, api):
        r = api.post(f"{BASE_URL}/api/analytics/events", json={
            "event": "finder_result_viewed",
            "answer_hash": "roti.medium.family.earthy.",
            "result_skus": ["p1", "p2", "p3"],
            "meta": {"a": 1, "b": [1, 2]},
        })
        assert r.status_code == 200


# ---------- Products (source for finder scoring) ----------
class TestProductsForFinder:
    def test_products_returns_data(self, api):
        r = api.get(f"{BASE_URL}/api/products", params={"per_page": 200})
        assert r.status_code == 200
        data = r.json()
        assert "products" in data
        assert isinstance(data["products"], list)
        assert len(data["products"]) > 50, f"Only {len(data['products'])} products — finder needs full catalogue"

    def test_products_have_grain_matches(self, api):
        """Finder needs products whose names match GRAIN regexes."""
        r = api.get(f"{BASE_URL}/api/products", params={"per_page": 200})
        products = r.json().get("products", [])
        import re
        patterns = {
            "foxtail": re.compile(r"foxtail", re.I),
            "little": re.compile(r"little millet", re.I),
            "kodo": re.compile(r"kodo", re.I),
            "barnyard": re.compile(r"barnyard", re.I),
            "jowar": re.compile(r"jowar", re.I),
            "ragi": re.compile(r"ragi|finger millet", re.I),
        }
        missing = []
        for slug, pat in patterns.items():
            if not any(pat.search(p.get("name", "")) for p in products):
                missing.append(slug)
        assert not missing, f"No products matching grains: {missing}"

    def test_products_have_sizes_and_price(self, api):
        r = api.get(f"{BASE_URL}/api/products", params={"per_page": 200})
        products = r.json().get("products", [])
        millet_prods = [p for p in products if "foxtail" in p.get("name", "").lower()]
        assert millet_prods, "no foxtail products"
        p = millet_prods[0]
        assert "sizes" in p and len(p["sizes"]) > 0
        assert "size" in p["sizes"][0]
        assert p.get("base_price", 0) > 0

    def test_no_mongo_id_leak(self, api):
        r = api.get(f"{BASE_URL}/api/products", params={"per_page": 5})
        products = r.json().get("products", [])
        for p in products:
            assert "_id" not in p, "MongoDB _id leaked in product response"


# ---------- Collections / regression ----------
class TestCollectionsRegression:
    def test_millets_collection_loads(self, api):
        r = api.get(f"{BASE_URL}/api/products", params={"category": "millets", "per_page": 50})
        assert r.status_code == 200
        assert isinstance(r.json().get("products", []), list)
