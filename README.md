# 🚀 Project Management & Team Collaboration

A full-stack web application designed to simplify task management and improve team collaboration. It provides separate dashboards for administrators and users, making it easier to organize tasks, manage users, and track work.

## ✨ Features

- 🔐 User Authentication – Secure signup and login.
- 👨‍💼 Admin Dashboard – Manage users and tasks.
- 📋 Task Management – Create, assign, and manage tasks.
- 👤 User Dashboard – View assigned tasks.
- 🔒 Role-Based Access Control – Separate admin and user permissions.
- 📊 Task Details – View individual task information.
- 📱 Responsive Interface – Modern frontend built with React and Tailwind CSS.

## 🛠️ Tech Stack

| Technology | Purpose |
|---|---|
| React.js | Frontend |
| Vite | Development and build tool |
| Tailwind CSS | Styling |
| React Router | Client-side routing |
| Node.js | Backend runtime |
| Express.js | REST API |
| MongoDB | Database |
| Mongoose | Database modeling |
| JWT | Authentication |
| bcryptjs | Password hashing |
| Multer | File upload middleware |

## 📁 Project Structure

```text
project-management-and-team-collaboration/
│
├── backend/
│   ├── controllers/
│   ├── models/
│   ├── routes/
│   ├── middleware/
│   ├── index.js
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── pages/
│   │   ├── routes/
│   │   ├── components/
│   │   └── App.jsx
│   ├── public/
│   ├── package.json
│   └── vite.config.js
│
└── README.md
```

## ⚙️ Installation & Setup

### 1. Clone the Repository

```bash
git clone https://github.com/alokkumar33/project-management-and-team-collaboration.git
```

```bash
cd project-management-and-team-collaboration
```

### 2. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file inside the backend folder:

```env
PORT=3000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
FRONTEND_URL=http://localhost:5173
```

Start the backend:

```bash
npm run dev
```

### 3. Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
```

Create a `.env` file if required by your API configuration:

```env
VITE_API_URL=http://localhost:3000
```

Start the frontend:

```bash
npm run dev
```

Open the application at:

```text
http://localhost:5173
```

## 🔑 Application Modules

### Admin Module
- Admin dashboard.
- Create and manage tasks.
- Manage registered users.
- Monitor task information.

### User Module
- User dashboard.
- View assigned tasks.
- Access task details.
- Track assigned work.

## 🔒 Security

- Password hashing using bcryptjs.
- JWT-based authentication.
- Role-based route protection.
- Environment variables for sensitive configuration.

## 🚀 Deployment

Deployment configuration:

- Frontend: Vercel
- Backend: Render
- Database: MongoDB Atlas

Live Demo: Coming Soon

## 👨‍💻 Author

**Alok Kumar Sahu**

B.Tech – Information Technology

NIST University, Berhampur

- GitHub: [@alokkumar33](https://github.com/alokkumar33)

---

⭐ If you find this project useful, consider giving it a star!

**Built with ❤️ using React, Node.js and MongoDB.**
