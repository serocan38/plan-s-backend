# Plan-S Backend API Dokümantasyonu

## Authentication

### Register
POST /api/auth/register
Body: {"email":"user@example.com","password":"pass123"}
Response: {"token":"...", "user":{...}}

### Login
POST /api/auth/login
Body: {"email":"user@example.com","password":"pass123"}
Response: {"token":"...", "user":{...}}

### Get User Info
GET /api/auth/me
Headers: Authorization: Bearer TOKEN

### Logout
POST /api/auth/logout
Headers: Authorization: Bearer TOKEN

---

## Satellites

### List All
GET /api/satellites
Headers: Authorization: Bearer TOKEN

### Get One
GET /api/satellites/:id
Headers: Authorization: Bearer TOKEN

### Create (Admin)
POST /api/satellites
Headers: Authorization: Bearer ADMIN_TOKEN
Body: {"noradId":"25544","name":"ISS"}

### Update Name (Admin)
PUT /api/satellites/:id
Headers: Authorization: Bearer ADMIN_TOKEN
Body: {"name":"New Name"}

### Refresh TLE (Admin)
POST /api/satellites/:id/refresh
Headers: Authorization: Bearer ADMIN_TOKEN

### Delete (Admin)
DELETE /api/satellites/:id
Headers: Authorization: Bearer ADMIN_TOKEN

---

## Catalog

### Search
GET /api/catalog?search=ISS&limit=10
Headers: Authorization: Bearer TOKEN

---

## Passes

### Next Pass
POST /api/passes/next
Headers: Authorization: Bearer TOKEN
Body: {
  "noradId":"25544",
  "groundLocation":{"latitude":41.0082,"longitude":28.9784,"altitude":0},
  "minElevation":10,
  "searchHours":48
}

### Predict Multiple
POST /api/passes/predict
Headers: Authorization: Bearer TOKEN
Body: {
  "noradId":"25544",
  "groundLocation":{"latitude":41.0082,"longitude":28.9784},
  "maxPasses":10,
  "minElevation":10,
  "searchHours":72
}

### Current Position
POST /api/passes/position
Headers: Authorization: Bearer TOKEN
Body: {"noradId":"25544","time":"2025-11-20T12:00:00.000Z"}

---

## WebSocket

Connect: ws://localhost:3000

Subscribe: socket.emit('subscribe:satellites')
Events: 'satellite:updated', 'satellite:deleted'

---

## Response Examples

### Authentication Response
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {"id":"uuid","email":"user@example.com","role":"user"}
}

### Satellite Response
{
  "id":"uuid",
  "noradId":"25544",
  "name":"ISS (ZARYA)",
  "tle":{"line1":"...","line2":"...","epoch":"2025-11-19T10:30:00.000Z"},
  "userId":"user-uuid",
  "createdAt":"2025-11-19T10:00:00.000Z",
  "updatedAt":"2025-11-19T11:00:00.000Z"
}

### Pass Response
{
  "aos":"2025-11-20T14:30:00.000Z",
  "tca":"2025-11-20T14:34:00.000Z",
  "los":"2025-11-20T14:38:00.000Z",
  "maxElevation":45.2,
  "duration":480,
  "azimuthAos":12.5,
  "azimuthTca":90.3,
  "azimuthLos":178.3,
  "range":1250.5
}

### Position Response
{
  "noradId":"25544",
  "time":"2025-11-20T12:00:00.000Z",
  "position":{
    "latitude":41.5,
    "longitude":-120.2,
    "altitude":408.5,
    "velocity":{"x":7.5,"y":0.2,"z":-1.3}
  }
}

---

## Error Codes

200 - OK
201 - Created
204 - No Content
400 - Bad Request
401 - Unauthorized
403 - Forbidden
404 - Not Found
409 - Conflict
500 - Server Error

---

## Validation Rules

NORAD ID: 5-digit number (e.g., "25544")
Email: Valid email format
Password: Min 6 characters
Latitude: -90 to 90
Longitude: -180 to 180
Altitude: 0 to 10000 meters
Elevation: 0 to 90 degrees

---

## Quick Example

# 1. Register
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"user@example.com","password":"pass123"}'

# 2. Login
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"user@example.com","password":"pass123"}'

# 3. Get Satellites
curl -X GET http://localhost:3000/api/satellites \
  -H "Authorization: Bearer YOUR_TOKEN"

# 4. Predict Passes
curl -X POST http://localhost:3000/api/passes/predict \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"noradId":"25544","groundLocation":{"latitude":41.0082,"longitude":28.9784},"maxPasses":5}'