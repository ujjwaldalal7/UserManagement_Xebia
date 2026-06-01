# User Management Portal

A full-stack, enterprise-grade User Management application built with the MERN stack (MongoDB, Express, React, Node.js). 

This project follows a clean **Domain-Driven Architecture** (Controller -> Service -> Model) and uses modern native ES Modules.

## 🚀 Features & Functional Requirements (FRs)

### User Domain (Public & Member)
- **Registration**: Users can submit an application to join the portal. Their account starts with a `pending` status.
- **Image Uploads**: Users can upload a profile picture during registration, which is securely uploaded to Cloudinary.
- **Authentication**: JWT-based secure login.
- **Strict Access Control**: Users *cannot* log in until an Admin changes their status from `pending` to `enabled`. Disabled users are strictly blocked.
- **Protected Dashboard**: A secured dashboard route accessible only to approved, logged-in users.

### Admin Domain (Management)
- **Admin Gateway**: A separate, highly secure login portal exclusively for Administrators.
- **Dashboard Management**: A rich, data-driven UI to view all registered users.
- **Filtering**: Real-time search by Name/Email, and filtering by Role (Admin/User) and Status (Active/Pending/Banned).
- **Status Toggling**: Admins can approve (`enabled`) or ban (`disabled`) users with a single click.
- **Full Editing**: Admins can update a user's Name, Email, Phone, and replace their Cloudinary Profile Picture. (Orphaned images are automatically deleted from the cloud to save space).
- **Account Deletion**: Admins can permanently delete users and their associated assets.
- **Admin Creation**: Existing admins can create new Admin accounts from the dashboard.

## 🏗 Architecture & Technologies

**Frontend**:
- React + Vite
- TailwindCSS (Styling & responsive design)
- Lucide React (Modern icons)
- Axios (API Client with Interceptors for automatic Bearer token injection)
- React Router (Protected Routes)

**Backend**:
- Node.js (ES Modules `"type": "module"`)
- Express.js (REST API Routing)
- MongoDB & Mongoose (Database & Schemas)
- Cloudinary & Multer (Image Storage & Middleware)
- Bcryptjs (Password Hashing)
- JSON Web Tokens (Stateless Session Management)

---

## ⚙️ Environment Variables

Before running the application, you must set up your `.env` file in the `/backend` directory:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_super_secret_jwt_key
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```

---

## 🏃‍♂️ How to Run the Project Locally

### 1. Start the Backend Server
Open a terminal and navigate to the `backend` directory:
```bash
cd backend
npm install
npm run dev
```
*The backend will run on `http://localhost:5000`. The first time it connects to the database, it will automatically seed an initial Admin account (`admin@xebia.com` / `Admin@123`).*

### 2. Start the Frontend Application
Open a second terminal and navigate to the `frontend` directory:
```bash
cd frontend
npm install
npm run dev
```
*The React app will launch on `http://localhost:5173`.*

---

## 🔄 The Authentication Flow

1. **User Registration:** A user navigates to `/register` and submits their details. The backend securely hashes their password, uploads their avatar to Cloudinary, and saves the user as `pending`.
2. **Admin Approval:** An administrator logs into the Admin Gateway (`/admin/login`). From the Dashboard, they locate the new user and click the checkmark icon to change their status to `enabled`.
3. **User Login:** The user navigates to `/login`. The backend verifies the password hash, ensures `status === 'enabled'`, and returns a JWT. The frontend Axios interceptor captures this token and attaches it to all future requests.
4. **Access:** The user is seamlessly routed to their protected `/dashboard`.
