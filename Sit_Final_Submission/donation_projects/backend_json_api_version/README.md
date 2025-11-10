# Backend - JSON API Version
Run:
1. cd backend_json_api_version
2. npm install
3. npm start

API endpoints:
- POST /api/auth/signup  { name, email, password }
- POST /api/auth/login   { email, password } -> returns token
- GET  /api/donations    -> public list
- POST /api/donations    -> protected, add donation { amount, message } (Authorization: Bearer <token>)
