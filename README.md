# 🚀 JobPortal - Modern Recruitment Platform

<div align="center">

![Java](https://img.shields.io/badge/Java-21-orange?style=for-the-badge&logo=java)
![Spring Boot](https://img.shields.io/badge/Spring_Boot-3.2.0-green?style=for-the-badge&logo=spring)
![React](https://img.shields.io/badge/React-19-blue?style=for-the-badge&logo=react)
![Vite](https://img.shields.io/badge/Vite-5.0-purple?style=for-the-badge&logo=vite)
![TailwindCSS](https://img.shields.io/badge/Tailwind_CSS-3.4-38B2AC?style=for-the-badge&logo=tailwind-css)
![MySQL](https://img.shields.io/badge/MySQL-8.0-4479A1?style=for-the-badge&logo=mysql)

</div>

## 📖 Overview

**JobPortal** is a full-stack recruitment platform designed to bridge the gap between companies and talent. It features a robust **Role-Based Access Control (RBAC)** system for Candidates, Recruiters, and Admins.

The application stands out with its **Neo-Brutalism UI design**, offering a bold, high-contrast aesthetic that is both modern and memorable. Under the hood, it leverages the latest technologies including **Java 21** and **Spring Boot 4** for high performance, and **React 19** for a dynamic user experience.

---

## ✨ Key Features

### 🔐 Advanced Security
*   **JWT Authentication**: Stateless and secure session management using JSON Web Tokens.
*   **OAuth2 Social Login**: Seamless generic **GitHub Login** integration for developers.
*   **RBAC (Role-Based Access Control)**: Strict permission separation for `CANDIDATE`, `RECRUITER`, and `ADMIN`.

### 👨‍💼 For Recruiters
*   **Company Management**: Create and manage company profiles.
*   **Job Posting**: Post new job openings with detailed descriptions, salary, and location.
*   **Application Tracking**: View applicants for each job and update their status (`SHORTLISTED`, `HIRED`, `REJECTED`).
*   **Dashboard**: Overview of posted jobs and active applications.

### 👨‍💻 For Candidates
*   **Job Search**: Filter jobs by keyword, location, and type.
*   **Easy Apply**: Apply to jobs with a single click.
*   **Application History**: Track status of all submitted applications in real-time.
*   **Profile Management**: Update professional details.

---

## 🛠️ Technology Stack

### Backend
*   **Language**: Java 21 (LTS)
*   **Framework**: Spring Boot 4.0.0
*   **Data Access**: Spring Data JPA / Hibernate
*   **Database**: MySQL 8.0
*   **Security**: Spring Security 6, OAuth2 Client, JWT (jjwt 0.12.5)
*   **Build Tool**: Maven

### Frontend
*   **Framework**: React 19
*   **Build Tool**: Vite
*   **Styling**: TailwindCSS (with Custom Neo-Brutalism Theme)
*   **State Management**: React Context API
*   **Routing**: React Router DOM 6
*   **HTTP Client**: Axios (with Interceptors)
*   **Icons**: Lucide React

---

## 🚀 Getting Started

Follow these instructions to set up the project locally.

### Prerequisites
*   **Java JDK 21** or higher
*   **Node.js 18+** and **npm**
*   **MySQL Server** running locally

### 1. Backend Setup (`job-portal-backend`)

1.  **Clone the repository**:
    ```bash
    git clone https://github.com/yourusername/job-portal.git
    cd job-portal/job-portal-backend
    ```

2.  **Configure Database**:
    Open `src/main/resources/application.properties` and update your MySQL credentials:
    ```properties
    spring.datasource.url=jdbc:mysql://localhost:3306/job_portal?createDatabaseIfNotExist=true
    spring.datasource.username=root
    spring.datasource.password=your_password
    ```

3.  **Configure OAuth2 (Optional)**:
    If you want GitHub login to work, add your Client ID and Secret:
    ```properties
    spring.security.oauth2.client.registration.github.client-id=YOUR_GITHUB_CLIENT_ID
    spring.security.oauth2.client.registration.github.client-secret=YOUR_GITHUB_CLIENT_SECRET
    ```

4.  **Run the Application**:
    ```bash
    ./mvnw spring-boot:run
    ```
    The backend will start on `http://localhost:8080`.

### 2. Frontend Setup (`job-portal-frontend`)

1.  **Navigate to frontend directory**:
    ```bash
    cd ../job-portal-frontend
    ```

2.  **Install Dependencies**:
    ```bash
    npm install
    ```

3.  **Run Development Server**:
    ```bash
    npm run dev
    ```
    The frontend will start on `http://localhost:5173` (or similar).

---

## 📸 Screenshots



| Home Page | Login Page |
|:---:|:---:|
| ![Home Page](./home.png) | ![Login Page](./Login-page.png) |

| Recruiter/Admin Dashboard |
|:---:|
| ![Dashboard](./Dashboard.png) |

---

## 🤝 Contributing

This is a personal project for learning purposes. However, suggestions are welcome!

1.  Fork the repository
2.  Create your feature branch (`git checkout -b feature/AmazingFeature`)
3.  Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4.  Push to the branch (`git push origin feature/AmazingFeature`)
5.  Open a Pull Request

---

## 📄 License

Distributed under the MIT License. See `LICENSE` for more information.

---

<div align="center">
    <b>Star ⭐ this repo if you find it useful!</b>
</div>
