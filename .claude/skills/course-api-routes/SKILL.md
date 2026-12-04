---
name: course-api-routes
description: Używaj, gdy ktoś prosi o nowy adres w API albo o zmianę istniejącego adresu (np. dodaj endpoint, zmień obsługę zapytania). Pilnuje kodów 400 i 404 oraz formatu błędu { "error": "message" }.
---

Przy każdym nowym lub zmienionym adresie:
- Sprawdź dane od użytkownika i zwróć 400, gdy czegoś brakuje.
- Gdy rekord nie istnieje, zwróć 404.
- Każdy błąd zwracaj w formie { "error": "message" }.
- Dane czytaj i zapisuj tylko przez db/store.js.