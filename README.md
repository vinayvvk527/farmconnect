# 🌾 FarmConnect

> A rural services marketplace connecting South Indian village farmers with machinery and spraying service providers.

FarmConnect allows farmers to browse, book, and pay for agricultural services — tractors, tillers, harvesters, and drone/power sprayers — while giving service providers a dashboard to list their equipment and manage bookings. Admins control provider approvals and platform oversight.

---

## ✨ Features

### 👨‍🌾 Farmer
- OTP-based phone login (WhatsApp via Twilio)
- Browse machinery by type (Tractor, Tiller, Harvester)
- Browse spraying services by crop type
- Location-based machinery search
- Book services with date, notes, and area (acres)
- Simulated payment flow (UPI / Card / NetBanking / Cash)
- Track booking status in real time (Pending → Confirmed → In Progress → Completed)
- Cancel pending bookings
- Rate and review completed services
- In-app notification bell with booking updates

### 🚜 Service Provider
- Register with phone OTP (pending admin approval)
- Dashboard with booking stats and revenue
- Add / remove machinery listings
- Add / remove spraying service listings
- Accept, update, and complete bookings
- In-app notifications for new bookings

### 🛡️ Admin
- Secure login with phone + password (BCrypt)
- Approve or reject provider registrations
- View all users, providers, and bookings
- Platform-wide stats dashboard

---

## 🛠 Tech Stack

| Layer | Technology |
|---|---|
| Backend | Java 21, Spring Boot 3.2, Spring Security, Spring Data JPA |
| Database | PostgreSQL 15 |
| Auth | JWT (JJWT 0.12.5) + OTP via Twilio WhatsApp |
| Frontend | React 18, Vite 5, Tailwind CSS 3, React Router v6 |
| Containerisation | Docker, Docker Compose |
| HTTP Client | Axios (frontend), WebClient (backend) |
| Notifications | In-app bell + WhatsApp SMS (Twilio) |

---

## 🏗 Architecture

```
┌─────────────────────────────────────────────────────┐
│                   Docker Compose                    │
│                                                     │
│  ┌──────────┐    ┌──────────────┐    ┌───────────┐  │
│  │ postgres │◄───│   backend    │◄───│  frontend │  │
│  │ :5432    │    │ Spring Boot  │    │  Nginx    │  │
│  │          │    │ :8080        │    │  :3000    │  │
│  └──────────┘    └──────────────┘    └───────────┘  │
│                        │                            │
│                   Twilio API                        │
│                (WhatsApp OTP)                       │
└─────────────────────────────────────────────────────┘
```

- **Frontend** — React SPA served by Nginx. All `/api/` requests are proxied to the Spring Boot backend.
- **Backend** — Stateless REST API secured with JWT. Role-based access: `FARMER`, `PROVIDER`, `ADMIN`.
- **Database** — PostgreSQL with Hibernate auto DDL. Schema is created/updated on startup.
- **Auth** — Farmers and providers authenticate via phone OTP (WhatsApp). Admin uses phone + BCrypt password.

---

## 🚀 Getting Started

### Prerequisites
- [Docker Desktop](https://www.docker.com/products/docker-desktop/) installed and running
- A [Twilio](https://www.twilio.com) account (free trial works) for WhatsApp OTP

### 1. Clone the repo

```bash
git clone https://github.com/vinayvvk527/farmconnect.git
cd farmconnect
```

### 2. Configure environment variables

```bash
cp .env.example .env
```

Edit `.env` and fill in your values:

```env
# Database (leave defaults for local dev)
POSTGRES_DB=farmconnect
POSTGRES_USER=farmuser
POSTGRES_PASSWORD=farmpassword

# JWT — generate a strong secret
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production

# OTP expiry
OTP_EXPIRY_MINUTES=5

# Twilio WhatsApp
TWILIO_ACCOUNT_SID=ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
TWILIO_AUTH_TOKEN=your_auth_token_here
TWILIO_PHONE_NUMBER=+14155238886   # Twilio WhatsApp sandbox number

# Environment: dev = OTP logged to console, prod = OTP via WhatsApp
APP_ENV=dev
```

> **Tip:** Keep `APP_ENV=dev` during development — OTPs print to the backend console so you don't need Twilio credits.

### 3. Start the app

```bash
docker compose up --build
```

| Service | URL |
|---|---|
| Frontend | http://localhost:3000 |
| Backend API | http://localhost:8080/api |
| PostgreSQL | localhost:5432 |

### 4. Default credentials

The database is seeded automatically on first run.

| Role | Phone | Password | Notes |
|---|---|---|---|
| Admin | `9000000000` | `Admin@123` | Login at `/admin/login` |
| Provider (Ramu Machinery) | `9111111111` | OTP | Nandyal, AP |
| Provider (Krishna Agri) | `9222222222` | OTP | Kurnool, AP |
| Provider (Lakshmi Spraying) | `9333333333` | OTP | Ongole, AP |
| Farmer | any 10-digit number | OTP | Auto-registered on first login |

---

## 🔌 API Reference

### Auth
| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/send-otp` | Send OTP to farmer phone |
| POST | `/api/auth/verify-otp` | Verify OTP, returns JWT |
| GET | `/api/auth/me` | Get logged-in farmer profile |
| POST | `/api/auth/provider/register` | Register new provider |
| POST | `/api/auth/provider/send-otp` | Send OTP to provider phone |
| POST | `/api/auth/provider/verify-otp` | Provider login, returns JWT |
| POST | `/api/admin/login` | Admin login (phone + password) |

### Services (Public)
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/machinery` | List all available machinery |
| GET | `/api/machinery?type=TRACTOR` | Filter by type (TRACTOR / TILLER / HARVESTER) |
| GET | `/api/machinery/nearby?lat=&lng=&radius=` | Find machinery within radius (km) |
| GET | `/api/machinery/{id}` | Get single machinery |
| GET | `/api/spraying` | List all spraying services |
| GET | `/api/spraying?crop=rice` | Filter by crop type |
| GET | `/api/spraying/{id}` | Get single spraying service |

### Bookings (Farmer — requires JWT)
| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/bookings/machinery` | Book a machinery |
| POST | `/api/bookings/spraying` | Book a spraying service |
| GET | `/api/bookings/my` | Get my bookings |
| GET | `/api/bookings/{id}` | Get booking detail |
| PATCH | `/api/bookings/{id}/cancel` | Cancel a pending booking |

### Payments (Farmer — requires JWT)
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/payments/booking/{bookingId}` | Get payment status |
| POST | `/api/payments/confirm` | Confirm simulated payment |

### Reviews (Farmer — requires JWT)
| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/reviews` | Submit review for completed booking |
| GET | `/api/reviews/provider/{id}` | Get provider reviews + average rating |

### Provider Dashboard (requires Provider JWT)
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/provider/machinery` | My machinery listings |
| POST | `/api/provider/machinery` | Add machinery |
| DELETE | `/api/provider/machinery/{id}` | Remove machinery |
| GET | `/api/provider/spraying` | My spraying listings |
| POST | `/api/provider/spraying` | Add spraying service |
| DELETE | `/api/provider/spraying/{id}` | Remove spraying service |
| GET | `/api/provider/bookings` | My incoming bookings |
| PATCH | `/api/provider/bookings/{id}/status` | Update booking status |

### Admin Dashboard (requires Admin JWT)
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/admin/stats` | Platform stats |
| GET | `/api/admin/providers` | All providers (filter by status) |
| PATCH | `/api/admin/providers/{id}/approve` | Approve provider |
| PATCH | `/api/admin/providers/{id}/reject` | Reject provider |
| GET | `/api/admin/bookings` | All bookings |
| GET | `/api/admin/users` | All farmers |

### Notifications (requires JWT)
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/notifications/my` | Get my notifications |
| GET | `/api/notifications/unread-count` | Unread count |
| PATCH | `/api/notifications/{id}/read` | Mark one as read |
| PATCH | `/api/notifications/read-all` | Mark all as read |

---

## 📁 Project Structure

```
farmconnect/
├── backend/
│   ├── src/main/java/com/farmconnect/
│   │   ├── controller/        # REST controllers
│   │   ├── entity/            # JPA entities
│   │   ├── repository/        # Spring Data repositories
│   │   ├── service/           # OTP, Notification services
│   │   ├── security/          # JWT filter, SecurityConfig
│   │   └── config/            # DataLoader (seed data)
│   ├── src/main/resources/
│   │   └── application.yml
│   ├── Dockerfile
│   └── pom.xml
├── frontend/
│   ├── src/
│   │   ├── pages/             # Farmer pages
│   │   ├── pages/provider/    # Provider dashboard pages
│   │   ├── pages/admin/       # Admin dashboard pages
│   │   ├── components/        # Navbar, NotificationBell
│   │   └── api/axios.js       # Axios instance with JWT interceptor
│   ├── Dockerfile
│   ├── nginx.conf
│   └── vite.config.js
├── docker-compose.yml
├── .env.example
└── README.md
```

---

## 🔐 Security Notes

- `.env` is **git-ignored** — never commit real credentials
- JWT tokens expire in 7 days
- Admin password is BCrypt-hashed
- OTP expires in 5 minutes and is single-use
- Only `APPROVED` providers' services appear in public listings
- Spring Security enforces role-based access on every endpoint

---

## 📱 WhatsApp OTP Setup (Production)

1. Sign up at [twilio.com](https://www.twilio.com)
2. Go to **Messaging → Try it out → Send a WhatsApp message**
3. Note the sandbox keyword (e.g. `join yellow-tiger`)
4. Each user must WhatsApp `join yellow-tiger` to `+1 415 523 8886` once to activate
5. Set `APP_ENV=prod` in `.env` and restart

---

## 🗺 Roadmap

- [ ] Mobile app (React Native)
- [ ] Real Razorpay payment integration
- [ ] GPS-based real-time provider tracking
- [ ] Labour hiring marketplace
- [ ] Fertilizer and seed ordering
- [ ] Regional language support (Telugu, Kannada, Tamil)
- [ ] Redis for OTP storage (replace in-memory HashMap)

---

## 🤝 Contributing

Pull requests are welcome. For major changes, please open an issue first.

---

## 📄 License

MIT
