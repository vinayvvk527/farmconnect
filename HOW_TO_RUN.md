# FarmConnect — How to Run Locally with Docker

## Prerequisites
- Docker Desktop installed and running
- Git (optional)

---

## Step 1 — Setup environment variables

```bash
cp .env.example .env
```

The defaults in `.env` work for local development as-is.
Leave `APP_ENV=dev` — OTP will be printed to the backend console (no SMS sent).

---

## Step 2 — Start everything with Docker Compose

```bash
docker compose up --build
```

This starts 3 containers:
| Container | What it does | Port |
|---|---|---|
| `farmconnect-db` | PostgreSQL database | 5432 |
| `farmconnect-backend` | Spring Boot REST API | 8080 |
| `farmconnect-frontend` | React app (via Nginx) | 3000 |

First build takes 3–5 minutes (Maven downloads dependencies).
Subsequent starts are fast.

---

## Step 3 — Open the app

Visit: **http://localhost:3000**

---

## How OTP works in dev mode

When you enter your phone number and click "Send OTP":
1. Check the backend container logs for the OTP
2. Run this in a new terminal to watch logs live:

```bash
docker logs farmconnect-backend -f
```

Look for a line like:
```
📱 [DEV MODE] OTP for 9876543210: 482910
```

Enter that OTP in the app to log in.

---

## Stopping

```bash
docker compose down
```

To also delete the database volume (fresh start):
```bash
docker compose down -v
```

---

## Project Structure

```
farmconnect/
├── docker-compose.yml       ← Orchestrates all 3 services
├── .env                     ← Your local environment variables
├── .env.example             ← Template (commit this, not .env)
│
├── backend/                 ← Spring Boot (Java 21)
│   ├── Dockerfile
│   ├── pom.xml
│   └── src/main/java/com/farmconnect/
│       ├── FarmConnectApplication.java
│       ├── config/SecurityConfig.java
│       ├── security/        ← JwtUtil, JwtFilter
│       ├── entity/          ← User, Provider, Machinery, SprayingService, Booking, Review
│       ├── repository/      ← JPA Repositories
│       ├── service/         ← OtpService
│       └── controller/      ← Auth, Machinery, Spraying, Booking, Review
│
└── frontend/                ← React + Vite + Tailwind CSS
    ├── Dockerfile
    ├── nginx.conf
    └── src/
        ├── App.jsx           ← Routes
        ├── api/axios.js      ← API client with JWT
        ├── components/Navbar.jsx
        └── pages/
            ├── Login.jsx          ← Phone number entry
            ├── OtpVerify.jsx      ← OTP entry
            ├── Dashboard.jsx      ← Home screen
            ├── MachineryList.jsx  ← Browse tractors/tillers/harvesters
            ├── MachineryBook.jsx  ← Pick date & confirm
            ├── SprayingList.jsx   ← Browse spraying services
            ├── SprayingBook.jsx   ← Pick crop, area, date
            ├── MyBookings.jsx     ← Booking history
            ├── BookingDetail.jsx  ← Status tracker + cancel
            └── AddReview.jsx      ← Star rating + comment
```

---

## API Endpoints Summary

### Auth
| Method | URL | Auth | Description |
|---|---|---|---|
| POST | /api/auth/send-otp | No | Send OTP to phone |
| POST | /api/auth/verify-otp | No | Verify OTP → get JWT |
| GET | /api/auth/me | Yes | Get current user |

### Machinery
| Method | URL | Auth | Description |
|---|---|---|---|
| GET | /api/machinery | No | List all (filter by ?type=TRACTOR) |
| GET | /api/machinery/nearby | No | Find by lat/lng radius |
| GET | /api/machinery/{id} | No | Get single item |

### Spraying
| Method | URL | Auth | Description |
|---|---|---|---|
| GET | /api/spraying | No | List all (filter by ?crop=rice) |
| GET | /api/spraying/{id} | No | Get single item |

### Bookings
| Method | URL | Auth | Description |
|---|---|---|---|
| POST | /api/bookings/machinery | Yes | Book machinery |
| POST | /api/bookings/spraying | Yes | Book spraying |
| GET | /api/bookings/my | Yes | My booking history |
| GET | /api/bookings/{id} | Yes | Get booking + status |
| PATCH | /api/bookings/{id}/status | Yes | Update status (provider) |
| PATCH | /api/bookings/{id}/cancel | Yes | Cancel booking |

### Reviews
| Method | URL | Auth | Description |
|---|---|---|---|
| POST | /api/reviews | Yes | Submit review |
| GET | /api/reviews/provider/{id} | No | Provider reviews + avg rating |
