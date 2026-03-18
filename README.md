# 🧾 BillPro — Full-Stack Billing & Invoice Management System

A production-ready Billing/Invoice Management System built with:
- **Frontend:** Angular 17 + Angular Material
- **Backend:** ASP.NET Core Web API (.NET 8)
- **Database:** MongoDB

---

## 📁 Complete Folder Structure

```
billing-system/
├── backend/                          # ASP.NET Core Web API
│   ├── BillingSystem.API.csproj
│   ├── Program.cs
│   ├── appsettings.json
│   ├── Configuration/
│   │   ├── MongoDbSettings.cs        # MongoDB config class
│   │   └── MongoDbContext.cs         # IMongoDbContext + implementation
│   ├── Models/
│   │   └── Models.cs                 # User, Customer, Product, Invoice, InvoiceItem
│   ├── DTOs/
│   │   └── DTOs.cs                   # Request/Response DTOs + PagedResult + ApiResponse<T>
│   ├── Repositories/
│   │   └── Repositories.cs           # IUserRepository, ICustomerRepository,
│   │                                 # IProductRepository, IInvoiceRepository
│   ├── Services/
│   │   └── Services.cs               # AuthService, CustomerService, ProductService,
│   │                                 # InvoiceService, ReportService
│   ├── Controllers/
│   │   └── Controllers.cs            # AuthController, CustomersController,
│   │                                 # ProductsController, InvoicesController, ReportsController
│   └── Middleware/
│       └── Middleware.cs             # ExceptionMiddleware + DataSeeder
│
└── frontend/                         # Angular 17 Application
    ├── angular.json
    ├── package.json
    ├── tsconfig.json
    ├── tsconfig.app.json
    └── src/
        ├── main.ts
        ├── index.html
        ├── styles.scss               # Global styles + Angular Material theme
        ├── environments/
        │   └── environment.ts        # API URL config
        └── app/
            ├── app.component.ts      # Root component
            ├── app.config.ts         # Bootstrap + providers
            ├── app.routes.ts         # Lazy-loaded routes
            ├── core/
            │   ├── models/
            │   │   └── index.ts      # TypeScript interfaces
            │   ├── guards/
            │   │   └── auth.guard.ts # Route protection
            │   ├── interceptors/
            │   │   └── auth.interceptor.ts  # JWT header injection
            │   └── services/
            │       ├── auth.service.ts      # Login, logout, token management
            │       └── api.services.ts      # CustomerService, ProductService,
            │                               # InvoiceService, ReportService
            ├── shared/
            │   └── components/
            │       └── layout/
            │           ├── layout.component.ts
            │           ├── layout.component.html  # Sidebar + toolbar
            │           └── layout.component.scss
            └── features/
                ├── auth/
                │   └── login/
                │       ├── login.component.ts
                │       ├── login.component.html
                │       └── login.component.scss
                ├── dashboard/
                │   ├── dashboard.component.ts
                │   ├── dashboard.component.html
                │   └── dashboard.component.scss
                ├── customers/
                │   ├── customers.component.ts
                │   ├── customers.component.html
                │   ├── customers.component.scss
                │   └── customer-dialog.component.ts   # Add/Edit dialog
                ├── products/
                │   ├── products.component.ts
                │   ├── products.component.html
                │   ├── products.component.scss
                │   └── product-dialog.component.ts    # Add/Edit dialog
                ├── billing/
                │   ├── billing.component.ts           # Invoice creation
                │   ├── billing.component.html
                │   └── billing.component.scss
                ├── invoices/
                │   ├── invoices.component.ts          # Invoice history list
                │   ├── invoices.component.html
                │   ├── invoices.component.scss
                │   └── invoice-detail-dialog.component.ts  # View + Print/PDF
                └── reports/
                    ├── reports.component.ts           # Daily + Monthly reports
                    ├── reports.component.html
                    └── reports.component.scss
```

---

## 🚀 Setup Instructions

### Prerequisites

| Tool | Version | Download |
|------|---------|----------|
| .NET SDK | 8.0+ | https://dotnet.microsoft.com |
| Node.js | 18+ | https://nodejs.org |
| MongoDB | 7.0+ | https://www.mongodb.com/try/download/community |
| Angular CLI | 17+ | `npm install -g @angular/cli` |

---

### 1. Start MongoDB

```bash
# macOS (Homebrew)
brew services start mongodb-community

# Ubuntu/Debian
sudo systemctl start mongod

# Windows
net start MongoDB

# Docker (easiest)
docker run -d -p 27017:27017 --name billing-mongo mongo:7
```

Verify: `mongosh --eval "db.adminCommand('ping')"`

---

### 2. Setup & Run Backend

```bash
# Navigate to backend folder
cd billing-system/backend

# Restore NuGet packages
dotnet restore

# Run the API (Development)
dotnet run

# The API will start at:
#   https://localhost:7001
#   http://localhost:5001
#
# Swagger UI: https://localhost:7001/swagger
```

**First run:** The seeder auto-creates an admin user:
```
Email:    admin@billing.com
Password: Admin@123
```

---

### 3. Setup & Run Frontend

```bash
# Navigate to frontend folder
cd billing-system/frontend

# Install dependencies
npm install

# Start development server
ng serve

# App runs at: http://localhost:4200
```

---

### 4. Environment Configuration

**Backend** — `appsettings.json`:
```json
{
  "MongoDbSettings": {
    "ConnectionString": "mongodb://localhost:27017",
    "DatabaseName": "BillingSystemDB"
  },
  "JwtSettings": {
    "SecretKey": "YOUR_SUPER_SECRET_KEY_MIN_32_CHARS",
    "Issuer": "BillingSystemAPI",
    "Audience": "BillingSystemClient",
    "ExpiryInMinutes": 1440
  }
}
```

**Frontend** — `src/environments/environment.ts`:
```typescript
export const environment = {
  production: false,
  apiUrl: 'https://localhost:7001/api'
};
```

---

## 🔌 API Endpoints

### Authentication
| Method | URL | Description | Auth |
|--------|-----|-------------|------|
| POST | `/api/auth/login` | Login with email/password | ❌ |
| GET | `/api/auth/me` | Get current user info | ✅ |

**Login Request:**
```json
{ "email": "admin@billing.com", "password": "Admin@123" }
```

**Login Response:**
```json
{
  "success": true,
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "userId": "64abc123def456",
    "name": "System Admin",
    "email": "admin@billing.com",
    "role": "Admin",
    "expiresAt": "2024-12-31T23:59:59Z"
  }
}
```

---

### Customers
| Method | URL | Description |
|--------|-----|-------------|
| GET | `/api/customers?page=1&pageSize=10&search=` | List customers (paginated) |
| GET | `/api/customers/all` | Get all active customers (for dropdowns) |
| GET | `/api/customers/{id}` | Get customer by ID |
| POST | `/api/customers` | Create customer |
| PUT | `/api/customers/{id}` | Update customer |
| DELETE | `/api/customers/{id}` | Soft delete customer |

**Create/Update Customer Body:**
```json
{
  "name": "Rajesh Patel",
  "email": "rajesh@example.com",
  "phone": "+91-9876543210",
  "address": "123 MG Road, Ahmedabad, Gujarat 380001"
}
```

---

### Products
| Method | URL | Description |
|--------|-----|-------------|
| GET | `/api/products?page=1&pageSize=10&search=&category=` | List products (paginated + filtered) |
| GET | `/api/products/all` | All active products (for dropdowns) |
| GET | `/api/products/categories` | Distinct product categories |
| GET | `/api/products/{id}` | Get product by ID |
| POST | `/api/products` | Create product |
| PUT | `/api/products/{id}` | Update product |
| DELETE | `/api/products/{id}` | Soft delete product |

**Create/Update Product Body:**
```json
{
  "name": "Laptop Pro 15",
  "category": "Electronics",
  "price": 75000.00,
  "stock": 50,
  "description": "High-performance laptop",
  "sku": "ELEC-LP-001"
}
```

---

### Invoices
| Method | URL | Description |
|--------|-----|-------------|
| GET | `/api/invoices?page=1&pageSize=10&search=&status=&from=&to=` | List invoices |
| GET | `/api/invoices/{id}` | Get invoice details |
| POST | `/api/invoices` | Create invoice |
| PATCH | `/api/invoices/{id}/status` | Update invoice status |

**Create Invoice Body:**
```json
{
  "customerId": "64abc123def456",
  "items": [
    { "productId": "64xyz789abc123", "quantity": 2 },
    { "productId": "64xyz789abc456", "quantity": 1 }
  ],
  "taxRate": 18,
  "discountAmount": 500,
  "status": "Paid",
  "notes": "Thank you for your order!"
}
```

**Invoice Response:**
```json
{
  "success": true,
  "data": {
    "id": "64def...",
    "invoiceNumber": "INV-202412-0001",
    "customerId": "64abc123...",
    "customerName": "Rajesh Patel",
    "customerEmail": "rajesh@example.com",
    "customerAddress": "123 MG Road...",
    "items": [
      {
        "productId": "64xyz...",
        "productName": "Laptop Pro 15",
        "quantity": 2,
        "unitPrice": 75000.00,
        "subtotal": 150000.00
      }
    ],
    "subtotal": 150000.00,
    "taxRate": 18,
    "taxAmount": 27000.00,
    "discountAmount": 500.00,
    "total": 176500.00,
    "status": "Paid",
    "invoiceDate": "2024-12-20T10:30:00Z"
  }
}
```

---

### Reports
| Method | URL | Description |
|--------|-----|-------------|
| GET | `/api/reports/dashboard` | Dashboard stats |
| GET | `/api/reports/daily?from=2024-12-01&to=2024-12-31` | Daily sales report |
| GET | `/api/reports/monthly?year=2024` | Monthly sales report |

---

## 🗄️ MongoDB Collections & Schemas

### `users` Collection
```json
{
  "_id": ObjectId,
  "name": "System Admin",
  "email": "admin@billing.com",
  "passwordHash": "$2a$11$...",
  "role": "Admin",
  "isActive": true,
  "createdAt": ISODate
}
```

### `customers` Collection
```json
{
  "_id": ObjectId,
  "name": "Rajesh Patel",
  "email": "rajesh@example.com",
  "phone": "+91-9876543210",
  "address": "123 MG Road, Ahmedabad, Gujarat",
  "isActive": true,
  "createdAt": ISODate,
  "updatedAt": ISODate
}
```

### `products` Collection
```json
{
  "_id": ObjectId,
  "name": "Laptop Pro 15",
  "category": "Electronics",
  "price": NumberDecimal("75000.00"),
  "stock": 50,
  "description": "High-performance laptop",
  "sku": "ELEC-LP-001",
  "isActive": true,
  "createdAt": ISODate,
  "updatedAt": ISODate
}
```

### `invoices` Collection
```json
{
  "_id": ObjectId,
  "invoiceNumber": "INV-202412-0001",
  "customerId": ObjectId("64abc..."),
  "customerName": "Rajesh Patel",
  "customerEmail": "rajesh@example.com",
  "customerAddress": "123 MG Road...",
  "items": [
    {
      "productId": ObjectId("64xyz..."),
      "productName": "Laptop Pro 15",
      "quantity": 2,
      "unitPrice": NumberDecimal("75000.00"),
      "subtotal": NumberDecimal("150000.00")
    }
  ],
  "subtotal": NumberDecimal("150000.00"),
  "taxRate": 18,
  "taxAmount": NumberDecimal("27000.00"),
  "discountAmount": NumberDecimal("500.00"),
  "total": NumberDecimal("176500.00"),
  "status": "Paid",
  "notes": "Thank you!",
  "invoiceDate": ISODate,
  "createdAt": ISODate,
  "createdBy": ObjectId
}
```

---

## 🏛️ Architecture Overview

```
┌─────────────────────────────────────────────────────────┐
│                    ANGULAR FRONTEND                      │
│  Login ─► Dashboard ─► Customers / Products / Billing   │
│                      ─► Invoices / Reports               │
│                                                          │
│  AuthService  CustomerService  ProductService            │
│  InvoiceService  ReportService                           │
│  JWT Interceptor ─► HTTP Client                          │
└──────────────────────┬──────────────────────────────────┘
                       │ HTTPS + Bearer Token
┌──────────────────────▼──────────────────────────────────┐
│               ASP.NET CORE WEB API (.NET 8)              │
│                                                          │
│  Controllers ─► Services ─► Repositories ─► MongoDB     │
│                                                          │
│  AuthController        AuthService         UserRepo      │
│  CustomersController   CustomerService     CustomerRepo  │
│  ProductsController    ProductService      ProductRepo   │
│  InvoicesController    InvoiceService      InvoiceRepo   │
│  ReportsController     ReportService                     │
│                                                          │
│  JWT Authentication Middleware                           │
│  Exception Handling Middleware                           │
└──────────────────────┬──────────────────────────────────┘
                       │ MongoDB.Driver
┌──────────────────────▼──────────────────────────────────┐
│                    MONGODB DATABASE                      │
│                                                          │
│  Collections: users, customers, products, invoices       │
│  Indexes: email (users, customers), invoiceDate          │
└─────────────────────────────────────────────────────────┘
```

---

## 🔐 Security Features

- **BCrypt** password hashing (cost factor 11)
- **JWT Bearer tokens** with configurable expiry (default 24h)
- **Soft deletes** — data is never permanently removed
- **Input validation** via Data Annotations on all DTOs
- **CORS** configured for Angular dev server
- **Role-based claims** in JWT payload

---

## 📦 NuGet Packages (Backend)

```xml
<PackageReference Include="Microsoft.AspNetCore.Authentication.JwtBearer" Version="8.0.0" />
<PackageReference Include="Microsoft.IdentityModel.Tokens" Version="7.0.3" />
<PackageReference Include="MongoDB.Driver" Version="2.28.0" />
<PackageReference Include="BCrypt.Net-Next" Version="4.0.3" />
<PackageReference Include="Swashbuckle.AspNetCore" Version="6.5.0" />
<PackageReference Include="System.IdentityModel.Tokens.Jwt" Version="7.0.3" />
```

---

## 📦 NPM Packages (Frontend)

```json
"@angular/material": "^17.0.0",
"@angular/cdk": "^17.0.0",
"@angular/animations": "^17.0.0",
"rxjs": "~7.8.0"
```

---

## 🧪 Testing the API with cURL

```bash
# 1. Login
curl -X POST https://localhost:7001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@billing.com","password":"Admin@123"}' \
  -k

# 2. Create Customer (replace TOKEN)
curl -X POST https://localhost:7001/api/customers \
  -H "Authorization: Bearer TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"name":"Test Customer","email":"test@test.com","phone":"9876543210","address":"Test City"}' \
  -k

# 3. List Invoices
curl https://localhost:7001/api/invoices?page=1&pageSize=5 \
  -H "Authorization: Bearer TOKEN" -k
```

---

## ✨ Key Features Summary

| Feature | Status |
|---------|--------|
| JWT Authentication | ✅ |
| Customer CRUD + Search | ✅ |
| Product CRUD + Category Filter | ✅ |
| Invoice Creation (multi-product) | ✅ |
| Auto subtotal / tax / total calculation | ✅ |
| Stock deduction on invoice creation | ✅ |
| Invoice history with filters | ✅ |
| Invoice detail view + Print/PDF | ✅ |
| Daily sales report | ✅ |
| Monthly sales report + bar chart | ✅ |
| Dashboard with KPI cards | ✅ |
| Pagination on all lists | ✅ |
| Responsive Angular Material UI | ✅ |
| Swagger API documentation | ✅ |
| MongoDB indexes for performance | ✅ |
| Soft deletes | ✅ |
| Global error handling middleware | ✅ |

---

## 🐛 Troubleshooting

**CORS errors in browser**
- Ensure backend is running on `https://localhost:7001`
- Check `appsettings.json` CORS origin matches Angular URL

**MongoDB connection failed**
- Verify MongoDB is running: `mongosh --eval "db.runCommand({ connectionStatus: 1 })"`
- Check connection string in `appsettings.json`

**JWT Unauthorized (401)**
- Token may have expired — log out and log in again
- Check `SecretKey` is at least 32 characters

**Angular Material styles missing**
- Run `npm install` again
- Check `styles.scss` imports `@use '@angular/material' as mat`

---

*Built with ❤️ — BillPro Invoice Management System*
