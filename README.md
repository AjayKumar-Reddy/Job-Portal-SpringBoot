# 🚀 JobPortal - AI-Powered Microservices Recruitment Platform

Welcome to **JobPortal**, a state-of-the-art, full-stack recruitment platform built using a modern **Java Spring Boot 3 multi-module microservices architecture** and a **Next.js 16 (React 19) frontend** styled with **Tailwind CSS v4** in a bold **Neo-Brutalism theme**. 

This platform leverages **Apache Kafka** for event-driven asynchronous messaging, **Redis** for distributed caching and stateless JWT token blacklisting, **Spring AI with Google Gemini** for intelligent operations (resume parsing, automated cover letter generation, job matching, RAG career bot), and **reusable common Maven modules** (`common-security`, `common-dto`, `common-db`, `common-mapper`, `common-cache`) to enforce clean DRY (Don't Repeat Yourself) architecture across all microservices.

---

## 📖 Architecture & Module Layout

The system is split into distinct backend microservices, a set of shared common libraries (`common-*`), and a single unified frontend application. Each microservice is containerized and manages its own domain boundary.

```
                                  ┌───────────────────────────┐
                                  │   Next.js 16 Frontend     │
                                  │       (Port 3000)         │
                                  └─────────────┬─────────────┘
                                                │ HTTP Requests
                                                ▼
                                  ┌───────────────────────────┐
                                  │    Spring API Gateway     │
                                  │       (Port 8080)         │
                                  └──────┬─────────────┬──────┘
                                         │             │
                    Service Registration │             │ Service Routing (Load-Balanced)
                    & Discovery Lookup   │             │
        ┌────────────────────────────────▼─┐           ├──────────────────────────────────┐
        │       Eureka Service Registry    │           │  ┌────────────────────────────┐  │
        │             (Port 8761)          │           │  │     user-service (8081)    │  │
        └──────────────────────────────────┘           │  ├────────────────────────────┤  │
                                                       │  │     job-service (8082)     │  │
        ┌──────────────────────────────────┐           │  ├────────────────────────────┤  │
        │      Redis Distributed Cache     │◄──────────┼─►│  application-service (8083)│  │
        │   & Token Blacklist (Port 6379)  │           │  ├────────────────────────────┤  │
        └──────────────────────────────────┘           │  │  notification-service(8084)│  │
                                                       │  ├────────────────────────────┤  │
        ┌──────────────────────────────────┐           │  │      ai-service (8085)     │  │
        │          MySQL Database          │◄──────────┘  └─────────────┬──────────────┘  │
        │             (Port 3306)          │                            │ Spring AI       │
        └──────────────────────────────────┘                            ▼                 │
                                                                ┌─────────────────┐        │
        ┌──────────────────────────────────┐                   │  Google Gemini  │        │
        │          Apache Kafka            │◄──────────────────┤  Flash-Lite API │◄───────┘
        │             (Port 9092)          │   Asynchronous    └─────────────────┘
        └──────────────────────────────────┘   Event Stream
```

### Shared Common Modules (`job-portal-backend`)

| Module Name | Package Base | Primary Responsibilities | Included Artifacts / Classes |
| :--- | :--- | :--- | :--- |
| **`common-security`** | `com.jobportal.job_portal_backend.security` | Centralized JWT generation, validation, stateless filter, blacklist service, and default SecurityConfig | `JwtService`, `JwtAuthenticationFilter`, `TokenBlacklistService`, `TokenBlacklistServiceImpl`, `SecurityConfig` |
| **`common-dto`** | `com.jobportal.job_portal_backend.dto` | Shared Request/Response Data Transfer Objects | `UserDto`, `CompanyDto`, `ApplicationDto`, `JobRequest`, `JobResponse`, `NotificationResponse`, `LoginRequest`, `RegisterRequest` |
| **`common-db`** | `com.jobportal.job_portal_backend.entity` & `.repository` | Centralized JPA domain entities and Spring Data repositories | Entities: `User`, `Company`, `Job`, `Application`, `Notification`, `Role`, `ApplicationStatus`<br>Repositories: `UserRepository`, `CompanyRepository`, `JobRepository`, `ApplicationRepository`, `NotificationRepository` |
| **`common-mapper`** | `com.jobportal.job_portal_backend.dto.mapper` | Centralized DTO conversion mapper | `PortalMapper` |
| **`common-cache`** | `com.jobportal.job_portal_backend.config` | Centralized Redis Cache & CacheManager configuration | `RedisConfig` |

### Microservices Configuration Matrix

| Service Name | Port | Primary Responsibilities | Main Tech Stack / Starters |
| :--- | :--- | :--- | :--- |
| **`eureka-server`** | `8761` | Service Registry & Discovery server | `spring-cloud-starter-netflix-eureka-server` |
| **`api-gateway`** | `8080` | Reverse proxy, path routing, CORS configuration, OAuth2 callback propagation | `spring-cloud-starter-gateway`, `spring-cloud-starter-loadbalancer` |
| **`user-service`** | `8081` | Candidates/Recruiters registration, JWT authentication, GitHub OAuth2 social login, profile editing, resume upload handling, cascading admin deletes | `common-*`, `spring-boot-starter-data-jpa`, `spring-boot-starter-security`, `spring-boot-starter-oauth2-client`, `pdfbox` |
| **`job-service`** | `8082` | Job postings CRUD, company registration and management, Redis read cache management, Kafka event producer | `common-*`, `spring-boot-starter-data-jpa`, `spring-kafka` |
| **`application-service`**| `8083` | Apply to jobs, fetch candidate applications, update application statuses, Kafka status update producer | `common-*`, `spring-boot-starter-data-jpa`, `spring-kafka` |
| **`notification-service`**| `8084` | Persist and deliver notifications, dispatch SMTP emails, Kafka event consumer | `common-*`, `spring-boot-starter-data-jpa`, `spring-kafka`, `spring-boot-starter-mail` |
| **`ai-service`** | `8085` | AI resume parsing, job recommendation matching, cover letter generator, RAG career chatbot | `common-*`, `spring-ai-starter-model-google-genai`, `spring-ai-starter-model-ollama` |

### 📌 Technology Stack & Detailed Version Matrix

#### ☕ Backend & Framework Versions (Per Service & Common Modules)

All backend microservices and shared modules inherit centrally from the parent `pom.xml` (`com.jobportal:job-portal-backend:0.0.1-SNAPSHOT`) ensuring uniform runtime and dependency alignment.

| Component / Microservice | Java Version | Spring Boot Version | Spring Cloud | Spring AI | Key Libraries & Versions |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **`job-portal-backend` (Parent POM)** | **Java 21 (LTS)** | **3.3.5** | **2023.0.3** | **1.1.8** | Lombok `1.18.46`, Maven Compiler `3.13.0` |
| **`eureka-server`** | **Java 21 (LTS)** | **3.3.5** | **2023.0.3** | — | `spring-cloud-starter-netflix-eureka-server` |
| **`api-gateway`** | **Java 21 (LTS)** | **3.3.5** | **2023.0.3** | — | `spring-cloud-starter-gateway`, Springdoc OpenAPI `2.3.0` |
| **`user-service`** | **Java 21 (LTS)** | **3.3.5** | **2023.0.3** | — | JJWT `0.12.5`, Apache PDFBox `3.0.1`, Spring Security `6.3.4`, OAuth2 Client |
| **`job-service`** | **Java 21 (LTS)** | **3.3.5** | **2023.0.3** | — | Spring Data JPA, Spring Kafka `3.2.4`, Spring Data Redis, JJWT `0.12.5` |
| **`application-service`** | **Java 21 (LTS)** | **3.3.5** | **2023.0.3** | — | Spring Data JPA, Spring Kafka `3.2.4`, Spring Data Redis, JJWT `0.12.5` |
| **`notification-service`** | **Java 21 (LTS)** | **3.3.5** | **2023.0.3** | — | Spring Mail, Spring Kafka `3.2.4`, Google Guava `33.4.0-jre`, JJWT `0.12.5` |
| **`ai-service`** | **Java 21 (LTS)** | **3.3.5** | **2023.0.3** | **1.1.8** | Google GenAI Gemini Starter, Ollama Starter, Guava `33.4.0-jre` |
| **`common-security`** | **Java 21 (LTS)** | **3.3.5** | — | — | JJWT API/Impl/Jackson `0.12.5`, Spring Security |
| **`common-dto`** | **Java 21 (LTS)** | **3.3.5** | — | — | Jakarta Validation, Jackson Databind, Lombok |
| **`common-db`** | **Java 21 (LTS)** | **3.3.5** | — | — | Spring Data JPA, Hibernate, MySQL Connector/J |
| **`common-mapper`** | **Java 21 (LTS)** | **3.3.5** | — | — | Jakarta Persistence, Shared Domain Models |
| **`common-cache`** | **Java 21 (LTS)** | **3.3.5** | — | — | Spring Data Redis (Lettuce), RedisCacheManager |

#### 💻 Frontend Stack Versions (`job-portal-frontend`)

| Technology / Package | Exact Version | Purpose / Category |
| :--- | :--- | :--- |
| **Next.js** | `^16.2.10` | Full-stack React framework (App Router) |
| **React / React-DOM** | `^19.2.0` | Modern React UI runtime |
| **Tailwind CSS** | `^4.1.18` | Utility-first CSS styling engine (Neo-Brutalism theme) |
| **@tailwindcss/postcss** | `^4.3.3` | Tailwind v4 PostCSS build integration |
| **PostCSS** | `^8.5.19` | CSS transformation pipeline |
| **Axios** | `^1.13.5` | HTTP client with centralized JWT interceptors |
| **Lucide React** | `^0.564.0` | Modern iconography system |
| **React Hot Toast** | `^2.6.0` | Interactive notifications & toast alerts |
| **clsx & tailwind-merge** | `2.1.1` / `3.4.0` | Dynamic CSS class composition utilities |
| **Node.js Runtime** | `18+` (Tested on 20/22) | JavaScript runtime environment |

#### 🗄️ Databases, Event Streaming & Infrastructure Versions

| Infrastructure Component | Version / Image Tag | Deployment / Role |
| :--- | :--- | :--- |
| **MySQL** | `8.0+` | Primary relational persistent database |
| **Redis** | `redis:7-alpine` | In-memory distributed caching & JWT logout blacklist |
| **Apache Kafka** | `confluentinc/cp-kafka:7.4.0` | Event-driven broker in KRaft mode (no Zookeeper required) |
| **Docker Compose** | Specification `3.8` | Container orchestration & multi-service stack deployment |
| **OpenJDK JRE** | `21-jre-alpine` | Lightweight container runtime for microservices |

---

## ✨ Features & Architecture Highlights

### 🛡️ Shared Common Library Layer (Clean DRY Architecture)
*   **Zero Security Duplication:** A single `common-security` module manages JWT creation, claim extraction, and stateless request filtering. Microservices requiring custom authentication (like `user-service` with GitHub OAuth2) override security filters via Spring `@ConditionalOnMissingBean`.
*   **Unified DTOs & Mappers:** Standardized data contracts (`UserDto`, `JobResponse`, etc.) and object mappers (`PortalMapper`) are maintained centrally in `common-dto` and `common-mapper`.
*   **Centralized Domain Persistence:** Shared JPA entities (`User`, `Company`, `Job`, `Application`, `Notification`) and Spring Data Repositories are consolidated in `common-db`.
*   **Unified Cache Configuration:** `common-cache` configures `RedisTemplate` and Spring `CacheManager` with standard `StringRedisSerializer` across all services.

### 🔐 Multi-Tier Security
*   **JWT Authentication:** Stateless verification with a secure `JwtAuthenticationFilter` in `common-security`.
*   **Token Blacklisting:** Safely logs out users by caching discarded JWTs in Redis with a TTL matching the token's remaining lifespan (`TokenBlacklistServiceImpl`).
*   **GitHub OAuth2 Integration:** Social login with automatic profile creation and custom `OAuth2SuccessHandler` redirects in `user-service`.
*   **Role-Based Access Control (RBAC):** Restricts endpoints using Spring Security annotations (`@PreAuthorize("hasRole('RECRUITER')")`).

### 🤖 Google Gemini AI Capabilities (Spring AI)
*   **Resume Parsing:** Extracts Name, Email, Mobile, Location, Bio, and Skills from raw document text directly into structural JSON.
*   **Cover Letter Generator:** Evaluates a candidate's profile against a targeted job description to compose tailored letters.
*   **RAG Career Chatbot:** Retrieval-Augmented Generation chatbot utilizing local database job listings to reply to questions and recommend specific roles.
*   **Job Matching:** Ranks database jobs and recommends the top 3 best fits for a candidate.

### 💼 For Recruiters
*   **Company Management:** Set up profiles, descriptions, locations, and branding.
*   **Job Postings:** Post job openings with location, description, required skills, and salary.
*   **Candidate Tracking:** Process applications and update statuses (`SHORTLISTED`, `HIRED`, `REJECTED`).
*   **Resume Downloads:** Access and download candidate resumes directly from application records.

### 👤 For Candidates
*   **Job Exploration:** Explore active jobs with live filters (keyword, location, job type) backed by high-speed Redis caching.
*   **Easy Apply:** 1-click applications.
*   **Status Dashboard:** Real-time updates on application pipelines.

---

## 📡 API Endpoint Reference

All client requests must go through the API Gateway at `http://localhost:8080`.

### 1. Authentication & Profiles (`user-service`)
*   `POST /api/auth/register` - Create a new user profile.
*   `POST /api/auth/login` - Validate credentials and receive a JWT.
*   `POST /api/auth/logout` - Blacklist current JWT in Redis and invalidate session.
*   `GET /api/auth/me` - Fetch details of the currently authenticated user.
*   `PUT /api/candidate/profile` - Update candidate details (skills, bio, location).
*   `POST /api/candidate/resume/upload` - Upload PDF resume.
*   `GET /api/candidate/resume` - Retrieve uploaded resume file.
*   `GET /oauth2/authorization/github` - Initiate GitHub OAuth2 login flow.

### 2. Companies & Jobs (`job-service`)
*   `GET /api/jobs` - List all active jobs (Cached in Redis via `common-cache`).
*   `GET /api/jobs/{id}` - Fetch job details by ID.
*   `POST /api/recruiter/companies` - Register a new company (Recruiters only).
*   `GET /api/recruiter/companies` - List companies managed by the recruiter.
*   `PUT /api/recruiter/companies/{id}` - Update company details.
*   `POST /api/recruiter/jobs` - Post a new job (Recruiters only, evicts Redis cache).
*   `GET /api/recruiter/jobs` - List jobs posted by the recruiter.

### 3. Job Applications (`application-service`)
*   `POST /api/candidate/apply/{jobId}` - Submit an application for a job.
*   `GET /api/candidate/applications` - List jobs applied to by the candidate.
*   `GET /api/recruiter/jobs/{jobId}/applications` - List applicants for a specific job.
*   `PUT /api/recruiter/applications/{applicationId}/status` - Update candidate status (Triggers Kafka event).
*   `GET /api/recruiter/applications/{applicationId}/resume` - Download candidate resume for an application.

### 4. Notifications (`notification-service`)
*   `GET /api/notifications` - Fetch list of notifications for the authenticated user.
*   `PUT /api/notifications/{id}/read` - Mark a notification as read.
*   `GET /api/notifications/unread-count` - Get count of unread notifications.

### 5. AI Operations (`ai-service`)
*   `POST /api/ai/parse-resume` - Parse raw resume text into JSON format using LLM.
*   `GET /api/ai/recommend-jobs` - Get personalized job matches based on profile.
*   `POST /api/ai/cover-letter` - Generate a cover letter for a specific job ID.
*   `POST /api/ai/chat` - Chat with the career bot (RAG).

### 6. Administration (`user-service`)
*   `GET /api/admin/users` - List all registered users (Admins only).
*   `DELETE /api/admin/users/{id}` - Cascade delete a user and all their relational records.
*   `DELETE /api/admin/jobs/{id}` - Delete any job.
*   `DELETE /api/admin/companies/{id}` - Delete any company.

---

## 🛠️ Infrastructure & Data Design

### Asynchronous Event Flow (Kafka)
The platform utilizes Apache Kafka to decouple transactional actions from time-consuming notification dispatches (emails and database entries). We have configured three dedicated topics:

#### 1. Job Application Notifications (`job-applications` topic)
*   **Trigger:** When a candidate applies for a job in `application-service`.
*   **Payload Schema (`JobApplicationEvent`):**
    ```json
    {
      "jobId": 17,
      "jobTitle": "Software Engineer",
      "candidateEmail": "candidate@example.com",
      "candidateName": "John Doe",
      "recruiterEmail": "recruiter@example.com"
    }
    ```
*   **Flow:** Candidate applies -> `application-service` sends event -> `notification-service` consumes event -> notifies recruiter via database alert & emails application details.

#### 2. New Job Post Broadcasts (`new-jobs` topic)
*   **Trigger:** When a recruiter creates a new job posting in `job-service`.
*   **Payload Schema (`NewJobEvent`):**
    ```json
    {
      "jobId": 17,
      "jobTitle": "Software Engineer",
      "companyName": "Tech Corp",
      "location": "Remote",
      "salary": 120000.0
    }
    ```
*   **Flow:** Recruiter posts job -> `job-service` sends event -> `notification-service` consumes event -> broadcasts database alerts & job detail emails to all registered candidates.

#### 3. Application Status Updates (`application-status-updates` topic)
*   **Trigger:** When a recruiter updates an applicant's lifecycle status in `application-service`.
*   **Payload Schema (`ApplicationStatusEvent`):**
    ```json
    {
      "applicationId": 123,
      "status": "SHORTLISTED",
      "candidateEmail": "candidate@example.com",
      "candidateName": "John Doe",
      "jobTitle": "Software Engineer",
      "companyName": "Tech Corp"
    }
    ```
*   **Flow:** Recruiter updates status -> `application-service` sends event -> `notification-service` consumes event -> sends database alert & update email (e.g., Shortlisted/Rejected notification) to candidate.

### Distributed Caching & Token Security (Redis)
The application leverages **Redis** for two critical mechanisms, configured via `common-cache` (`RedisConfig.java`) and `@EnableCaching`:

#### 1. API Caching (Read Optimization)
*   **Default Configuration:** Spring Cache Manager caches objects with a default **10-minute TTL** and disables null caching to prevent negative cache pollution.
*   **Custom Jobs Cache:** The `"jobs"` cache (for high-traffic job searches) is overridden with a **5-minute TTL** for faster updates.
*   **Dynamic Eviction:** To keep cached data fresh, creating, updating, or deleting any job/company triggers a cache eviction event using `@CacheEvict(value = "jobs", allEntries = true)`.
*   **Key Serialization:** Keys are managed via `StringRedisSerializer` to avoid binary prefix mismatches.

#### 2. Stateless JWT Blacklisting (Logout Security)
*   **Mechanism:** When a user logs out, `user-service` writes the JWT to Redis with a TTL matching the token's remaining lifespan (`TokenBlacklistServiceImpl`).
*   **Template Setup:** Uses a customized `RedisTemplate<String, Object>` where keys, values, hash keys, and hash values are serialized via `StringRedisSerializer`.
*   **Security Filter Validation:** For every incoming request, `JwtAuthenticationFilter` (from `common-security`) checks if the token exists in Redis. If found, it blocks execution as unauthorized.

### Cascading Delete Chain (MySQL)
To delete a recruiter or candidate user without triggering foreign key constraint violations, `user-service` performs programmatic deletions inside a `@Transactional` block:
1.  Deletes notifications where `recipient_id` matches the user.
2.  If candidate: deletes applications where `candidate_id` matches the user.
3.  If recruiter: 
    *   Finds recruiter's jobs.
    *   Deletes job applications submitted to those jobs.
    *   Deletes the job entries.
    *   Deletes the companies owned by the recruiter.
4.  Deletes the user entry itself.

---

## 🚀 Getting Started

### 📋 Prerequisites
1.  **Docker Desktop** (or Docker engine + Docker Compose)
2.  **Node.js 18+** and **npm**
3.  **Google Gemini API Key** (required for the AI service)

### 1. Environment Configurations
Create a `.env` file in the root directory:
```env
# Database Configuration
SPRING_DATASOURCE_USERNAME=root
SPRING_DATASOURCE_PASSWORD=your_database_password

# Security Config
JWT_SECRET=your_super_secret_key_that_is_at_least_256_bits_long
JWT_EXPIRATION=86400000

# OAuth2 GitHub Details
GITHUB_CLIENT_ID=your_github_client_id
GITHUB_CLIENT_SECRET=your_github_client_secret

# AI Configurations
GEMINI_API_KEY=your_google_gemini_api_key
```

### 2. Build and Start the Platform (Docker Compose)

The entire platform—including all backend microservices, shared common modules, API Gateway, Eureka Registry, databases, event brokers, and Next.js frontend—is fully orchestrated via Docker Compose.

#### ⚡ Instant Daily Startup (No Rebuilding Needed)
If you haven't made changes to code or dependencies, **do not use `--build`**. Simply start your existing stack in **1–2 seconds**:
```bash
docker compose up -d
```

#### 🚀 Fast Rebuild Flow (When Code Changes)
To build 10x faster without running slow in-container Maven dependency downloads:

```bash
# 1. Compile all 13 Maven modules on host using local ~/.m2 cache (~20 seconds)
cd job-portal-backend && ./mvnw clean package -DskipTests && cd ..

# 2. Build lightweight Docker images and spin up containers (~2 seconds)
docker compose up -d --build
```

Once initialized, access:
*   **Next.js Frontend:** `http://localhost:3000`
*   **Spring API Gateway:** `http://localhost:8080`
*   **Central Gateway Swagger UI:** `http://localhost:8080/swagger-ui.html`
*   **Eureka Registry Console:** `http://localhost:8761`

---

### 💡 Optional: Running Frontend Locally (Outside Docker)
If you want to run the frontend locally for rapid UI hot-reloading:
1.  Stop the dockerized frontend container:
    ```bash
    docker compose stop job-portal-frontend
    ```
2.  Navigate to the frontend folder and start the dev server:
    ```bash
    cd job-portal-frontend
    npm install
    npm run dev
    ```
    The local dev client is now active at `http://localhost:3000` and points to the dockerized API Gateway at `http://localhost:8080`.

---

## 🔍 Troubleshooting & Verification

### Checking Services Status
You can verify the status of the container stack with:
```bash
docker compose ps
```
All containers should display a status of `Up` or `Up (healthy)`.

### Registering and Testing Login
*   **Gateway Access:** Gateway is available at `http://localhost:8080`.
*   **Eureka Console:** Navigate to `http://localhost:8761` to view registered instances. You should see `USER-SERVICE`, `JOB-SERVICE`, `APPLICATION-SERVICE`, `NOTIFICATION-SERVICE`, and `AI-SERVICE` registered successfully.
*   **Service Logs:** If a service fails to connect, inspect its logs:
    ```bash
    docker compose logs -f <service-name>  # e.g., docker compose logs -f ai-service
    ```
*   **Local Maven Build Check:**
    ```bash
    cd job-portal-backend && ./mvnw clean compile
    ```
