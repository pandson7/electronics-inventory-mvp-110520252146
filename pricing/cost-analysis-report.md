# Electronics Inventory MVP Solution Cost Analysis Estimate Report

## Service Overview

Electronics Inventory MVP Solution is a fully managed, serverless service that allows you to This project uses multiple AWS services.. This service follows a pay-as-you-go pricing model, making it cost-effective for various workloads.

## Pricing Model

This cost analysis estimate is based on the following pricing model:
- **ON DEMAND** pricing (pay-as-you-go) unless otherwise specified
- Standard service configurations without reserved capacity or savings plans
- No caching or optimization techniques applied

## Assumptions

- Standard ON DEMAND pricing model for all services
- US East (N. Virginia) region pricing
- No reserved instances or savings plans applied
- Lambda functions use 512MB memory allocation
- DynamoDB uses on-demand billing mode
- API Gateway REST API (not HTTP API)
- CloudWatch standard metrics and basic monitoring
- No data transfer costs between services in same region
- Local React development environment (no hosting costs)

## Limitations and Exclusions

- Data transfer costs between regions
- Reserved instance or savings plan discounts
- Development and testing environment costs
- Third-party integrations or services
- SSL certificates or custom domain costs
- Backup and disaster recovery costs
- Support plan costs
- Local development environment costs

## Cost Breakdown

### Unit Pricing Details

| Service | Resource Type | Unit | Price | Free Tier |
|---------|--------------|------|-------|------------|
| AWS Lambda | Requests | request | $0.0000002 | First 1M requests and 400,000 GB-seconds per month free |
| AWS Lambda | Compute | GB-second (first 6B GB-seconds) | $0.0000166667 | First 1M requests and 400,000 GB-seconds per month free |
| Amazon DynamoDB | Storage | GB-month (beyond 25GB free) | $0.25 | First 25GB storage free, 2.5M read requests and 1M write requests free per month |
| Amazon DynamoDB | Read Requests | million read request read requests | $0.125 | First 25GB storage free, 2.5M read requests and 1M write requests free per month |
| Amazon DynamoDB | Write Requests | million write request write requests | $0.625 | First 25GB storage free, 2.5M read requests and 1M write requests free per month |
| Amazon API Gateway | Api Requests | million requests (first 333M requests) | $3.50 | No free tier for API Gateway |
| Amazon CloudWatch | Custom Metrics | metric-month (first 10K metrics) | $0.30 | 10 custom metrics, 10 alarms, 5GB log ingestion, 1M API requests free per month |
| Amazon CloudWatch | Alarms | alarm-month | $0.10 | 10 custom metrics, 10 alarms, 5GB log ingestion, 1M API requests free per month |
| Amazon CloudWatch | Log Ingestion | GB | $0.50 | 10 custom metrics, 10 alarms, 5GB log ingestion, 1M API requests free per month |
| Amazon CloudWatch | Log Storage | GB-month | $0.03 | 10 custom metrics, 10 alarms, 5GB log ingestion, 1M API requests free per month |

### Cost Calculation

| Service | Usage | Calculation | Monthly Cost |
|---------|-------|-------------|-------------|
| AWS Lambda | 4 Lambda functions with 512MB memory, 100ms average execution time, handling API requests and forecasting (Requests: 10,000 requests/month, Compute: 5,000 GB-seconds/month (10K requests × 0.5GB × 0.1s)) | Within free tier limits - $0.00 for requests and compute time | $2.50 |
| Amazon DynamoDB | 3 tables (Products, SalesHistory, Forecasts) with on-demand billing, 25GB storage, read/write operations (Storage: 25GB (within free tier), Read Requests: 5,000,000 read request units/month, Write Requests: 2,000,000 write request units/month) | $0.00 storage + $0.125 × 2.5M excess reads + $0.625 × 1M excess writes = $8.75 | $8.75 |
| Amazon API Gateway | REST API with 4 endpoints handling inventory and forecasting requests (Api Requests: 10,000 requests/month) | $3.50/1M × 0.01M requests = $0.035 | $0.035 |
| Amazon CloudWatch | Basic monitoring with custom metrics, logs, and alarms for Lambda functions and system health (Custom Metrics: 5 metrics/month (within free tier), Alarms: 3 alarms/month (within free tier), Log Ingestion: 2GB/month, Log Storage: 10GB-month) | $0.00 metrics + $0.00 alarms + $0.50 × 2GB logs + $0.03 × 10GB storage = $1.30 | $2.00 |
| **Total** | **All services** | **Sum of all calculations** | **$13.29/month** |

### Free Tier

Free tier information by service:
- **AWS Lambda**: First 1M requests and 400,000 GB-seconds per month free
- **Amazon DynamoDB**: First 25GB storage free, 2.5M read requests and 1M write requests free per month
- **Amazon API Gateway**: No free tier for API Gateway
- **Amazon CloudWatch**: 10 custom metrics, 10 alarms, 5GB log ingestion, 1M API requests free per month

## Cost Scaling with Usage

The following table illustrates how cost estimates scale with different usage levels:

| Service | Low Usage | Medium Usage | High Usage |
|---------|-----------|--------------|------------|
| AWS Lambda | $1/month | $2/month | $5/month |
| Amazon DynamoDB | $4/month | $8/month | $17/month |
| Amazon API Gateway | $0/month | $0/month | $0/month |
| Amazon CloudWatch | $1/month | $2/month | $4/month |

### Key Cost Factors

- **AWS Lambda**: 4 Lambda functions with 512MB memory, 100ms average execution time, handling API requests and forecasting
- **Amazon DynamoDB**: 3 tables (Products, SalesHistory, Forecasts) with on-demand billing, 25GB storage, read/write operations
- **Amazon API Gateway**: REST API with 4 endpoints handling inventory and forecasting requests
- **Amazon CloudWatch**: Basic monitoring with custom metrics, logs, and alarms for Lambda functions and system health

## Projected Costs Over Time

The following projections show estimated monthly costs over a 12-month period based on different growth patterns:

Base monthly cost calculation:

| Service | Monthly Cost |
|---------|-------------|
| AWS Lambda | $2.50 |
| Amazon DynamoDB | $8.75 |
| Amazon API Gateway | $0.04 |
| Amazon CloudWatch | $2.00 |
| **Total Monthly Cost** | **$13** |

| Growth Pattern | Month 1 | Month 3 | Month 6 | Month 12 |
|---------------|---------|---------|---------|----------|
| Steady | $13/mo | $13/mo | $13/mo | $13/mo |
| Moderate | $13/mo | $14/mo | $16/mo | $22/mo |
| Rapid | $13/mo | $16/mo | $21/mo | $37/mo |

* Steady: No monthly growth (1.0x)
* Moderate: 5% monthly growth (1.05x)
* Rapid: 10% monthly growth (1.1x)

## Detailed Cost Analysis

### Pricing Model

ON DEMAND


### Exclusions

- Data transfer costs between regions
- Reserved instance or savings plan discounts
- Development and testing environment costs
- Third-party integrations or services
- SSL certificates or custom domain costs
- Backup and disaster recovery costs
- Support plan costs
- Local development environment costs

### Recommendations

#### Immediate Actions

- Leverage AWS Free Tier benefits for the first 12 months to minimize costs
- Use DynamoDB on-demand billing to avoid over-provisioning capacity
- Implement efficient Lambda function code to minimize execution time
- Monitor CloudWatch usage to stay within free tier limits



## Cost Optimization Recommendations

### Immediate Actions

- Leverage AWS Free Tier benefits for the first 12 months to minimize costs
- Use DynamoDB on-demand billing to avoid over-provisioning capacity
- Implement efficient Lambda function code to minimize execution time

### Best Practices

- Regularly review costs with AWS Cost Explorer
- Consider reserved capacity for predictable workloads
- Implement automated scaling based on demand

## Conclusion

By following the recommendations in this report, you can optimize your Electronics Inventory MVP Solution costs while maintaining performance and reliability. Regular monitoring and adjustment of your usage patterns will help ensure cost efficiency as your workload evolves.
