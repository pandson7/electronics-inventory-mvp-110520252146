# Electronics Inventory MVP - AWS Architecture Diagrams

This directory contains AWS architecture diagrams generated for the Electronics Inventory Demand Forecasting MVP project.

## Generated Diagrams

### 1. Main Architecture Overview
**File:** `electronics-inventory-mvp-architecture.png`
**Description:** High-level system architecture showing the main components and data flow:
- React Frontend (Local Development)
- API Gateway (REST API)
- Lambda Functions (getInventory, updateInventory, getForecast, getAlerts)
- DynamoDB Tables (Products, SalesHistory, Forecasts)
- CloudWatch Monitoring

### 2. Detailed Data Flow
**File:** `electronics-inventory-detailed-flow.png`
**Description:** Detailed view of the system showing:
- Frontend components (Dashboard, Product Cards)
- Specific API endpoints with HTTP methods
- Lambda function responsibilities
- Database schema details with partition/sort keys
- Complete data flow from user interaction to database operations

### 3. Deployment Architecture
**File:** `electronics-inventory-deployment.png`
**Description:** Infrastructure deployment view showing:
- Development environment setup
- AWS CDK for Infrastructure as Code
- Security components (IAM Roles)
- Monitoring setup (CloudWatch)
- Sample data initialization process

## Architecture Highlights

### Serverless Design
- **API Gateway**: RESTful API endpoints with CORS enabled for local development
- **Lambda Functions**: Node.js runtime for business logic
- **DynamoDB**: On-demand billing for variable workloads

### Key Features
- **Demand Forecasting**: 7-day moving average with seasonal adjustments
- **Real-time Inventory**: Current stock levels with critical alerts
- **Historical Analytics**: 60-day sales history tracking
- **Seasonal Patterns**: Holiday and back-to-school demand spikes

### Data Models
- **Products Table**: Product catalog with current inventory
- **SalesHistory Table**: Time-series sales data for forecasting
- **Forecasts Table**: Generated predictions with confidence levels

### Security & Monitoring
- IAM roles with least privilege access
- CloudWatch logs and metrics for all components
- DynamoDB encryption at rest
- Input validation and sanitization

## Technology Stack
- **Frontend**: React.js (Local Development)
- **API**: AWS API Gateway + Lambda (Node.js)
- **Database**: Amazon DynamoDB
- **Infrastructure**: AWS CDK (TypeScript)
- **Monitoring**: AWS CloudWatch

Generated on: 2025-11-05T21:50:51.019-05:00
