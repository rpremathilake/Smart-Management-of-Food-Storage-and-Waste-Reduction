# Smart Management of Food Storage and Waste Reduction

A beginner-friendly MERN full-stack portfolio project.

## Features
- Register and login with JWT authentication
- Add, edit, delete, search and filter food inventory
- Track expiry dates, quantities, categories and storage locations
- Dashboard cards for total items, expiring soon, expired items and low stock
- Record food waste with quantity, reason and estimated cost
- Simple waste report chart

## Technology
React + Vite, plain CSS, Node.js, Express, MongoDB Atlas, Mongoose, JWT, bcrypt, Axios and Recharts.

## Requirements
- Node.js (LTS recommended)
- npm
- MongoDB Atlas account (or local MongoDB)

## 1. Configure the backend
Open a terminal in the `server` folder:

```bash
npm install
```

Copy `.env.example` to `.env` and update `MONGO_URI` and `JWT_SECRET`.

Example:
```env
PORT=5000
MONGO_URI=mongodb+srv://YOUR_USER:YOUR_PASSWORD@YOUR_CLUSTER.mongodb.net/food_storage
JWT_SECRET=change_this_to_a_long_random_secret
```

Start the backend:
```bash
npm run dev
```

The API runs at `http://localhost:5000`.

## 2. Configure the frontend
Open another terminal in the `client` folder:

```bash
npm install
npm run dev
```

Open the local URL shown by Vite (usually `http://localhost:5173`).

## 3. First use
1. Register an account.
2. Add food items to your inventory.
3. Record food that is wasted.
4. Review the dashboard and reports.

## Main API routes
All routes except register/login require:
`Authorization: Bearer YOUR_TOKEN`

| Method | Route | Purpose |
|---|---|---|
| POST | `/api/auth/register` | Create account |
| POST | `/api/auth/login` | Login |
| GET | `/api/foods` | List food items |
| POST | `/api/foods` | Add food item |
| PUT | `/api/foods/:id` | Update food item |
| DELETE | `/api/foods/:id` | Delete food item |
| GET | `/api/dashboard` | Dashboard summary |
| GET | `/api/waste` | List waste records |
| POST | `/api/waste` | Record food waste |

## Notes for your CV
This project demonstrates CRUD operations, REST API design, authentication, database modelling, protected routes, dashboard metrics and data visualization.

The expiry alerts are rule-based (based on the expiry date), not AI predictions. Do not describe them as AI unless you later add and evaluate a real prediction model.
