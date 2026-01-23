
# Car Live Statistics

Eine Webanwendung zur Visualisierung von Fahrzeugdaten in Echtzeit. Man kann Fahrten überwachen, Sensordaten abrufen und Metriken wie Drehzahl, Geschwindigkeit, Kraftstoffverbrauch und Bremsenverschleiß verfolgen.

## Features

- Fahrzeug-, Sensor- und Messdatenverwaltung
- Protokolle mit Anhängen
- JWT-Authentifizierung
- Dashboard mit Fahrzeugstatus
- Charts für Fahrtdaten
- Rollenverwaltung

## Projektstruktur

- `backend/` - NestJS API mit Prisma und MySQL
- `frontend/` - React + Vite
- `docs/` - Dokumentation

## Voraussetzungen

- Node.js 20+ und npm
- Docker und docker-compose

## Projekt einrichten

### 1. Repository klonen

```bash
git clone https://gitlab.hof-university.de/yassinebeddd/fs-winter-semester-project.git
cd fs-winter-semester-project
```

### 2. Dependencies installieren

```bash
npm install --prefix backend
npm install --prefix frontend
```

### 3. Environment-Dateien konfigurieren

```bash
cp backend/.env.sample backend/.env
cp frontend/.env.sample frontend/.env
```

Passe die Werte in den `.env`-Dateien an (siehe `.env.sample` für Beispiele).

Wichtig für VM: In `frontend/.env` die VM-IP statt `localhost` eintragen, wenn du von außen zugreifst.

### 4. Datenbank starten

```bash
cd backend
docker-compose up -d
cd ..
```

### 5. Datenbank migrieren und seeden

```bash
cd backend
npm run prisma generate
npx prisma migrate deploy
npm run prisma:seed     # Demo-Daten laden
npm run prisma:admin    # Admin-User erstellen
cd ..
```

### 6. Backend starten

```bash
npm run start:dev --prefix backend
```

Backend läuft auf `http://localhost:3000`  
Swagger-Docs verfügbar unter `/swagger` (wenn `SWAGGER=1` in `.env`)

### 7. Frontend starten

In einem neuen Terminal:

```bash
npm run dev --prefix frontend -- --host --port 5173
```

Frontend läuft auf `http://localhost:5173`

## Backend-Struktur

- Hauptdatei: [backend/src/main.ts](backend/src/main.ts)
- Datenbankschema: [backend/prisma/schema.prisma](backend/prisma/schema.prisma)
- Docker-Config: [backend/docker-compose.yml](backend/docker-compose.yml)

## Frontend-Struktur

- Routing: [frontend/src/App.tsx](frontend/src/App.tsx)
- Auth-Context: [frontend/src/Contexts/ContextProvider.tsx](frontend/src/Contexts/ContextProvider.tsx)
- API-Utils: [frontend/src/api](frontend/src/api)

Seiten: Dashboard, Fahrten, Protokolle, Fahrzeuge, Profil

## Nützliche Befehle

Backend:
```bash
npm run start:dev --prefix backend
npm run test --prefix backend
npm run lint --prefix backend
```

Frontend:
```bash
npm run dev --prefix frontend
npm run build --prefix frontend
npm run lint --prefix frontend
```

## Hinweise

- Backend und Datenbank müssen laufen, bevor du das Frontend nutzt
- Swagger unter `/swagger` hilft beim Testen der API
- Bei Schema-Änderungen: `npm run prisma generate` ausführen und API neu starten
