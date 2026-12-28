import os
import sys
import subprocess
from concurrent.futures import ThreadPoolExecutor, as_completed
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "src"
OBJ_DIR = ROOT / "build-wasm" / "obj"
OUT_DIR = ROOT / "wasm-dist"

EMSDK_ROOT = ROOT.parent / "Penumbra in browser" / "emsdk"
EMXX = EMSDK_ROOT / "upstream" / "emscripten" / "em++.exe"
EMCC = EMSDK_ROOT / "upstream" / "emscripten" / "emcc.exe"

if not EMXX.exists():
    raise SystemExit(f"em++ not found at {EMXX}")

SRCS = [
    # Game sources
    "AnimThing.cpp",
    "ball.cpp",
    "barrel.cpp",
    "bouy.cpp",
    "character.cpp",
    "chunk.cpp",
    "deathWad.cpp",
    "demon.cpp",
    "dispenser.cpp",
    "doofus.cpp",
    "dude.cpp",
    "explode.cpp",
    "fire.cpp",
    "fireball.cpp",
    "firebomb.cpp",
    "flag.cpp",
    "flagbase.cpp",
    "grenade.cpp",
    "heatseeker.cpp",
    "hood.cpp",
    "item3d.cpp",
    "mine.cpp",
    "napalm.cpp",
    "navnet.cpp",
    "ostrich.cpp",
    "person.cpp",
    "PowerUp.cpp",
    "pylon.cpp",
    "rocket.cpp",
    "sentry.cpp",
    "SndRelay.cpp",
    "SoundThing.cpp",
    "thing.cpp",
    "Thing3d.cpp",
    "trigger.cpp",
    "warp.cpp",
    "weapon.cpp",
    "alphablitforpostal.cpp",
    "Anim3D.cpp",
    "BufQ.cpp",
    "bulletFest.cpp",
    "camera.cpp",
    "crawler.cpp",
    "cutscene.cpp",
    "encrypt.cpp",
    "gameedit.cpp",
    "GameSettings.cpp",
    "grip.cpp",
    "IdBank.cpp",
    "InputSettings.cpp",
    "InputSettingsDlg.cpp",
    "keys.cpp",
    "Log.cpp",
    "logtab.cpp",
    "MemFileFest.cpp",
    "MenuSettings.cpp",
    "MenuTrans.cpp",
    "net.cpp",
    "NetBrowse.cpp",
    "NetClient.cpp",
    "NetDlg.cpp",
    "netmsgr.cpp",
    "NetServer.cpp",
    "organ.cpp",
    "Personatorium.cpp",
    "ProtoBSDIP.cpp",
    "realm.cpp",
    "scene.cpp",
    "score.cpp",
    "settings.cpp",
    "smash.cpp",
    "socket.cpp",
    "StockPile.cpp",
    "TexEdit.cpp",
    "toolbar.cpp",
    "TriggerRegions.cpp",
    "update.cpp",
    "yatime.cpp",
    "aivars.cpp",
    "band.cpp",
    "credits.cpp",
    "game.cpp",
    "input.cpp",
    "localize.cpp",
    "main.cpp",
    "menus.cpp",
    "play.cpp",
    "SampleMaster.cpp",
    "title.cpp",
    # RSPiX sources
    "RSPiX/Src/BLUE/unix/Bdebug.cpp",
    "RSPiX/Src/BLUE/unix/Bjoy.cpp",
    "RSPiX/Src/BLUE/unix/Bkey.cpp",
    "RSPiX/Src/BLUE/unix/Bmain.cpp",
    "RSPiX/Src/BLUE/unix/Bmouse.cpp",
    "RSPiX/Src/BLUE/unix/Btime.cpp",
    "RSPiX/Src/BLUE/unix/Bdisp.cpp",
    "RSPiX/Src/BLUE/unix/Bsound.cpp",
    "RSPiX/Src/GREEN/Hot/hot.cpp",
    "RSPiX/Src/GREEN/Image/Image.cpp",
    "RSPiX/Src/GREEN/Image/Imagecon.cpp",
    "RSPiX/Src/GREEN/Image/ImageFile.cpp",
    "RSPiX/Src/GREEN/InputEvent/InputEvent.cpp",
    "RSPiX/Src/GREEN/Mix/mix.cpp",
    "RSPiX/Src/GREEN/Mix/MixBuf.cpp",
    "RSPiX/Src/GREEN/Image/pal.cpp",
    "RSPiX/Src/GREEN/Image/PalFile.cpp",
    "RSPiX/Src/GREEN/Sample/sample.cpp",
    "RSPiX/Src/GREEN/Snd/snd.cpp",
    "RSPiX/Src/GREEN/SndFx/SndFx.cpp",
    "RSPiX/Src/GREEN/Task/task.cpp",
    "RSPiX/Src/GREEN/3D/pipeline.cpp",
    "RSPiX/Src/GREEN/3D/render.cpp",
    "RSPiX/Src/GREEN/3D/types3d.cpp",
    "RSPiX/Src/GREEN/3D/zbuffer.cpp",
    "RSPiX/Src/GREEN/BLiT/alphablit.cpp",
    "RSPiX/Src/GREEN/BLiT/BLIT.cpp",
    "RSPiX/Src/GREEN/BLiT/BLITINIT.cpp",
    "RSPiX/Src/GREEN/BLiT/BLiTT.cpp",
    "RSPiX/Src/GREEN/BLiT/CFNT.cpp",
    "RSPiX/Src/GREEN/BLiT/Fspr1.cpp",
    "RSPiX/Src/GREEN/BLiT/FSPR8.cpp",
    "RSPiX/Src/GREEN/BLiT/line.cpp",
    "RSPiX/Src/GREEN/BLiT/mono.cpp",
    "RSPiX/Src/GREEN/BLiT/Rotate96.cpp",
    "RSPiX/Src/GREEN/BLiT/RPrint.cpp",
    "RSPiX/Src/GREEN/BLiT/ScaleFlat.cpp",
    "RSPiX/Src/ORANGE/GameLib/ANIMSPRT.cpp",
    "RSPiX/Src/ORANGE/Attribute/attribute.cpp",
    "RSPiX/Src/ORANGE/GUI/btn.cpp",
    "RSPiX/Src/ORANGE/Channel/channel.cpp",
    "RSPiX/Src/ORANGE/color/colormatch.cpp",
    "RSPiX/Src/ORANGE/DirtRect/DirtRect.cpp",
    "RSPiX/Src/ORANGE/color/dithermatch.cpp",
    "RSPiX/Src/ORANGE/GUI/dlg.cpp",
    "RSPiX/Src/ORANGE/GUI/edit.cpp",
    "RSPiX/Src/ORANGE/File/file.cpp",
    "RSPiX/Src/ORANGE/QuickMath/FixedPoint.cpp",
    "RSPiX/Src/ORANGE/GUI/guiItem.cpp",
    "RSPiX/Src/ORANGE/IFF/iff.cpp",
    "RSPiX/Src/ORANGE/ImageTools/lasso.cpp",
    "RSPiX/Src/ORANGE/Laymage/laymage.cpp",
    "RSPiX/Src/ORANGE/GUI/ListBox.cpp",
    "RSPiX/Src/ORANGE/GUI/ListContents.cpp",
    "RSPiX/Src/ORANGE/Meter/meter.cpp",
    "RSPiX/Src/ORANGE/MsgBox/MsgBox.cpp",
    "RSPiX/Src/ORANGE/GUI/MultiBtn.cpp",
    "RSPiX/Src/ORANGE/MultiGrid/MultiGrid.cpp",
    "RSPiX/Src/ORANGE/MultiGrid/MultiGridIndirect.cpp",
    "RSPiX/Src/ORANGE/GUI/ProcessGui.cpp",
    "RSPiX/Src/ORANGE/Debug/profile.cpp",
    "RSPiX/Src/ORANGE/GUI/PushBtn.cpp",
    "RSPiX/Src/ORANGE/QuickMath/QuickMath.cpp",
    "RSPiX/Src/ORANGE/GameLib/Region.cpp",
    "RSPiX/Src/ORANGE/RString/rstring.cpp",
    "RSPiX/Src/ORANGE/GUI/scrollbar.cpp",
    "RSPiX/Src/ORANGE/GameLib/SHAPES.cpp",
    "RSPiX/Src/ORANGE/Parse/SimpleBatch.cpp",
    "RSPiX/Src/ORANGE/GameLib/SPRITE.cpp",
    "RSPiX/Src/ORANGE/str/str.cpp",
    "RSPiX/Src/ORANGE/GUI/txt.cpp",
    "RSPiX/Src/CYAN/Unix/uDialog.cpp",
    "RSPiX/Src/CYAN/Unix/uColors.cpp",
    "RSPiX/Src/CYAN/Unix/uPath.cpp",
    # WishPiX sources
    "WishPiX/Menu/menu.cpp",
    "WishPiX/Prefs/prefline.cpp",
    "WishPiX/Prefs/prefs.cpp",
    "WishPiX/ResourceManager/resmgr.cpp",
    "WishPiX/Spry/spry.cpp",
]

INCLUDES = [
    ".",
    "RSPiX",
    "RSPiX/Inc",
    "RSPiX/Src",
    "RSPiX/Src/BLUE",
    "RSPiX/Src/BLUE/unix",
    "RSPiX/Src/CYAN",
    "RSPiX/Src/CYAN/Unix",
    "RSPiX/Src/ORANGE",
    "RSPiX/Src/ORANGE/CDT",
    "RSPiX/Src/ORANGE/GameLib",
    "RSPiX/Src/ORANGE/File",
    "RSPiX/Src/ORANGE/MultiGrid",
    "RSPiX/Src/GREEN/Image",
    "WishPiX",
    "WishPiX/Spry",
]

COMMON_FLAGS = [
    "-O2",
    "-std=gnu++98",
    "-fsigned-char",
    "-DPLATFORM_UNIX",
    "-DLOCALE=US",
    "-DTARGET=POSTAL_2015",
    "-DALLOW_TWINSTICK",
    "-DNDEBUG",
    "-D_NDEBUG",
    "-sUSE_SDL=2",
    "-Wno-everything",
    "-fpermissive",
] + [f"-I{SRC / inc}" for inc in INCLUDES]

LINK_FLAGS = [
    "-O2",
    "-sUSE_SDL=2",
    "-sASYNCIFY=1",
    "-sASYNCIFY_STACK_SIZE=262144",
    "-sALLOW_MEMORY_GROWTH=1",
    "-sINITIAL_MEMORY=134217728",
    "-sSTACK_SIZE=4194304",
    "-sMODULARIZE=1",
    "-sEXPORT_NAME=createPostalModule",
    "-sINVOKE_RUN=0",
    "-sEXIT_RUNTIME=0",
    "-sNO_EXIT_RUNTIME=1",
    "-sFORCE_FILESYSTEM=1",
    "-lidbfs.js",
    '-sEXPORTED_RUNTIME_METHODS=["FS","IDBFS","callMain","cwrap","ccall","UTF8ToString","stringToUTF8"]',
]

env = os.environ.copy()
env["EMSDK"] = str(EMSDK_ROOT)
env["EM_CONFIG"] = str(EMSDK_ROOT / ".emscripten")
env["PATH"] = (
    str(EMSDK_ROOT / "upstream" / "emscripten") + os.pathsep +
    str(EMSDK_ROOT / "upstream" / "bin") + os.pathsep +
    str(EMSDK_ROOT / "node" / "22.16.0_64bit" / "bin") + os.pathsep +
    env.get("PATH", "")
)
# Find actual node/python dirs in emsdk
for sub in ("node", "python"):
    p = EMSDK_ROOT / sub
    if p.exists():
        for child in p.iterdir():
            if child.is_dir():
                b = child / "bin"
                env["PATH"] = str(b if b.exists() else child) + os.pathsep + env["PATH"]

def compile_one(rel_src: str, force: bool):
    src_path = SRC / rel_src
    obj_path = OBJ_DIR / (rel_src + ".o")
    obj_path.parent.mkdir(parents=True, exist_ok=True)
    if not force and obj_path.exists() and obj_path.stat().st_mtime >= src_path.stat().st_mtime:
        return (rel_src, True, "")
    cmd = [str(EMXX)] + COMMON_FLAGS + ["-c", str(src_path), "-o", str(obj_path)]
    proc = subprocess.run(cmd, env=env, capture_output=True, text=True)
    if proc.returncode != 0:
        return (rel_src, False, proc.stderr or proc.stdout)
    return (rel_src, True, "")

def main():
    force = "--clean" in sys.argv
    OBJ_DIR.mkdir(parents=True, exist_ok=True)
    OUT_DIR.mkdir(parents=True, exist_ok=True)

    # First ensure SDL2 port is cached in a single-threaded probe to avoid race
    workers = max(1, min(os.cpu_count() or 4, 12))
    print(f"Compiling {len(SRCS)} files with {workers} workers...", flush=True)

    # Compile first file alone so emscripten builds SDL2 port without race
    first_src, ok, err = compile_one(SRCS[0], force)
    if not ok:
        print(f"FAIL {first_src}:\n{err}", file=sys.stderr)
        sys.exit(1)

    failures = []
    done = 1
    with ThreadPoolExecutor(max_workers=workers) as ex:
        futs = {ex.submit(compile_one, s, force): s for s in SRCS[1:]}
        for fut in as_completed(futs):
            rel_src, ok, err = fut.result()
            done += 1
            if not ok:
                failures.append((rel_src, err))
                print(f"[{done}/{len(SRCS)}] FAIL {rel_src}", flush=True)
            elif done % 25 == 0 or done == len(SRCS):
                print(f"[{done}/{len(SRCS)}] compiled...", flush=True)

    if failures:
        print(f"\n{len(failures)} files failed to compile:", file=sys.stderr)
        for rel_src, err in failures[:10]:
            print(f"\n=== {rel_src} ===\n{err[:1500]}", file=sys.stderr)
        sys.exit(1)

    objs = [str(OBJ_DIR / (s + ".o")) for s in SRCS]
    out_js = OUT_DIR / "postal.js"
    print(f"Linking -> {out_js}...", flush=True)
    link_cmd = [str(EMXX)] + objs + LINK_FLAGS + ["-o", str(out_js)]
    proc = subprocess.run(link_cmd, env=env, capture_output=True, text=True)
    if proc.returncode != 0:
        print("LINK FAILED:\n" + (proc.stderr or proc.stdout), file=sys.stderr)
        sys.exit(1)

    wasm_size = (OUT_DIR / "postal.wasm").stat().st_size / (1024 * 1024)
    print(f"SUCCESS! Built {out_js} and postal.wasm ({wasm_size:.2f} MB)", flush=True)

if __name__ == "__main__":
    main()
