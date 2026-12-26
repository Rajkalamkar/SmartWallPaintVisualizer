

# Smart Wall Paint Visualizer
## Product Requirements Document (PRD)

**Project Name:** Smart Wall Paint Visualizer  
**Organization:** Unified Mentor  
**Project Type:** Web-Based Application  
**Technology Stack:** MEAN Stack  
**Reference Application:** Behr Paint Visualizer

---

## 1. Project Overview

Smart Wall Paint Visualizer is a web-based application that allows users to upload photographs of their rooms, manually select wall areas, and apply different paint colours and basic designs digitally.

The application helps users preview how different paint colours may look on their walls before actually painting them. Users can experiment with multiple colours, adjust opacity, create dual-tone wall combinations, and save or download their designs.

The system also provides an Admin Dashboard to manage colours, patterns, configurations, user activity, and analytics.

## 2. Problem Statement

Choosing the correct wall paint colour is difficult because physical shade cards and showroom samples may look different from the final result on actual walls.

Incorrect colour choices can lead to dissatisfaction, additional expenses, and repainting.

This project aims to provide a digital preview solution that helps users make better paint-selection decisions.

## 3. Project Objectives

- Allow users to upload room photographs.
- Provide manual wall-area selection.
- Apply virtual paint colours to selected areas.
- Support different colours and dual-tone combinations.
- Allow users to adjust paint opacity.
- Provide before-and-after comparison.
- Allow users to save and download designs.
- Provide an administration system for managing application data.
- Display analytics and user feedback.

## 4. Target Users

### 4.1 General Users
Users who want to preview paint colours and designs before painting their rooms.

### 4.2 Administrators
Administrators who manage colours, patterns, system configurations, user activity, and analytics.

## 5. Project Scope

### 5.1 Included Features

- User registration and login.
- JWT-based authentication.
- Room photograph upload.
- JPG and PNG image support.
- Manual wall selection using polygon or brush-based selection.
- Virtual paint colour application.
- Multiple wall colour selection.
- Dual-tone wall combinations.
- Paint opacity adjustment.
- Before-and-after preview.
- Editable wall selections.
- Multiple design trials.
- Save and download designs.
- Saved Designs page.
- Admin Dashboard.
- Colour and pattern management.
- System configuration management.
- User activity monitoring.
- Analytics Dashboard.
- User feedback submission.

### 5.2 Out of Scope for Phase 1

- AI-based automatic wall detection.
- Automatic room segmentation.
- Advanced 3D room modelling.
- Real-time augmented reality.
- Direct integration with paint retailers.

## 6. Functional Requirements

### 6.1 User Authentication

- Users can register using name, email, and password.
- Users can log in using their registered credentials.
- Passwords are securely hashed.
- JWT tokens are used for authentication.
- User and administrator roles are supported.

### 6.2 Room Image Upload

- Users can upload room photographs.
- Supported image formats include JPG, PNG, and WEBP.
- The system records room-upload activity.
- File size restrictions are configurable.

### 6.3 Wall Selection and Painting

- Users can manually select wall areas.
- Users can edit their selections.
- Users can apply different paint colours.
- Users can create dual-tone combinations.
- Users can adjust paint opacity.
- Users can compare original and painted images.

### 6.4 Design Management

- Users can save their paint designs.
- Users can view saved designs.
- Users can download designs.
- Users can delete saved designs.

### 6.5 Admin Dashboard

Administrators can access:

- Overview dashboard.
- User activity.
- Saved designs.
- Colour management.
- Pattern management.
- System configuration.
- Analytics dashboard.

### 6.6 Feedback System

- Users can submit a rating from 1 to 5.
- Users can provide an optional comment.
- Feedback is stored in the database.
- Administrators can view feedback and average ratings.

### 6.7 Analytics Dashboard

The analytics dashboard displays:

- Total users.
- Room photos selected.
- Saved designs.
- Total sessions.
- Average session duration.
- Average feedback rating.
- Recent room-photo activity.
- Recent user feedback.

## 7. Non-Functional Requirements

### 7.1 Performance
- The application should provide responsive interactions.
- Image previews should render efficiently.
- API requests should be handled reliably.

### 7.2 Security
- Passwords must be hashed.
- Protected APIs must require authentication.
- Role-based access must be applied.
- User data must be protected.

### 7.3 Usability
- The interface should be simple and user-friendly.
- The application should support desktop and tablet screens.
- Navigation should be clear.

### 7.4 Reliability
- The application should handle invalid input.
- API errors should be handled appropriately.
- Database records should be stored consistently.

## 8. Technology Stack

| Component | Technology |
|---|---|
| Frontend | Angular |
| Backend | Node.js |
| Backend Framework | Express.js |
| Database | MongoDB |
| ODM | Mongoose |
| Authentication | JSON Web Token |
| Password Security | bcryptjs |
| API Testing | Thunder Client |
| Development Environment | Visual Studio Code |

## 9. System Architecture

The application follows a MEAN stack architecture.

1. Angular provides the frontend interface.
2. Express.js handles API requests.
3. Node.js executes backend logic.
4. MongoDB stores application data.
5. JWT provides authentication.
6. Mongoose manages MongoDB schemas and database operations.

## 10. Database Overview

The application contains the following MongoDB models:

- User
- Design
- Colour
- Pattern
- Feedback
- RoomUpload
- SystemConfig
- UserSession

Detailed fields and relationships are documented separately in `DATABASE_SCHEMA.md`.

## 11. Analytics and Key Performance Indicators

| KPI | Description |
|---|---|
| Total Users | Number of registered users |
| Room Photos Selected | Number of recorded room-photo uploads |
| Saved Designs | Number of saved design records |
| Total Sessions | Number of recorded user sessions |
| Average Session Duration | Average duration of completed sessions |
| Average Feedback Rating | Average submitted user rating |

## 12. Current Implementation Status

The following features have been implemented or tested during development:

- Angular frontend pages.
- Backend APIs using Node.js and Express.js.
- MongoDB Atlas database connection.
- User registration and login.
- JWT authentication.
- Visualizer interface.
- Saved Designs interface.
- Admin Dashboard interface.
- Colour management.
- Room-photo activity tracking.
- Session tracking.
- User feedback submission.
- Admin Analytics Dashboard.

**Note:** Some features still require complete end-to-end testing, including pattern management, system configuration, and all administrative workflows. Deployment and domain configuration are not yet confirmed.

## 13. Assumptions and Limitations

- Users provide photographs they own or are authorized to use.
- Paint previews are digital approximations.
- Actual paint results may vary depending on lighting, screen calibration, and wall texture.
- Manual wall selection is used in Phase 1.
- AI-based automatic wall detection is not included in Phase 1.

## 14. Future Enhancements

- AI-based automatic wall detection.
- Advanced 3D room visualization.
- Day and night lighting simulation.
- Realistic wall texture effects.
- Paint retailer integration.
- Additional design and visualization options.

## 15. Project Deliverables

- Product Requirements Document (PRD).
- Functional web application.
- User Dashboard.
- Visualizer module.
- Admin Dashboard.
- MongoDB database schemas.
- User Guide.
- Developer README.
- Setup Guide.
- Deployment Guide.
- API Documentation.
- Analytics Dashboard.

## 16. Acceptance Criteria

The project will be considered functionally ready when:

1. Users can register and log in.
2. Users can upload supported room photographs.
3. Users can manually select wall areas.
4. Users can apply and adjust paint colours.
5. Users can compare original and painted previews.
6. Users can save and download designs.
7. Administrators can manage application data.
8. Analytics can display recorded activity.
9. Users can submit feedback.
10. Protected features enforce authentication and authorization.

---

**End of Product Requirements Document**


