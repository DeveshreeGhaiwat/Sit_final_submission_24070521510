# Frontend - API version
Open index.html in a browser (or serve it). Start the backend at http://localhost:4000.

The frontend will call:
- POST http://localhost:4000/api/auth/signup
- POST http://localhost:4000/api/auth/login
- GET  http://localhost:4000/api/donations
- POST http://localhost:4000/api/donations (Authorization: Bearer <token>)
