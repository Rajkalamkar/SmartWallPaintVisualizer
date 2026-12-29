# Smart Wall Paint Visualizer
## API Documentation

**Project:** Smart Wall Paint Visualizer  
**Organization:** Unified Mentor  
**Technology:** Node.js, Express.js, MongoDB, Mongoose  
**API Base URL (Local):** `http://localhost:5000`

---

## 1. Introduction

This document describes the REST APIs used by the Smart Wall Paint Visualizer application.

The backend APIs support:

- User registration and login
- User profile management
- Saving and managing wall paint designs
- Paint colour management
- Pattern and design library management
- Admin dashboard and user activity
- System configuration
- Application analytics
- User session tracking
- User feedback

## 2. Base URL

All API endpoints are accessed through the backend server.

```text
http://localhost:5000
```

Example:

```text
http://localhost:5000/api/auth/login
```

## 3. Authentication and Authorization

The application uses JWT-based authentication.

After successful login, the API returns a token. Protected API requests must include this token in the request header.

**Authorization Header:**

```http
Authorization: Bearer YOUR_JWT_TOKEN
```

### Access Types

| Access Type | Description |
|---|---|
| Public | Accessible without login |
| User | Requires a valid login token |
| Admin | Requires a valid login token and Admin role |

Admin routes are protected using authentication and admin authorization middleware.

---

## 4. Home API

### GET `/`

**Access:** Public

Returns the backend server welcome message.

---

## 5. Authentication APIs

### 5.1 Register User

**POST** `/api/auth/register`

**Access:** Public

Registers a new user account.

**Request Body:**

```json
{
  "name": "Test User",
  "email": "test@example.com",
  "password": "your_password"
}
```

### 5.2 Login User

**POST** `/api/auth/login`

**Access:** Public

Authenticates an existing user and returns a JWT token.

**Request Body:**

```json
{
  "email": "test@example.com",
  "password": "your_password"
}
```

**Successful Response:**

```json
{
  "message": "Login successful",
  "token": "JWT_TOKEN",
  "user": {
    "id": "USER_ID",
    "name": "Test User",
    "email": "test@example.com",
    "role": "user"
  }
}
```

Invalid email or password returns HTTP `401`.

### 5.3 Get Authentication Profile

**GET** `/api/auth/profile`

**Access:** User

Returns the authenticated user's profile without exposing the password.

**Headers:**

```http
Authorization: Bearer YOUR_JWT_TOKEN
```

---

## 6. User APIs

### 6.1 Get User Profile

**GET** `/api/users/profile`

**Access:** User

Returns the authenticated user's information.

**Headers:**

```http
Authorization: Bearer YOUR_JWT_TOKEN
```

---

## 7. Saved Design APIs

All design APIs require user authentication. Users can access and manage their own saved designs.

### 7.1 Save Design

**POST** `/api/designs`

**Access:** User

Saves a room's original image, painted preview and wall selection information.

**Request Body:**

```json
{
  "name": "Living Room Design",
  "originalImage": "data:image/png;base64,IMAGE_DATA",
  "paintedImage": "data:image/png;base64,IMAGE_DATA",
  "walls": [
    {
      "points": [
        {
          "x": 100,
          "y": 100
        },
        {
          "x": 300,
          "y": 100
        },
        {
          "x": 300,
          "y": 300
        }
      ],
      "color": "#8BC6A0",
      "opacity": 65
    }
  ]
}
```

**Validation:**

- All design details are required.
- At least one wall must be selected.
- Image formats supported by the API: PNG, JPG and WEBP.
- Each saved image must be 5 MB or smaller.

**Successful Response:** HTTP `201`

### 7.2 Get All Saved Designs

**GET** `/api/designs`

**Access:** User

Returns saved designs belonging to the authenticated user, sorted by creation date.

### 7.3 Get Design by ID

**GET** `/api/designs/:id`

**Access:** User

Returns a specific saved design belonging to the authenticated user.

### 7.4 Delete Saved Design

**DELETE** `/api/designs/:id`

**Access:** User

Deletes a saved design belonging to the authenticated user.

---

## 8. Colour Management APIs

Base path: `/api/colours`

### 8.1 Get Available Colours

**GET** `/api/colours`

**Access:** Public

Returns active paint colours.

**Successful Response:**

```json
{
  "count": 1,
  "colours": [
    {
      "name": "Warm White",
      "hexCode": "#F5F0E6",
      "shade": "White",
      "description": "",
      "isActive": true
    }
  ]
}
```

### 8.2 Add Colour

**POST** `/api/colours`

**Access:** Admin

**Request Body:**

```json
{
  "name": "Warm White",
  "hexCode": "#F5F0E6",
  "shade": "White",
  "description": "A warm white paint shade"
}
```

**Validation:**

- Name, hex code and shade are required.
- Hex code must follow the `#RRGGBB` format.

### 8.3 Update Colour

**PUT** `/api/colours/:id`

**Access:** Admin

Updates the supplied colour fields.

**Supported fields:** `name`, `hexCode`, `shade`, `description`, `isActive`.

### 8.4 Delete Colour

**DELETE** `/api/colours/:id`

**Access:** Admin

Deletes a colour using its ID.

---

## 9. Admin APIs

Base path: `/api/admin`

All endpoints in this section require Admin authentication.

### 9.1 Admin Dashboard

**GET** `/api/admin/dashboard`

Returns the Admin Dashboard welcome message and authenticated admin information.

### 9.2 Get Patterns

**GET** `/api/admin/patterns`

Returns the available pattern records.

### 9.3 Add Pattern

**POST** `/api/admin/patterns`

**Request Body:**

```json
{
  "name": "Brick Pattern",
  "description": "Brick wall texture",
  "category": "Wall Texture",
  "textureImage": "texture-image-data-or-url",
  "width": 100,
  "height": 100,
  "scale": 1,
  "isActive": true
}
```

Pattern name is required.

### 9.4 Update Pattern

**PUT** `/api/admin/patterns/:id`

Updates supported pattern fields:

- `name`
- `description`
- `category`
- `textureImage`
- `width`
- `height`
- `scale`
- `isActive`

### 9.5 Delete Pattern

**DELETE** `/api/admin/patterns/:id`

Deletes a pattern using its ID.

### 9.6 Get User Activity

**GET** `/api/admin/user-activity`

Returns:

- Total registered users
- Total administrators
- Total saved designs
- Recent users (up to 10)
- Recent saved designs (up to 10)

### 9.7 Get All Users' Saved Designs

**GET** `/api/admin/saved-designs`

Returns saved designs across users, including associated user name and email.

### 9.8 Delete Any Saved Design

**DELETE** `/api/admin/saved-designs/:id`

Allows an administrator to delete a saved design by ID.

### 9.9 Get System Settings

**GET** `/api/admin/settings`

Returns the system configuration. If a configuration record does not exist, the API creates one using the model defaults.

### 9.10 Update System Settings

**PUT** `/api/admin/settings`

**Request Body:**

```json
{
  "appName": "Smart Wall Paint Visualizer",
  "maxImageSizeMB": 5,
  "maintenanceMode": false,
  "registrationEnabled": true,
  "previewDisclaimer": "Actual paint results may vary depending on lighting, screen calibration and wall texture."
}
```

**Validation:**

- Application name cannot be empty.
- Maximum image size must be between 1 and 20 MB.
- Maintenance mode and registration settings must be Boolean values.

---

## 10. Admin Analytics API

### Get Analytics

**GET** `/api/admin/analytics`

**Access:** Admin

Returns application analytics, including:

- Total registered users
- Total saved designs
- Total uploaded room photos
- Total completed or expired sessions
- Average session duration in seconds
- Average feedback rating
- Total feedback submissions
- Recent room uploads (up to 5)
- Recent feedback records (up to 5)

---

## 11. User Analytics and Feedback APIs

Base path: `/api/analytics`

Both endpoints require user authentication.

### 11.1 Record Room Photo Upload Activity

**POST** `/api/analytics/upload-event`

Records room photo activity for analytics.

**Request Body:**

```json
{
  "mimeType": "image/jpeg",
  "sizeBytes": 2048000
}
```

**Validation:**

- Supported MIME types: `image/jpeg`, `image/png`, `image/webp`.
- Image size must be greater than zero and no more than 10 MB.

**Successful Response:** HTTP `201`

### 11.2 Submit or Update Feedback

**POST** `/api/analytics/feedback`

Submits feedback or updates the authenticated user's existing feedback record.

**Request Body:**

```json
{
  "rating": 5,
  "comment": "The application is easy to use."
}
```

**Validation:**

- Rating must be an integer from 1 to 5.
- Comment must be text.
- Comment cannot exceed 500 characters.

---

## 12. User Session APIs

Base path: `/api/sessions`

All session endpoints require user authentication.

### 12.1 Start Session

**POST** `/api/sessions/start`

Creates a new active user session.

No request body is required.

**Successful Response:** HTTP `201`, including the generated `sessionId`.

### 12.2 Update Session Activity

**POST** `/api/sessions/heartbeat`

Updates the last activity time of the latest active session.

No request body is required.

If no active session exists, the API returns HTTP `404`.

Sessions inactive for more than 30 minutes are marked as expired.

### 12.3 End Session

**POST** `/api/sessions/end`

Ends the latest active session and calculates its duration.

No request body is required.

The response includes `durationSeconds` when an active session is successfully ended.

---

## 13. API Endpoint Summary

| Method | Endpoint | Access |
|---|---|---|
| GET | `/` | Public |
| POST | `/api/auth/register` | Public |
| POST | `/api/auth/login` | Public |
| GET | `/api/auth/profile` | User |
| GET | `/api/users/profile` | User |
| POST | `/api/designs` | User |
| GET | `/api/designs` | User |
| GET | `/api/designs/:id` | User |
| DELETE | `/api/designs/:id` | User |
| GET | `/api/colours` | Public |
| POST | `/api/colours` | Admin |
| PUT | `/api/colours/:id` | Admin |
| DELETE | `/api/colours/:id` | Admin |
| GET | `/api/admin/dashboard` | Admin |
| GET | `/api/admin/patterns` | Admin |
| POST | `/api/admin/patterns` | Admin |
| PUT | `/api/admin/patterns/:id` | Admin |
| DELETE | `/api/admin/patterns/:id` | Admin |
| GET | `/api/admin/user-activity` | Admin |
| GET | `/api/admin/saved-designs` | Admin |
| DELETE | `/api/admin/saved-designs/:id` | Admin |
| GET | `/api/admin/settings` | Admin |
| PUT | `/api/admin/settings` | Admin |
| GET | `/api/admin/analytics` | Admin |
| POST | `/api/analytics/upload-event` | User |
| POST | `/api/analytics/feedback` | User |
| POST | `/api/sessions/start` | User |
| POST | `/api/sessions/heartbeat` | User |
| POST | `/api/sessions/end` | User |

---

## 14. Common HTTP Status Codes

| Status Code | Meaning |
|---|---|
| 200 | Request successful |
| 201 | Resource created successfully |
| 400 | Invalid request or validation error |
| 401 | Authentication required, invalid credentials or expired session |
| 403 | Access forbidden |
| 404 | Requested resource not found |
| 413 | Image size exceeds the allowed saved-image limit |
| 500 | Internal server error |

The exact status code depends on the endpoint and the condition handled by its controller.

---

## 15. API Testing

APIs can be tested using Thunder Client in Visual Studio Code or another REST API testing tool.

### Testing Steps

1. Start the backend server.
2. Send a registration request.
3. Login using the registered account.
4. Copy the JWT token from the login response.
5. Add the token to the Authorization header for protected APIs.
6. Test user APIs such as profile and saved designs.
7. Login using an Admin account to test Admin APIs.
8. Verify API responses and database changes.

### Example Authorization Header

```http
Authorization: Bearer YOUR_JWT_TOKEN
Content-Type: application/json
```

---

## 16. Security

The application uses the following security mechanisms:

- JWT-based authentication for protected APIs.
- Role-based authorization for Admin endpoints.
- Password hashing using bcrypt.
- User-specific access restrictions for saved designs.
- Request validation for supported image formats and sizes.
- Server-side validation for feedback and system settings.
- Environment variables for sensitive backend configuration.

---

## 17. Conclusion

The Smart Wall Paint Visualizer backend provides REST APIs for authentication, wall paint design management, colour management, pattern management, administration, analytics, feedback and session tracking.

These APIs connect the Angular frontend with the Express.js backend and MongoDB database to support the application's user and administrator functionality.
