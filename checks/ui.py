"""Run against a fresh local deployment after npm run seed and npm run serve."""
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

with sync_playwright() as p:
    browser = p.chromium.launch()
    page = browser.new_page(viewport={"width": 1020, "height": 750})
    page.add_init_script(path=Path(__file__).with_name("provider.js"))
    page.goto("http://localhost:3000")
    expect(page.get_by_text("Всего голосов: 2")).to_be_visible()
    page.get_by_text("Подключить MetaMask").click()
    expect(page.locator(".wallet")).to_contain_text("0x")
    page.get_by_text("Выбрать дату →").click()
    page.locator(".row").nth(1).click()
    page.evaluate("window.rejectVote=true")
    page.get_by_text("Проголосовать →").click()
    expect(page.locator("aside[role=alert]")).to_contain_text("отклонён")
    page.evaluate("window.rejectVote=false")
    page.get_by_text("Проголосовать →").click()
    expect(page.get_by_role("status")).to_contain_text("Голос принят")
    expect(page.locator(".row").nth(1)).to_be_disabled()
    page.get_by_text("Результаты →").click()
    expect(page.get_by_text("Всего голосов: 3")).to_be_visible()
    expect(page.locator(".row").nth(1)).to_contain_text("67%")
    page.set_viewport_size({"width": 375, "height": 812})
    assert page.evaluate("document.body.scrollWidth") == 375
    browser.close()
