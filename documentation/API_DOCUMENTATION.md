

# Smart Wall Paint Visualizer
## API Documentation

**Project:** Smart Wall Paint Visualizer  
**Backend:** Node.js and Express.js  
**Database:** MongoDB  
**Authentication:** JSON Web Token (JWT)  
**Base URL (Local):** `http://localhost:5000`

---

## 1. Introduction

This document describes the REST APIs implemented in the Smart Wall Paint Visualizer backend.

The APIs allow the Angular frontend to communicate with the backend for authentication, design management, colour management, administration, analytics, feedback, and session tracking.

## 2. API Base URL

Local development:

```text
http://localhost:5000
```

All API endpoints are accessed using this base URL.

## 3. Authentication

Protected APIs require a valid JWT token.

Include the token in the HTTP request header:

```http
Authorization: Bearer YOUR_JWT_TOKEN
```

### Access Types

| Access Type | Description |
|---|---|
| Public | No authentication required |
| User | Valid authenticated user required |
| Admin | Authenticated administrator required |

## 4. Home API

### Check Server Status

- **Method:** GET
- **Endpoint:** `/`
- **Access:** Public

Example:

```http
GET http://localhost:5000/
```

Response:

```json
{
  "message": "Smart Wall Paint Visualizer API is running!"
}
```

## 5. Authentication APIs

**Base Path:** `/api/auth`

### 5.1 User Registration

- **Method:** POST
- **Endpoint:** `/api/auth/register`
- **Access:** Public

Request Body:

```json
{
  "name": "Test User",
  "email": "test@example.com",
  "password": "your_password"
}
```

Purpose:
- Register a new user.
- Store user information in MongoDB.
- Hash the password before storage.

### 5.2 User Login

- **Method:** POST
- **Endpoint:** `/api/auth/login`
- **Access:** Public

Request Body:

```json
{
  "email": "test@example.com",
  "password": "your_password"
}
```

Purpose:
- Authenticate the user.
- Verify login credentials.
- Generate an authentication token.

### 5.3 Get User Profile

- **Method:** GET
- **Endpoint:** `/api/auth/profile`
- **Access:** User

Purpose:
- Retrieve the authenticated user's profile information.

## 6. User APIs

**Base Path:** `/api/users`

### 6.1 Get User Profile

- **Method:** GET
- **Endpoint:** `/api/users/profile`
- **Access:** User

Purpose:
- Access the authenticated user information.

## 7. Saved Design APIs

**Base Path:** `/api/designs`

All endpoints require authentication.

### 7.1 Save Design

- **Method:** POST
- **Endpoint:** `/api/designs`
- **Access:** User

Purpose:
- Save a room painting design.
- Associate the design with the authenticated user.

### 7.2 Get All Saved Designs

- **Method:** GET
- **Endpoint:** `/api/designs`
- **Access:** User

Purpose:
- Retrieve saved designs belonging to the authenticated user.

### 7.3 Get Design by ID

- **Method:** GET
- **Endpoint:** `/api/designs/:id`
- **Access:** User

Example:

```text
/api/designs/65abc123456789abcdef1234
```

Purpose:
- Retrieve a specific saved design.

### 7.4 Delete Saved Design

- **Method:** DELETE
- **Endpoint:** `/api/designs/:id`
- **Access:** User

Purpose:
- Delete a saved design belonging to the authenticated user.

## 8. Colour Management APIs

**Base Path:** `/api/colours`

### 8.1 Get Available Colours

- **Method:** GET
- **Endpoint:** `/api/colours`
- **Access:** Public

Purpose:
- Retrieve available paint colours.

### 8.2 Add Colour

- **Method:** POST
- **Endpoint:** `/api/colours`
- **Access:** Admin

Request Body:

```json
{
  "name": "Ocean Blue",
  "hexCode": "#0077CC",
  "shade": "Blue",
  "description": "Blue wall paint shade"
}
```

### 8.3 Update Colour

- **Method:** PUT
- **Endpoint:** `/api/colours/:id`
- **Access:** Admin

Purpose:
- Update an existing colour record.

### 8.4 Delete Colour

- **Method:** DELETE
- **Endpoint:** `/api/colours/:id`
- **Access:** Admin

Purpose:
- Delete a colour record.

## 9. Admin APIs

**Base Path:** `/api/admin`

All endpoints require authentication and administrator authorization.

### 9.1 Admin Dashboard

- **Method:** GET
- **Endpoint:** `/api/admin/dashboard`

Purpose:
- Access administrator dashboard information.

### 9.2 Get Patterns

- **Method:** GET
- **Endpoint:** `/api/admin/patterns`

Purpose:
- Retrieve pattern records.

### 9.3 Add Pattern

- **Method:** POST
- **Endpoint:** `/api/admin/patterns`

Purpose:
- Add a new wall pattern.

### 9.4 Update Pattern

- **Method:** PUT
- **Endpoint:** `/api/admin/patterns/:id`

Purpose:
- Update an existing pattern.

### 9.5 Delete Pattern

- **Method:** DELETE
- **Endpoint:** `/api/admin/patterns/:id`

Purpose:
- Delete a pattern.

### 9.6 Get User Activity

- **Method:** GET
- **Endpoint:** `/api/admin/user-activity`

Purpose:
- Retrieve user activity information.

### 9.7 Get All Saved Designs

- **Method:** GET
- **Endpoint:** `/api/admin/saved-designs`

Purpose:
- Allow administrators to view saved design records.

### 9.8 Delete Any Saved Design

- **Method:** DELETE
- **Endpoint:** `/api/admin/saved-designs/:id`

Purpose:
- Allow administrators to delete a saved design.

### 9.9 Get System Settings

- **Method:** GET
- **Endpoint:** `/api/admin/settings`

Purpose:
- Retrieve application configuration.

### 9.10 Update System Settings

- **Method:** PUT
- **Endpoint:** `/api/admin/settings`

Purpose:
- Update application configuration.

## 10. Admin Analytics API

**Base Path:** `/api/admin/analytics`

### 10.1 Get Analytics

- **Method:** GET
- **Endpoint:** `/api/admin/analytics`
- **Access:** Admin

Purpose:

Retrieve application analytics, including available statistics such as:

- Total users.
- Room photos selected.
- Saved designs.
- Total sessions.
- Average session duration.
- Average feedback rating.
- Recent room-photo activity.
- Recent feedback.

## 11. User Analytics and Feedback APIs

**Base Path:** `/api/analytics`

Authentication is required for both endpoints.

### 11.1 Record Room Upload Activity

- **Method:** POST
- **Endpoint:** `/api/analytics/upload-event`
- **Access:** User

Purpose:
- Record room photograph upload activity.
- Store supported image MIME type and file size.
- Associate the upload event with the authenticated user.

### 11.2 Submit Feedback

- **Method:** POST
- **Endpoint:** `/api/analytics/feedback`
- **Access:** User

Request Body:

```json
{
  "rating": 5,
  "comment": "The application is easy to use."
}
```

Validation:
- Rating must be between 1 and 5.
- Comment is optional.
- Maximum comment length is 500 characters.
- Each user has one feedback record.

## 12. User Session APIs

**Base Path:** `/api/sessions`

All endpoints require authentication.

### 12.1 Start Session

- **Method:** POST
- **Endpoint:** `/api/sessions/start`
- **Access:** User

Purpose:
- Start a new user session.
- Record session start time.

### 12.2 Update Session Activity

- **Method:** POST
- **Endpoint:** `/api/sessions/heartbeat`
- **Access:** User

Purpose:
- Update the user's last activity time.
- Maintain session activity information.

### 12.3 End Session

- **Method:** POST
- **Endpoint:** `/api/sessions/end`
- **Access:** User

Purpose:
- End the active user session.
- Record session duration and status.

## 13. Complete API Endpoint Summary

| Module | Method | Endpoint | Access |
|---|---|---|---|
| Home | GET | `/` | Public |
| Auth | POST | `/api/auth/register` | Public |
| Auth | POST | `/api/auth/login` | Public |
| Auth | GET | `/api/auth/profile` | User |
| Users | GET | `/api/users/profile` | User |
| Designs | POST | `/api/designs` | User |
| Designs | GET | `/api/designs` | User |
| Designs | GET | `/api/designs/:id` | User |
| Designs | DELETE | `/api/designs/:id` | User |
| Colours | GET | `/api/colours` | Public |
| Colours | POST | `/api/colours` | Admin |
| Colours | PUT | `/api/colours/:id` | Admin |
| Colours | DELETE | `/api/colours/:id` | Admin |
| Admin | GET | `/api/admin/dashboard` | Admin |
| Admin | GET | `/api/admin/patterns` | Admin |
| Admin | POST | `/api/admin/patterns` | Admin |
| Admin | PUT | `/api/admin/patterns/:id` | Admin |
| Admin | DELETE | `/api/admin/patterns/:id` | Admin |
| Admin | GET | `/api/admin/user-activity` | Admin |
| Admin | GET | `/api/admin/saved-designs` | Admin |
| Admin | DELETE | `/api/admin/saved-designs/:id` | Admin |
| Admin | GET | `/api/admin/settings` | Admin |
| Admin | PUT | `/api/admin/settings` | Admin |
| Admin Analytics | GET | `/api/admin/analytics` | Admin |
| Analytics | POST | `/api/analytics/upload-event` | User |
| Analytics | POST | `/api/analytics/feedback` | User |
| Sessions | POST | `/api/sessions/start` | User |
| Sessions | POST | `/api/sessions/heartbeat` | User |
| Sessions | POST | `/api/sessions/end` | User |

## 14. Common HTTP Status Codes

| Status Code | Meaning |
|---|---|
| 200 | Request successful |
| 201 | Resource created |
| 400 | Invalid request |
| 401 | Authentication required or invalid token |
| 403 | Access denied |
| 404 | Resource not found |
| 500 | Internal server error |

Actual status codes and response messages depend on the individual controller implementation.

## 15. API Testing

APIs can be tested using Thunder Client in Visual Studio Code.

General testing procedure:

1. Start the backend server.
2. Open Thunder Client.
3. Select the required HTTP method.
4. Enter the API URL.
5. Add request body when required.
6. Add the JWT Authorization header for protected APIs.
7. Send the request.
8. Verify the response.

## 16. Security Considerations

- Protected endpoints require authentication.
- Administrator endpoints require administrator authorization.
- Passwords are hashed before storage.
- JWT secrets must remain private.
- Input validation is performed using backend logic and Mongoose schemas.
- Database credentials must not be exposed publicly.

## 17. Conclusion

The Smart Wall Paint Visualizer backend provides REST APIs for user authentication, room design management, colour management, administrative operations, feedback, session tracking, and analytics.

These APIs connect the Angular frontend with the Node.js, Express.js, and MongoDB backend.

---

**End of API Documentation**

