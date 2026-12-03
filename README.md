# 🛒 OrderBridge — Microservices Commerce Backend

> A full-stack microservices-based e-commerce platform built with Java Spring Boot, Python Flask (AI Recommendations), React.js, and MySQL.

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────┐
│                   ORDERBRIDGE                        │
│                                                      │
│  ┌──────────┐    ┌──────────────┐   ┌────────────┐ │
│  │  React   │───▶│ Java Spring  │──▶│   MySQL    │ │
│  │ Frontend │    │ Boot Backend │   │  Database  │ │
│  │ (Port    │    │  (Port 8080) │   │ (Port 3306)│ │
│  │  3000)   │    └──────┬───────┘   └────────────┘ │
│  └──────────┘           │                           │
│                         ▼                           │
│                ┌────────────────┐                   │
│                │ Python Flask   │                   │
│                │ AI Recommend.  │                   │
│                │  (Port 5000)   │                   │
│                └────────────────┘                   │
└─────────────────────────────────────────────────────┘
```

## 🚀 Tech Stack

| Layer | Technology |
|-------|-----------|
| Backend | Java 17, Spring Boot 3.2, Spring Security |
| ORM | Hibernate, Spring Data JPA |
| Auth | JWT (JSON Web Tokens) |
| AI Service | Python 3.11, Flask, Pandas, Scikit-learn |
| Frontend | React 18, React Router, Axios |
| Database | MySQL 8.0 |
| Containerization | Docker, Docker Compose |

## 📁 Project Structure

```
OrderBridge/
├── backend/                    # Java Spring Boot
│   ├── src/main/java/com/orderbridge/
│   │   ├── controller/         # REST Controllers
│   │   │   ├── AuthController.java
│   │   │   ├── ProductController.java
│   │   │   ├── OrderController.java
│   │   │   └── RecommendationController.java
│   │   ├── service/            # Business Logic
│   │   │   ├── UserService.java
│   │   │   ├── ProductService.java
│   │   │   └── OrderService.java
│   │   ├── model/              # JPA Entities
│   │   │   ├── User.java
│   │   │   ├── Product.java
│   │   │   ├── Order.java
│   │   │   └── OrderItem.java
│   │   ├── repository/         # Data Access Layer
│   │   ├── security/           # JWT Auth
│   │   ├── config/             # Spring Security Config
│   │   └── dto/                # Data Transfer Objects
│   ├── Dockerfile
│   └── pom.xml
│
├── python-service/             # Python Flask AI Service
│   ├── app.py                  # Flask App + ML Logic
│   ├── requirements.txt
│   └── Dockerfile
│
├── frontend/                   # React.js
│   ├── src/
│   │   ├── pages/
│   │   │   ├── Login.js
│   │   │   ├── Register.js
│   │   │   ├── Products.js
│   │   │   └── Orders.js
│   │   ├── services/
│   │   │   └── api.js          # Axios API calls
│   │   ├── App.js
│   │   └── App.css
│   ├── Dockerfile
│   └── package.json
│
├── database/
│   └── schema.sql              # DB Schema + Sample Data
├── docker-compose.yml
└── README.md
```

## ⚙️ Setup & Run

### Option 1: Docker (Recommended — One Command)

```bash
# Clone and start everything
git clone <your-repo-url>
cd OrderBridge
docker-compose up --build
```

Visit:
- Frontend: [http://localhost:3000](http://localhost:3000)
- Backend API: [http://localhost:8080](http://localhost:8080)
- Python Service: [http://localhost:5000](http://localhost:5000)

### Option 2: Manual Setup

**Step 1: Database**
```bash
# Start MySQL and run schema
mysql -u root -p < database/schema.sql
```

**Step 2: Python Service**
```bash
cd python-service
pip install -r requirements.txt
python app.py
# Runs on http://localhost:5000
```

**Step 3: Java Backend**
```bash
cd backend
# Update src/main/resources/application.properties with your MySQL credentials
mvn spring-boot:run
# Runs on http://localhost:8080
```

**Step 4: React Frontend**
```bash
cd frontend
npm install
npm start
# Runs on http://localhost:3000
```

## 🔑 API Endpoints

### Auth

| Method | Endpoint             | Description              |
|--------|------------------------|-----------------------------|
| POST   | `/api/auth/register`  | Register new user          |
| POST   | `/api/auth/login`     | Login + get JWT token      |

### Products

| Method | Endpoint                         | Description               |
|--------|------------------------------------|------------------------------|
| GET    | `/api/products`                   | Get all products            |
| GET    | `/api/products/{id}`              | Get product by ID           |
| GET    | `/api/products/category/{cat}`    | Filter by category          |
| GET    | `/api/products/search?name=`      | Search products             |
| POST   | `/api/products`                   | Create product (Auth)       |
| PUT    | `/api/products/{id}`              | Update product (Auth)       |
| DELETE | `/api/products/{id}`              | Delete product (Auth)       |

### Orders
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/orders | Place new order (Auth) |
| GET | /api/orders/my | Get my orders (Auth) |
| GET | /api/orders | Get all orders (Admin) |
| PUT | /api/orders/{id}/status | Update order status |

### Recommendations (Python AI)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/recommendations/{category} | Get AI recommendations |
| POST | /api/recommendations/similar | Get similar products |

| Method | Endpoint                             | Description               |
|--------|------------------------------------------|------------------------------|
| GET    | `/api/recommendations/{category}`       | Get AI recommendations      |
| POST   | `/api/recommendations/similar`          | Get similar products        |

## 🔐 Default Credentials (after schema.sql)

| Role  | Username | Password  |
|-------|----------|-----------|
| Admin | admin    | admin123  |

> ⚠️ Change these before deploying anywhere public.

## 💡 Key Features

- ✅ JWT Authentication & Authorization
- ✅ RESTful API with Spring Boot
- ✅ AI-powered product recommendations (TF-IDF cosine similarity)
- ✅ Order management with status tracking
- ✅ Product search and category filtering
- ✅ Shopping cart with real-time total
- ✅ Docker containerization
- ✅ MySQL with Hibernate ORM
- ✅ React frontend with Axios

## 🎯 Interview Talking Points

1. **Microservices**: Java handles core commerce logic; Python handles AI/ML recommendations as a separate service
2. **JWT Security**: Stateless authentication using JSON Web Tokens
3. **REST API Design**: Clean separation of controllers, services, repositories
4. **AI Integration**: TF-IDF vectorization + cosine similarity for product recommendations
5. **Docker**: Each service containerized independently and orchestrated with Docker Compose

---

*Built for TCS Technical Interview — OrderBridge Microservices Commerce Backend*
