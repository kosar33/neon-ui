#!/usr/bin/env python3
"""Сценарные визуальные ассерты (ловят ошибки визуализации численно, не глазами).

Запуск: python3 scripts/visual-checks.py
Каждый ассерт что-то доказывает и может провалиться (AGENTS: без декоративных проверок).
Правило против «тихих пропусков» (ревью Аргона): каждый if перед check() имеет else-ветку
или безусловный check present; кривые ищутся по стабильным data-curve, не по hex-цветам.
"""
import importlib.util
import json
import math
import re
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
spec = importlib.util.spec_from_file_location("cs", HERE / "capture-states.py")
cs = importlib.util.module_from_spec(spec)
sys.argv = ["visual-checks"]
spec.loader.exec_module(cs)

FAILS = []


def check(name, cond, detail=""):
    print(("  PASS " if cond else "  FAIL ") + name + (" " + detail if detail else ""))
    if not cond:
        FAILS.append(name)


def rects(b, sel):
    return b.evaluate(
        "(()=>{return [...document.querySelectorAll(%s)].map(e=>{const r=e.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height,t:e.textContent.trim().slice(0,12)};});})()"
        % json.dumps(sel))


def svgpaths(b, label):
    return b.evaluate(
        "(()=>{const s=[...document.querySelectorAll('svg')].find(v=>(v.getAttribute('aria-label')||'').startsWith(%s));if(!s)return null;return [...s.querySelectorAll('path')].map(p=>{const bb=p.getBBox();return {stroke:p.getAttribute('stroke'),fill:p.getAttribute('fill'),curve:p.getAttribute('data-curve'),tail:p.getAttribute('data-main-tail'),x:bb.x,y:bb.y,w:bb.width,h:bb.height};});})()"
        % json.dumps(label))


def svgtexts(b, label):
    return b.evaluate(
        "(()=>{const s=[...document.querySelectorAll('svg')].find(v=>(v.getAttribute('aria-label')||'').startsWith(%s));if(!s)return [];return [...s.querySelectorAll('text')].map(t=>{const bb=t.getBBox();return {x:bb.x,y:bb.y,w:bb.width,h:bb.height,txt:t.textContent};});})()"
        % json.dumps(label))


def curve_d(b, label, which):
    return b.evaluate(
        "(()=>{const s=[...document.querySelectorAll('svg')].find(v=>(v.getAttribute('aria-label')||'').startsWith(%s));if(!s)return null;const p=s.querySelector('[data-curve=%s]');return p?p.getAttribute('d'):null;})()"
        % (json.dumps(label), json.dumps(which)))


def overlap(a, b):
    return a["x"] < b["x"] + b["w"] and b["x"] < a["x"] + a["w"] and a["y"] < b["y"] + b["h"] and b["y"] < a["y"] + a["h"]


def no_hscroll(b):
    return b.evaluate("document.documentElement.scrollWidth<=document.documentElement.clientWidth+1")


def katex_clean(b):
    return b.evaluate("!document.body.innerText.includes('$')")


def click_includes(b, text):
    return b.evaluate(
        "(()=>{const el=[...document.querySelectorAll('button')].find(x=>x.textContent.includes(%s)&&!x.disabled);if(!el)return false;el.click();return true;})()"
        % json.dumps(text))


# --- классы Аргона: claim->number->pixel, shoelace, mutation, corner, anchor ---

def ref_tail(x):
    return math.erfc(math.sqrt(x)) + (2 / math.sqrt(math.pi)) * math.sqrt(x) * math.exp(-x)


def claim(b):
    return b.evaluate(
        "(()=>{const e=document.querySelector('[data-claim=\"tail-ratio\"]');if(!e)return null;"
        "return {t1:+e.dataset.t1,t2:+e.dataset.t2,ea:+e.dataset.ea,ratio:+e.dataset.ratio,text:e.innerText};})()")


def parse_path(d):
    nums = [float(v) for v in re.findall(r"[-+]?\d*\.?\d+(?:[eE][-+]?\d+)?", d or "")]
    return list(zip(nums[0::2], nums[1::2]))


def shoelace(pts):
    s = 0.0
    for (x1, y1), (x2, y2) in zip(pts, pts[1:] + pts[:1]):
        s += x1 * y2 - x2 * y1
    return abs(s) / 2


def zoom_areas(b):
    return b.evaluate(
        "(()=>{const h=document.querySelector('[data-zoomfill=\"hot\"]'),c=document.querySelector('[data-zoomfill=\"cold\"]');"
        "return {hot:h?h.getAttribute('d'):null,cold:c?c.getAttribute('d'):null};})()")


def main_curves(b):
    return {"hot": curve_d(b, "Распределение", "hot"), "cold": curve_d(b, "Распределение", "cold")}


def area_under(d, y0=220.0):
    pts = parse_path(d)
    if not pts:
        return 0.0
    return shoelace(pts + [(pts[-1][0], y0), (pts[0][0], y0)])


def triple_check(b):
    c = claim(b)
    if not c:
        check("A2 claim present", False)
        return
    x1, x2 = c["ea"] / (8.314 * c["t1"]), c["ea"] / (8.314 * c["t2"])
    ref = ref_tail(x2) / ref_tail(x1)
    check("A2 claim-to-number (data-ratio vs erfc ref ≤2%)", abs(c["ratio"] - ref) / ref <= 0.02,
          f"app={c['ratio']:.2f} ref={ref:.2f}")
    m = re.search(r"рост ×([\d.,]+)", c["text"])
    if m:
        shown = float(m.group(1).replace(",", "."))
        check("A2 claim-to-text (shown ×N vs ref ≤2%)", abs(shown - ref) / ref <= 0.02, f"shown={shown:.1f}")
    else:
        check("A2 claim-to-text present (рост ×N matched)", False, "regex miss")


def shoelace_check(b):
    z = zoom_areas(b)
    c = claim(b)
    have_zoom = bool(z and z["hot"] and z["cold"] and c)
    check("A2 zoom fills + claim present", have_zoom)
    if have_zoom:
        ah, ac = shoelace(parse_path(z["hot"])), shoelace(parse_path(z["cold"]))
        if ac > 0:
            r = ah / ac
            check("A2 shoelace zoom area ratio ≈ claim (≤8%)", abs(r - c["ratio"]) / c["ratio"] <= 0.08,
                  f"areas={r:.2f} claim={c['ratio']:.2f}")
        else:
            check("A2 shoelace cold area > 0", False)
    mc = main_curves(b)
    have_main = bool(mc["hot"] and mc["cold"])
    check("A2 main curves present (data-curve)", have_main)
    if have_main:
        ah, ac = area_under(mc["hot"]), area_under(mc["cold"])
        if ac > 0:
            check("A2 molecule conservation (main areas within 1%)", abs(ah / ac - 1) <= 0.01, f"hot/cold={ah / ac:.4f}")
        else:
            check("A2 conservation cold area > 0", False)


def anchor_check(b):
    ok = b.evaluate(
        "(()=>{const t=document.querySelector('[data-target=\"wall-ea\"]');if(!t)return false;"
        "const r=t.getBoundingClientRect();const el=document.elementsFromPoint(r.x+r.width/2,r.y+r.height/2)[0];"
        "return el===t||t.contains(el);})()")
    check("A2 wall label not occluded (elementsFromPoint)", bool(ok))


def peak_y(b):
    d = main_curves(b)["hot"]
    pts = parse_path(d)
    return min(p[1] for p in pts) if pts else None


def mutation_probe(b):
    prev_d, prev_y, prev_r = None, None, None
    for val in (303, 343, 400):
        cs.set_range(b, 0, val)
        b.settle(250)
        d = main_curves(b)["hot"]
        yv = peak_y(b)
        r = claim(b)["ratio"]
        if prev_d is not None:
            check(f"A2 mutation T={val}: path changed", d != prev_d)
            check(f"A2 mutation T={val}: peak sags (normalization)", yv > prev_y, f"{prev_y:.1f}->{yv:.1f}")
            check(f"A2 mutation T={val}: tailRatio increases", r > prev_r, f"{prev_r:.1f}->{r:.1f}")
        prev_d, prev_y, prev_r = d, yv, r


def setnum(b, label, v):
    return b.evaluate(
        "(()=>{const i=[...document.querySelectorAll('input[type=number]')].find(x=>x.getAttribute('aria-label')===%s);"
        "if(!i)return false;const s=Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype,'value').set;"
        "s.call(i,%s);i.dispatchEvent(new Event('input',{bubbles:true}));return true;})()" % (json.dumps(label), v))


def corner_sweep(b):
    for label, v in (("T1 в Кельвинах", 303), ("T2 в Кельвинах", 303), ("гамма", 1)):
        setnum(b, label, v)
    b.settle(250)
    bad = b.evaluate("/NaN|Infinity|undefined/.test(document.body.innerText)")
    check("A2 corner T1=T2, gamma=1: no NaN/Infinity/undefined", not bad)
    check("A2 corner: no page exceptions", len(b.errors) == 0, str(b.errors[:1]))
    cs.set_range(b, 0, 250); b.settle(150)
    cs.set_range(b, 0, 400); b.settle(150)
    check("A2 corner slider extremes: no NaN", not b.evaluate("/NaN|Infinity|undefined/.test(document.body.innerText)"))


def scenario(name, width, url, fn, asserts):
    print("==", name)
    b = cs.CB(width, 900)
    try:
        b.goto(url, 1200)
        fn(b)
        b.settle(350)
        asserts(b)
    except BaseException as e:  # noqa: BLE001
        check(name + " ran", False, repr(e))
    finally:
        try:
            b.close()
        except BaseException:
            pass


def a2_asserts(b):
    check("A2 no horizontal scroll", no_hscroll(b))
    check("A2 KaTeX clean", katex_clean(b))
    check("A2 KaTeX rendered", b.evaluate("document.querySelectorAll('.katex').length>0"))
    zoom = svgpaths(b, "Лупа")
    check("A2 tail-zoom present", zoom is not None and len(zoom) >= 2)
    if zoom:
        pur = [p for p in zoom if p["curve"] == "hot"]
        ghost = [p for p in zoom if p["curve"] == "cold"]
        check("A2 zoom purple tail has visible height", bool(pur) and pur[0]["h"] > 5, f"h={pur[0]['h']:.1f}" if pur else "missing")
        if pur and ghost:
            check("A2 zoom curves separated (growth visible)", ghost[0]["y"] - pur[0]["y"] > 3,
                  f"dy={ghost[0]['y'] - pur[0]['y']:.1f}")
        else:
            check("A2 zoom both curves present", False)
    else:
        check("A2 zoom svg present", False)
    main = svgpaths(b, "Распределение")
    if main:
        shaded = [p for p in main if p["tail"] == "hot"]
        check("A2 linear tail ~invisible (justifies zoom)", bool(shaded) and shaded[0]["h"] < 3,
              f"h={shaded[0]['h']:.2f}" if shaded else "missing")
    else:
        check("A2 main svg present", False)
    texts = svgtexts(b, "Распределение")
    unit = [t for t in texts if "кДж" in t["txt"]]
    ticks = [t for t in texts if t["txt"].strip().isdigit()]
    check("A2 axis unit+ticks present", bool(unit) and bool(ticks))
    ok = all(not overlap(u, t) for u in unit for t in ticks)
    check("A2 axis unit label not overlapping ticks", ok)
    toks = rects(b, "span.inline-flex input, button[aria-pressed]")
    rows = {}
    for r in toks:
        rows.setdefault(round(r["y"] / 6), []).append(r)
    ok = True
    for row in rows.values():
        row.sort(key=lambda r: r["x"])
        for a, c in zip(row, row[1:]):
            if a["x"] + a["w"] > c["x"] + 1:
                ok = False
    check("A2 formula tokens not overlapping", ok)
    triple_check(b)
    shoelace_check(b)
    anchor_check(b)


def a1_asserts(b):
    check("A1 no horizontal scroll", no_hscroll(b))
    labs = [r for r in rects(b, "span,div") if r["t"] and r["t"][0].isdigit() and r["t"].endswith("°")]
    if labs:
        tops = [round(l["y"]) for l in labs]
        check("A1 column temperature labels share baseline", max(tops) - min(tops) <= 2, f"tops={tops}")
    else:
        check("A1 temperature labels present", False)
    check("A1 KaTeX clean", katex_clean(b))


def generic(b):
    check("no horizontal scroll", no_hscroll(b))
    check("KaTeX clean", katex_clean(b))


def open_derive(b):
    cs.click_text(b, "Разбор формулы")


def hint_trigger(b):
    cs.click_text(b, "Линейный зум")
    cs.set_range(b, 0, 343); b.settle(250)
    check("A2 hint hidden at T=343 (ratio<50)", not b.evaluate("document.body.innerText.includes('переключи на лог')"))
    cs.set_range(b, 0, 400); b.settle(250)
    check("A2 hint shown at T=400 (ratio>50)", b.evaluate("document.body.innerText.includes('переключи на лог')"))
    cs.set_range(b, 0, 343); b.settle(250)
    check("A2 hint disappears on return 400->343 (not sticky)", not b.evaluate("document.body.innerText.includes('переключи на лог')"))


def log_mode(b):
    cs.set_range(b, 0, 400); b.settle(200)
    cs.click_text(b, "Лог-шкала"); b.settle(250)
    nofill = b.evaluate(
        "(()=>{const s=[...document.querySelectorAll('svg')].find(v=>(v.getAttribute('aria-label')||'').startsWith('Лупа'));"
        "if(!s)return false;const fills=s.querySelectorAll('[data-zoomfill]');if(fills.length)return false;"
        "return [...s.querySelectorAll('path')].filter(p=>p.getAttribute('stroke')).every(p=>p.getAttribute('fill')==='none');})()")
    check("A2 log mode: no area fill on curves", bool(nofill))
    bracket = b.evaluate(
        "(()=>{const s=[...document.querySelectorAll('svg')].find(v=>(v.getAttribute('aria-label')||'').startsWith('Лупа'));"
        "const t=[...s.querySelectorAll('text')].find(t=>t.textContent.includes('×'));if(!t)return null;"
        "const r=t.getBoundingClientRect();const sr=s.getBoundingClientRect();"
        "const inside=r.x>=sr.x&&r.y>=sr.y&&r.right<=sr.right&&r.bottom<=sr.bottom;"
        "const others=[...s.querySelectorAll('text')].filter(o=>o!==t).map(o=>o.getBoundingClientRect());"
        "const clash=others.some(o=>r.x<o.right&&o.x<r.right&&r.y<o.bottom&&o.y<r.bottom);"
        "return {ok:inside&&!clash,txt:t.textContent};})()")
    check("A2 log mode: ×ratio bracket inside svg & not overlapping", bool(bracket and bracket["ok"]))
    if bracket:
        m = re.search(r"×([\d.,]+)", bracket["txt"])
        c = claim(b)
        if m and c:
            shown = float(m.group(1).replace(",", "."))
            check("A2 log bracket number ≈ claim ratio (≤2%)", abs(shown - c["ratio"]) / c["ratio"] <= 0.02,
                  f"bracket={shown:.0f} claim={c['ratio']:.0f}")
        else:
            check("A2 log bracket parses & claim present", False)


def console_feedback(b):
    r0 = claim(b)["ratio"]; d0 = main_curves(b)["hot"]
    ok = setnum(b, "T2 в Кельвинах", 363)
    b.settle(250)
    r1 = claim(b)["ratio"]; d1 = main_curves(b)["hot"]
    check("A2 console edit T2 reached input", bool(ok))
    check("A2 console edit recomputes data-claim", r1 != r0, f"{r0:.1f}->{r1:.1f}")
    check("A2 console edit recomputes SVG path", d1 != d0)
    triple_check(b)  # полноценная тройная сверка после правки
    # правка гамма сдвигает стену Ea (x-координата) и пересчитывает claim
    w0 = b.evaluate("(()=>{const l=document.querySelector('[data-wall=\"ea\"]');return l?+l.getAttribute('x1'):null;})()")
    e0 = claim(b)["ea"]
    setnum(b, "гамма", 3); b.settle(250)
    w1 = b.evaluate("(()=>{const l=document.querySelector('[data-wall=\"ea\"]');return l?+l.getAttribute('x1'):null;})()")
    e1 = claim(b)["ea"]
    check("A2 console edit gamma moves Ea wall x", w0 is not None and w1 is not None and abs(w1 - w0) > 1, f"{w0}->{w1}")
    check("A2 console edit gamma recomputes Ea claim", e1 != e0, f"{e0:.0f}->{e1:.0f}")


# --- новые зонды v1.0.6 (ревью Аргона, раунд 3) ---

def a3_sync_probe(b):
    cs.click_text(b, "В миллиарды раз."); b.settle(200)
    cs.click_text(b, "обходная тропа фермента"); b.settle(300)
    f1 = b.evaluate("(()=>{const e=document.querySelector('[data-claim=\"a3-factor\"]');return e?+e.dataset.factor:NaN;})()")
    txt = b.evaluate("document.body.innerText")
    check("A3 sync: bypass sets Ea2=40 (slider/display)", "40 кДж/моль" in txt)
    check("A3 sync: bypass factor >1e10 (data-factor, not text)", f1 > 1e10, f"factor={f1:.3e}")
    check("A3 sync: human scale live (с ферментом, not 'не добавлен')", "с ферментом" in txt and "Фермент не добавлен" not in txt)
    cs.click_text(b, "одна высокая гора"); b.settle(300)
    f2 = b.evaluate("(()=>{const e=document.querySelector('[data-claim=\"a3-factor\"]');return e?+e.dataset.factor:NaN;})()")
    txt2 = b.evaluate("document.body.innerText")
    check("A3 sync: mountain factor ==1 (data-factor)", abs(f2 - 1) < 1e-6, f"factor={f2}")
    check("A3 sync: mountain returns Ea2=107 + neutral banner", "107 кДж/моль" in txt2 and "Фермент не добавлен" in txt2)


def blind_no_spoiler(b):
    txt = b.evaluate("document.body.innerText")
    check("blind: no labelled 'Кинетика · выбери' block", "Кинетика · выбери" not in txt)
    check("blind: no Ea/RT formula leaked in prompt", "Eₐ/RT ≈" not in txt and "Цена барьера Eₐ/RT" not in txt)
    check("blind: has OVR + kinetics cards", "ОВР" in txt and "кинетика" in txt)
    # единый виджет: все 6 кинетических карточек = input + «Формула здесь не работает» (без спойлера сменой виджета)
    nkin = b.evaluate("document.querySelectorAll('[data-kind=\"kin\"]').length")
    ninput = b.evaluate("document.querySelectorAll('[data-kind=\"kin\"] input').length")
    nbtn = b.evaluate("([...document.querySelectorAll('[data-kind=\"kin\"] button')].filter(x=>x.textContent.includes('Формула здесь не работает'))).length")
    check("blind: uniform widget (6 kin cards, 6 inputs, 6 boundary buttons)", nkin == 6 and ninput == 6 and nbtn == 6, f"{nkin}/{ninput}/{nbtn}")
    # перемешать заново: порядок меняется, пары остаются соседними (2k,2k+1)
    order0 = b.evaluate("([...document.querySelectorAll('[data-blind-grid] [data-unit]')].map(e=>e.dataset.unit))")
    ok = click_includes(b, "перемешать заново"); b.settle(300)
    order1 = b.evaluate("([...document.querySelectorAll('[data-blind-grid] [data-unit]')].map(e=>e.dataset.unit))")
    check("blind: reshuffle changes order", ok and order0 != order1)
    pairs_ok = len(order1) == 12 and all(order1[i] == order1[i + 1] for i in range(0, 12, 2))
    check("blind: pairs stay adjacent after reshuffle", pairs_ok, str(order1))
    ok = click_includes(b, "решить как на бумаге"); b.settle(300)
    check("blind: opened a solver", ok)
    head = b.evaluate("document.body.innerText.slice(0,600)")
    check("blind solver: no medium badge spoiler", not re.search(r"(кислая|щелочная|нейтральная) среда", head))
    check("blind solver: blind badge present", "слепой микс" in head)


def b2_gate(b):
    ok = click_includes(b, "кинуть O₂"); b.settle(250)
    check("B2: O2 break button works", ok)
    check("B2: O2 break banner appears", b.evaluate("document.body.innerText.includes('Откуда в закрытом растворе')"))


def b4_gate(b):
    t0 = b.evaluate("document.body.innerText")
    check("B4: base rule hidden before break", "Быстрое правило щелочной среды" not in t0)
    check("B4: lock hint present", "спрятано" in t0)
    added = b.evaluate(
        "(()=>{const rows=[...document.querySelectorAll('div')].filter(d=>(d.className||'').includes('justify-between')&&d.textContent.includes('H+'));for(const r of rows){const plus=[...r.querySelectorAll('button')].filter(x=>x.textContent.trim()==='+');if(plus.length&&!plus[0].disabled){plus[0].click();return true;}}return false;})()")
    b.settle(250)
    check("B4: added H+ in base (break triggered)", bool(added) and b.evaluate("document.body.innerText.includes('В щёлочи H⁺ мгновенно сгорит')"))
    q = click_includes(b, "Погасить H⁺ ионами OH⁻"); b.settle(250)
    check("B4: quench button appears & clicked", q)
    check("B4: rule revealed after quench", b.evaluate("document.body.innerText.includes('Быстрое правило')"))


def a4_trap_magnitude(b):
    before = b.evaluate("(()=>{const e=document.querySelector('[data-claim=\"a4-ea\"]');return e?+e.dataset.factor:NaN;})()")
    broken0 = b.evaluate("(()=>{const e=document.querySelector('[data-broken]');return e?e.dataset.broken:'?';})()")
    c = click_includes(b, "подставить Цельсии"); b.settle(250)
    after = b.evaluate("(()=>{const e=document.querySelector('[data-claim=\"a4-ea\"]');return e?+e.dataset.factor:NaN;})()")
    broken1 = b.evaluate("(()=>{const e=document.querySelector('[data-broken]');return e?e.dataset.broken:'?';})()")
    check("A4: Celsius toggle flips data-broken false->true", c and broken0 == "false" and broken1 == "true", f"{broken0}->{broken1}")
    check("A4: active Ea drops ~59.9 -> ~1.2 (data-factor, not static text)", before > 50 and after < 2 and abs(after - before) > 10, f"{before:.1f}->{after:.2f}")
    l = click_includes(b, "lg вместо ln"); b.settle(250)
    t2 = b.evaluate("document.body.innerText")
    check("A4: lg trap shows ~10^26 magnitude", "10²⁶" in t2 or "10^26" in t2)


def mobile_tap_targets(b):
    small = b.evaluate(
        "(()=>{const els=[...document.querySelectorAll('input[type=number], [data-chip], button[aria-label=\"увеличить\"], button[aria-label=\"уменьшить\"]')].filter(e=>{const r=e.getBoundingClientRect();return r.width>0&&r.height>0;});return els.filter(e=>{const r=e.getBoundingClientRect();return r.width<32||r.height<32;}).map(e=>e.textContent.trim().slice(0,10)||e.getAttribute('aria-label'));})()")
    check("mobile: tap targets >=32px (formula inputs/chips/weights)", len(small) == 0, str(small[:6]))


def legend_chips(b, hot_sel, cold_sel):
    n0 = b.evaluate("document.querySelectorAll('[data-curve]').length")
    check("chips: both curves initially", n0 >= 2, f"n={n0}")
    b.evaluate("document.querySelector('[data-chip=%s]').click()" % json.dumps(cold_sel)); b.settle(200)
    n1 = b.evaluate("document.querySelectorAll('[data-curve=%s]').length" % json.dumps(cold_sel))
    check("chips: clicking cold hides its curve", n1 == 0, f"n={n1}")
    locked = b.evaluate("(()=>{const c=document.querySelector('[data-chip=%s]');return c.disabled||c.getAttribute('aria-disabled')==='true';})()" % json.dumps(hot_sel))
    check("chips: last active chip locked", bool(locked))
    b.evaluate("document.querySelector('[data-chip=%s]').click()" % json.dumps(hot_sel)); b.settle(200)
    n2 = b.evaluate("document.querySelectorAll('[data-curve]').length")
    check("chips: locked chip click keeps graph non-empty", n2 >= 1, f"n={n2}")
    b.evaluate("document.querySelector('[data-chip=%s]').click()" % json.dumps(cold_sel)); b.settle(200)


def sticky_loupe(b):
    b.evaluate("window.scrollTo(0, document.body.scrollHeight)"); b.settle(300)
    st = b.evaluate("(()=>{const e=document.querySelector('[data-sticky-loupe]');if(!e)return null;const r=e.getBoundingClientRect();return {h:r.height,top:r.top};})()")
    check("sticky: mini-loupe appears on mobile scroll", st is not None, str(st))
    if st:
        check("sticky: height <=120px & pinned top", st["h"] <= 120 and st["top"] <= 2, str(st))
    # пульт в фокусе: sticky не перекрывает активный input (sticky.bottom <= input.top)
    geo = b.evaluate("(()=>{const i=document.querySelector('input[data-var=\"T2\"]');if(!i)return null;i.scrollIntoView({block:'center'});i.focus();const e=document.querySelector('[data-sticky-loupe]');if(!e)return null;const a=e.getBoundingClientRect(),c=i.getBoundingClientRect();return {sb:a.bottom,it:c.top};})()")
    b.settle(300)
    check("sticky: does not cover focused pult input", geo is not None and geo["sb"] <= geo["it"] + 1, str(geo))
    # правка T2 живьём обновляет ×рост внутри sticky
    r0 = b.evaluate("(()=>{const e=document.querySelector('[data-sticky-loupe]');return e?e.innerText:'';})()")
    b.evaluate("(()=>{const i=document.querySelector('input[data-var=\"T2\"]');const s=Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype,'value').set;s.call(i,'390');i.dispatchEvent(new Event('input',{bubbles:true}));})()")
    b.settle(300)
    r1 = b.evaluate("(()=>{const e=document.querySelector('[data-sticky-loupe]');return e?e.innerText:'';})()")
    check("sticky: editing T2 live-updates ×рост in loupe", r0 != "" and r1 != r0)
    b.evaluate("window.scrollTo(0,0)"); b.settle(300)
    check("sticky: hidden when main graph in view", b.evaluate("!document.querySelector('[data-sticky-loupe]')"))


def spotlight_probe(b):
    click_includes(b, "Развернуть всё"); b.settle(250)
    b.evaluate("(()=>{const i=document.querySelector('input[data-var=\"T2\"]');i.scrollIntoView({block:'center'});i.focus();})()")
    b.settle(300)
    hot = b.evaluate("([...document.querySelectorAll('[data-curve=\"hot\"]')].every(p=>p.getAttribute('data-spotlight')==='active'))")
    row = b.evaluate("(()=>{const li=document.querySelector('li[data-var=\"T2\"]');return li?li.getAttribute('data-spotlight')==='active':false;})()")
    check("spotlight: T2 focus activates hot curves (main+zoom)", bool(hot))
    check("spotlight: T2 substitution row active", bool(row))
    op = b.evaluate("(()=>{const e=document.querySelector('[data-sticky-loupe]')||document.querySelector('svg');return getComputedStyle(e).opacity;})()")
    check("spotlight: graph/sticky opacity stays 1 (no vignette)", op == "1", op)
    dim = b.evaluate("(()=>{const p=[...document.querySelectorAll('p')].find(x=>!x.hasAttribute('data-var')&&x.getBoundingClientRect().height>0);return p?getComputedStyle(p).opacity:'?';})()")
    check("spotlight: unrelated paragraph dimmed to 0.45", dim == "0.45", dim)
    b.evaluate("document.activeElement.blur()"); b.settle(200)
    check("spotlight: clears on blur", b.evaluate("!document.querySelector('[data-spotlight=\"active\"]')"))


def micro_steps(b):
    n = b.evaluate("document.querySelectorAll('[data-collapse]').length")
    check("micro: 4 collapsible blocks present (лотерея/дороги/подстановка/лестница)", n >= 4, f"n={n}")
    collapsed0 = b.evaluate("([...document.querySelectorAll('[data-collapse]')].filter(e=>e.tagName==='BUTTON')).length")
    check("micro: some blocks collapsed by default (live anchors)", collapsed0 >= 1, f"collapsed={collapsed0}")
    ok = click_includes(b, "Развернуть всё"); b.settle(250)
    collapsed1 = b.evaluate("([...document.querySelectorAll('[data-collapse]')].filter(e=>e.tagName==='BUTTON')).length")
    check("micro: 'Развернуть всё' opens all", ok and collapsed1 == 0, f"collapsed={collapsed1}")
    click_includes(b, "Свернуть микро-шаги"); b.settle(250)
    ok2 = click_includes(b, "Понятно, дальше"); b.settle(250)
    collapsed2 = b.evaluate("([...document.querySelectorAll('[data-collapse]')].filter(e=>e.tagName==='BUTTON')).length")
    check("micro: 'Понятно, дальше' collapses to anchor", ok2 and collapsed2 >= 1, f"collapsed={collapsed2}")


def main():
    K = cs.K
    scenario("A2 desktop + derive", 1280, K + "A2", open_derive, a2_asserts)
    scenario("A2 mobile + derive", 390, K + "A2", open_derive, a2_asserts)
    scenario("A1 mobile after attempt", 390, K + "A1", cs.a1_attempt, a1_asserts)
    scenario("A3 desktop sync", 1280, K + "A3", lambda b: None, a3_sync_probe)
    scenario("trainer mobile bugs", 390, cs.T + "/bugs", lambda b: None, generic)
    scenario("blind mix no spoiler", 1280, cs.T + "/blind", lambda b: None, blind_no_spoiler)
    scenario("B2 O2 gate", 1280, cs.B + "B2", lambda b: None, b2_gate)
    scenario("B4 failure gate", 1280, cs.B + "B4", lambda b: None, b4_gate)
    scenario("A4 trap magnitude", 1280, K + "A4", lambda b: None, a4_trap_magnitude)
    scenario("A2 mutation probes", 1280, K + "A2", lambda b: None, mutation_probe)
    scenario("A2 hint trigger", 1280, K + "A2", lambda b: None, hint_trigger)
    scenario("A2 log mode (400K)", 1280, K + "A2", lambda b: None, log_mode)
    scenario("A2 log mode mobile", 390, K + "A2", lambda b: None, log_mode)
    scenario("A2 console feedback", 1280, K + "A2", open_derive, console_feedback)
    scenario("A2 corner sweep", 1280, K + "A2", open_derive, corner_sweep)
    scenario("A2 corner sweep mobile", 390, K + "A2", open_derive, corner_sweep)
    scenario("A2 mobile tap targets", 390, K + "A2", open_derive, mobile_tap_targets)
    scenario("A2 legend chips", 1280, K + "A2", lambda b: None, lambda b: legend_chips(b, "hot", "cold"))
    scenario("A5 legend chips", 1280, K + "A5", lambda b: None, lambda b: legend_chips(b, "nocat", "cat"))
    scenario("A2 sticky loupe mobile", 390, K + "A2", open_derive, sticky_loupe)
    scenario("A2 paired spotlight", 1280, K + "A2", open_derive, spotlight_probe)
    scenario("A2 micro-steps collapse", 1280, K + "A2", open_derive, micro_steps)
    print("\n%d FAIL(s)" % len(FAILS), FAILS)
    sys.exit(1 if FAILS else 0)


if __name__ == "__main__":
    main()