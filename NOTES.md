# Notes

**1. Serwer MCP:** `fetch`, na poziomie projektu (`.mcp.json`). Pozwala pobierać dokumentację Express bez wychodzenia z Claude. Reguła `mcp__fetch__fetch` w `.claude/settings.json` zezwala tylko na pobieranie, a nie na cały serwer.

**2. Skill:** `course-api-routes`. Zapisuje, jak w tym projekcie pisze się trasy: kody 400 i 404, format `{ "error": "message" }`, dostęp do danych tylko przez `db/store.js`. Opis zaczyna się od „Używaj, gdy ktoś prosi o nowy adres w API…”, żeby skill odpalał się przy prośbie o trasę, a nie przy innych zadaniach. Test: [wpisz, czy Claude go użył].

**3. Komenda:** `/summarise`. Podsumowuje niezacommitowane zmiany i sprawdza, czy nie łamią zasad z CLAUDE.md. Warta skrótu, bo wykonuje to kilka razy przed commitem.

**4. Hook:** typ PreToolUse, dopasowany do narzędzia Bash. Blokuje polecenia zawierające `rm -rf`. Wybrałem „zapobiegaj”, a nie „reaguj”, bo skasowanych plików nie da się odzyskać. Wada: blokuje też samo wypisanie tego tekstu.

**5. Headless:** `claude -p` z `--allowedTools "Bash(git status:*)" "Bash(git diff:*)"`. Claude mógł tylko czytać zmiany, bez edycji plików i bez innych poleceń.