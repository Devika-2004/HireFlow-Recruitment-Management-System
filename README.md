# HireFlow – Enterprise Recruitment, Applicant Tracking & Workforce Hiring Management Platform

HireFlow is a MERN-stack recruitment management platform designed to
manage the hiring lifecycle in one place. It supports role-based
workflows for Admins, Recruiters, Candidates, and Interviewers, from job
posting and application tracking to assessments, interview feedback,
offers, and pre-onboarding.

> **Project domain:** MERN Stack\
> **Repository:** [HireFlow – Enterprise Recruitment, Applicant Tracking & Workforce Hiring Management Platform](https://github.com/Devika-2004/HireFlow-Recruitment-Management-System)

------------------------------------------------------------------------

## Table of Contents

-   [Project Overview](#project-overview)
-   [Objectives](#objectives)
-   [User Roles](#user-roles)
-   [Features](#features)
-   [Technology Stack](#technology-stack)
-   [Application Workflow](#application-workflow)
-   [Project Structure](#project-structure)
-   [Getting Started](#getting-started)
-   [Environment Variables](#environment-variables)
-   [Running the Application](#running-the-application)
-   [Screenshots](#screenshots)
-   [Security](#security)
-   [Future Enhancements](#future-enhancements)
-   [Author](#author)

------------------------------------------------------------------------

## Project Overview

**Project Name:** HireFlow – Enterprise Recruitment, Applicant Tracking & Workforce Hiring Management Platform


Recruitment processes often involve multiple activities such as
publishing job openings, receiving applications, reviewing candidate
profiles, scheduling interviews, evaluating candidates, issuing offers,
and completing onboarding formalities.

HireFlow brings these activities together in a centralized web
application. Each user receives access to features based on their
assigned role. This helps organize recruitment activities, track
candidate progress, and improve coordination between hiring teams and
candidates.

## Objectives

-   Centralize recruitment and applicant tracking activities.
-   Provide separate dashboards and workflows for different user roles.
-   Allow recruiters to manage job openings and candidate applications.
-   Allow candidates to manage their profiles and track their
    application journey.
-   Support assessments and interview scheduling.
-   Record interviewer feedback and recommendations.
-   Manage job offers and pre-onboarding document submissions.
-   Protect application data through authentication and role-based
    authorization.

## User Roles

### 1. Admin

The Admin manages and oversees recruitment operations across the
platform.

**Main responsibilities:** - Access the Admin Dashboard. - Manage and
monitor job-related activities. - View and manage recruitment
information. - Manage assessments. - Monitor platform activities.

### 2. Recruiter

The Recruiter manages hiring activities for job openings.

**Main responsibilities:** - Access the Recruiter Dashboard. - Manage
job-related recruitment activities. - Review candidate applications. -
Track application progress. - Coordinate interviews. - Manage offers. -
Review pre-onboarding progress.

### 3. Candidate

The Candidate uses the platform to apply for opportunities and follow
the recruitment process.

**Main responsibilities:** - Register and log in. - Maintain a candidate
profile. - Browse available job opportunities. - Apply for jobs and
track applications. - Upload and view a resume. - View assigned
interviews. - Attempt assigned assessments. - View and respond to job
offers. - Submit pre-onboarding information and documents.

### 4. Interviewer

The Interviewer participates in the interview evaluation process.

**Main responsibilities:** - Access assigned interviews. - View
interview details. - Provide interview feedback. - Submit ratings and
evaluation details. - Record a hiring recommendation.

------------------------------------------------------------------------

## Features

### Authentication and Authorization

- User registration and login.
- Password hashing using bcrypt.
- JWT-based authentication.
- Frontend protected routes based on user roles.
- Backend API authorization using role-based middleware.
- Restricted access for Admin, Recruiter, Candidate, and Interviewer modules.

### Job Management

- Recruitment job management.
- Job information such as title, department, location, employment type, salary, skills, and experience level.
- Job status tracking.
- Job search and filtering based on relevant criteria.

### Application Management

- Candidate job applications.
- Application tracking and status management.
- Application status history and timeline.
- Recruiter-side application review.
- Resume upload and access.
- CSV export for application reports.

### Interview Management

- Interview scheduling and assignment.
- Candidate and interviewer interview views.
- Interview details such as date, time, duration, type, and meeting link.
- Interview scheduling conflict validation.
- Interview feedback, ratings, and recommendations.
- Candidate access to completed interview feedback.

### Assessment Management

- Assessment creation and management.
- Candidate assessment test interface.
- Timed assessment support.
- Automatic score calculation.
- Pass/Fail result based on configured passing marks.
- Assessment result tracking.

### Notifications

- In-app notifications for relevant recruitment updates.

### Offer Management

- Recruiter-side offer creation and management.
- Candidate offer viewing.
- Offer acceptance and rejection workflow.
- Offer response status tracking.

### Pre-Onboarding

- Candidate document submission.
- Recruiter-side onboarding review.
- Document verification status tracking.

### Responsive Design

- Responsive dashboards for different user roles.
- Mobile-friendly cards and layouts.
- Responsive dashboard sections and charts.
- Layout adjustments for mobile, tablet, and desktop screens.
------------------------------------------------------------------------

## Technology Stack

  Layer               Technologies
  ------------------- --------------------------------------
  Frontend            React.js, Vite, JavaScript, CSS
  Backend             Node.js, Express.js
  Database            MongoDB, Mongoose
  Authentication      JSON Web Token (JWT), bcrypt
  API Communication   REST APIs, Axios
  Development Tools   Visual Studio Code, Git, GitHub, npm

------------------------------------------------------------------------

## Application Workflow

The following describes the main recruitment journey supported by
HireFlow.

1.  **User authentication:** Users register or log in. The application
    identifies their role and provides access to the relevant dashboard.
2.  **Job management:** Admins and recruiters manage recruitment-related
    job information.
3.  **Job discovery:** Candidates browse available job opportunities.
4.  **Job application:** Candidates submit applications and provide
    their profile and resume information.
5.  **Application review:** Recruiters review applications and update
    candidate progress.
6.  **Assessment:** Candidates can attempt assessments assigned through
    the recruitment process. The result is recorded by the system.
7.  **Interview scheduling:** Interviews are scheduled for candidates
    progressing through the selection process.
8.  **Interview evaluation:** Interviewers access their assigned
    interviews and submit ratings, feedback, and recommendations.
9.  **Offer management:** Recruiters manage offers, and candidates can
    view and respond to offers.
10. **Pre-onboarding:** Candidates submit required documents and
    recruiters review their verification status.

------------------------------------------------------------------------

## Project Structure

The project is organized into separate frontend and backend
applications.

``` text
HireFlow-Recruitment-Management-System/
│
├── client/
│   ├── public/
│   └── src/
│       ├── components/
│       ├── pages/
│       ├── App.jsx
│       └── ...
│
├── server/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── scripts/
│   ├── utils/
│   └── server.js
│
├── screenshots/
│   ├── admin/
│   ├── recruiter/
│   ├── candidate/
│   └── interviewer/
│
├── .gitignore
└── README.md
```

**Folder responsibilities:**

-   `client/` -- React frontend and user interface.
-   `server/` -- Express backend and application entry point.
-   `server/controllers/` -- Request handling and application logic.
-   `server/models/` -- Mongoose data models.
-   `server/routes/` -- Backend API route definitions.
-   `server/middleware/` -- Authentication, authorization, and upload
    middleware.
-   `server/scripts/` -- Utility scripts for database setup and account
    management.
-   `server/utils/` -- Shared backend helper functions.
-   `screenshots/` -- Project screenshots used in this documentation.

------------------------------------------------------------------------

## Getting Started

### Prerequisites

Install the following before running the project:

-   Node.js and npm
-   MongoDB database (local MongoDB or MongoDB Atlas)
-   Git
-   Visual Studio Code or another code editor

### 1. Clone the repository

``` bash
git clone https://github.com/Devika-2004/HireFlow-Recruitment-Management-System.git
```

### 2. Open the project folder

``` bash
cd HireFlow-Recruitment-Management-System
```

### 3. Install frontend dependencies

``` bash
cd client
npm install
```

### 4. Install backend dependencies

Open another terminal at the project root, then run:

``` bash
cd server
npm install
```

------------------------------------------------------------------------

## Environment Variables

Create a `.env` file inside the `server/` directory. Add the environment
variables required by your local configuration.

``` env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret

# Required only if you use the corresponding account setup scripts
ADMIN_PASSWORD=your_admin_password
RECRUITER_PASSWORD=your_recruiter_password
```

**Important:** - Replace the placeholder values with your own local
configuration. - Never commit `.env` files, database credentials, JWT
secrets, or real passwords to GitHub. - Keep the `.env` file private and
make sure it remains excluded by `.gitignore`.

------------------------------------------------------------------------

## Running the Application

### Start the backend

From the `server/` directory:

``` bash
npm run dev
```

The backend runs on:

``` text
http://localhost:5000
```

### Start the frontend

From the `client/` directory:

``` bash
npm run dev
```

Vite displays the local frontend URL in the terminal. The default
development URL is commonly:

``` text
http://localhost:5173
```

Make sure the backend and database are running before using the
frontend.

------------------------------------------------------------------------

## Screenshots

The following screenshots demonstrate the different modules and role-based dashboards of HireFlow.

### Admin

**Admin Dashboard**

![Admin Dashboard](screenshots/admin/admin-dashboard.png)

**Job Management**

![Job Management](screenshots/admin/admin-jobs.png)

**Applications**

![Applications](screenshots/admin/admin-applications.png)

**Interview Management**

![Interview Management](screenshots/admin/admin-interviews.png)

**Assessment Management**

![Assessment Management](screenshots/admin/admin-assessments.png)

**User Management**

![User Management](screenshots/admin/admin-user.png)

**Mobile Responsive Dashboard**

![Admin Mobile Dashboard](screenshots/admin/admin-mobile-dashboard.png)

---

### Recruiter

**Recruiter Dashboard**

![Recruiter Dashboard](screenshots/recruiter/recruiter-dashboard.png)

**Job Management**

![Recruiter Jobs](screenshots/recruiter/recruiter-jobs.png)

**Applications**

![Recruiter Applications](screenshots/recruiter/recruiter-applications.png)

**Interviews**

![Recruiter Interviews](screenshots/recruiter/recruiter-interviews.png)

**Offers**

![Recruiter Offers](screenshots/recruiter/recruiter-offers.png)

**Onboarding**

![Recruiter Onboarding](screenshots/recruiter/recruiter-onboarding.png)

---

### Candidate

**Candidate Dashboard**

![Candidate Dashboard](screenshots/candidate/candidate-dashboard.png)

**Candidate Profile**

![Candidate Profile](screenshots/candidate/candidate-profile.png)

**Job Listings**

![Candidate Jobs](screenshots/candidate/candidate-jobs.png)

**Applications**

![Candidate Applications](screenshots/candidate/candidate-applications.png)

**Interviews**

![Candidate Interviews](screenshots/candidate/candidate-interviews.png)

**Assessment**

![Candidate Assessment](screenshots/candidate/candidate-assessment.png)

**Offers**

![Candidate Offers](screenshots/candidate/candidate-offers.png)

**Pre-Onboarding**

![Candidate Onboarding](screenshots/candidate/candidate-onboarding.png)

**Assessment Pass Result**

![Assessment Pass](screenshots/candidate/assessment-pass.png)

**Offer Accepted**

![Offer Accepted](screenshots/candidate/offer-accepted.png)
---

### Interviewer

**Interviewer Dashboard**

![Interviewer Dashboard](screenshots/interviewer/interviewer-dashboard.png)

**My Interviews**

![Interviewer Interviews](screenshots/interviewer/interviewer-interviews.png)

**Interview Feedback**

![Interviewer Feedback](screenshots/interviewer/interviewer-feedback.png)

------------------------------------------------------------------------

## Security

HireFlow implements authentication and authorization mechanisms to protect application data and restrict access based on user roles.

Security features include:

- Password hashing using bcrypt.
- JWT-based user authentication.
- Protected frontend routes.
- Backend API route protection using authentication middleware.
- Role-based authorization for Admin, Recruiter, Candidate, and Interviewer.
- User account status validation.
- Environment variables for sensitive configuration.
- Backend file upload handling.

Users can access only the modules and resources permitted by their assigned roles.

## Future Enhancements

The following features can be considered for future development:

- Email notifications for recruitment events.
- Advanced recruitment analytics and visual reports.
- Advanced search, filtering, and pagination.
- Automated testing and improved test coverage.
- Production deployment with monitoring.
- Enhanced assessment configuration and question management.
- Improved audit logs for recruitment activities.

## Author

 **Devika Warekar**

- GitHub: [Devika-2004](https://github.com/Devika-2004)
- Project: [HireFlow – Enterprise Recruitment, Applicant Tracking & Workforce Hiring Management Platform](https://github.com/Devika-2004/HireFlow-Recruitment-Management-System)

