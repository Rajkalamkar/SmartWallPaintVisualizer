# Smart Wall Paint Visualizer
## Database Schema Documentation

**Database:** MongoDB  
**ODM:** Mongoose  
**Project:** Smart Wall Paint Visualizer  
**Architecture:** MEAN Stack

---

## 1. Introduction

This document describes the MongoDB database structure used in the Smart Wall Paint Visualizer application.

The application uses Mongoose schemas to define collections, field types, validation rules, default values, timestamps, and relationships.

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
| User | Stores registered users and administrator information |
| Design | Stores users' saved room painting designs |
| Colour | Stores paint colours and shades |
| Pattern | Stores wall patterns and texture information |
| Feedback | Stores user ratings and comments |
| RoomUpload | Records room photo upload activity |
| SystemConfig | Stores application configuration settings |
| UserSession | Tracks user sessions and activity duration |

## 3. User Collection

**Model:** `User`  
**File:** `backend/models/user.js`

Stores registered user and administrator information.

| Field | Data Type | Default / Validation |
|---|---|---|
| name | String | Required, trimmed |
| email | String | Required, unique, lowercase, trimmed |
| password | String | Required |
| role | String | Default: user; allowed: user, admin |
| createdAt | Date | Automatic timestamp |
| updatedAt | Date | Automatic timestamp |

**Important rules:**
- Email addresses must be unique.
- Email addresses are converted to lowercase and trimmed.
- User name is required and trimmed.
- Role supports `user` and `admin`.
- The default role is `user`.
- Password hashing is handled by the authentication logic using bcryptjs.
- Mongoose timestamps maintain creation and update dates.

## 4. Design Collection

**Model:** `Design`  
**File:** `backend/models/design.js`

Stores users' saved room painting designs.

| Field | Data Type | Default / Validation |
|---|---|---|
| user | ObjectId | Required, reference to User, indexed |
| name | String | Required, trimmed |
| originalImage | String | Required |
| paintedImage | String | Required |
| walls | Array | Default: empty array |
| createdAt | Date | Automatic timestamp |
| updatedAt | Date | Automatic timestamp |

### Wall Subdocument

Each wall object contains the following information:

| Field | Data Type | Validation |
|---|---|---|
| points | Array | Required |
| points.x | Number | Required |
| points.y | Number | Required |
| color | String | Required |
| opacity | Number | Required, minimum 0, maximum 100 |

**Important rules:**
- Each design belongs to a registered user through a User ObjectId reference.
- Design name, original image, and painted image are required.
- Wall selection coordinates are stored as points containing x and y values.
- Wall opacity must be between 0 and 100.
- Wall subdocuments do not generate separate MongoDB `_id` fields.
- The walls array defaults to an empty array.

## 5. Colour Collection

**Model:** `Colour`  
**File:** `backend/models/colour.js`

Stores paint colours managed through the Admin Dashboard.

| Field | Data Type | Default / Validation |
|---|---|---|
| name | String | Required, trimmed |
| hexCode | String | Required, uppercase, valid HEX format |
| shade | String | Required, trimmed |
| description | String | Empty string, trimmed |
| isActive | Boolean | true |
| createdAt | Date | Automatic timestamp |
| updatedAt | Date | Automatic timestamp |

**Validation:**
- HEX colour code must match `#RRGGBB`.
- Colour name and shade are required.
- HEX codes are converted to uppercase.
- Inactive colours can be retained in the database.

## 6. Pattern Collection

**Model:** `Pattern`  
**File:** `backend/models/pattern.js`

Stores wall patterns and texture information.

| Field | Data Type | Default / Validation |
|---|---|---|
| name | String | Required, trimmed |
| description | String | Empty string, trimmed |
| category | String | Other, trimmed |
| textureImage | String | Empty string |
| width | Number | 100, minimum 1 |
| height | Number | 100, minimum 1 |
| scale | Number | 1, minimum 0.1, maximum 10 |
| isActive | Boolean | true |
| createdAt | Date | Automatic timestamp |
| updatedAt | Date | Automatic timestamp |

**Important rules:**
- Pattern name is required.
- Pattern dimensions must be at least 1.
- Scale must be between 0.1 and 10.
- Patterns can be activated or deactivated through the application.

## 7. Feedback Collection

**Model:** `Feedback`  
**File:** `backend/models/feedback.js`

Stores user ratings and feedback comments.

| Field | Data Type | Default / Validation |
|---|---|---|
| user | ObjectId | Required, reference to User, unique |
| rating | Number | Required, minimum 1, maximum 5 |
| comment | String | Empty string, trimmed, maximum 500 characters |
| createdAt | Date | Automatic timestamp |
| updatedAt | Date | Automatic timestamp |

**Important rules:**
- Each user can have one feedback record.
- User reference is unique.
- Rating must be between 1 and 5.
- Feedback comments are optional.
- Comments cannot exceed 500 characters.

## 8. RoomUpload Collection

**Model:** `RoomUpload`  
**File:** `backend/models/roomUpload.js`

Records room photograph upload activity for analytics.

| Field | Data Type | Default / Validation |
|---|---|---|
| user | ObjectId | Required, reference to User, indexed |
| mimeType | String | Required, restricted to supported MIME types |
| sizeBytes | Number | Required, minimum 1 |
| uploadedAt | Date | Current date and time |
| createdAt | Date | Automatic timestamp |
| updatedAt | Date | Automatic timestamp |

**Supported MIME types:**
- `image/jpeg`
- `image/png`
- `image/webp`

This collection helps the Admin Analytics Dashboard record and count room photo upload activity.

## 9. SystemConfig Collection

**Model:** `SystemConfig`  
**File:** `backend/models/systemConfig.js`

Stores application-level configuration settings.

| Field | Data Type | Default / Validation |
|---|---|---|
| appName | String | Smart Wall Paint Visualizer, trimmed |
| maxImageSizeMB | Number | 5, minimum 1, maximum 20 |
| maintenanceMode | Boolean | false |
| registrationEnabled | Boolean | true |
| previewDisclaimer | String | Actual paint results may vary depending on lighting, screen calibration and wall texture |
| createdAt | Date | Automatic timestamp |
| updatedAt | Date | Automatic timestamp |

The administrator can use these settings to manage application configuration and behaviour.

## 10. UserSession Collection

**Model:** `UserSession`  
**File:** `backend/models/userSession.js`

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

**Important rules:**
- Each session belongs to a registered user.
- Session start time is required.
- Session duration cannot be negative.
- The default status is `active`.
- The session model supports session tracking and average session duration calculations.

## 11. Database Relationships

The following relationships connect the database collections:

| Main Collection | Related Collection | Relationship |
|---|---|---|
| User | Design | One user can have multiple designs |
| User | Feedback | One user can have one feedback record |
| User | RoomUpload | One user can have multiple upload records |
| User | UserSession | One user can have multiple sessions |

Colour, Pattern, and SystemConfig store application-level information and do not define User references in their current schemas.

## 12. Automatic Timestamps

All eight models use Mongoose timestamps.

Mongoose automatically maintains:

- `createdAt`: Date when the record was created.
- `updatedAt`: Date when the record was last updated.

## 13. Data Validation and Security

The database schemas implement the following validation and data rules:

- Required fields are defined for important user and design information.
- User email addresses are unique, lowercase, and trimmed.
- Passwords are stored as hashed values through authentication logic.
- User roles are restricted to `user` and `admin`.
- Feedback ratings are restricted to 1–5.
- Feedback comments have a maximum length of 500 characters.
- Image MIME types are restricted to supported formats.
- Colour HEX codes follow the `#RRGGBB` format.
- Pattern dimensions and scale have defined minimum and maximum values.
- Session duration cannot be negative.
- User-related records use MongoDB ObjectId references.
- Authentication and authorization are handled by backend middleware and protected API routes.

## 14. Conclusion

The MongoDB database provides structured storage for authentication, saved room painting designs, paint colours, wall patterns, feedback, room uploads, application configuration, and user sessions.

These collections support the main features of the Smart Wall Paint Visualizer and its Admin Analytics Dashboard.

---

**End of Database Schema Documentation**