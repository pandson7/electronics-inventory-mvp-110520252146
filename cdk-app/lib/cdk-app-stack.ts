import * as cdk from 'aws-cdk-lib';
import * as dynamodb from 'aws-cdk-lib/aws-dynamodb';
import * as lambda from 'aws-cdk-lib/aws-lambda';
import * as apigateway from 'aws-cdk-lib/aws-apigateway';
import * as iam from 'aws-cdk-lib/aws-iam';
import { Construct } from 'constructs';

export class ElectronicsInventoryStack110520252146 extends cdk.Stack {
  constructor(scope: Construct, id: string, props?: cdk.StackProps) {
    super(scope, id, props);

    const suffix = '110520252146';

    // DynamoDB Tables
    const productsTable = new dynamodb.Table(this, `ProductsTable${suffix}`, {
      tableName: `Products${suffix}`,
      partitionKey: { name: 'productId', type: dynamodb.AttributeType.STRING },
      billingMode: dynamodb.BillingMode.PROVISIONED,
      readCapacity: 5,
      writeCapacity: 5,
      removalPolicy: cdk.RemovalPolicy.DESTROY,
    });

    const salesHistoryTable = new dynamodb.Table(this, `SalesHistoryTable${suffix}`, {
      tableName: `SalesHistory${suffix}`,
      partitionKey: { name: 'productId', type: dynamodb.AttributeType.STRING },
      sortKey: { name: 'date', type: dynamodb.AttributeType.STRING },
      billingMode: dynamodb.BillingMode.PROVISIONED,
      readCapacity: 5,
      writeCapacity: 5,
      removalPolicy: cdk.RemovalPolicy.DESTROY,
    });

    const forecastsTable = new dynamodb.Table(this, `ForecastsTable${suffix}`, {
      tableName: `Forecasts${suffix}`,
      partitionKey: { name: 'productId', type: dynamodb.AttributeType.STRING },
      sortKey: { name: 'forecastDate', type: dynamodb.AttributeType.STRING },
      billingMode: dynamodb.BillingMode.PROVISIONED,
      readCapacity: 5,
      writeCapacity: 5,
      removalPolicy: cdk.RemovalPolicy.DESTROY,
    });

    // Lambda Functions
    const getInventoryFunction = new lambda.Function(this, `GetInventoryFunction${suffix}`, {
      functionName: `getInventory${suffix}`,
      runtime: lambda.Runtime.NODEJS_22_X,
      handler: 'index.handler',
      code: lambda.Code.fromInline(`
        const { DynamoDBClient } = require('@aws-sdk/client-dynamodb');
        const { DynamoDBDocumentClient, ScanCommand } = require('@aws-sdk/lib-dynamodb');

        const client = new DynamoDBClient({});
        const docClient = DynamoDBDocumentClient.from(client);

        exports.handler = async (event) => {
          try {
            const result = await docClient.send(new ScanCommand({
              TableName: process.env.PRODUCTS_TABLE
            }));
            
            return {
              statusCode: 200,
              headers: {
                'Access-Control-Allow-Origin': '*',
                'Access-Control-Allow-Headers': 'Content-Type',
                'Access-Control-Allow-Methods': 'GET,POST,PUT,DELETE,OPTIONS'
              },
              body: JSON.stringify(result.Items || [])
            };
          } catch (error) {
            return {
              statusCode: 500,
              headers: {
                'Access-Control-Allow-Origin': '*'
              },
              body: JSON.stringify({ error: error.message })
            };
          }
        };
      `),
      environment: {
        PRODUCTS_TABLE: productsTable.tableName,
      },
    });

    const updateInventoryFunction = new lambda.Function(this, `UpdateInventoryFunction${suffix}`, {
      functionName: `updateInventory${suffix}`,
      runtime: lambda.Runtime.NODEJS_22_X,
      handler: 'index.handler',
      code: lambda.Code.fromInline(`
        const { DynamoDBClient } = require('@aws-sdk/client-dynamodb');
        const { DynamoDBDocumentClient, UpdateCommand } = require('@aws-sdk/lib-dynamodb');

        const client = new DynamoDBClient({});
        const docClient = DynamoDBDocumentClient.from(client);

        exports.handler = async (event) => {
          try {
            const { productId } = event.pathParameters;
            const { quantity } = JSON.parse(event.body);
            
            if (quantity < 0) {
              return {
                statusCode: 400,
                headers: { 'Access-Control-Allow-Origin': '*' },
                body: JSON.stringify({ error: 'Quantity must be non-negative' })
              };
            }

            await docClient.send(new UpdateCommand({
              TableName: process.env.PRODUCTS_TABLE,
              Key: { productId },
              UpdateExpression: 'SET currentStock = :quantity, lastUpdated = :timestamp',
              ExpressionAttributeValues: {
                ':quantity': quantity,
                ':timestamp': new Date().toISOString()
              }
            }));
            
            return {
              statusCode: 200,
              headers: { 'Access-Control-Allow-Origin': '*' },
              body: JSON.stringify({ success: true })
            };
          } catch (error) {
            return {
              statusCode: 500,
              headers: { 'Access-Control-Allow-Origin': '*' },
              body: JSON.stringify({ error: error.message })
            };
          }
        };
      `),
      environment: {
        PRODUCTS_TABLE: productsTable.tableName,
      },
    });

    const getForecastFunction = new lambda.Function(this, `GetForecastFunction${suffix}`, {
      functionName: `getForecast${suffix}`,
      runtime: lambda.Runtime.NODEJS_22_X,
      handler: 'index.handler',
      code: lambda.Code.fromInline(`
        const { DynamoDBClient } = require('@aws-sdk/client-dynamodb');
        const { DynamoDBDocumentClient, QueryCommand } = require('@aws-sdk/lib-dynamodb');

        const client = new DynamoDBClient({});
        const docClient = DynamoDBDocumentClient.from(client);

        function getSeasonalMultiplier(date) {
          const month = date.getMonth() + 1;
          if (month >= 11 || month <= 12) return 1.8; // Holiday season
          if (month === 8) return 1.4; // Back to school
          return 1.0;
        }

        function getWeekendMultiplier(date) {
          const day = date.getDay();
          if (day === 6) return 1.3; // Saturday
          if (day === 0) return 1.1; // Sunday
          return 1.0;
        }

        exports.handler = async (event) => {
          try {
            const { productId } = event.pathParameters;
            
            // Get historical sales data
            const salesResult = await docClient.send(new QueryCommand({
              TableName: process.env.SALES_HISTORY_TABLE,
              KeyConditionExpression: 'productId = :productId',
              ExpressionAttributeValues: { ':productId': productId },
              ScanIndexForward: false,
              Limit: 7
            }));

            const sales = salesResult.Items || [];
            const avgSales = sales.length > 0 
              ? sales.reduce((sum, item) => sum + item.quantitySold, 0) / sales.length 
              : 5;

            // Generate 30-day forecast
            const forecasts = [];
            const today = new Date();
            
            for (let i = 0; i < 30; i++) {
              const forecastDate = new Date(today);
              forecastDate.setDate(today.getDate() + i);
              
              const seasonal = getSeasonalMultiplier(forecastDate);
              const weekend = getWeekendMultiplier(forecastDate);
              const predicted = Math.round(avgSales * seasonal * weekend);
              
              forecasts.push({
                date: forecastDate.toISOString().split('T')[0],
                predictedDemand: predicted,
                confidence: 0.75
              });
            }
            
            return {
              statusCode: 200,
              headers: { 'Access-Control-Allow-Origin': '*' },
              body: JSON.stringify(forecasts)
            };
          } catch (error) {
            return {
              statusCode: 500,
              headers: { 'Access-Control-Allow-Origin': '*' },
              body: JSON.stringify({ error: error.message })
            };
          }
        };
      `),
      environment: {
        SALES_HISTORY_TABLE: salesHistoryTable.tableName,
      },
    });

    const getAlertsFunction = new lambda.Function(this, `GetAlertsFunction${suffix}`, {
      functionName: `getAlerts${suffix}`,
      runtime: lambda.Runtime.NODEJS_22_X,
      handler: 'index.handler',
      code: lambda.Code.fromInline(`
        const { DynamoDBClient } = require('@aws-sdk/client-dynamodb');
        const { DynamoDBDocumentClient, ScanCommand, QueryCommand } = require('@aws-sdk/lib-dynamodb');

        const client = new DynamoDBClient({});
        const docClient = DynamoDBDocumentClient.from(client);

        exports.handler = async (event) => {
          try {
            const productsResult = await docClient.send(new ScanCommand({
              TableName: process.env.PRODUCTS_TABLE
            }));

            const alerts = [];
            
            for (const product of productsResult.Items || []) {
              const salesResult = await docClient.send(new QueryCommand({
                TableName: process.env.SALES_HISTORY_TABLE,
                KeyConditionExpression: 'productId = :productId',
                ExpressionAttributeValues: { ':productId': product.productId },
                ScanIndexForward: false,
                Limit: 7
              }));

              const sales = salesResult.Items || [];
              const avgDemand = sales.length > 0 
                ? sales.reduce((sum, item) => sum + item.quantitySold, 0) / sales.length * 30
                : 150;

              if (product.currentStock < avgDemand) {
                alerts.push({
                  ...product,
                  forecastDemand: Math.round(avgDemand),
                  severity: product.currentStock < avgDemand * 0.5 ? 'critical' : 'low'
                });
              }
            }
            
            return {
              statusCode: 200,
              headers: { 'Access-Control-Allow-Origin': '*' },
              body: JSON.stringify(alerts)
            };
          } catch (error) {
            return {
              statusCode: 500,
              headers: { 'Access-Control-Allow-Origin': '*' },
              body: JSON.stringify({ error: error.message })
            };
          }
        };
      `),
      environment: {
        PRODUCTS_TABLE: productsTable.tableName,
        SALES_HISTORY_TABLE: salesHistoryTable.tableName,
      },
    });

    // Data seeding Lambda
    const seedDataFunction = new lambda.Function(this, `SeedDataFunction${suffix}`, {
      functionName: `seedData${suffix}`,
      runtime: lambda.Runtime.NODEJS_22_X,
      handler: 'index.handler',
      timeout: cdk.Duration.minutes(5),
      code: lambda.Code.fromInline(`
        const { DynamoDBClient } = require('@aws-sdk/client-dynamodb');
        const { DynamoDBDocumentClient, PutCommand } = require('@aws-sdk/lib-dynamodb');

        const client = new DynamoDBClient({});
        const docClient = DynamoDBDocumentClient.from(client);

        const products = [
          { productId: 'iphone-case-001', name: 'iPhone 15 Pro Case', category: 'Accessories', currentStock: 45, unitPrice: 29.99 },
          { productId: 'wireless-earbuds-001', name: 'Wireless Earbuds Pro', category: 'Audio', currentStock: 23, unitPrice: 149.99 },
          { productId: 'usb-c-cable-001', name: 'USB-C Cable 6ft', category: 'Cables', currentStock: 78, unitPrice: 19.99 },
          { productId: 'phone-charger-001', name: 'Fast Wireless Charger', category: 'Accessories', currentStock: 34, unitPrice: 39.99 },
          { productId: 'bluetooth-speaker-001', name: 'Portable Bluetooth Speaker', category: 'Audio', currentStock: 12, unitPrice: 79.99 },
          { productId: 'screen-protector-001', name: 'Tempered Glass Screen Protector', category: 'Accessories', currentStock: 67, unitPrice: 14.99 },
          { productId: 'power-bank-001', name: '10000mAh Power Bank', category: 'Accessories', currentStock: 28, unitPrice: 49.99 },
          { productId: 'hdmi-cable-001', name: 'HDMI Cable 4K', category: 'Cables', currentStock: 41, unitPrice: 24.99 },
          { productId: 'tablet-stand-001', name: 'Adjustable Tablet Stand', category: 'Accessories', currentStock: 19, unitPrice: 34.99 },
          { productId: 'gaming-headset-001', name: 'Gaming Headset RGB', category: 'Audio', currentStock: 15, unitPrice: 89.99 }
        ];

        function generateSalesData() {
          const sales = [];
          const today = new Date();
          
          products.forEach(product => {
            for (let i = 0; i < 60; i++) {
              const date = new Date(today);
              date.setDate(today.getDate() - i);
              
              let baseSales = Math.floor(Math.random() * 8) + 2;
              const month = date.getMonth() + 1;
              const day = date.getDay();
              
              if (month >= 11) baseSales *= 1.8;
              if (month === 8) baseSales *= 1.4;
              if (day === 6) baseSales *= 1.3;
              if (day === 0) baseSales *= 1.1;
              
              sales.push({
                productId: product.productId,
                date: date.toISOString().split('T')[0],
                quantitySold: Math.round(baseSales),
                revenue: Math.round(baseSales * product.unitPrice * 100) / 100
              });
            }
          });
          
          return sales.slice(0, 100);
        }

        exports.handler = async (event) => {
          try {
            for (const product of products) {
              await docClient.send(new PutCommand({
                TableName: process.env.PRODUCTS_TABLE,
                Item: { ...product, lastUpdated: new Date().toISOString() }
              }));
            }

            const salesData = generateSalesData();
            for (const sale of salesData) {
              await docClient.send(new PutCommand({
                TableName: process.env.SALES_HISTORY_TABLE,
                Item: sale
              }));
            }

            return { statusCode: 200, body: JSON.stringify({ message: 'Data seeded successfully' }) };
          } catch (error) {
            return { statusCode: 500, body: JSON.stringify({ error: error.message }) };
          }
        };
      `),
      environment: {
        PRODUCTS_TABLE: productsTable.tableName,
        SALES_HISTORY_TABLE: salesHistoryTable.tableName,
      },
    });

    // Grant permissions
    productsTable.grantReadWriteData(getInventoryFunction);
    productsTable.grantReadWriteData(updateInventoryFunction);
    productsTable.grantReadData(getAlertsFunction);
    productsTable.grantWriteData(seedDataFunction);
    salesHistoryTable.grantReadData(getForecastFunction);
    salesHistoryTable.grantReadData(getAlertsFunction);
    salesHistoryTable.grantWriteData(seedDataFunction);

    // API Gateway
    const api = new apigateway.RestApi(this, `ElectronicsInventoryApi${suffix}`, {
      restApiName: `ElectronicsInventoryApi${suffix}`,
      defaultCorsPreflightOptions: {
        allowOrigins: apigateway.Cors.ALL_ORIGINS,
        allowMethods: apigateway.Cors.ALL_METHODS,
        allowHeaders: ['Content-Type', 'Authorization'],
      },
    });

    const apiResource = api.root.addResource('api');
    const inventoryResource = apiResource.addResource('inventory');
    const forecastResource = apiResource.addResource('forecast');
    const alertsResource = apiResource.addResource('alerts');

    inventoryResource.addMethod('GET', new apigateway.LambdaIntegration(getInventoryFunction));
    
    const inventoryItemResource = inventoryResource.addResource('{productId}');
    inventoryItemResource.addMethod('PUT', new apigateway.LambdaIntegration(updateInventoryFunction));
    
    const forecastItemResource = forecastResource.addResource('{productId}');
    forecastItemResource.addMethod('GET', new apigateway.LambdaIntegration(getForecastFunction));
    
    alertsResource.addMethod('GET', new apigateway.LambdaIntegration(getAlertsFunction));

    // Output API URL
    new cdk.CfnOutput(this, 'ApiUrl', {
      value: api.url,
      description: 'API Gateway URL',
    });
  }
}
