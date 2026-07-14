# Mobile Repair Shop Management System

A full-stack web application for managing mobile repair shop operations.

## Technology Stack

| Layer | Technology |
|-------|-----------|
| Backend | Spring Boot 4.1.0 |
| Language | Java 21 |
| Database | PostgreSQL 14 |
| Security | Spring Security + JWT |
| Frontend | ReactJS 18 |
| HTTP Client | Axios |
| Routing | React Router v6 |
| Containerization | Docker |

## Prerequisites

- Java 21+
- Node.js 18+
- Docker Desktop

## Setup & Run

### 1. Start Database
```bash
docker-compose up -d
```

### 2. Start Backend
```bash
.\mvnw spring-boot:run
```

### 3. Start Frontend
```bash
npm install
npm run dev
```

## Access

| Service | URL |
|---------|-----|
| Frontend | http://localhost:5173 |
| Backend API | http://localhost:8080 |
| pgAdmin | http://localhost:5050 |

## Database Schema

- **users** — System users and technicians
- **customers** — Customer information
- **device_brands** — Device brand catalog
- **device_models** — Device model catalog
- **repairs** — Repair job tracking
- **payments** — Payment records

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/auth/login | User login |
| POST | /api/auth/register | User registration |
| POST | /api/auth/forgot-password | Forgot password |
| POST | /api/auth/change-password | Change password |
| GET | /api/customer | Get all customers |
| POST | /api/customer | Create customer |
| PUT | /api/customer/{id} | Update customer |
| PATCH | /api/customer/{id}/status | Activate/Deactivate |
| GET | /api/repair | Get all repairs |
| POST | /api/repair | Create repair |
| PATCH | /api/repair/{id}/status | Update repair status |
| GET | /api/payment | Get all payments |
| POST | /api/payment | Create payment |
| GET | /api/payment/repair/{id}/balance | Get repair balance |
| GET | /api/user | Get all users |
| POST | /api/user | Create user |
| GET | /api/devicebrand | Get all brands |
| POST | /api/devicebrand | Create brand |
| GET | /api/devicemodel | Get all models |
| POST | /api/devicemodel | Create model |

## Group Members

- Majid Abdalla Abdirahman
- Yahye Axmed Maxamuud
- Abdirahman Mohamed Farax
- Sadik Hussein Jamac

