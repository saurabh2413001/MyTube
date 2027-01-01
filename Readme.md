# MyTube

A REST API backend for a YouTube-style video platform, built with Node.js, Express and MongoDB.

> **Status:** In development. User accounts and authentication are the main focus so far. Video upload and subscription APIs are not yet exposed.

## Features

- User registration with avatar and optional cover image
- Login and logout using JWT access and refresh tokens
- Refresh token rotation
- Password hashing with bcrypt
- Password change, account detail updates and image replacement
- Media storage on Cloudinary, with uploads handled by Multer
- Data models for users, videos and subscriptions

## Tech Stack

| Area | Technology |
|---|---|
| Runtime | Node.js (ES modules) |
| Framework | Express 5 |
| Database | MongoDB with Mongoose 9 |
| Authentication | JSON Web Tokens, bcrypt, cookie-parser |
| File handling | Multer, Cloudinary |
| Development | Nodemon, dotenv |

## Project Structure

```
MyTube/
├── public/temp/          # Temporary upload storage
├── src/
│   ├── controllers/      # Request handlers
│   ├── db/               # Database connection
│   ├── middlewares/      # Authentication and file upload
│   ├── models/           # Mongoose schemas
│   ├── routes/           # API routes
│   ├── utils/            # Error, response, async and Cloudinary helpers
│   ├── app.js            # Express configuration
│   ├── constants.js      # Shared constants
│   └── index.js          # Entry point
└── package.json
```

## Getting Started

### Prerequisites

- Node.js 20.19 or later
- A MongoDB instance (local or Atlas)
- A Cloudinary account

### Installation

```bash
git clone https://github.com/saurabh2413001/MyTube.git
cd MyTube
npm install
```

### Environment Variables

Create a `.env` file in the project root:

```env
PORT=8000
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster-host>
CORS_ORIGIN=http://localhost:3000

ACCESS_TOKEN_SECRET=replace_with_a_long_random_string
ACCESS_TOKEN_EXPIRY=1d
REFRESH_TOKEN_SECRET=replace_with_a_different_long_random_string
REFRESH_TOKEN_EXPIRY=10d

CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```

Do not add a trailing slash or database name to `MONGODB_URI`. The app appends `/MyTube`.

### Run

```bash
npm run dev
```

The API is served at `http://localhost:8000/api/v1/user`.

## API Reference

All paths are relative to `/api/v1/user`. Protected routes accept the `accessToken` cookie or an `Authorization: Bearer <token>` header.

| Method | Endpoint | Auth | Body | Description |
|---|---|---|---|---|
| POST | `/register` | No | form-data: `fullName`, `username`, `email`, `password`, `avatar`, `coverImage` (optional) | Create an account |
| POST | `/login` | No | `email` or `username`, `password` | Log in |
| POST | `/logout` | Yes | None | Log out |
| POST | `/refresh-token` | Refresh token | `refreshToken` (if no cookie) | Issue new tokens |
| POST | `/change-password` | Yes | `oldPassword`, `newPassword`, `confirmPassword` | Change password |
| GET | `/current-user` | Yes | None | Get the logged-in user |
| PATCH | `/update-details` | Yes | `fullName`, `email` | Update account details |
| PATCH | `/update-avatar` | Yes | form-data: `avatar` | Replace avatar |
| PATCH | `/update-cover` | Yes | form-data: `coverImage` | Replace cover image |
| GET | `/c/:username` | Yes | None | Channel profile (work in progress) |
| POST | `/watchHistory` | Yes | None | Watch history (work in progress) |

### Example

```bash
curl -X POST http://localhost:8000/api/v1/user/login \
  -H "Content-Type: application/json" \
  -d '{"username": "johndoe", "password": "your_password"}'
```

## Roadmap

- [ ] Fix channel profile and watch history endpoints
- [ ] Add centralized JSON error handling
- [ ] Add video upload and management APIs
- [ ] Add subscription APIs
- [ ] Add automated tests

## Contributing

Contributions are welcome. Fork the repository, create a feature branch, commit your changes and open a pull request.

## Author

**Saurabh Kumar** ([@saurabh2413001](https://github.com/saurabh2413001))

## License

ISC, as declared in `package.json`.
