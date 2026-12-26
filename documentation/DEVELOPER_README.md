

# Smart Wall Paint Visualizer
## Developer README

**Organization:** Unified Mentor  
**Project Type:** Full-Stack Web Application  
**Architecture:** MEAN Stack

---

## 1. Project Description

Smart Wall Paint Visualizer is a full-stack web application that allows users to upload room photographs, manually select wall areas, apply virtual paint colours, and save their preferred designs.

The application is developed using Angular, Node.js, Express.js, and MongoDB.

It also includes an Admin Dashboard for managing application data and viewing analytics.

## 2. Technology Stack

| Layer | Technology |
|---|---|
| Frontend | Angular |
| Backend | Node.js |
| Backend Framework | Express.js |
| Database | MongoDB Atlas |
| ODM | Mongoose |
| Authentication | JWT |
| Password Hashing | bcryptjs |
| API Testing | Thunder Client |
| Code Editor | Visual Studio Code |

## 3. Project Directory Structure

```text
SmartWallPaintVisualizer/
│
├── frontend/
│   └── src/
│       └── app/
│           └── pages/
│               ├── admin/
│               ├── admin-analytics/
│               ├── dashboard/
│               ├── login/
│               ├── register/
│               ├── saved-designs/
│               └── visualizer/
│
├── backend/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── .env
│   ├── package.json
│   └── server.js
│
└── documentation/
    ├── PRD.md
    ├── DATABASE_SCHEMA.md
    ├── USER_GUIDE.md
    └── DEVELOPER_README.md
```

## 4. Frontend Architecture

The frontend is developed using Angular.

Main application pages:

| Page | Purpose |
|---|---|
| Login | User authentication |
| Register | New user registration |
| Dashboard | Main user dashboard |
| Visualizer | Room painting preview |
| Saved Designs | Manage saved paint designs |
| Admin | Administrative management |
| Admin Analytics | View application analytics |

Angular components handle the user interface and communicate with backend APIs through HTTP requests.

## 5. Backend Architecture

The backend is developed using Node.js and Express.js.

Main backend folders:

### Controllers

Controllers contain application logic for processing API requests.

### Models

Mongoose models define the MongoDB database structure.

Available models:

- user.js
- design.js
- colour.js
- pattern.js
- feedback.js
- roomUpload.js
- systemConfig.js
- userSession.js

### Routes

Routes define API endpoints and connect requests to controllers.

### Middleware

Middleware handles authentication and authorization.

## 6. Authentication and Security

The application uses:

- JWT for user authentication.
- bcryptjs for password hashing.
- Protected backend routes.
- User and administrator roles.
- MongoDB schema validation.

Sensitive configuration values should be stored in the backend `.env` file and must not be committed to a public repository.

## 7. Database

MongoDB Atlas is used as the database service.

The application uses Mongoose to create and manage collections.

Refer to `DATABASE_SCHEMA.md` for detailed schema information.

## 8. Analytics

The application records:

- Room photo upload activity.
- User sessions.
- Saved designs.
- User feedback.

The Admin Analytics Dashboard displays the available analytics information.

## 9. Development Workflow

Recommended development workflow:

1. Start MongoDB Atlas connectivity.
2. Start the backend server.
3. Start the Angular frontend.
4. Open the application in a browser.
5. Test user authentication.
6. Test room upload and visualization.
7. Test saving and viewing designs.
8. Test administrative features.
9. Verify analytics and feedback.

## 10. Testing

Recommended testing areas:

- User registration and login.
- JWT authentication.
- Protected API access.
- Room image upload.
- Manual wall selection.
- Colour application.
- Opacity adjustment.
- Before-and-after preview.
- Save and download functionality.
- Saved Designs management.
- Admin operations.
- Analytics tracking.
- Feedback submission.

## 11. Documentation Files

| File | Description |
|---|---|
| PRD.md | Project requirements |
| DATABASE_SCHEMA.md | Database structure |
| USER_GUIDE.md | Instructions for users |
| DEVELOPER_README.md | Technical overview |
| SETUP_GUIDE.md | Local installation |
| DEPLOYMENT_GUIDE.md | Deployment instructions |
| API_DOCUMENTATION.md | Backend API reference |

## 12. Important Notes

- Never upload `.env` files or database credentials to GitHub.
- Use authorized room photographs.
- Validate user inputs.
- Test protected routes using valid authentication tokens.
- Verify all features before production deployment.

## 13. Conclusion

The Smart Wall Paint Visualizer uses a modular MEAN stack architecture.

Its frontend, backend, and database work together to provide room paint visualization, user authentication, design management, and administrative analytics.

---

**End of Developer README**

