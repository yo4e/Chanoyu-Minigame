"""Bundle the already-built game for offline use, development and npm."""

import json
from pathlib import Path
import subprocess
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo

ROOT = Path(__file__).resolve().parent
OUT = ROOT / "artifacts"

GAME = {
    "index.html", "LICENSE", "README.md", "THIRD_PARTY.md",
    "examples/iframe.html", "examples/module.html", "dist/matcha.js", "src/game.js",
}
SOURCE = {
    "assets/teahouse.jpg", "src/style.css", "src/matcha.js", "src/sound.js",
    "src/guide.js", "src/start.js", "src/tea.js", "src/view.js", "src/whisk.js",
    "build.mjs", "package.json", "package-lock.json", ".gitignore",
    "package_release.py", "test/game.test.mjs", "test/browser.mjs",
}


def write_zip(destination, names, contents):
    # ZipInfo defaults to 1980-01-01. Ignore local timestamps and permissions.
    with ZipFile(destination, "w") as archive:
        for name in sorted(names):
            entry = ZipInfo(name)
            entry.create_system = 3
            entry.external_attr = 0o100644 << 16
            archive.writestr(entry, contents[name], compress_type=ZIP_DEFLATED, compresslevel=9)


def main():
    package = json.loads((ROOT / "package.json").read_text(encoding="utf-8"))
    # Public download names follow the project. The npm import stays stable.
    title = package["repository"].rsplit("/", 1)[-1]
    game = title.split("-")[0]
    version = package["version"]

    release = GAME.copy()
    if (ROOT / "README.en.md").is_file():
        release.add("README.en.md")
    source = release | SOURCE
    # Read both manifests up front so missing files cannot produce partial ZIPs.
    contents = {name: (ROOT / name).read_bytes() for name in sorted(source)}
    OUT.mkdir(exist_ok=True)
    (OUT / f"{game}.html").write_bytes(contents["index.html"])
    write_zip(OUT / f"{title}-v{version}.zip", release, contents)
    write_zip(OUT / f"{game}-Source-v{version}.zip", source, contents)
    subprocess.run(
        ["npm", "pack", "--offline", "--ignore-scripts", "--pack-destination", "artifacts"],
        cwd=ROOT, check=True,
    )


if __name__ == "__main__":
    main()
