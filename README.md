# 🚀 JobPortal - AI-Powered Microservices Recruitment Platform

Welcome to **JobPortal**, a state-of-the-art, full-stack recruitment platform built using a modern **Java Spring Boot microservices architecture** and a **Next.js 16 (React 19) frontend** styled with **Tailwind CSS v4** in a bold **Neo-Brutalism theme**. 

This platform leverages **Apache Kafka** for asynchronous messaging, **Redis** for distributed caching and security token management, and **Spring AI with Google Gemini** for intelligent operations such as resume parsing, automated cover letter generation, job matching, and RAG-based career assistance.

---

## 📖 Architecture & Module Layout

The system is split into distinct backend microservices and a single unified frontend application. Each microservice is containerized and manages its own domain boundary.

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
        │           Redis Cache            │◄──────────┼─►│  application-service (8083)│  │
        │             (Port 6379)          │           │  ├────────────────────────────┤  │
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

### Microservices Configuration Matrix

| Service Name | Port | Primary Responsibilities | Main Tech Stack / Starters |
| :--- | :--- | :--- | :--- |
| **`eureka-server`** | `8761` | Service Registry & Discovery server | `spring-cloud-starter-netflix-eureka-server` |
| **`api-gateway`** | `8080` | Reverse proxy, path routing, CORS configuration, OAuth2 callback propagation | `spring-cloud-starter-gateway`, `spring-cloud-starter-loadbalancer` |
| **`user-service`** | `8081` | Candidates/Recruiters registration, JWT authentication, GitHub OAuth2 social login, profile editing, resume upload handling, cascading admin deletes | `spring-boot-starter-data-jpa`, `spring-boot-starter-security`, `spring-boot-starter-oauth2-client`, `jjwt` |
| **`job-service`** | `8082` | Job postings CRUD, company registration and management, Redis read cache management | `spring-boot-starter-data-jpa`, `spring-boot-starter-data-redis`, `spring-boot-starter-cache` |
| **`application-service`**| `8083` | Apply to jobs, fetch candidate applications, update application statuses, Kafka status update producer | `spring-boot-starter-data-jpa`, `spring-kafka` |
| **`notification-service`**| `8084` | Persist and deliver notifications, dispatch SMTP emails, Kafka event consumer | `spring-boot-starter-data-jpa`, `spring-kafka`, `spring-boot-starter-mail` |
| **`ai-service`** | `8085` | AI resume parsing, job recommendation matching, cover letter generator, RAG career chatbot | `spring-ai-starter-model-google-genai`, `spring-ai-starter-model-ollama`, `spring-boot-starter-security` |

---

## ✨ Features

### 🔐 Multi-Tier Security
*   **JWT Authentication:** Stateless verification with a secure `JwtAuthenticationFilter` in each protected service.
*   **Token Blacklisting:** Safely logs out users by caching discarded JWTs in Redis with a TTL matching the token's remaining lifespan.
*   **GitHub OAuth2 Integration:** Social login with automatic profile creation and custom `OAuth2SuccessHandler` redirects.
*   **Role-Based Access Control (RBAC):** Restricts endpoints using Spring Security configurations and annotations (`@PreAuthorize("hasRole('RECRUITER')")`).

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
*   `POST /api/auth/logout` - Blacklist current JWT and invalidate session.
*   `GET /api/auth/me` - Fetch details of the currently authenticated user.
*   `PUT /api/candidate/profile` - Update candidate details (skills, bio, location).
*   `POST /api/candidate/resume/upload` - Upload PDF resume.
*   `GET /api/candidate/resume` - Retrieve uploaded resume file.
*   `GET /oauth2/authorization/github` - Initiate GitHub OAuth2 login flow.

### 2. Companies & Jobs (`job-service`)
*   `GET /api/jobs` - List all active jobs (Cached in Redis).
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
The application leverages **Redis** for two critical mechanisms, configured via `RedisConfig.java` and `@EnableCaching`:

#### 1. API Caching (Read Optimization)
*   **Default Configuration:** Spring Cache Manager caches objects with a default **10-minute TTL** and disables null caching to prevent negative cache pollution.
*   **Custom Jobs Cache:** The `"jobs"` cache (for high-traffic job searches) is overridden with a **5-minute TTL** for faster updates.
*   **Dynamic Eviction:** To keep cached data fresh, creating, updating, or deleting any job/company triggers a cache eviction event using `@CacheEvict(value = "jobs", allEntries = true)`.
*   **Key Serialization:** Keys are managed via `StringRedisSerializer` to avoid binary prefix mismatches.

#### 2. Stateless JWT Blacklisting (Logout Security)
*   **Mechanism:** When a user logs out, the backend writes the JWT to Redis with a TTL matching the token's remaining lifespan.
*   **Template Setup:** The system uses a customized `RedisTemplate<String, Object>` where keys, values, hash keys, and hash values are all serialized via `StringRedisSerializer` to allow efficient string matching.
*   **Security Filter Validation:** For every incoming request, the stateless `JwtAuthenticationFilter` checks if the token exists in Redis. If found, it blocks execution as unauthorized.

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
The entire platform—including all 5 Java microservices, the API Gateway, Eureka Registry, databases, event brokers, and the Next.js frontend—is fully orchestrated via Docker Compose.

Run the following commands from the project root directory:

```bash
# 1. Compile the backend microservices inside a Java 21 container
docker run --rm -v ~/.m2:/root/.m2 -v "$PWD:/app" -w /app/job-portal-backend eclipse-temurin:21-jdk-alpine ./mvnw clean package -DskipTests

# 2. Build and spin up all containers (including frontend)
docker compose up -d --build
```

This command automatically builds the Java microservice jars and the Next.js frontend image, then boots the following containers:
*   **Infrastructure:** MySQL 8, Redis 7, Zookeeper, Apache Kafka.
*   **Routing/Registry:** Eureka Server, API Gateway.
*   **Microservices:** `user-service`, `job-service`, `application-service`, `notification-service`, `ai-service`.
*   **Frontend Client:** `job-portal-frontend` (Mapped to Port `3000`).

Once the stack is initialized, open your browser and navigate directly to `http://localhost:3000`.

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
