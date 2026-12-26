

# Smart Wall Paint Visualizer
## Database Schema Documentation

**Database:** MongoDB  
**ODM:** Mongoose  
**Project:** Smart Wall Paint Visualizer  
**Architecture:** MEAN Stack

---

## 1. Introduction

This document describes the MongoDB database structure used in the Smart Wall Paint Visualizer application.

The application uses Mongoose schemas to define collections, field types, validation rules, default values, and relationships.

The database contains eight main models:

1. User
2. Design
3. Colour
4. Pattern
5. Feedback
6. RoomUpload
7. SystemConfig
8. UserSession

## 2. Database Collections Overview

| Model | Purpose |
|---|---|
| User | Stores user and administrator information |
| Design | Stores users' saved paint designs |
| Colour | Stores paint colours and shades |
| Pattern | Stores available wall patterns |
| Feedback | Stores user ratings and comments |
| RoomUpload | Records room photo upload activity |
| SystemConfig | Stores application configuration |
| UserSession | Tracks user sessions and duration |

## 3. User Collection

**Model:** `User`  
**File:** `models/user.js`

Stores registered user and administrator information.

| Field | Data Type | Description |
|---|---|---|
| name | String | User's name |
| email | String | User's email address |
| password | String | Hashed password |
| role | String | User role: user or admin |
| createdAt | Date | Record creation time |
| updatedAt | Date | Last update time |

**Important rules:**
- Email is unique and stored in lowercase.
- Passwords are hashed using bcryptjs.
- Role supports user and admin.
- Timestamps are automatically maintained.

## 4. Design Collection

**Model:** `Design`  
**File:** `models/design.js`

Stores saved room painting designs.

| Field | Data Type | Description |
|---|---|---|
| user | ObjectId | Reference to User |
| name | String | Design name |
| originalImage | String | Original room image reference |
| paintedImage | String | Painted preview image reference |
| walls | Array | Selected wall information |
| walls.points | Array | Polygon selection coordinates |
| walls.points.x | Number | Horizontal coordinate |
| walls.points.y | Number | Vertical coordinate |
| walls.color | String | Selected paint colour |
| walls.opacity | Number | Paint opacity |
| createdAt | Date | Record creation time |
| updatedAt | Date | Last update time |

**Relationship:** Each saved design is associated with a user through a User ObjectId reference.

## 5. Colour Collection

**Model:** `Colour`  
**File:** `models/colour.js`

Stores paint colours managed through the Admin Dashboard.

| Field | Data Type | Default / Validation |
|---|---|---|
| name | String | Required, trimmed |
| hexCode | String | Required, valid six-digit HEX colour |
| shade | String | Required, trimmed |
| description | String | Empty string |
| isActive | Boolean | true |
| createdAt | Date | Automatic timestamp |
| updatedAt | Date | Automatic timestamp |

**Validation:**
- HEX colour must match `#RRGGBB`.
- Colour name and shade are required.
- Inactive colours can be retained in the database.

## 6. Pattern Collection

**Model:** `Pattern`  
**File:** `models/pattern.js`

Stores wall patterns and texture information.

| Field | Data Type | Default / Validation |
|---|---|---|
| name | String | Required, trimmed |
| description | String | Empty string |
| category | String | Other |
| textureImage | String | Empty string |
| width | Number | 100, minimum 1 |
| height | Number | 100, minimum 1 |
| scale | Number | 1, minimum 0.1, maximum 10 |
| isActive | Boolean | true |
| createdAt | Date | Automatic timestamp |
| updatedAt | Date | Automatic timestamp |

## 7. Feedback Collection

**Model:** `Feedback`  
**File:** `models/feedback.js`

Stores user ratings and feedback comments.

| Field | Data Type | Default / Validation |
|---|---|---|
| user | ObjectId | Required, reference to User, unique |
| rating | Number | Required, minimum 1, maximum 5 |
| comment | String | Empty string, maximum 500 characters |
| createdAt | Date | Automatic timestamp |
| updatedAt | Date | Automatic timestamp |

**Important rules:**
- Each user can have one feedback record.
- Rating must be between 1 and 5.
- Comments are optional.

## 8. RoomUpload Collection

**Model:** `RoomUpload`  
**File:** `models/roomUpload.js`

Records room photograph upload activity for analytics.

| Field | Data Type | Default / Validation |
|---|---|---|
| user | ObjectId | Required, reference to User, indexed |
| mimeType | String | Required |
| sizeBytes | Number | Required, minimum 1 |
| uploadedAt | Date | Current date and time |
| createdAt | Date | Automatic timestamp |
| updatedAt | Date | Automatic timestamp |

**Supported MIME types:**
- `image/jpeg`
- `image/png`
- `image/webp`

This collection helps the Admin Analytics Dashboard count room-photo upload activity.

## 9. SystemConfig Collection

**Model:** `SystemConfig`  
**File:** `models/systemConfig.js`

Stores application-level configuration settings.

| Field | Data Type | Default / Validation |
|---|---|---|
| appName | String | Smart Wall Paint Visualizer |
| maxImageSizeMB | Number | 5, minimum 1, maximum 20 |
| maintenanceMode | Boolean | false |
| registrationEnabled | Boolean | true |
| previewDisclaimer | String | Paint preview disclaimer |
| createdAt | Date | Automatic timestamp |
| updatedAt | Date | Automatic timestamp |

The administrator can use these settings to manage application behaviour.

## 10. UserSession Collection

**Model:** `UserSession`  
**File:** `models/userSession.js`

Tracks user sessions and activity duration.

| Field | Data Type | Default / Validation |
|---|---|---|
| user | ObjectId | Required, reference to User, indexed |
| startedAt | Date | Current date and time, required |
| lastActivityAt | Date | Current date and time |
| endedAt | Date | null |
| durationSeconds | Number | 0, minimum 0 |
| status | String | active |
| createdAt | Date | Automatic timestamp |
| updatedAt | Date | Automatic timestamp |

**Allowed session statuses:**
- `active`
- `completed`
- `expired`

This collection supports session tracking and average session duration calculations.

## 11. Database Relationships

The following relationships connect the database collections:

| Main Collection | Related Collection | Relationship |
|---|---|---|
| User | Design | One user can have multiple designs |
| User | Feedback | One user has one feedback record |
| User | RoomUpload | One user can have multiple upload records |
| User | UserSession | One user can have multiple sessions |

Colour, Pattern, and SystemConfig store application-level information.

## 12. Automatic Timestamps

Most schemas use Mongoose timestamps.

This automatically maintains:

- `createdAt`: Date when the record was created.
- `updatedAt`: Date when the record was last updated.

## 13. Data Validation and Security

- Mongoose schemas validate incoming database records.
- User email addresses are unique.
- Passwords are stored in hashed form.
- Feedback ratings are restricted to 1–5.
- Image MIME types are restricted to supported formats.
- Colour HEX codes are validated.
- Session duration cannot be negative.
- User-related records use MongoDB ObjectId references.

Authentication and authorization are handled by backend middleware and protected API routes.

## 14. Conclusion

The MongoDB database provides structured storage for authentication, saved designs, paint colours, wall patterns, feedback, room uploads, application configuration, and user sessions.

These collections support the main features of the Smart Wall Paint Visualizer and its Admin Analytics Dashboard.

---

**End of Database Schema Documentation**

