# 🐚 CappyLingoLab

🌐 **Opis, zrzuty ekranu i wskazówki dla nauczycieli:** [CappyLingoLab na CappySoft.pl](https://cappysoft.pl/2026/12/22/cappylingolab/)

**Gra bez jednego słowa, w której odkrywasz język kapibar.** Słuchasz gwizdów, pomruków i kliknięć, patrzysz, co się dzieje na łące, i odkrywasz, jak ten język działa. Potem w nim mówisz, a na końcu wymyślasz dla niego pismo. Gra edukacyjna od 10 lat. Działa w przeglądarce, bez instalacji, konta i internetu.

👉 **Uruchom:** [app.cappysoft.pl/CappyLingoLab](https://app.cappysoft.pl/CappyLingoLab/) albo otwórz `index.html` lub jednoplikową wersję `dist/CappyLingoLab.html`.

## Jak się gra

1. **Podsłuch.** Stara kapibara w kapeluszu coś mówi, a na łące to się dzieje.
2. **Muszle.** Każde usłyszane słowo ląduje na brzegu jako muszla. Muszle nie mają podpisów: trzeba ich posłuchać.
3. **Próba.** Układasz muszle w zdanie i dmiesz w róg. Kapibary robią dokładnie to, co usłyszą. Przy złej kolejności melon zjada kapibarę.
4. **Prośba.** Kapibara pokazuje w dymku, co chce usłyszeć. To zdania, których wcześniej nikt nie powiedział.
5. **Pismo.** Fala miesza muszle, a morze wyrzuca patyk. Od tej chwili na muszlach można rysować własne znaki.
6. **Ognisko.** Kapibary odgrywają zdania ułożone przez gracza, a pismo można pobrać jako plakat.

Sześć łąk: rzecz, czynność, kto komu, duży i mały, wiele i nie, zupełnie nowe zdania. Bez punktów, liczników i napisów w grze.

## Dla nauczyciela

Panel nauczyciela (czapka absolwenta na ekranie startowym) to jedyne miejsce z tekstem, po polsku i po angielsku.

- **Numer języka.** Ten sam numer daje całej klasie ten sam język. Na ekranie startowym widać jego flagę.
- **24 sprawdzone numery** na trzech poziomach trudności i **ręczne ustawianie gramatyki**.
- **Klucz**: opis gramatyki, słownik z dźwiękami i zdania do posłuchania.
- **Link dla klasy** z językiem i łąką startową.
- **Pytania do rozmowy** do każdej łąki.
- **Kształt dźwięków**: przycisk z falą pokazuje każde słowo jako rysunek, więc gra działa także bez słyszenia i przy wyłączonych głośnikach.

To uproszczony model języka. Prawdziwe kapibary też gwiżdżą i mruczą, ale nikt nie odkrył u nich gramatyki.

## Budowa

Czysty HTML, CSS i JavaScript, bez bibliotek. Rysunki i dźwięki powstają w kodzie.

| Plik | Zawartość |
| --- | --- |
| `js/lang.js` | generator języków: słowa, 216 gramatyk, układanie i rozumienie zdań (bez DOM) |
| `js/quest.js` | sześć łąk i dobór zadań (bez DOM) |
| `js/sound.js`, `js/art.js` | głosy kapibar i rysunki |
| `js/app.js` | gra: łąka, muszle, piasek, ognisko |
| `js/teacher.js` | panel nauczyciela |
| `tools/test.js` | testy języków i zadań |
| `tools/bundle.js` | wersja w jednym pliku |

```
node tools/test.js
node tools/bundle.js
```

Adres `#j=148` otwiera język numer 148, `&l=4` zaczyna od czwartej łąki, a `&g=01200` ustawia gramatykę ręcznie. Postęp i pismo zostają w pamięci przeglądarki, nic nie trafia na serwer.

## Program na Windows, macOS i Linux

Gotowe wersje, które działają bez internetu i przeglądarki, są w [wydaniach](https://github.com/thecappiestsoft/CappyLingoLab/releases/latest). Nie mają płatnego podpisu, więc przy pierwszym uruchomieniu system pokaże ostrzeżenie.

Buduje je GitHub Actions z folderu [`desktop/`](desktop): podnieś wersję w `desktop/package.json`, scal zmianę i dodaj tag z tym samym numerem, np. `v1.0.1`. Paczki trafią do szkicu wydania.

## Licencja

[MIT](LICENSE). W tworzeniu gry pomagała sztuczna inteligencja.

© 2026 [CappySoft.pl](https://cappysoft.pl)

## Dostępność

Stan dostępności (WCAG 2.2 AA) opisuje [DOSTEPNOSC.md](DOSTEPNOSC.md).
