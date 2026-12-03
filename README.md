# Personal Website — Portfolio & Collaboration Hub 🤝

## 📌 About The Project
**Personal Website** is a full-stack portfolio and freelance management platform. Visitors can create an account, message the owner directly, submit collaboration requests, and manage their contracts, all in one place. A dedicated admin dashboard lets the owner handle messages, review requests, and run the full contract lifecycle.

🌐 **Live Demo:** https://sanazazarnia.com

---
## 🧰 Tech Stack
Next.js · TypeScript · Tailwind CSS · ASP.NET Core · PostgreSQL · MinIO · Docker · GitHub Actions · Nginx · Linux (VPS) · Unit Testing

---

## ✨ Key Features

### 🔐 Authentication & Security
- **Flexible Sign-up:** Register with a phone number or email, with **email verification** (sent through Resend).
- **Secure Sessions:** JWT access tokens with **refresh-token** authentication, powered by Auth.js on the frontend.
- **Role-Based Access:** Next.js middleware protects routes by role (Admin / User) and redirects unauthenticated users to the login page with a return URL.
- **Validation:** Form validation with **Zod** on the client and dedicated validators on the server.

### 👤 User Experience
- **User Dashboard:** A personal space to view messages, requests, and contracts.
- **In-App Messaging:** Send messages to the admin, read replies in threaded conversations, and get **unread notifications**.
- **Collaboration Requests:** Submit a request describing the type and details of the website you need, and track its status in real time on your dashboard.
- **Contracts:** View your contracts, download the PDF, and submit your signed copy together with your signature image.
- **Smooth UX:** Paginated lists, status badges, and a stats bar for quick overviews.
- **Bilingual Interface:** Persian and English support.

### 🛡️ Admin Panel
- **Message Center:** Send messages to users, reply to conversations, and see new-message alerts on the dashboard.
- **Request Management:** Review requests and move them through `Pending → InProgress → Approved / Rejected`.
- **Contract Management:** Create contracts, attach PDFs, and control the lifecycle `Draft → PendingSignature → Active → Completed` (or `Cancelled`).
- **Automatic Contract Creation:** Approving a collaboration request automatically generates a draft contract for that user.

---

## 🔄 Core Workflow
1. A user submits a **collaboration request** (`Pending`).
2. The admin starts working on it (`InProgress`) and then approves or rejects it.
3. On approval, a **contract** is created automatically (`Draft`).
4. The admin uploads the PDF and sends it for signature (`PendingSignature`).
5. The user returns the signed PDF and signature image, and the admin activates the contract (`Active`) and later completes it (`Completed`).

---

## 🏗️ Architecture
- **Backend:** ASP.NET Core with **Clean Architecture** (API · Application · Infrastructure · Domain) and **MediatR** (CQRS), where thin controllers only handle HTTP.
- **Business Rules in the Domain:** Status transitions for requests and contracts are enforced inside the entities, so invalid state changes are rejected.
- **Data Layer:** **EF Core** with PostgreSQL, indexed and paginated queries.
- **File Storage:** Contract PDFs and signature images are stored in **MinIO** and served securely through the backend with ownership checks.
- **Frontend:** Next.js App Router with separate admin and user areas, **Server Actions**, and route handlers.

---

## 🗄️ Database
- **Engine:** PostgreSQL
- **Access:** Entity Framework Core migrations and entity configurations.

---

## 🚀 Deployment & DevOps
- **Unit Testing:** Tests run automatically in the CI pipeline on every push.
- **CI/CD with GitHub Actions:** Automated workflows handle testing, building, and deployment to the server.
- **Containerization:** The whole stack runs in Docker with Docker Compose.
- **Reverse Proxy:** Nginx sits in front of the containers and handles SSL and routing.
- **Hosting:** Deployed on a Linux VPS, with SSH keys and environment variables stored in GitHub Secrets.
- **Transparent Build History:** All build logs and deployment statuses are available in the **Actions tab** of this repository.

---

## 📬 Contact
Feel free to reach out for collaborations, inquiries, or opportunities:
- **Email:** sanazazarnia99@gmail.com
- **Website:** https://sanazazarnia.com

---

## ⚖️ License

**Source-Available — All Rights Reserved**

The source code is publicly viewable for portfolio and review purposes only. 
You are not granted any rights to copy, modify, distribute, sublicense, or use 
this software for any purpose, commercial or private, without written permission.

---
<p align="center">Built by Sanaz Azarnia (https://github.com/Sanaz-Azarnia) with Next.js, ASP.NET Core, and PostgreSQL.
Containerized with Docker and deployed to a VPS using a GitHub Actions CI/CD pipeline.</p>
