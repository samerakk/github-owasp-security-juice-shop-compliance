# CloudFormation Deployment Guide

This guide provides instructions for deploying the OWASP Juice Shop application to AWS using CloudFormation and GitLab CI/CD.

## Overview

The CloudFormation template creates a complete AWS infrastructure for running OWASP Juice Shop, including:

- **VPC** with public and private subnets
- **EC2 Instance** running Docker with Juice Shop container
- **Application Load Balancer** for traffic distribution
- **Security Groups** for network access control
- **IAM Roles** for EC2 instance permissions
- **CloudWatch Logs** for monitoring and logging

## Prerequisites

### Local Setup

1. **AWS Account**: You need an active AWS account with appropriate permissions
2. **AWS CLI**: Install AWS CLI v2
   ```bash
   curl "https://awscli.amazonaws.com/awscli-exe-linux-x86_64.zip" -o "awscliv2.zip"
   unzip awscliv2.zip
   sudo ./aws/install
   ```

3. **AWS Credentials**: Configure AWS credentials
   ```bash
   aws configure
   ```
   You'll need:
   - AWS Access Key ID
   - AWS Secret Access Key
   - Default region (e.g., us-east-1)
   - Default output format (json)

4. **EC2 Key Pair**: Create an EC2 key pair for SSH access
   ```bash
   aws ec2 create-key-pair --key-name juice-shop-key --region us-east-1 --query 'KeyMaterial' --output text > juice-shop-key.pem
   chmod 400 juice-shop-key.pem
   ```

### GitLab Setup

1. **GitLab CI/CD Variables**: Set up the following variables in your GitLab project:
   - `AWS_ACCESS_KEY_ID`: Your AWS access key
   - `AWS_SECRET_ACCESS_KEY`: Your AWS secret key
   - `AWS_REGION`: AWS region (e.g., us-east-1)
   - `AWS_ACCOUNT_ID`: Your AWS account ID
   - `STACK_NAME`: CloudFormation stack name (e.g., juice-shop-stack)
   - `ENVIRONMENT`: Environment name (dev, staging, prod)

   To set these variables:
   1. Go to your GitLab project
   2. Navigate to Settings > CI/CD > Variables
   3. Add each variable with the appropriate value
   4. Mark sensitive variables as "Protected" and "Masked"

## CloudFormation Template Structure

### Parameters

The template accepts the following parameters:

| Parameter | Default | Description |
|-----------|---------|-------------|
| EnvironmentName | dev | Environment name (dev, staging, prod) |
| InstanceType | t3.micro | EC2 instance type |
| KeyPairName | juice-shop-key | EC2 key pair name |
| AllowedSSHCIDR | 0.0.0.0/0 | CIDR block for SSH access |
| ContainerImage | bkimminich/juice-shop:latest | Docker image URI |

### Resources Created

1. **Networking**
   - VPC (10.0.0.0/16)
   - Public Subnet (10.0.1.0/24)
   - Private Subnet (10.0.2.0/24)
   - Internet Gateway
   - Route Tables and Routes

2. **Compute**
   - EC2 Instance with Docker and Docker Compose
   - IAM Role and Instance Profile
   - Security Groups for ALB and EC2

3. **Load Balancing**
   - Application Load Balancer
   - Target Group
   - Listener on port 80

4. **Monitoring**
   - CloudWatch Log Group

## Deployment Methods

### Method 1: Local Deployment

1. **Validate the template**:
   ```bash
   cd infrastructure/cloudformation
   bash validate.sh
   ```

2. **Deploy the stack**:
   ```bash
   bash deploy.sh
   ```

3. **Monitor deployment**:
   ```bash
   aws cloudformation describe-stacks --stack-name juice-shop-stack --region us-east-1
   ```

4. **Get the application URL**:
   ```bash
   aws cloudformation describe-stacks \
     --stack-name juice-shop-stack \
     --region us-east-1 \
     --query 'Stacks[0].Outputs[?OutputKey==`JuiceShopURL`].OutputValue' \
     --output text
   ```

### Method 2: GitLab CI/CD Pipeline

The pipeline automatically handles CloudFormation deployment:

1. **Push to repository**:
   ```bash
   git add infrastructure/
   git commit -m "Deploy CloudFormation stack"
   git push origin main
   ```

2. **Monitor pipeline**:
   - Go to your GitLab project
   - Navigate to CI/CD > Pipelines
   - Watch the deployment progress

3. **Access the application**:
   - Check the pipeline logs for the ALB DNS name
   - Or retrieve it from CloudFormation outputs

## Configuration

### Updating Parameters

Edit `infrastructure/cloudformation/parameters.json` to customize deployment:

```json
[
  {
    "ParameterKey": "EnvironmentName",
    "ParameterValue": "staging"
  },
  {
    "ParameterKey": "InstanceType",
    "ParameterValue": "t3.small"
  }
]
```

### Environment-Specific Deployments

Create separate parameter files for each environment:

```bash
# Development
parameters-dev.json

# Staging
parameters-staging.json

# Production
parameters-prod.json
```

Update the deploy script to use the appropriate file:

```bash
PARAMETERS_FILE="parameters-${ENVIRONMENT}.json"
```

## Monitoring and Logging

### CloudWatch Logs

View application logs:

```bash
aws logs tail /aws/ec2/dev-juice-shop --follow
```

### EC2 Instance Access

SSH into the instance:

```bash
ssh -i juice-shop-key.pem ec2-user@<instance-public-ip>
```

Check Docker containers:

```bash
docker ps
docker logs <container-id>
```

### Load Balancer Health

Check target health:

```bash
aws elbv2 describe-target-health \
  --target-group-arn <target-group-arn> \
  --region us-east-1
```

## Troubleshooting

### Stack Creation Failed

1. Check stack events:
   ```bash
   aws cloudformation describe-stack-events \
     --stack-name juice-shop-stack \
     --region us-east-1
   ```

2. Common issues:
   - **KeyPairName not found**: Ensure the EC2 key pair exists in the region
   - **Insufficient capacity**: Try a different instance type or region
   - **Permission denied**: Check IAM permissions for CloudFormation

### Application Not Accessible

1. Check EC2 instance status:
   ```bash
   aws ec2 describe-instance-status --instance-ids <instance-id>
   ```

2. Verify security group rules:
   ```bash
   aws ec2 describe-security-groups --group-ids <sg-id>
   ```

3. Check Docker container:
   ```bash
   ssh -i juice-shop-key.pem ec2-user@<instance-ip>
   docker ps
   docker logs <container-id>
   ```

### Load Balancer Issues

1. Check target health:
   ```bash
   aws elbv2 describe-target-health --target-group-arn <arn>
   ```

2. Verify listener configuration:
   ```bash
   aws elbv2 describe-listeners --load-balancer-arn <arn>
   ```

## Cost Estimation

Estimated monthly costs (us-east-1):

- **EC2 t3.micro**: ~$7.50
- **Application Load Balancer**: ~$16.00
- **Data Transfer**: ~$0.50 (minimal)
- **CloudWatch Logs**: ~$0.50

**Total**: ~$25/month

Use AWS Cost Calculator for accurate estimates: https://calculator.aws/

## Cleanup

To delete the stack and avoid charges:

```bash
cd infrastructure/cloudformation
bash destroy.sh
```

Or via AWS CLI:

```bash
aws cloudformation delete-stack --stack-name juice-shop-stack --region us-east-1
```

## Security Best Practices

1. **Restrict SSH Access**: Update `AllowedSSHCIDR` to your IP address
   ```bash
   AllowedSSHCIDR: "203.0.113.0/32"
   ```

2. **Use HTTPS**: Add SSL/TLS certificate to the load balancer

3. **Enable VPC Flow Logs**: Monitor network traffic

4. **Rotate Credentials**: Regularly update AWS access keys

5. **Use Secrets Manager**: Store sensitive data in AWS Secrets Manager

6. **Enable CloudTrail**: Audit API calls and changes

## Advanced Configuration

### Auto Scaling

Add Auto Scaling Group for high availability:

```yaml
JuiceShopAutoScalingGroup:
  Type: AWS::AutoScaling::AutoScalingGroup
  Properties:
    VPCZoneIdentifier:
      - !Ref PublicSubnet
    LaunchConfigurationName: !Ref LaunchConfiguration
    MinSize: 1
    MaxSize: 3
    DesiredCapacity: 2
    TargetGroupARNs:
      - !Ref JuiceShopTargetGroup
```

### RDS Database

Add RDS instance for persistent storage:

```yaml
JuiceShopDatabase:
  Type: AWS::RDS::DBInstance
  Properties:
    DBInstanceClass: db.t3.micro
    Engine: mysql
    MasterUsername: admin
    MasterUserPassword: !Sub '{{resolve:secretsmanager:juice-shop-db-password:SecretString:password}}'
```

### WAF Integration

Add AWS WAF for additional security:

```yaml
JuiceShopWebACL:
  Type: AWS::WAFv2::WebACL
  Properties:
    Scope: REGIONAL
    DefaultAction:
      Allow: {}
    Rules:
      - Name: RateLimitRule
        Priority: 0
        Statement:
          RateBasedStatement:
            Limit: 2000
            AggregateKeyType: IP
        Action:
          Block: {}
        VisibilityConfig:
          SampledRequestsEnabled: true
          CloudWatchMetricsEnabled: true
          MetricName: RateLimitRule
```

## References

- [AWS CloudFormation Documentation](https://docs.aws.amazon.com/cloudformation/)
- [AWS EC2 Documentation](https://docs.aws.amazon.com/ec2/)
- [AWS Elastic Load Balancing](https://docs.aws.amazon.com/elasticloadbalancing/)
- [OWASP Juice Shop](https://owasp.org/www-project-juice-shop/)
- [Docker Documentation](https://docs.docker.com/)
