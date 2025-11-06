#!/usr/bin/env node
import * as cdk from 'aws-cdk-lib';
import { ElectronicsInventoryStack110520252146 } from '../lib/cdk-app-stack';

const app = new cdk.App();
new ElectronicsInventoryStack110520252146(app, 'ElectronicsInventoryStack110520252146', {
  env: {
    account: process.env.CDK_DEFAULT_ACCOUNT,
    region: process.env.CDK_DEFAULT_REGION,
  },
});
