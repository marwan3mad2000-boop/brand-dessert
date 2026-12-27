import os
from playwright.sync_api import sync_playwright

BASE = "http://localhost:4173"
OUT = "/workspace/brand-dessert/screenshots"
os.makedirs(OUT, exist_ok=True)
for f in os.listdir(OUT):
    os.remove(os.path.join(OUT, f))

def shot(page, name, full=False):
    page.screenshot(path=os.path.join(OUT, name + ".png"), full_page=full)
    print("shot", name)

with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox", "--force-device-scale-factor=1"])
    errs = []

    # ---------------- DESKTOP 1440 ----------------
    ctx = b.new_context(viewport={"width": 1440, "height": 900}, device_scale_factor=1)
    page = ctx.new_page()
    page.on("console", lambda m: errs.append(f"{m.type}: {m.text}") if m.type == "error" else None)
    page.on("pageerror", lambda e: errs.append("pageerror: " + str(e)))
    page.goto(BASE, wait_until="networkidle")
    page.evaluate("document.fonts.ready")
    page.wait_for_timeout(1000)
    shot(page, "01-hero-desktop")

    h = page.evaluate("document.querySelector('.hero').offsetHeight - innerHeight")
    page.evaluate(f"scrollTo(0,{h}*0.45)"); page.wait_for_timeout(650); shot(page, "02-hero-mid-scroll")
    page.evaluate(f"scrollTo(0,{h})"); page.wait_for_timeout(750); shot(page, "03-hero-headline-landed")

    for sel, name in [("#flavours", "04-flavours"), ("#menu", "05-menu"), ("#story", "06-story")]:
        page.evaluate("s=>document.querySelector(s).scrollIntoView({block:'start'})", sel)
        page.wait_for_timeout(850); shot(page, name)

    # flavour interaction
    page.evaluate("document.querySelector('#flavours').scrollIntoView({block:'start'})")
    page.wait_for_timeout(300)
    page.eval_on_selector("[data-flav='konafa']", "el=>el.click()")
    page.wait_for_timeout(700)
    shot(page, "07-flavours-switched")

    # cart + checkout
    page.evaluate("document.querySelector('#menu').scrollIntoView({block:'start'})")
    page.wait_for_timeout(400)
    for slug in ["cup-pistachio", "cup-konafa", "konafa-cream"]:
        page.eval_on_selector(f"[data-add='{slug}']", "el=>el.click()")
    page.wait_for_timeout(300)
    page.click("#cartOpen"); page.wait_for_timeout(750)
    shot(page, "08-cart-desktop")
    page.fill("input[name=name]", "مروان")
    page.fill("input[name=phone]", "01015776031")
    page.fill("input[name=area]", "٦ أكتوبر، الحصري")
    page.fill("input[name=address]", "شارع محمد عيد، عمارة 12، الدور التالت")
    page.click("#submitBtn"); page.wait_for_timeout(1500)
    shot(page, "09-order-confirmed")
    print("order code:", page.inner_text("#orderCode"))
    page.click("#done [data-close-cart]"); page.wait_for_timeout(600)

    # ---------------- MOBILE 390 ----------------
    m = b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, is_mobile=True, has_touch=True,
                      user_agent="Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1")
    mp = m.new_page()
    mp.on("pageerror", lambda e: errs.append("mobile pageerror: " + str(e)))
    mp.goto(BASE, wait_until="networkidle")
    mp.evaluate("document.fonts.ready")
    mp.wait_for_timeout(900)
    shot(mp, "10-mobile-hero")
    mh = mp.evaluate("document.querySelector('.hero').offsetHeight - innerHeight")
    mp.evaluate(f"scrollTo(0,{mh})"); mp.wait_for_timeout(750); shot(mp, "11-mobile-hero-headline")
    mp.evaluate("document.querySelector('#flavours').scrollIntoView({block:'start'})"); mp.wait_for_timeout(700)
    shot(mp, "12-mobile-flavours")
    mp.evaluate("document.querySelector('#menu').scrollIntoView({block:'start'})"); mp.wait_for_timeout(700)
    shot(mp, "13-mobile-menu")
    mp.evaluate("document.querySelector('[data-add=\\'cup-pistachio\\']').click()")
    mp.wait_for_timeout(250)
    mp.click("#cartOpen"); mp.wait_for_timeout(800)
    shot(mp, "14-mobile-cart")

    for label, pg in (("desktop", page), ("mobile", mp)):
        w = pg.evaluate("({sw:document.documentElement.scrollWidth, cw:document.documentElement.clientWidth})")
        print(f"{label} overflow: {'YES' if w['sw'] > w['cw'] + 1 else 'no'} ({w['sw']}/{w['cw']})")
    print("CONSOLE ERRORS:", errs if errs else "none")
    b.close()
