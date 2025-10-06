# AbroadKart Backend

A basic Express.js server with API support for the AbroadKart application.

## Features

- ✅ Express.js server setup
- ✅ CORS enabled for cross-origin requests
- ✅ Security headers with Helmet
- ✅ Request logging with Morgan
- ✅ JSON body parsing
- ✅ Error handling middleware
- ✅ RESTful API endpoints for Users and Products
- ✅ Health check endpoint
- ✅ Environment configuration support

## API Endpoints

### General

- `GET /` - Welcome message and server info
- `GET /health` - Health check endpoint
- `GET /api` - API information and available endpoints

### Users API (`/api/users`)

- `GET /api/users` - Get all users
- `GET /api/users/:id` - Get user by ID
- `POST /api/users` - Create new user
- `PUT /api/users/:id` - Update user
- `DELETE /api/users/:id` - Delete user

### Products API (`/api/products`)

- `GET /api/products` - Get all products (supports query filters)
- `GET /api/products/:id` - Get product by ID
- `POST /api/products` - Create new product
- `PUT /api/products/:id` - Update product
- `DELETE /api/products/:id` - Delete product

### College Matching API (`/api/matching`)

- `GET /api/matching/stats` - Get program statistics
- `POST /api/matching/match` - Match a student to college programs
- `POST /api/matching/batch` - Match multiple students
- `GET /api/matching/programs` - Get all college programs (with filtering)
- `GET /api/matching/programs/:id` - Get specific program by ID
- `GET /api/matching/students` - Get all student profiles

#### Product Query Filters

- `category` - Filter by product category
- `inStock` - Filter by stock availability (true/false)
- `minPrice` - Minimum price filter
- `maxPrice` - Maximum price filter

Example: `GET /api/products?category=Electronics&inStock=true&minPrice=50&maxPrice=200`

## Installation

1. Clone the repository
2. Install dependencies:

   ```bash
   npm install
   ```

3. Create environment file (optional):

   ```bash
   cp .env.example .env
   ```

4. Start the server:

   ```bash
   # Development mode with auto-restart
   npm run dev

   # Production mode
   npm start
   ```

## Environment Variables

Create a `.env` file in the root directory with the following variables:

```env
PORT=3000
NODE_ENV=development
```

## Usage Examples

### Create a new user

```bash
curl -X POST http://localhost:3000/api/users \
  -H "Content-Type: application/json" \
  -d '{"name": "John Doe", "email": "john@example.com", "role": "customer"}'
```

### Get all products

```bash
curl http://localhost:3000/api/products
```

### Filter products by category

```bash
curl "http://localhost:3000/api/products?category=Electronics"
```

### Update a product

```bash
curl -X PUT http://localhost:3000/api/products/1 \
  -H "Content-Type: application/json" \
  -d '{"name": "Updated Product Name", "price": 149.99}'
```

### Match a student to college programs

```bash
curl -X POST http://localhost:3000/api/matching/match \
  -H "Content-Type: application/json" \
  -d '{
    "student": {
      "name": "John Doe",
      "target_country": "USA",
      "target_degree_type": "Masters",
      "target_program_category": "Computer Science & IT",
      "tution_fees_budget_per_year": 5000000,
      "preference_order": ["tution_fees_budget_per_year", "program_duration", "work_exp_required"],
      "gre_score": 320,
      "toefl_score": 100
    },
    "topK": 5
  }'
```

### Get program statistics

```bash
curl http://localhost:3000/api/matching/stats
```

### Filter college programs

```bash
curl "http://localhost:3000/api/matching/programs?country=USA&degree_type=Masters&category=Computer Science"
```

## Project Structure

```
abroadkart-backend/
├── routes/
│   ├── index.js      # Main router
│   ├── users.js      # User routes
│   └── products.js   # Product routes
├── server.js         # Main server file
├── package.json      # Dependencies and scripts
├── .gitignore        # Git ignore rules
└── README.md         # This file
```

## Development

The server runs on port 3000 by default. You can change this by setting the `PORT` environment variable.

### Available Scripts

- `npm start` - Start the server in production mode
- `npm run dev` - Start the server in development mode with auto-restart (requires nodemon)

## Next Steps

This is a basic setup. For a production application, consider adding:

- Database integration (MongoDB, PostgreSQL, etc.)
- Authentication and authorization (JWT)
- Input validation and sanitization
- Rate limiting
- API documentation (Swagger/OpenAPI)
- Unit and integration tests
- Docker containerization
- CI/CD pipeline

## License

ISC
