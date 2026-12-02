from pathlib import Path
from playwright.sync_api import sync_playwright

OUTPUT = Path("docs/screenshots")
OUTPUT.mkdir(parents=True, exist_ok=True)
BASE = "http://127.0.0.1:5000"

with sync_playwright() as p:
    browser = p.chromium.launch()
    page = browser.new_page(viewport={"width": 1440, "height": 1000}, device_scale_factor=1)
    page.goto(f"{BASE}/login", wait_until="networkidle", timeout=120000)
    page.screenshot(path=str(OUTPUT / "01-verifai-login.png"), full_page=True)

    page.get_by_role("link", name="Create an account").click()
    page.locator("#name").fill("Demo Researcher")
    page.locator("#email").fill("researcher@example.test")
    page.locator("#password").fill("ResearchDemo123")
    page.locator("form.auth-form button[type=submit]").click()
    page.wait_for_url(BASE + "/", timeout=30000)
    page.wait_for_load_state("networkidle")
    page.screenshot(path=str(OUTPUT / "02-verifai-source-search.png"), full_page=True)

    page.locator("#searchInput").fill("health")
    page.locator("#searchBtn").click()
    page.wait_for_timeout(1200)
    page.screenshot(path=str(OUTPUT / "03-verifai-search-results.png"), full_page=True)
    browser.close()

print("Captured login, authenticated source search, and result views.")
