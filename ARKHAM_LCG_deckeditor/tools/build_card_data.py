# -*- coding: utf-8 -*-
"""
Build js/card_data.js for ARKHAM_LCG_deckeditor (Revised Core Set).

Source: ArkhamDB json data  https://github.com/Kamalisk/arkhamdb-json-data
  - pack/core/rcore.json                (Revised Core player cards, quantities)
  - pack/core/core.json + other packs   (base card data referenced by duplicate_of)
  - pack/core/core_encounter.json       (Night of the Zealot encounter cards)
  - translations/zh/...                 (Traditional Chinese text)

Usage:
  python tools/build_card_data.py            # download from GitHub raw
  python tools/build_card_data.py <srcdir>   # use local copies (same relative paths)
"""
import json, os, sys, re, urllib.request

RAW = "https://raw.githubusercontent.com/Kamalisk/arkhamdb-json-data/master/"
SRC = sys.argv[1] if len(sys.argv) > 1 else None
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "js", "card_data.js")

# packs that hold the base data of Revised Core reprints
BASE_PACKS = [("core", "core"), ("dwl", "tece"), ("dwl", "bota"), ("dwl", "wda"), ("dwl", "litas"),
              ("ptc", "ptc"), ("ptc", "tpm"), ("tcu", "bbt"), ("tde", "wgd"),
              ("return", "rtdwl"), ("investigator", "har")]


def load(rel):
    if SRC:
        p = os.path.join(SRC, rel)
        if not os.path.exists(p):
            return []
        with open(p, encoding="utf-8") as f:
            return json.load(f)
    try:
        with urllib.request.urlopen(RAW + rel, timeout=60) as r:
            return json.loads(r.read().decode("utf-8"))
    except Exception as e:
        print("  ! skip", rel, e)
        return []


def zh_merge(card, zh):
    t = zh.get(card["code"])
    if not t:
        return card
    out = dict(card)
    for k in ("name", "subname", "text", "traits", "slot", "back_name", "back_text", "flavor", "back_flavor"):
        if t.get(k):
            if k == "name":
                out["real_name"] = card["name"]
            out[k] = t[k]
    return out


def skills(c):
    return [c.get("skill_willpower", 0), c.get("skill_intellect", 0), c.get("skill_combat", 0),
            c.get("skill_agility", 0), c.get("skill_wild", 0)]


def clean(d):
    return {k: v for k, v in d.items()
            if not (v is None or v is False or (isinstance(v, (str, list)) and len(v) == 0))
            and not (k == "sk" and not any(v))}


def main():
    base, zh = {}, {}
    for cyc, pk in BASE_PACKS:
        for c in load("pack/%s/%s.json" % (cyc, pk)):
            base[c["code"]] = c
        for c in load("translations/zh/pack/%s/%s.json" % (cyc, pk)):
            zh[c["code"]] = c
    rcore = load("pack/core/rcore.json")
    enc = load("pack/core/core_encounter.json")
    for c in load("translations/zh/pack/core/core_encounter.json"):
        zh[c["code"]] = c
    enc_names = {e["code"]: e["name"] for e in load("encounters.json")}
    for e in load("translations/zh/encounters.json"):
        enc_names[e["code"] + "_zh"] = e["name"]

    player = []
    for r in rcore:
        b = dict(base[r["duplicate_of"]])
        b.update({k: v for k, v in r.items() if k not in ("code", "duplicate_of", "alternate_of", "pack_code", "position")})
        b["code"] = r["duplicate_of"]
        b = zh_merge(b, zh)
        # rcore-only overrides of text are rare; keep base zh text
        restr = b.get("restrictions", "")
        m = re.search(r"investigator:(\d+)", restr) if isinstance(restr, str) else None
        player.append(clean({
            "c": r["code"], "b": r["duplicate_of"], "n": b["name"], "e": b.get("real_name", b["name"]),
            "s": b.get("subname"), "t": b["type_code"], "st": b.get("subtype_code"),
            "f": b.get("faction_code"), "f2": b.get("faction2_code"),
            "cost": b.get("cost"), "xp": b.get("xp"), "tx": b.get("text"), "bt": b.get("back_text"),
            "fl": b.get("flavor"), "bfl": b.get("back_flavor"),
            "tr": b.get("traits"), "sl": b.get("slot"), "sk": skills(b),
            "hp": b.get("health"), "sn": b.get("sanity"), "q": r["quantity"], "lim": b.get("deck_limit"),
            "res": m.group(1) if m else None,
            "opt": b.get("deck_options"), "req": b.get("deck_requirements"),
            "u": b.get("is_unique"), "ds": b.get("double_sided"),
            "perm": b.get("permanent"), "exc": b.get("exceptional"),
            "fight": b.get("enemy_fight"), "evade": b.get("enemy_evade"),
            "dmg": b.get("enemy_damage"), "hor": b.get("enemy_horror"), "vic": b.get("victory"),
        }))
    # map base codes -> rcore codes (for signature requirements)
    b2r = {p["b"]: p["c"] for p in player}
    for p in player:
        if "res" in p:
            p["res"] = b2r.get(p["res"], p["res"])
        if "req" in p:
            sig = []
            for part in p["req"].split(","):
                part = part.strip()
                if part.startswith("card:"):
                    codes = part[5:].split(":")
                    sig.append(b2r.get(codes[0], codes[0]))
            p["sig"] = sig
            p["deck_size"] = int(re.search(r"size:(\d+)", p["req"]).group(1))
            del p["req"]

    encounter = []
    for c in enc:
        c = zh_merge(c, zh)
        encounter.append(clean({
            "c": c["code"], "set": c["encounter_code"], "n": c["name"], "e": c.get("real_name", c["name"]),
            "s": c.get("subname"), "t": c["type_code"], "tx": c.get("text"), "bt": c.get("back_text"),
            "fl": c.get("flavor"), "bfl": c.get("back_flavor"),
            "bn": c.get("back_name"), "tr": c.get("traits"), "q": c["quantity"],
            "shroud": c.get("shroud"), "clues": c.get("clues"), "cf": c.get("clues_fixed"),
            "doom": c.get("doom"), "stage": c.get("stage"),
            "hp": c.get("health"), "hpi": c.get("health_per_investigator"),
            "fight": c.get("enemy_fight"), "evade": c.get("enemy_evade"),
            "dmg": c.get("enemy_damage"), "hor": c.get("enemy_horror"),
            "vic": c.get("victory"), "u": c.get("is_unique"), "ds": c.get("double_sided"),
            "cost": c.get("cost"), "sn": c.get("sanity"), "sl": c.get("slot"), "sk": skills(c),
        }))
    sets = {}
    for c in encounter:
        s = c["set"]
        sets[s] = {"n": enc_names.get(s + "_zh", enc_names.get(s, s)), "e": enc_names.get(s, s)}

    js = "// Generated by tools/build_card_data.py — Arkham Horror LCG Revised Core Set (source: ArkhamDB)\n"
    js += "var AH_PLAYER = " + json.dumps(player, ensure_ascii=False, separators=(",", ":")) + ";\n"
    js += "var AH_ENCOUNTER = " + json.dumps(encounter, ensure_ascii=False, separators=(",", ":")) + ";\n"
    js += "var AH_SETS = " + json.dumps(sets, ensure_ascii=False, separators=(",", ":")) + ";\n"
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    with open(OUT, "w", encoding="utf-8") as f:
        f.write(js)
    print("player cards:", len(player), "copies:", sum(p["q"] for p in player))
    print("encounter cards:", len(encounter), "copies:", sum(e["q"] for e in encounter))
    print("wrote", os.path.normpath(OUT))


if __name__ == "__main__":
    main()
