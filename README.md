# LHT Bank – Frontend

Frontend of **LHT Bank**, an online banking web application built as a team project for the course
ITI0302 (Web Applications) at TalTech in 2025.

The idea of the project was a digital bank designed for the students and staff of Tallinn University of Technology.
Besides regular banking features such as transfers between users and transaction history, students can invest in
university startups, apply for student loans, buy insurance, chat with customer support and follow their finances on
a live dashboard.

> **Note:** LHT Bank is a fictional bank created for educational purposes only. It is not affiliated with any real bank
> or financial institution, and all names, domains and data used in the project are fictional.

Backend: [webproj-2025-back](https://github.com/martborn/webproj-2025-back)

## Features

- Registration, login and user profile
- Money transfers, transaction history and summary
- Live dashboard (Server-Sent Events)
- Startups – browse startups, view details, create your own and invest
- Student loans – apply for a loan and view your loans
- Insurance – browse and buy insurance policies
- Customer support chat (WebSocket / STOMP)

## Technologies

- React 19, TypeScript, Vite
- STOMP.js, SockJS
- ESLint
- Docker, nginx

## Running locally

The frontend expects the [backend](https://github.com/martborn/webproj-2025-back) to run on http://localhost:8080.

**With Node.js (development):**
```bash
npm install
npm run dev
```
Open http://localhost:5173. Requests to `/api` are proxied to the backend.

**With Docker:**
```bash
docker compose up -d
```
Open http://localhost:3000. nginx proxies `/api` and `/ws` to the backend running on the host.

## Authors

- Mart Born
- Märt Kurvet
- Pjotr Gortšakov
