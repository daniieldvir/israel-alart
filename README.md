## Israel Alerts – לוח התראות וסטטיסטיקות

אפליקציית פולסטאק שמביאה **התראות בזמן אמת** מפיקוד העורף (דרך שרת Node.js פרוקסי), שומרת **היסטוריית התראות**, ומציגה **לוח סטטיסטיקות אינטראקטיבי** ב־Angular:

- **מפת ישראל אינטראקטיבית** עם חלוקה לאזורים.
- **גרף שעות** (Hours chart) לניתוח התפלגות התראות לפי שעות.
- **Top regions list** – רשימת אזורים עם מספר ההתראות הגבוה ביותר.
- **כרטיסי סיכום** (Summary cards) למספרי מפתח.

הפרונט נבנה עם Angular 21, standalone components, **signals** (`input()` / `output()`) ו־**control flow חדש** (`@if`, `@for`).

---

### מבנה הפרויקט

- `backend` – שרת Node.js (Express):
  - פרוקסי ל־Pikud HaOref (`alerts.json`).
  - בניית **היסטוריית התראות** שנשמרת בצד השרת.
  - REST API לצריכה ע״י ה־frontend (למשל: `/api/alerts/current`, `/api/alerts/history`).

- `frontend` – אפליקציית Angular:
  - עמוד `statistics` המרכז מפה, גרפים ורכיבי סיכום.
  - קומפוננטות גרפים (ApexCharts), מפה (Leaflet) ורשימות (Top regions).
  - שירות `AlertService` לצריכת ה־API מה־backend.

> חשוב: ההיסטוריה זמינה רק מרגע הפעלת השרת – הוא בונה אותה בזמן ריצה.

---

### התקנה

```bash
git clone <repo-url>
cd israel-alart

# התקנת תלויות backend
cd backend
npm install

# התקנת תלויות frontend
cd ../frontend
npm install
```

---

### הרצה בסביבת פיתוח

#### 1. הרצת ה־Backend

מהתקייה הראשית של הפרויקט:

```bash
# דרך הסקריפט הראשי
npm run backend:dev

# או ידנית
cd backend
npm run dev
```

השרת יאזין כברירת מחדל על פורט `3000`:

- `http://localhost:3000/api/alerts/current`
- `http://localhost:3000/api/alerts/history`

#### 2. הרצת ה־Frontend (Angular)

```bash
cd frontend
npm start   # שקול ל: ng serve
```

הפרונט יאזין בברירת מחדל על `http://localhost:4200/`.

ודא שה־backend רץ במקביל, כדי שהגרפים והמפה יקבלו נתונים.

---

### בניית הפרונט ל־Production

```bash
cd frontend
npm run build   # ng build
```

הקבצים יופיעו בתיקיית `dist/`.

---

### טכנולוגיות עיקריות

- **Frontend**:
  - Angular 21 (standalone components).
  - Angular signals (`input()`, `output()`).
  - Control flow חדש (`@if`, `@for`).
  - ApexCharts, Leaflet.

- **Backend**:
  - Node.js + Express.
  - `node-fetch`, `csv-parse`.

---

### פיתוח והרחבה

- ניתן להוסיף בקלות:
  - פילטרים מתקדמים (טווחי זמן, אזורים, סוגי התראות).
  - מדדים נוספים בכרטיסי הסיכום.
  - סוגי ויזואליזציה נוספים (bar, heatmap וכו').

מומלץ לשמור על שימוש עקבי ב־signals ו־control flow החדש בכל קומפוננטה Angular חדשה.

## Israel Alerts App

אפליקציית פולסטאק בסיסית שמביאה **התראות בזמן אמת** מפיקוד העורף (דרך שרת Node.js פרוקסי), ושומרת **היסטוריית התראות** כדי לאפשר צפייה בדאטה ישן. בצד הלקוח מתוכננת אפליקציית Angular מודרנית (standalone components, signals, ו־control flow חדש).

### מבנה הפרויקט

- `backend` – שרת Node.js (Express) שמתקשר עם `alerts.json` של פיקוד העורף:
  - `/api/alerts/current` – התראות פעילות בזמן אמת.
  - `/api/alerts/history` – היסטוריית התראות שנאספה מאז שהשרת רץ (נשמרת בקובץ JSON).
- `frontend` – קוד Angular (שנוסיף בהמשך) שיצרוך את ה־API:
  - קומפוננטה להתראות בזמן אמת.
  - קומפוננטה להיסטוריית התראות.

> שימי לב: ההיסטוריה תהיה זמינה רק מרגע הפעלת השרת, כי אנחנו בונים בעצמנו מאגר היסטורי על בסיס polling.

### הרצה ראשונית (Backend)

```bash
cd backend
npm install
npm run dev
```

השרת יאזין כברירת מחדל על פורט `3000`. נשתמש בו מאוחר יותר מאפליקציית Angular (`http://localhost:3000/api/...`).

### המשך עבודה (Frontend Angular)

בשלב הבא נוסיף:

- קוד Angular עם:
  - שימוש ב־signals חדשים (`input()`, `output()`).
  - שימוש ב־`@if` / `@for` במקום `*ngIf` / `*ngFor`.
- שירות `AlertsService` שידבר עם ה־backend.

ניתן יהיה ליצור פרויקט Angular באמצעות `ng new` ולהעתיק אליו את הקוד שנוסיף בתיקיית `frontend`.

