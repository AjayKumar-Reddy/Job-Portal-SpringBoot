# 🚀 JobPortal - AI-Powered Microservices Platform

<div align="center">

![Java](https://img.shields.io/badge/Java-21-orange?style=for-the-badge&logo=java)
![Spring Boot](https://img.shields.io/badge/Spring_Boot-3.3.5-green?style=for-the-badge&logo=spring)
![Spring Cloud](https://img.shields.io/badge/Spring_Cloud-2023.0.3-blue?style=for-the-badge&logo=spring)
![React](https://img.shields.io/badge/React-19-blue?style=for-the-badge&logo=react)
![MySQL](https://img.shields.io/badge/MySQL-8.0-4479A1?style=for-the-badge&logo=mysql)
![Redis](https://img.shields.io/badge/Redis-7.0-DC382D?style=for-the-badge&logo=redis)
![Kafka](https://img.shields.io/badge/Kafka-7.4-black?style=for-the-badge&logo=apache-kafka)
![Docker](https://img.shields.io/badge/Docker-Compose-2496ED?style=for-the-badge&logo=docker)

</div>

## 📖 Overview

**JobPortal** is an advanced, full-stack recruitment platform built using a robust **Microservices Architecture**. It bridges the gap between companies and talent with an intuitive Neo-Brutalism UI and a highly scalable backend.

The platform integrates **Google Gemini AI** for intelligent features like resume parsing, cover letter generation, and an interactive job search assistant. Under the hood, it leverages **Spring Boot 3.3.5**, **Java 21**, **Apache Kafka** for event-driven messaging, and **Redis** for high-performance caching.

---

## 🏗️ Architecture

The backend is composed of several specialized microservices, orchestrated using Docker Compose and managed via Spring Cloud Netflix Eureka.

### Core Services:
*   **`api-gateway` (Port 8080)**: The single entry point. Handles routing, CORS, and forwards OAuth2 callbacks.
*   **`eureka-server` (Port 8761)**: Service discovery registry. Allows dynamic routing without hardcoded IPs.
*   **`user-service` (Port 8081)**: Manages authentication (JWT & GitHub OAuth2), role-based access control, and user profiles.
*   **`job-service` (Port 8082)**: Manages job postings, companies, and utilizes **Redis** for caching high-traffic reads.
*   **`application-service` (Port 8083)**: Manages the job application lifecycle. Acts as a **Kafka Producer** for application status events.
*   **`notification-service` (Port 8084)**: Acts as a **Kafka Consumer**. Listens to system events and dispatches asynchronous notifications.
*   **`ai-service` (Port 8085)**: A dedicated AI engine utilizing **Spring AI** and Google Gemini to provide resume parsing, cover letter generation, and chat support.

---

## ✨ Key Features

### 🔐 Advanced Security
*   **Stateless JWT Authentication**: Secure session management with Redis-backed token blacklisting for safe logouts.
*   **OAuth2 GitHub Login**: One-click registration and login for developers.
*   **Strict RBAC**: Secure endpoints segmented by `CANDIDATE`, `RECRUITER`, and `ADMIN` roles.

### 🤖 AI-Powered Capabilities
*   **Smart Resume Parsing**: Automatically extracts skills, experience, and contact info from uploaded PDFs.
*   **Cover Letter Generator**: AI drafts personalized cover letters tailored to specific job descriptions.
*   **AI Chat Assistant**: Conversational bot that recommends jobs and answers platform questions using RAG (Retrieval-Augmented Generation).

### 👨‍💼 For Recruiters
*   **Company Management**: Create and maintain rich company profiles.
*   **Job Posting**: Post new job openings with detailed requirements and competitive salaries.
*   **Application Tracking**: Manage applicant pipelines and update statuses (`APPLIED`, `SHORTLISTED`, `HIRED`, `REJECTED`) dynamically.

### 👨‍💻 For Candidates
*   **Advanced Job Search**: Filter jobs by keyword, location, and type, backed by lightning-fast Redis caching.
*   **Easy Apply**: 1-click application submission.
*   **Real-time Tracking**: Track application lifecycle via dashboard notifications.

---

## 🚀 Getting Started (Docker Environment)

The entire backend infrastructure is containerized.

### Prerequisites
*   **Docker Desktop** (or Docker + Docker Compose)
*   **Node.js 18+** and **npm**
*   **Google Gemini API Key** (for AI features)

### 1. Environment Configuration

1. Clone the repository:
   ```bash
   git clone https://github.com/yourusername/job-portal.git
   cd job-portal
   ```
2. Create your `.env` file in the root directory (refer to `.env.example`):
   ```env
   # Database Credentials
   SPRING_DATASOURCE_USERNAME=root
   SPRING_DATASOURCE_PASSWORD=your_password

   # JWT Secret (Base64 Encoded)
   JWT_SECRET=your_super_secret_key_that_is_at_least_256_bits_long

   # GitHub OAuth2
   GITHUB_CLIENT_ID=your_github_client_id
   GITHUB_CLIENT_SECRET=your_github_client_secret

   # Gemini API Key (Required for AI Service)
   GEMINI_API_KEY=your_gemini_api_key
   ```

### 2. Starting the Backend (Microservices)

Run the entire cluster with a single command from the project root:
```bash
docker compose up -d --build
```
This will automatically build the Java 21 images and start:
*   MySQL 8
*   Redis 7
*   Zookeeper & Apache Kafka
*   Eureka Server
*   API Gateway & All Microservices

*Note: Allow ~60 seconds on the first run for Eureka to register all instances successfully.*

### 3. Starting the Frontend

1. Navigate to the frontend directory:
   ```bash
   cd job-portal-frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the React development server:
   ```bash
   npm run dev
   ```
   The UI will be accessible at `http://localhost:3000`.

---

## 📸 Screenshots

| Home Page | Login Page |
|:---:|:---:|
| ![Home Page](./home.png) | ![Login Page](./Login-page.png) |

| Recruiter Dashboard |
|:---:|
| ![Dashboard](./Dashboard.png) |

---

## 📄 License
Distributed under the MIT License. See `LICENSE` for more information.
