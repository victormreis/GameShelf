# 🎮 GameShelf

> Your personal game collection, tracked. Built with React + Firebase + RAWG API.

---

## 🚀 Quick Start

### 1 — Install dependencies
```bash
npm install
```

### 2 — Configure environment variables
```bash
cp .env.example .env
```
Open `.env` and fill in:

| Variable | Where to get it |
|---|---|
| `VITE_RAWG_API_KEY` | [rawg.io/apidocs](https://rawg.io/apidocs) — free account |
| `VITE_FIREBASE_*`   | Firebase Console → Project Settings → Your apps |

### 3 — Firebase setup checklist
In your Firebase project:
- [ ] Enable **Authentication → Google sign-in provider**
- [ ] Create a **Firestore Database** (start in test mode or use the rules below)
- [ ] Add `localhost` to **Authorized domains** (Auth → Settings)

**Firestore security rules (paste in Firebase Console):**
```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId}/shelf/{gameId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
  }
}
```

### 4 — Run the app
```bash
npm run dev
```
Open [http://localhost:5173](http://localhost:5173)

---

## 📁 Project Structure
```
src/
├── components/
│   ├── GameCard/       # Game card with quick-add buttons
│   ├── Loader/         # Spinner component
│   ├── Navbar/         # Sticky top navigation
│   └── StatusBadge/    # Coloured status pill
├── context/
│   ├── AuthContext.jsx # Firebase Auth state
│   └── ShelfContext.jsx# Firestore shelf CRUD + real-time sync
├── hooks/
│   └── useDebounce.js  # Debounce hook used for search
├── pages/
│   ├── Home/           # Discover — trending, top-rated, search
│   ├── GameDetail/     # Full game info + screenshots
│   ├── Shelf/          # User's collection with filter/sort
│   ├── Stats/          # Charts: status breakdown, genres, recent
│   └── Login/          # Google OAuth login page
├── services/
│   ├── firebase.js     # Firebase init
│   └── rawg.js         # RAWG API helpers
├── App.jsx             # Router + protected routes
├── main.jsx            # Entry point
└── index.css           # Global dark theme CSS variables
```

---

## ✅ Requirements Coverage

| Requirement | Implementation |
|---|---|
| React JS | Vite + React 18 |
| Multi-page (no reload) | React Router v6 |
| Components organized | `/components` + `/pages` |
| Function components + Hooks | useState, useEffect, useCallback, useMemo, custom hooks |
| Firebase data management | Firestore real-time listener, Auth |
| External API | RAWG API (games data) |
| Great UI/UX | Dark gaming theme, responsive, animations |
| No console errors | Clean implementation |

---

## 🔑 APIs Used
- **RAWG** — game data, search, screenshots
- **Firebase Auth** — Google sign-in
- **Firebase Firestore** — user shelf storage

---

## 📦 Build for production
```bash
npm run build
```
