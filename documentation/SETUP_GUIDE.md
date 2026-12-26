

# Smart Wall Paint Visualizer
## Local Setup Guide

**Project:** Smart Wall Paint Visualizer  
**Organization:** Unified Mentor  
**Technology:** MEAN Stack

---

## 1. Introduction

This guide explains how to install, configure, and run the Smart Wall Paint Visualizer application on a local development computer.

The project contains two main applications:

- Angular Frontend
- Node.js and Express Backend

MongoDB Atlas is used for database storage.

## 2. Prerequisites

Install the following software:

| Software | Purpose |
|---|---|
| Node.js | Backend runtime |
| npm | Package management |
| Angular CLI | Frontend development |
| Visual Studio Code | Code editor |
| Web Browser | Application testing |
| MongoDB Atlas | Database service |

Recommended:
- Git for version control.
- Thunder Client for API testing.

## 3. Download or Clone the Project

Obtain the project source code from its GitHub repository or project folder.

Open the project folder in Visual Studio Code.

The root folder should contain:

```text
SmartWallPaintVisualizer/
├── frontend/
├── backend/
└── documentation/
```

## 4. Backend Setup

### Step 1: Open Backend Folder

Open a new terminal in Visual Studio Code.

Run:

```powershell
cd "C:\Users\Raj Kalamkar\SmartWallPaintVisualizer\backend"
```

### Step 2: Install Dependencies

Run:

```powershell
npm install
```

This installs the packages listed in `package.json`.

### Step 3: Configure Environment Variables

Create a `.env` file inside the backend folder.

Add the required environment variables:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secure_secret
```

Replace the example values with your actual private configuration.

**Important:** Never share your real database connection string or JWT secret publicly.

### Step 4: Start Backend Server

Run:

```powershell
node --watch server.js
```

The backend should start on:

```text
http://localhost:5000
```

Check the terminal for successful database connection and server startup messages.

## 5. Frontend Setup

### Step 1: Open a Separate Terminal

Keep the backend terminal running.

Open another terminal.

### Step 2: Navigate to Frontend

Run:

```powershell
cd "C:\Users\Raj Kalamkar\SmartWallPaintVisualizer\frontend"
```

### Step 3: Install Dependencies

Run:

```powershell
npm install
```

### Step 4: Start Angular Development Server

Run:

```powershell
ng serve
```

The Angular application should be available at:

```text
http://localhost:4200
```

Open this URL in your browser.

## 6. MongoDB Atlas Configuration

The application uses MongoDB Atlas.

To configure database connectivity:

1. Create or access a MongoDB Atlas account.
2. Create a database cluster.
3. Create a database user.
4. Configure Network Access.
5. Copy the MongoDB connection string.
6. Add the connection string to the backend `.env` file.
7. Restart the backend server.

The MongoDB connection string must remain private.

## 7. Running the Complete Application

Run the frontend and backend in separate terminals.

**Terminal 1 – Backend**

```powershell
cd "C:\Users\Raj Kalamkar\SmartWallPaintVisualizer\backend"
node --watch server.js
```

**Terminal 2 – Frontend**

```powershell
cd "C:\Users\Raj Kalamkar\SmartWallPaintVisualizer\frontend"
ng serve
```

Open:

```text
http://localhost:4200
```

## 8. Basic Testing

After starting the application, verify:

1. Registration page opens.
2. New users can register.
3. Registered users can log in.
4. Dashboard loads successfully.
5. Room photograph can be uploaded.
6. Manual wall selection works.
7. Paint colours can be applied.
8. Designs can be saved.
9. Saved designs can be viewed.
10. Admin Analytics Dashboard displays available statistics.

## 9. Common Problems and Solutions

| Problem | Possible Solution |
|---|---|
| Backend does not start | Check Node.js installation and dependencies |
| MongoDB connection error | Check MongoDB URI and Network Access |
| Failed to fetch | Verify backend is running |
| Port already in use | Stop the process using that port or configure another port |
| Angular command not found | Install Angular CLI |
| Login fails | Verify credentials and backend connection |
| API returns unauthorized | Log in and provide a valid JWT token |

## 10. Stopping the Servers

To stop either development server:

1. Open its terminal.
2. Press `Ctrl + C`.
3. Confirm if PowerShell asks for confirmation.

## 11. Conclusion

Following these steps allows developers to configure and run the Smart Wall Paint Visualizer application locally.

The backend manages database operations and APIs, while the Angular frontend provides the user interface.

---

**End of Setup Guide**

