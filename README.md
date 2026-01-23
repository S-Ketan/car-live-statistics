
# Car Live Statistics
  -Car Live Statistics ist eine webbasierte Anwendung zur Analyse und Visualisierung fahrzeugbezogener Sensordaten in Echtzeit sowie über definierte Zeiträume.
  -Das System ermöglicht die strukturierte Auswertung von Fahrten, Sensoren und Leistungskennzahlen wie Drehzahl, Geschwindigkeit, Kraftstoffverbrauch und Bremsverschleiß.
  -Zusätzlich stellt eine Protokollseite eine chronologische Übersicht gespeicherter Fahrten, Messdaten und zugehöriger Anhänge zur dokumentierten Nachverfolgung bereit.

## Was enthalten ist
- Fahrzeuge, Sensoren, Messungen und Fahrten in MySQL via Prisma
- Protokollverwaltung mit Duplizieren und Anhängen
- JWT-basierte Authentifizierung mit Rollenvergabe
- Fahrzeugzustand (Batterie, Reifenabnutzung, Restlebensdauer) und Fahr-Metriken (RPM, Geschwindigkeit, Bremsen, Verbrauch)
- React-UI mit geschützten Routen, Protokollübersicht, Fahr-Charts und Profilverwaltung

## Repository-Struktur
- [backend](backend): NestJS-API, Prisma-Schema, MySQL docker-compose
- [frontend](frontend): Vite + React Dashboard
- [docs](docs): Wireframes und begleitende Unterlagen

## Voraussetzungen
- Node.js 20+ und npm
- Docker (für die mitgelieferte MySQL-Dev-Datenbank)

## Schnellstart
1) Abhängigkeiten installieren
```bash
npm install --prefix backend
npm install --prefix frontend
```

2) Umgebungsvariablen setzen
- Beispiele kopieren:
```bash
cp backend/.env.sample backend/.env
cp frontend/.env.sample frontend/.env
```
- Backend .env: `PORT`, `DATABASE_URL`, `SHADOW_DATABASE_URL`, `SWAGGER=1` um Swagger freizuschalten.
- Frontend .env: `VITE_API_BASE_URL` (z. B. http://localhost:3000) und `VITE_USER_ID` für den Demo-User.

3) Datenbank starten (aus `backend/`)
```bash
cd backend
docker compose up -d
```

4) Migrationen ausführen und Seed laden
```bash
npm run prisma generate
npx prisma migrate deploy
npm run prisma:seed       # Demodaten
npm run prisma:admin      # Demo-Admin anlegen
```

5) Services starten
```bash
# Backend (NestJS)
npm run start:dev --prefix backend

# Frontend (Vite)
npm run dev --prefix frontend -- --host --port 5173
```
Backend läuft standardmäßig auf http://localhost:3000 und bietet Swagger unter `/swagger`, wenn `SWAGGER=1` gesetzt ist. Frontend läuft auf http://localhost:5173.

## Backend (NestJS + Prisma)
- Einstieg und Pipes: [backend/src/main.ts](backend/src/main.ts) mit aktiviertem CORS und globaler Validierung.
- Datenmodell: siehe [backend/prisma/schema.prisma](backend/prisma/schema.prisma) (Users, Roles, Vehicles, Sensors, Measurements, Drives, Protocols, Attachments).
- Wichtige Endpunkte (Auswahl):
  - Auth & Users: `POST /users` (Registrierung), `POST /users/login` (JWT), `GET /users/profile` (mit `Authorization: Bearer <token>`), Rollenverwaltung via `POST/DELETE /users/:userId/roles/:roleId`.
  - Vehicles: `GET /vehicles`, `GET /vehicles/:id/dashboard?period=month|year`.
  - Sensors & Measurements: CRUD auf `/sensors`; Messwerte via `POST /measurements/sensor/:sensorId`, `GET /measurements/sensor/:sensorId?from&to`, `PATCH/DELETE /measurements/:id`.
  - Drives: `GET /drives?vehicleId&userId&from&to`, `GET /drives/:id`, `GET /drives/:id/measurements?from&to`, `POST /drives`, `PATCH/DELETE /drives/:id`, Gruppierung unter `GET /drives/group/by-vehicle`.
  - Protocols: `GET/POST /protocols`, `GET /protocols/:id`, `PATCH /protocols/:id`, `COPY /protocols/:id` (duplizieren), `DELETE /protocols/:id`.
  - Attachments: Anhängen an Fahrzeuge oder Protokolle via `POST /attachments/vehicle/:id` und `POST /attachments/protocol/:id`.
- Datenbank: MySQL über [backend/docker-compose.yml](backend/docker-compose.yml) und via Prisma-Migrationen initialisiert.
- Auth: JWT-Guards auf geschützten Routen, optional Swagger-Doku für Exploration.

## Frontend (React + Vite)
- Routing: definiert in [frontend/src/App.tsx](frontend/src/App.tsx) mit geschützten Routen für Dashboard, Fahrten, Protokolle, Fahrzeuge und Profile.
- State/Auth: [frontend/src/Contexts/ContextProvider.tsx](frontend/src/Contexts/ContextProvider.tsx) hält User + JWT in localStorage; `ProtectedRoute` schützt die Views.
- API-Zugriff: Fetch-Helper in [frontend/src/api](frontend/src/api) und [frontend/src/features/utils.ts](frontend/src/features/utils.ts) mit `VITE_API_BASE_URL`.
- Seiten (Kurzüberblick):
  - Dashboard-Kacheln zur Navigation.
  - Drive-Ansicht mit Fahrzeug-/Fahrtenwahl, Live-Metriken und Charts auf Basis von `/sensors` und `/measurements`.
  - Protokollübersicht und Detail mit Duplizieren- und Editier-Flows.
  - Fahrzeugzustand (Batterie, Reifenabnutzung, Lebensdauer) aus `/vehicles/:id/dashboard`.
  - Auth (Login/Register) und Profilbearbeitung.

## Entwicklungsskripte
- Backend: `npm run start:dev`, `npm run test`, `npm run test:e2e`, `npm run lint`, `npm run prisma:seed`, `npm run prisma:admin`.
- Frontend: `npm run dev`, `npm run build`, `npm run lint`, `npm run preview`.

## Tests
- Backend: Unit/E2E via Jest (`npm run test`, `npm run test:e2e`).
- Frontend: Linting via `npm run lint`. Komponententests bei Bedarf ergänzen (noch nicht konfiguriert).

## Tipps
- Backend und MySQL-Container während der React-Nutzung laufen lassen; viele Seiten erwarten Live-Daten.
- Bei Änderungen am Prisma-Schema: `npm run prisma generate` und Migration ausführen, dann API neu starten.
- Swagger UI (`/swagger`) hilft beim Inspektieren der Contracts während der Frontend-Entwicklung.
