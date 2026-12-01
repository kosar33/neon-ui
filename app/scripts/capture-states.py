"""Снимает ВСЕ экраны и промежуточные состояния кликами (CDP через uipilot).
Запуск: python3 scripts/capture-states.py [desktop|mobile|all]
Каждый сценарий: goto url -> действия -> full-page скрин shots/st-<name>.png.
Печатает консоль страницы (ошибки видны)."""
import importlib.util
import json
import re
import subprocess
import sys
import tempfile
import time
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SHOTS = ROOT.parent / "shots"
URL = "file://" + str(ROOT / "dist" / "index.html")

spec = importlib.util.spec_from_file_location("uipilot", "/home/ufiui/Projects/autocodegraph/tools/uipilot.py")
u = importlib.util.module_from_spec(spec)
spec.loader.exec_module(u)


def click_text(b, text):
    js = "(()=>{const x=[...document.querySelectorAll('button')].find(e=>e.textContent.includes(%s)&&!e.disabled);if(!x)return false;x.click();return true;})()" % json.dumps(text)
    return b.evaluate(js)


def click_summary(b, text):
    js = "(()=>{const x=[...document.querySelectorAll('summary')].find(e=>e.textContent.includes(%s));if(!x)return false;x.click();return true;})()" % json.dumps(text)
    return b.evaluate(js)


def click_sel(b, css):
    return b.evaluate("(()=>{const x=document.querySelector(%s);if(!x)return false;x.click();return true;})()" % json.dumps(css))


def bump(b, title, idx, times, direction="увеличить"):
    js = ("(()=>{const s=[...document.querySelectorAll('span[title]')].filter(e=>e.title===%s&&e.className.includes('inline-flex'))[%d];"
          "if(!s)return -1;const btn=s.querySelector('[aria-label=%s]');if(!btn)return -2;"
          "for(let i=0;i<%d;i++){if(!btn.disabled)btn.click();}return parseInt(s.querySelector('span').textContent);})()"
          % (json.dumps(title), idx, json.dumps(direction), times))
    return b.evaluate(js)


def set_range(b, idx, val):
    js = ("(()=>{const e=document.querySelectorAll('input[type=range]')[%d];if(!e)return false;"
          "const s=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set;s.call(e,%s);"
          "e.dispatchEvent(new Event('input',{bubbles:true}));return e.value;})()" % (idx, json.dumps(str(val))))
    return b.evaluate(js)


def shot(b, name):
    p = SHOTS / ("st-%s.png" % name)
    b.screenshot(p, full=True)
    print("  shot", p.name)


import glob
CH = (glob.glob("/home/ufiui/.cache/ms-playwright/chromium-*/chrome-linux64/chrome") or [u.find_browser()])[0]


class CB:
    """Минимальный CDP-клиент поверх uipilot.WebSocket. Запускает headless-shell
    с флагами, которые дают НЕпустой кадр (как chrome --screenshot): высокое окно
    при старте, без swiftshader и без Emulation.setDeviceMetricsOverride."""

    def __init__(self, width, height):
        self._tmp = tempfile.TemporaryDirectory(prefix="cb-")
        self._p = subprocess.Popen(
            [CH, "--headless=new", "--remote-debugging-port=0",
             f"--user-data-dir={self._tmp.name}", f"--window-size={width},{height}",
             "--hide-scrollbars", "--no-sandbox", "--disable-gpu",
             "--disable-dev-shm-usage", "--no-zygote", "--force-device-scale-factor=1",
             "about:blank"],
            stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True)
        self._ws = u.WebSocket(self._read_endpoint())
        self._id = 0
        self.session = None
        self.console = []
        self.errors = []
        tid = self.call("Target.createTarget", {"url": "about:blank"})["targetId"]
        self.session = self.call("Target.attachToTarget", {"targetId": tid, "flatten": True})["sessionId"]
        self.call("Page.enable")
        self.call("Runtime.enable")

    def _read_endpoint(self):
        for _ in range(200):
            line = self._p.stderr.readline()
            if not line:
                time.sleep(0.05)
                continue
            m = re.search(r"DevTools listening on (ws://\S+)", line)
            if m:
                return m.group(1)
        raise RuntimeError("no DevTools endpoint")

    def call(self, method, params=None):
        self._id += 1
        mid = self._id
        msg = {"id": mid, "method": method, "params": params or {}}
        if self.session:
            msg["sessionId"] = self.session
        self._ws.send(json.dumps(msg))
        while True:
            r = json.loads(self._ws.recv())
            if r.get("method") == "Runtime.consoleAPICalled":
                self.console.append(" ".join(str(a.get("value", a.get("description", ""))) for a in r["params"].get("args", [])))
            if r.get("method") == "Runtime.exceptionThrown":
                self.errors.append(json.dumps(r["params"])[:300])
            if r.get("id") == mid:
                if "error" in r:
                    raise RuntimeError(r["error"])
                return r.get("result", {})

    def evaluate(self, expr):
        r = self.call("Runtime.evaluate", {"expression": expr, "returnByValue": True})
        return r.get("result", {}).get("value")

    def goto(self, url, wait_ms=900):
        self.call("Page.navigate", {"url": url})
        self.settle(wait_ms)

    def settle(self, ms):
        time.sleep(ms / 1000.0)

    def screenshot(self, path, full=False):
        args = {"format": "png"}
        if full:
            args["captureBeyondViewport"] = True
        data = self.call("Page.captureScreenshot", args)["data"]
        import base64
        Path(path).parent.mkdir(parents=True, exist_ok=True)
        Path(path).write_bytes(base64.b64decode(data))
        return Path(path)

    def close(self):
        try:
            self._ws.close()
        except Exception:
            pass
        self._p.terminate()
        self._tmp.cleanup()


def report(b):
    for e in b.errors:
        print("  PAGE-ERROR:", e)
    return 0


def run(name, width, url, fn):
    b = CB(width, 900)
    try:
        b.goto(url, 900)
        fn(b)
        b.settle(350)
        p = SHOTS / ("st-%s.png" % name)
        b.screenshot(p, full=True)
        print("  shot", p.name)
    except BaseException as e:  # noqa: BLE001
        print("  FAIL", name, repr(e))
    finally:
        try:
            report(b)
        except BaseException:
            pass
        try:
            b.close()
        except BaseException:
            pass


K = URL + "?free=1#/kinetics/"
B = URL + "?free=1#/redox/"
T = URL + "?free=1#/trainer"

# ---------- сценарии ----------
def a1_locked(b): pass
def a1_attempt(b): click_text(b, "Проверить"); b.settle(600)
def a1_fading(b): a1_attempt(b); click_text(b, "Показать символы")
def a1_log(b): a1_fading(b); click_text(b, "Выпрямить в логарифм")
def a1_overflow(b): set_range(b, 0, 0); set_range(b, 1, 90); set_range(b, 2, 4); b.settle(400)
def a2_base(b): pass
def a2_derive(b):
    click_text(b, "Разбор формулы")
    for _ in range(3): click_text(b, "ещё глубже")
def a3_gate(b): pass
def a3_enzyme(b): click_text(b, "В миллиарды раз."); click_text(b, "Добавить фермент"); b.settle(400)
def a4_base(b): pass
def a4_broken(b): click_text(b, "Обрушится с"); click_text(b, "перевести кДж в Дж")
def a4_lg(b): click_text(b, "бонус: lg вместо ln")
def a4_cel(b): click_text(b, "подставить Цельсии")
def a5_base(b): pass
def a5_cat(b): click_text(b, "Без катализатора")
def b1_base(b): pass
def b1_solved(b):
    bump(b, "коэффициент", 0, 1); bump(b, "знаковое число электронов слева", 0, 2, "уменьшить")
    bump(b, "коэффициент", 3, 1); bump(b, "знаковое число электронов слева", 1, 2)
def b2_halves(b):
    # ox (builder1): 2I- -2e -> I2
    bump(b, "коэффициент", 0, 1); bump(b, "знаковое число электронов слева", 0, 2, "уменьшить")
    # red (builder2): Cr2O7 +14H+ +6e -> 2Cr3+ +7H2O
    bump(b, "коэффициент", 3, 1)
    bump(b, "слева", 3, 14); bump(b, "справа", 2, 7)
    bump(b, "знаковое число электронов слева", 1, 6)
def b2_glue_wrong(b): b2_halves(b)
def b2_glued(b): b2_halves(b); bump(b, "множитель первой полуреакции", 0, 2)
def b2_mol_wrong(b): b2_glued(b)
def b2_mol_solved(b):
    b2_glued(b)
    bump(b, "коэффициент", 4, 5); bump(b, "коэффициент", 6, 6)
    bump(b, "коэффициент", 7, 2); bump(b, "коэффициент", 9, 3); bump(b, "коэффициент", 10, 6)
def b3_base(b): pass
def b4_base(b): pass
def b4_break(b):
    # строка среды, начинающаяся с H⁺, и её активный «+» (H+ в щёлочи = поломка)
    return b.evaluate("(()=>{const rows=[...document.querySelectorAll('div')].filter(d=>d.className.includes('justify-between')&&/^H[+⁺]/.test(d.textContent.trim()));const r=rows[0];if(!r)return 'norow';const btn=r.querySelectorAll('[aria-label=\"увеличить\"]')[0];if(!btn)return 'nobtn';for(let i=0;i<4;i++){if(!btn.disabled)btn.click();}return 'clicked:'+!btn.disabled;})()")
def b4_quench(b): b4_break(b); click_text(b, "Погасить"); b.settle(400)
def b5_base(b): pass
def b6_base(b): pass
def b6_open(b):
    click_summary(b, "Шпаргалка"); click_summary(b, "границах метода")
def tr_catalog(b): pass
def tr_bugs(b): pass
def tr_bug_found(b):
    b.evaluate("(()=>{const x=[...document.querySelectorAll('button[title]')].find(e=>e.title.includes('Кликни')&&e.textContent.includes('6e'));if(x)x.click();return !!x;})()")
def click_paper(b):
    return b.evaluate("(()=>{const l=[...document.querySelectorAll('label')].find(e=>e.textContent.includes('Как на бумаге'));if(!l)return false;const i=l.querySelector('input');i.click();return true;})()")
def tr_paper_reveal(b):
    click_paper(b)
    click_text(b, "№ 2 ·")
    b2_halves(b); bump(b, "множитель первой полуреакции", 0, 2)
    click_text(b, "Проверить")

SCEN = [
    ("a1-locked", 1280, URL + "#/kinetics/A1", a1_locked),
    ("a1-attempt", 1280, K + "A1", a1_attempt),
    ("a1-fading", 1280, K + "A1", a1_fading),
    ("a1-log", 1280, K + "A1", a1_log),
    ("a1-overflow", 1280, K + "A1", a1_overflow),
    ("a2-base", 1280, K + "A2", a2_base),
    ("a2-derive", 1280, K + "A2", a2_derive),
    ("a3-gate", 1280, K + "A3", a3_gate),
    ("a3-enzyme", 1280, K + "A3", a3_enzyme),
    ("a4-base", 1280, K + "A4", a4_base),
    ("a4-broken", 1280, K + "A4", a4_broken),
    ("a4-lg", 1280, K + "A4", a4_lg),
    ("a4-cel", 1280, K + "A4", a4_cel),
    ("a5-base", 1280, K + "A5", a5_base),
    ("a5-cat", 1280, K + "A5", a5_cat),
    ("b1-base", 1280, B + "B1", b1_base),
    ("b1-solved", 1280, B + "B1", b1_solved),
    ("b2-glue-wrong", 1280, B + "B2", b2_glue_wrong),
    ("b2-glued", 1280, B + "B2", b2_glued),
    ("b2-mol-solved", 1280, B + "B2", b2_mol_solved),
    ("b3-base", 1280, B + "B3", b3_base),
    ("b4-base", 1280, B + "B4", b4_base),
    ("b4-break", 1280, B + "B4", b4_break),
    ("b4-quench", 1280, B + "B4", b4_quench),
    ("b5-base", 1280, B + "B5", b5_base),
    ("b6-open", 1280, B + "B6", b6_open),
    ("tr-catalog", 1280, T, tr_catalog),
    ("tr-bugs", 1280, T + "/bugs", tr_bugs),
    ("tr-bug-found", 1280, T + "/bugs", tr_bug_found),
    ("tr-paper-reveal", 1280, T, tr_paper_reveal),
    ("m-a2-derive", 390, K + "A2", a2_derive),
    ("m-a1-attempt", 390, K + "A1", a1_attempt),
    ("m-b4-quench", 390, B + "B4", b4_quench),
    ("m-tr-bug-found", 390, T + "/bugs", tr_bug_found),
]

if __name__ == "__main__":
    which = sys.argv[1] if len(sys.argv) > 1 else "all"
    prefix = sys.argv[2] if len(sys.argv) > 2 else ""
    for name, w, url, fn in SCEN:
        if which == "desktop" and w != 1280: continue
        if which == "mobile" and w != 390: continue
        if prefix and not name.startswith(prefix): continue
        print("==", name)
        run(name, w, url, fn)