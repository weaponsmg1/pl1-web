import json
import re
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT_DIR = ROOT / "assets" / "achievements"
OUT_DIR.mkdir(parents=True, exist_ok=True)

URL = "https://steamcommunity.com/stats/232770/achievements/"
CDN = "https://cdn.fastly.steamstatic.com/steamcommunity/public/images/apps/232770/"
req = urllib.request.Request(URL, headers={"User-Agent": "Mozilla/5.0", "Accept-Language": "en-US,en;q=0.9"})
html = urllib.request.urlopen(req, timeout=20).read().decode("utf-8", errors="ignore")

# Unescape JSON-in-JS string containing "achievements":[...]
m = re.search(r'\\"achievements\\":(\[.*?\]),\\"groupid\\"', html)
if not m:
    # Match array of achievement objects directly
    unesc = html.replace('\\"', '"')
    m = re.search(r'"achievements":(\[\{"internal_key":.*?\}\])', unesc)
else:
    unesc = m.group(1).replace('\\"', '"')

if not m:
    raise SystemExit("Could not locate embedded achievements JSON")

raw_json = m.group(1)
# Clean any escaped slashes
raw_json = raw_json.replace("\\/", "/")
items = json.loads(raw_json)
by_api = {it["api_name"]: it for it in items}
print(f"Parsed {len(items)} Steam achievements from official schema")

EXPECTED = [
    "KILL_FIRST_VICTIM",
    "START_SECOND_LEVEL",
    "DUCK_UNDER_ROCKET",
    "RUN_5_MINUTES",
    "PERFORM_FIRST_EXECUTION",
    "KILL_100",
    "KILL_1000",
    "KILL_10000",
    "COMPLETE_LEVEL_10",
    "COMPLETE_GAME",
    "FIRE_1000000_BULLETS",
    "HIT_100000_TARGETS",
    "TAKE_10000_HITS",
    "KILL_EVERYTHING",
    "KILL_ONLY_HOSTILES",
    "USE_ONLY_M16",
    "USE_EVERY_WEAPON",
    "COMPLETE_LEVEL_ON_LOW_HEALTH",
    "FIGHT_AN_OSTRICH",
    "WATCH_ALL_CREDITS",
    "PLAY_ON_NON_WINDOWS_PLATFORM",
    "FIREBOMB_THE_BAND",
    "ROCKET_TO_THE_FACE",
    "KILL_A_NAKED_PERSON",
    "ENABLE_CHEATS",
    "COMMIT_SUICIDE",
    "TOUCH_SOMEONE_WHILE_BURNING",
    "COMPLETE_GAME_IN_X_MINUTES",
    "COMPLETE_GAME_ON_HARDEST",
]

# Clean old files
for old in OUT_DIR.glob("*.jpg"):
    old.unlink()

manifest = []
for idx, api_name in enumerate(EXPECTED):
    it = by_api.get(api_name)
    if not it:
        print(f"MISSING [{idx:02d}] {api_name}")
        continue
    on_name = f"{idx:02d}_{api_name.lower()}_on.jpg"
    off_name = f"{idx:02d}_{api_name.lower()}_off.jpg"
    on_data = urllib.request.urlopen(urllib.request.Request(CDN + it["icon_achieved"], headers={"User-Agent": "Mozilla/5.0"}), timeout=20).read()
    off_data = urllib.request.urlopen(urllib.request.Request(CDN + it["icon_unachieved"], headers={"User-Agent": "Mozilla/5.0"}), timeout=20).read()
    (OUT_DIR / on_name).write_bytes(on_data)
    (OUT_DIR / off_name).write_bytes(off_data)
    manifest.append({
        "id": idx,
        "code": api_name,
        "title": it["name"],
        "desc": it["description"],
        "icon": f"assets/achievements/{on_name}",
        "iconLocked": f"assets/achievements/{off_name}"
    })
    print(f"OK [{idx:02d}] {it['name']} ({len(on_data)}B / {len(off_data)}B)")

(OUT_DIR / "index.json").write_text(json.dumps(manifest, indent=2), encoding="utf-8")
print(f"DONE! Saved {len(manifest)} official Steam achievements + icons!")
