
<div align="center">

<img src="mobile/assets/images/explore.png" alt="UT-VL Official Logo" width="180" />

# UT-VL
### Use of Time for Value of Life

**Think beyond. Build without limits.**

*Discover knowledge. Explore ideas. Build your future.*

![Development](https://img.shields.io/badge/Development-Active-blue)
![Platform](https://img.shields.io/badge/Platform-Android-black)
![Backend](https://img.shields.io/badge/Backend-Cloudflare-orange)
![Database](https://img.shields.io/badge/Database-Neon_PostgreSQL-green)

</div>

---

## About UT-VL

**UT-VL (Use of Time for Value of Life)** is an AI-powered knowledge discovery and learning platform designed to help people discover valuable knowledge, explore ideas, develop practical skills, and turn their time into meaningful progress.

We are building an ecosystem where knowledge, technology, and innovation come together to make learning more intentional, accessible, and useful.

> Make every moment of learning more valuable.

## Our Vision

Our vision is to develop an intelligent platform that goes beyond conventional content consumption.

UT-VL aims to help people:

- Discover meaningful knowledge.
- Explore different fields of study.
- Develop practical and professional skills.
- Transform ideas into real projects.
- Connect with creators and communities.
- Use their time more productively.

## Platform Ecosystem

### 1. Home
A personalized starting point for discovering content and accessing the platform.

### 2. Discover
Explore educational and informative content across science, technology, engineering, business, finance, and other disciplines.

### 3. Video Workspace
A dedicated environment for watching and organizing educational video content.

### 4. Sparks
An idea-discovery experience designed to encourage curiosity and creative thinking.

### 5. Creator Studio
A developing environment for educational creators and knowledge-based content development.

### 6. Library
A centralized place for saving and revisiting valuable learning resources.

### 7. Live & Community
A space for discussions around innovation, technology, science, business, and careers.

### 8. Account
Personal account management, preferences, and settings.

*Feature availability depends on the development stage.*

---

## Intelligent Video Discovery

UT-VL is developing an educational video discovery system focused on relevance, usefulness, and quality.

### Discovery capabilities

- Search-based filtering.
- Category-based discovery.
- Learning-objective-based ranking.
- Available-duration filtering.
- Featured content prioritization.
- Usefulness and quality scoring.
- Approved-content retrieval.

### Video System Architecture

```text
        UT-VL Mobile Application
                   |
                   v
          Cloudflare Feed Worker
                   |
                   v
             Neon PostgreSQL
                   |
                   v
          Approved Video Metadata
                   |
                   v
           Relevant Video Results
                   |
                   v
               Playback
```

UT-VL retrieves video metadata and playback links from supported sources instead of requiring its own infrastructure to host every video.

---

## Technology Stack

| Component | Technology |
|---|---|
| Mobile application | React Native |
| Application framework | Expo |
| Navigation | Expo Router |
| Programming languages | TypeScript / JavaScript |
| Backend API | Cloudflare Workers |
| Database | Neon PostgreSQL |
| Authentication | Supabase |
| Source control | GitHub |

### Engineering Principles

- Modular application architecture.
- Separation of frontend and backend services.
- Secure configuration management.
- Centralized database operations.
- Validated API requests.
- Maintainable and scalable infrastructure.

---

## Repository Structure

```text
UTVL/
│
├── mobile/
│   ├── src/
│   │   ├── app/
│   │   ├── components/
│   │   └── services/
│   │
│   ├── assets/
│   │   └── images/
│   │
│   ├── package.json
│   └── app.json
│
├── UTVL_worker_feed/
│   ├── src/
│   │   └── index.js
│   ├── test/
│   ├── package.json
│   └── wrangler.jsonc
│
└── README.md
```

---

## Backend Infrastructure

UT-VL's video feed backend uses Cloudflare Workers and Neon PostgreSQL.

### API Base URL

`https://utvl-edge-api.irraakfinance.workers.dev`

### Available Endpoints

| Endpoint | Description |
|---|---|
| `/api/health` | Backend health check |
| `/api/videos` | Retrieve approved videos |

### Example Requests

General video feed:

```http
GET /api/videos?limit=20
```

Filtered video discovery:

```http
GET /api/videos?q=artificial%20intelligence&goal=Learn%20a%20new%20Skill&duration=15_30
```

---

## Design Philosophy

UT-VL follows a clean, modern, and practical design philosophy.

Our priorities include:

- Minimal and purposeful interfaces.
- Clear information hierarchy.
- Intuitive navigation.
- Efficient interactions.
- Consistent visual identity.
- Distraction-conscious learning.

We believe powerful technology should remain straightforward to use.

---

## Security & Responsible Engineering

Security is an important part of UT-VL's development.

Our engineering priorities include:

- Protecting private API credentials.
- Managing secrets through environment configuration.
- Validating incoming API requests.
- Restricting video retrieval to approved content.
- Separating public configuration from private credentials.
- Maintaining clear service boundaries.

---

## Development Status

UT-VL is actively under development.

Current development priorities include:

- Mobile application development.
- Authentication and session management.
- Backend infrastructure.
- Database integration.
- Educational video discovery.
- Android release preparation.
- Learning and community experiences.

The platform roadmap includes additional AI-powered capabilities and more personalized learning experiences.

---

## Long-Term Direction

UT-VL aims to evolve into a connected knowledge and learning ecosystem.

Future development directions include:

- AI-powered knowledge discovery.
- Semantic search and contextual recommendations.
- Personalized learning experiences.
- Intelligent learning assistance.
- Expanded creator tools.
- Community-driven knowledge sharing.
- Educational technology integrations.

Our objective is to help people transform curiosity into knowledge, and knowledge into capability.

---

## Contributing

UT-VL is an actively developing project.

Potential areas of collaboration include:

- Artificial intelligence and machine learning.
- Mobile application engineering.
- Backend development.
- Database architecture.
- UI/UX design.
- Educational technology.
- Quality assurance.

For project-related enquiries, please contact us.

---

## Contact

**Project:** UT-VL  
**Full Name:** Use of Time for Value of Life  
**GitHub:** [Observable-Universe369/UTVL](https://github.com/Observable-Universe369/UTVL)  
**Email:** utvlofficial@gmail.com

---

<div align="center">

## Discover knowledge. Explore ideas. Build your future.

### UT-VL

**Think beyond. Build without limits.**

*Building a future where knowledge and technology create meaningful value.*

</div>
