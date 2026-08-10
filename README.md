# 💼 HireHub

**HireHub** is an AI-assisted MERN recruitment platform that connects applicants and recruiters through a complete job discovery, application, and recruitment workflow.

## Features

### Applicants

* Browse and search available jobs
* Filter jobs by relevant criteria
* View job details and requirements
* Apply for jobs with a statement of purpose
* Track application status
* Get an AI-powered job-fit assessment
* Upload resumes and profile photos
* Receive application status notifications

### Recruiters

* Create, edit, and manage job listings
* View and manage applications
* Review applicants through a Kanban-style interface
* Shortlist, accept, or reject applicants
* View recruitment and application analytics
* Rate accepted applicants

### Platform

* User authentication and role-based access
* Applicant and recruiter workflows
* AI-assisted job matching
* Resume and profile image uploads
* Email notifications
* Input validation
* API rate limiting
* Responsive interface

## Tech Stack

### Frontend

* React
* React Router
* Tailwind CSS
* Radix UI
* Recharts
* Axios
* Vite

### Backend

* Node.js
* Express.js
* MongoDB
* Mongoose
* Passport.js
* JWT
* bcrypt
* Zod
* Helmet
* express-rate-limit

### Services

* Google Gemini
* Cloudinary
* Resend

## Project Structure

```text
HireHub/
│
├── backend/
│   ├── db/
│   ├── lib/
│   ├── routes/
│   └── server.js
│
├── frontend/
│   ├── public/
│   └── src/
│       ├── component/
│       ├── components/
│       └── lib/
│
├── .github/
│   └── workflows/
│
├── docker-compose.yml
├── render.yaml
├── Dockerfile
└── README.md
```

## Local Setup

### Backend

```bash
cd backend
npm install
```

Create a `.env` file based on `.env.example` and configure the required environment variables.

Start the backend:

```bash
npm run dev
```

The backend runs on:

```text
http://localhost:4444
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

The frontend runs on:

```text
http://localhost:3000
```

Set `VITE_API_URL` if the backend is running on a different URL.

## Environment Variables

The application uses environment variables for database credentials, authentication secrets, and third-party services.

See:

```text
backend/.env.example
frontend/.env.example
```

Do not commit real credentials or API keys to the repository.

## Deployment

The project includes deployment configuration for the frontend and backend.

See the project deployment documentation for setup details.

## License

This project is for educational and portfolio purposes.
