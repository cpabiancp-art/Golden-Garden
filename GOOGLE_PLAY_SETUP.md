# Publikacja Golden Orchard w Google Play + Reklamy AdMob

Projekt jest już gotowy do zapakowania jako aplikacja Android (**Capacitor + Google AdMob**).
Ma już wbudowane:
- **Reklamę z nagrodą (+3 Podpowiedzi)** — gdy skończą się podpowiedzi.
- **Reklamę z nagrodą (Second Chance)** — raz na rundę pozwala wyczyścić środek planszy po przegranej i grać dalej.
- **Rzadką reklamę pełnoekranową (Interstitial)** — maksymalnie raz na 3 zakończone rundy/poziomy.
- **Baner adaptacyjny na dole** — widoczny wyłącznie podczas gry na Androidzie.
- **Zgodność z RODO/UMP i Google Play Families** (`maxAdContentRating: General`, tryb bezpieczny dla dzieci).
- **Politykę prywatności** dostępną prosto z ekranu startowego (przycisk *Privacy*).

---

## Krok 1: Utwórz konto Google AdMob i jednostki reklamowe
1. Wejdź na [admob.google.com](https://admob.google.com/) i utwórz nową aplikację **Android** o nazwie **Golden Orchard**.
2. Skopiuj **App ID** (wygląda tak: `ca-app-pub-XXXXXXXXXXXXXXXX~YYYYYYYYYY`).
3. Utwórz 3 jednostki reklamowe:
   - **Banner** (doł ekranu)
   - **Interstitial** (pełnoekranowa między rundami)
   - **Rewarded** (+3 podpowiedzi / Second Chance)

---

## Krok 2: Wpisz swoje prawdziwe ID przed publikacją
1. Skopiuj `.env.example` do `.env.production` i uzupełnij:
   ```env
   VITE_ADMOB_BANNER_ID="ca-app-pub-XXXX/BBBB"
   VITE_ADMOB_INTERSTITIAL_ID="ca-app-pub-XXXX/IIII"
   VITE_ADMOB_REWARDED_ID="ca-app-pub-XXXX/RRRR"
   VITE_ADMOB_TESTING="false"
   VITE_ADMOB_CHILD_SAFE="true"
   ```
   *(Na czas testów zostaw `VITE_ADMOB_TESTING="true"` — gra automatycznie użyje bezpiecznych reklam testowych Google!)*

---

## Krok 3: Wygeneruj projekt Android (Capacitor)
Uruchom na swoim komputerze (wymagany Node.js 20+ oraz Android Studio):

```bash
npm install
npm run build
npm run cap:add-android
npm run cap:sync
```

Następnie otwórz plik `android/app/src/main/AndroidManifest.xml` i wklej swój **AdMob App ID** wewnątrz tagu `<application>`:

```xml
<meta-data
    android:name="com.google.android.gms.ads.APPLICATION_ID"
    android:value="ca-app-pub-XXXXXXXXXXXXXXXX~YYYYYYYYYY"/>
```

*(Na czas testów możesz użyć oficjalnego testowego App ID Google: `ca-app-pub-3940256099942544~3347511713`.)*

---

## Krok 4: Zbuduj podpisany plik `.aab` w Android Studio
```bash
npm run cap:android
```
1. W Android Studio wybierz **Build → Generate Signed App Bundle / APK…**
2. Wybierz **Android App Bundle (.aab)**.
3. Utwórz swój plik klucza (`.jks`) i zapisz hasło w bezpiecznym miejscu (bez niego nie wydasz później aktualizacji!).
4. Wybierz wariant **release** — gotowy plik `.aab` znajdziesz w `android/app/release/`.

---

## Krok 5: Wrzuć do Google Play Console
1. Zarejestruj konto **Google Play Developer** (jednorazowa opłata **25 USD**).
2. Utwórz aplikację **Golden Orchard** i wgraj plik `.aab`.
3. Uzupełnij wymagane sekcje:
   - **Privacy Policy URL**: wstaw link do tej samej polityki prywatności, którą masz w `src/components/PrivacyPolicyModal.tsx` (np. na darmowej stronie GitHub Pages / Twojej domenie) i wpisz w niej swój e-mail kontaktowy.
   - **Ads**: zaznacz *Yes, my app contains ads*.
   - **Data Safety**: wskaż, że Google AdMob zbiera identyfikator urządzenia / dane diagnostyczne do reklam (zgodnie z dokumentacją Google AdMob Data Safety).
   - **Target Audience**:
     - Jeśli chcesz uniknąć dodatkowych wymagań **Families Policy**, ustaw grupę docelową **13+**.
     - Jeśli zaznaczysz dzieci poniżej 13 lat, zostaw `VITE_ADMOB_CHILD_SAFE="true"` — kod już ustawia oceny treści **General (G)** oraz reklamy niespersonalizowane.
4. Dla **nowych kont prywatnych** Google wymaga testów zamkniętych (**Closed Testing**): minimum **12 testerów** musi zainstalować aplikację i pozostać zapisanych przez **14 kolejnych dni**, zanim odblokuje się publikacja dla wszystkich.
