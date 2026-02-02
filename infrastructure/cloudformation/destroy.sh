#!/bin/bash

# CloudFormation Stack Destruction Script
# This script deletes the CloudFormation stack from AWS

set -e

echo "CloudFormation Stack Destruction"
echo "================================="

# Configuration
STACK_NAME="${STACK_NAME:-juice-shop-stack}"
REGION="${AWS_REGION:-us-east-1}"

# Check if AWS CLI is installed
if ! command -v aws &> /dev/null; then
    echo "Error: AWS CLI is not installed"
    exit 1
fi

echo "Configuration:"
echo "  Stack Name: $STACK_NAME"
echo "  Region: $REGION"
echo ""

# Confirm deletion
read -p "Are you sure you want to delete the stack '$STACK_NAME'? (yes/no): " confirmation
if [ "$confirmation" != "yes" ]; then
    echo "Deletion cancelled"
    exit 0
fi

echo "Deleting stack..."
aws cloudformation delete-stack \
    --stack-name "$STACK_NAME" \
    --region "$REGION"

echo "Waiting for stack deletion to complete..."
aws cloudformation wait stack-delete-complete \
    --stack-name "$STACK_NAME" \
    --region "$REGION"

echo "✓ Stack deleted successfully"
