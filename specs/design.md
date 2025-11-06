# Technical Design Document

## Introduction

This document outlines the technical architecture for the Electronics Inventory Demand Forecasting MVP. The system uses a serverless architecture with DynamoDB for data storage, Lambda functions for business logic, and a React frontend for the user interface.

## System Architecture

### High-Level Architecture
```
┌─────────────────┐    ┌──────────────────┐    ┌─────────────────┐
│   React Frontend│    │   API Gateway    │    │  Lambda Functions│
│   (Local Host)  │◄──►│                  │◄──►│                 │
└─────────────────┘    └──────────────────┘    └─────────────────┘
                                                         │
                                                         ▼
                                               ┌─────────────────┐
                                               │   DynamoDB      │
                                               │   Tables        │
                                               └─────────────────┘
```

### Core Components

#### Frontend Layer
- **Technology**: React.js with local development server
- **Hosting**: Local development environment (no CloudFront)
- **Styling**: Custom CSS (no Tailwind)
- **State Management**: React hooks and context

#### API Layer
- **Technology**: AWS API Gateway (REST API)
- **Authentication**: None (prototype environment)
- **CORS**: Configured for local development

#### Business Logic Layer
- **Technology**: AWS Lambda functions with Node.js runtime
- **Functions**:
  - `getInventory`: Retrieve current inventory levels
  - `updateInventory`: Manual inventory updates
  - `getForecast`: Generate demand forecasts
  - `getAlerts`: Calculate critical stock alerts

#### Data Layer
- **Technology**: Amazon DynamoDB
- **Tables**:
  - `Products`: Product catalog and current inventory
  - `SalesHistory`: Historical sales transactions
  - `Forecasts`: Generated demand predictions

## Data Models

### Products Table
```json
{
  "productId": "string (partition key)",
  "name": "string",
  "category": "string",
  "currentStock": "number",
  "unitPrice": "number",
  "lastUpdated": "string (ISO timestamp)"
}
```

### SalesHistory Table
```json
{
  "productId": "string (partition key)",
  "date": "string (sort key, YYYY-MM-DD)",
  "quantitySold": "number",
  "revenue": "number"
}
```

### Forecasts Table
```json
{
  "productId": "string (partition key)",
  "forecastDate": "string (sort key, YYYY-MM-DD)",
  "predictedDemand": "number",
  "confidence": "number",
  "seasonalFactor": "number",
  "generatedAt": "string (ISO timestamp)"
}
```

## Forecasting Algorithm

### Approach
Simple moving average with seasonal adjustments for electronics retail patterns:

1. **Base Forecast**: 7-day moving average of historical sales
2. **Seasonal Multipliers**:
   - November-December: 1.8x (holiday shopping)
   - August: 1.4x (back-to-school)
   - Weekends: 1.2x (increased foot traffic)
   - iPhone launch periods: 1.5x for accessories

### Implementation Logic
```javascript
function calculateForecast(productId, historicalData) {
  const baseAverage = calculateMovingAverage(historicalData, 7);
  const seasonalFactor = getSeasonalMultiplier(new Date());
  const categoryFactor = getCategoryMultiplier(productId);
  
  return baseAverage * seasonalFactor * categoryFactor;
}
```

## API Endpoints

### GET /api/inventory
- **Purpose**: Retrieve all products with current stock and status
- **Response**: Array of products with inventory levels and alerts

### PUT /api/inventory/{productId}
- **Purpose**: Update inventory quantity for specific product
- **Request Body**: `{ "quantity": number }`
- **Response**: Updated product information

### GET /api/forecast/{productId}
- **Purpose**: Get 30-day demand forecast for specific product
- **Response**: Forecast data with confidence intervals

### GET /api/alerts
- **Purpose**: Retrieve critical stock alerts
- **Response**: Array of products requiring attention

## Frontend Components

### Dashboard Layout
```
┌─────────────────────────────────────────────────────┐
│                 Header & Navigation                 │
├─────────────────────────────────────────────────────┤
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐  │
│  │   Product   │  │   Product   │  │   Product   │  │
│  │    Card 1   │  │    Card 2   │  │    Card 3   │  │
│  └─────────────┘  └─────────────┘  └─────────────┘  │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐  │
│  │   Product   │  │   Product   │  │   Product   │  │
│  │    Card 4   │  │    Card 5   │  │    Card 6   │  │
│  └─────────────┘  └─────────────┘  └─────────────┘  │
├─────────────────────────────────────────────────────┤
│              Charts & Analytics Section             │
└─────────────────────────────────────────────────────┘
```

### Product Card Component
- Product name and category
- Current stock quantity
- 30-day forecast
- Status indicator (In Stock/Low Stock/Critical)
- Quick update button

### Chart Component
- Historical sales line (60 days)
- Forecast line (30 days)
- Seasonal pattern indicators
- Interactive tooltips

## Deployment Architecture

### Infrastructure as Code
- **Technology**: AWS CDK with TypeScript
- **Stacks**:
  - Database stack (DynamoDB tables)
  - API stack (Lambda functions, API Gateway)
  - Sample data initialization

### Database Initialization
```javascript
// Sample data injection during deployment
const sampleProducts = [
  { productId: 'iphone-case-001', name: 'iPhone 15 Pro Case', category: 'Accessories' },
  { productId: 'wireless-earbuds-001', name: 'Wireless Earbuds Pro', category: 'Audio' },
  // ... 8 more products
];

const sampleSalesData = generateRealisticSalesHistory(sampleProducts, 60);
```

### Sample Data Patterns
- **Holiday Spike**: 2.5x normal sales during Nov 15 - Dec 31
- **Back-to-School**: 1.8x normal sales during Aug 1 - Aug 31
- **Weekend Pattern**: 1.3x sales on Saturdays, 1.1x on Sundays
- **iPhone Launch Impact**: 2x accessory sales for 2 weeks following launch
- **Seasonal Decline**: 0.7x sales during Jan-Feb post-holiday period

## Security Considerations

### Data Protection
- DynamoDB encryption at rest enabled
- API Gateway request validation
- Input sanitization in Lambda functions

### Access Control
- Lambda execution roles with minimal permissions
- DynamoDB table-level access controls
- No authentication required (prototype scope)

## Performance Considerations

### Optimization Strategies
- DynamoDB on-demand billing for variable workloads
- Lambda function warm-up for consistent response times
- Frontend caching for static product information
- Efficient query patterns using partition and sort keys

### Scalability
- DynamoDB auto-scaling capabilities
- Lambda concurrent execution limits
- API Gateway throttling configuration

## Monitoring and Logging

### CloudWatch Integration
- Lambda function metrics and logs
- DynamoDB performance metrics
- API Gateway request/response logging
- Custom business metrics for forecast accuracy

## Technology Stack Summary

- **Frontend**: React.js (local development)
- **API**: AWS API Gateway + Lambda (Node.js)
- **Database**: Amazon DynamoDB
- **Infrastructure**: AWS CDK
- **Monitoring**: AWS CloudWatch
- **Development**: Local React dev server
