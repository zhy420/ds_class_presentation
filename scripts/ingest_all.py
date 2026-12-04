import io
import json
import os
import shutil
import zipfile

RAW_DIR = r"d:\数据结构课堂展示"
MODULES_DIR = r"d:\数据结构课堂展示\ds-course-portal\modules"

IGNORE_DIRS = {".vs", "x64", "debug", "release", "__macosx", ".git"}
IGNORE_EXTS = {
    ".exe", ".pdb", ".obj", ".ilk", ".idb", ".ipch", ".suo", ".db", ".vsidx",
    ".tlog", ".recipe", ".log", ".lastbuildstate", ".sln", ".vcxproj",
    ".filters", ".user", ".zip",
}

def decode_name(info: zipfile.ZipInfo) -> str:
    if info.flag_bits & 0x800:
        return info.filename
    try:
        raw = info.filename.encode("cp437")
    except UnicodeEncodeError:
        return info.filename
    for enc in ("utf-8", "gbk", "gb18030"):
        try:
            return raw.decode(enc)
        except Exception:
            pass
    return info.filename

def decode_text_to_utf8(data: bytes) -> str:
    for enc in ("utf-8-sig", "utf-8", "gb18030", "gbk"):
        try:
            return data.decode(enc)
        except Exception:
            pass
    return data.decode("utf-8", errors="replace")

def should_ignore(rel_path: str) -> bool:
    parts = [p.lower() for p in rel_path.replace("\\", "/").split("/") if p]
    if any(p in IGNORE_DIRS for p in parts):
        return True
    base = parts[-1] if parts else ""
    if base.startswith(".") or base.startswith("~$"):
        return True
    _, ext = os.path.splitext(base)
    if ext.lower() in IGNORE_EXTS:
        return True
    # Also ignore .vcxproj.filters / .vcxproj.user
    if ".vcxproj" in base:
        return True
    return False

def find_zip(keyword: str) -> str:
    for name in sorted(os.listdir(RAW_DIR)):
        if name.lower().endswith(".zip") and keyword in name:
            return os.path.join(RAW_DIR, name)
    raise FileNotFoundError(f"Zip matching '{keyword}' not found in {RAW_DIR}")

def extract_standard_zip(
    zf: zipfile.ZipFile,
    slug: str,
    rename_code: dict[str, str] | None = None,
    skip_files: set[str] | None = None,
    preserve_web_subdir: str | None = None,
):
    mod_dir = os.path.join(MODULES_DIR, slug)
    demos_dir = os.path.join(mod_dir, "demos")
    slides_dir = os.path.join(mod_dir, "slides")
    code_dir = os.path.join(mod_dir, "code")
    os.makedirs(demos_dir, exist_ok=True)
    os.makedirs(slides_dir, exist_ok=True)
    os.makedirs(code_dir, exist_ok=True)

    manifest = {"slug": slug, "demos": [], "pptx": None, "codes": []}

    for info in zf.infolist():
        if info.is_dir():
            continue
        full_name = decode_name(info).replace("\\", "/")
        if should_ignore(full_name):
            continue
        base = os.path.basename(full_name)
        if skip_files and base in skip_files:
            continue
        ext = os.path.splitext(base)[1].lower()
        data = zf.read(info)

        # Preserve multi-file website directory (e.g. website/index.html + css + js + assets/)
        if preserve_web_subdir and f"/{preserve_web_subdir}/" in f"/{full_name}":
            idx = f"/{full_name}".find(f"/{preserve_web_subdir}/")
            rel_web = full_name[idx:] if idx >= 0 else full_name
            rel_web = rel_web.lstrip("/")
            out_path = os.path.join(demos_dir, rel_web.replace("/", os.sep))
            os.makedirs(os.path.dirname(out_path), exist_ok=True)
            with open(out_path, "wb") as f:
                f.write(data)
            if ext in (".html", ".htm"):
                manifest["demos"].append(rel_web)
            continue

        if ext in (".cpp", ".c", ".h", ".py"):
            out_name = (rename_code or {}).get(base, base)
            out_path = os.path.join(code_dir, out_name)
            text = decode_text_to_utf8(data)
            with open(out_path, "w", encoding="utf-8", newline="\n") as f:
                f.write(text)
            manifest["codes"].append(out_name)
        elif ext in (".pptx", ".ppt"):
            out_path = os.path.join(slides_dir, base)
            with open(out_path, "wb") as f:
                f.write(data)
            manifest["pptx"] = base
        elif ext in (".html", ".htm"):
            out_path = os.path.join(demos_dir, base)
            with open(out_path, "wb") as f:
                f.write(data)
            manifest["demos"].append(base)
        elif ext in (".css", ".js", ".png", ".jpg", ".jpeg", ".svg", ".webp", ".gif"):
            out_path = os.path.join(demos_dir, base)
            with open(out_path, "wb") as f:
                f.write(data)

    manifest["demos"].sort()
    manifest["codes"].sort()
    with open(os.path.join(mod_dir, "ingest-info.json"), "w", encoding="utf-8") as f:
        json.dump(manifest, f, ensure_ascii=False, indent=2)
    print(f"[OK] {slug}: demos={manifest['demos']} | pptx={manifest['pptx']} | codes={manifest['codes']}")
    return manifest

def main():
    jobs = [
        ("ch02-doubly-circular-list", "冯天姿", {}),
        ("ch02-merge-seqlist", "付雅嫚", {}),
        ("ch02-josephus", "史越文", {}),
        ("ch02-polynomial", "崔杨焱", {}),
        ("ch03-seq-stack", "张世雄", {}),
        ("ch03-expression", "杨尊昊", {}),
        ("ch03-hanoi", "樊冰", {}),
        ("ch03-maze", "梁晨", {}),
        ("ch04-kmp", "石雨煊", {}),
        ("ch04-string-sparse", "田连全", {}),
        ("ch06-binary-trinary-link", "窦淋鑫", {}),
        (
            "ch06-recursive-traversal",
            "聂宇昂",
            {"skip_files": {"MazePath.c"}, "preserve_web_subdir": "website"},
        ),
        ("ch06-iterative-traversal", "郭倩茹", {}),
    ]

    summary = []
    for slug, kw, opts in jobs:
        zp = find_zip(kw)
        with zipfile.ZipFile(zp, "r") as zf:
            summary.append(extract_standard_zip(zf, slug, **opts))

    # Nested zips inside 郭文一 archive
    guo_zip = find_zip("郭文一")
    with zipfile.ZipFile(guo_zip, "r") as outer:
        for info in outer.infolist():
            name = decode_name(info)
            if name.endswith(".zip"):
                inner_bytes = outer.read(info)
                with zipfile.ZipFile(io.BytesIO(inner_bytes), "r") as inner:
                    if "层次" in name:
                        summary.append(
                            extract_standard_zip(
                                inner,
                                "ch06-level-order",
                                rename_code={"源.cpp": "二叉树层次遍历.cpp"},
                            )
                        )
                    elif "先序" in name:
                        summary.append(
                            extract_standard_zip(
                                inner,
                                "ch06-reconstruct-tree",
                                rename_code={"源.cpp": "先序中序还原二叉树.cpp"},
                            )
                        )

    print(f"\nTotal modules extracted cleanly: {len(summary)}")

if __name__ == "__main__":
    main()
