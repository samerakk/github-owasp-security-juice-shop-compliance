#!/bin/bash

# CloudFormation Template Validation Script
# This script validates CloudFormation templates before deployment

set -e

echo "CloudFormation Template Validation"
echo "==================================="

# Check if AWS CLI is installed
if ! command -v aws &> /dev/null; then
    echo "Error: AWS CLI is not installed"
    exit 1
fi

# Validate the main template
echo "Validating juice-shop-stack.yaml..."
aws cloudformation validate-template \
    --template-body file://juice-shop-stack.yaml \
    --region ${AWS_REGION:-us-east-1}

if [ $? -eq 0 ]; then
    echo "✓ Template validation passed"
else
    echo "✗ Template validation failed"
    exit 1
fi

echo ""
echo "All validations completed successfully!"
