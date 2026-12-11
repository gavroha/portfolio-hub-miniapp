#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")"

echo "Проверяю синтаксис JS..."
node --check js/config.js
node --check js/telegram.js
node --check js/app.js

VER="$(date +%Y%m%d%H%M)"
python3 - "$VER" <<'PY'
import re, sys
from pathlib import Path

ver = sys.argv[1]
p = Path("index.html")
text = p.read_text(encoding="utf-8")
updated = re.sub(r'(\.(?:css|js))(?:\?v=[^"\']+)?(["\'])', rf'\1?v={ver}\2', text)
p.write_text(updated, encoding="utf-8")
print(f"Версия кэша в index.html обновлена до ?v={ver}")
PY

MSG="${1:-Update miniapp config & prices ($VER)}"
git add -A
if git diff --cached --quiet; then
  echo "Нет новых изменений для публикации."
  exit 0
fi

git commit -m "$MSG"
git push -u origin main
echo "Готово! Обновление появится на GitHub Pages через 30–60 секунд."
