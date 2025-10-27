# Sample GitLab CI/CD Pipeline Documentation

## 🚀 Overview

This repository includes a comprehensive sample GitLab CI/CD pipeline (`.gitlab-ci-sample.yml`) designed for educational purposes and demonstration of CI/CD best practices. The pipeline is specifically tailored for the OWASP Juice Shop project but can be adapted for other Node.js applications.

## 📋 Pipeline Architecture

### 🏗️ Stages

The pipeline consists of 7 main stages that follow a logical flow from validation to cleanup:

```mermaid
graph LR
    A[Validate] --> B[Build]
    B --> C[Test]
    C --> D[Security]
    D --> E[Deploy]
    E --> F[Verify]
    F --> G[Cleanup]
```

1. **Validate** - Configuration and dependency validation
2. **Build** - Application and Docker image building
3. **Test** - Unit, API, and smoke testing
4. **Security** - Basic security scanning
5. **Deploy** - Staging and production deployment simulation
6. **Verify** - Health checks and performance testing
7. **Cleanup** - Resource cleanup

### 🐳 Lightweight Docker Images

The pipeline uses minimal Alpine-based images for optimal performance:

| Image | Size | Purpose |
|-------|------|----------|
| `alpine:3.18` | ~5MB | Basic operations, utilities |
| `node:18-alpine` | ~40MB | Node.js runtime and building |
| `docker:24-alpine` | ~15MB | Docker operations |

## 🔧 Job Details

### 🔍 Validation Stage

#### `validate:config`
- **Purpose**: Validates YAML configuration files
- **Image**: Alpine Linux
- **Actions**: 
  - Checks for `config/default.yml` existence
  - Validates YAML syntax using Python
- **Triggers**: Configuration file changes, MR events, main branch

#### `validate:dependencies`
- **Purpose**: Validates Node.js dependencies
- **Image**: Node.js Alpine
- **Actions**:
  - Runs `npm audit` for security vulnerabilities
  - Validates `package.json` structure
- **Artifacts**: JUnit test reports
- **Cache**: NPM modules

### 🏗️ Build Stage

#### `build:application`
- **Purpose**: Builds the Node.js application
- **Image**: Node.js Alpine
- **Actions**:
  - Installs production dependencies
  - Compiles TypeScript to JavaScript
  - Creates build artifacts
- **Artifacts**: Build directory, node_modules
- **Cache**: Build artifacts and dependencies

#### `build:docker-image`
- **Purpose**: Creates Docker image for deployment
- **Image**: Docker Alpine with DinD service
- **Actions**:
  - Generates Dockerfile dynamically
  - Builds Docker image with application
- **Dependencies**: Requires `build:application` artifacts

### 🧪 Test Stage

#### `test:unit`
- **Purpose**: Runs server-side unit tests
- **Image**: Node.js Alpine
- **Actions**:
  - Executes `npm run test:server`
  - Generates coverage reports
- **Artifacts**: Coverage reports, JUnit results
- **Coverage**: Extracts coverage percentage from output

#### `test:api`
- **Purpose**: Runs API integration tests
- **Image**: Node.js Alpine
- **Actions**:
  - Starts application in background
  - Executes API test suite
- **Environment**: Test environment variables
- **Artifacts**: API test reports

#### `test:smoke`
- **Purpose**: Basic connectivity and health tests
- **Image**: Alpine Linux
- **Actions**:
  - Tests basic curl functionality
  - Validates external connectivity
- **Failure**: Allowed to fail (non-blocking)

### 🔒 Security Stage

#### `security:scan`
- **Purpose**: Basic security scanning
- **Image**: Alpine Linux
- **Actions**:
  - Scans for sensitive files (keys, certificates)
  - Searches for hardcoded secrets in code
  - Generates security report
- **Artifacts**: SAST security reports
- **Failure**: Allowed to fail (non-blocking)

### 🚀 Deploy Stage

#### `deploy:staging`
- **Purpose**: Deploys to staging environment
- **Image**: Alpine Linux
- **Environment**: 
  - Name: `staging`
  - URL: `https://staging-juice-shop-sample.example.com`
- **Trigger**: Manual approval required
- **Dependencies**: Successful build and tests

#### `deploy:production`
- **Purpose**: Deploys to production environment
- **Image**: Alpine Linux
- **Environment**:
  - Name: `production`
  - URL: `https://juice-shop-sample.example.com`
- **Trigger**: Git tags only, manual approval
- **Dependencies**: Successful staging deployment

### ✅ Verify Stage

#### `verify:health-check`
- **Purpose**: Post-deployment health verification
- **Image**: Alpine Linux
- **Actions**:
  - Generates health status JSON
  - Verifies deployment status
- **Artifacts**: Health check results

#### `verify:performance`
- **Purpose**: Basic performance testing
- **Image**: Alpine Linux
- **Actions**:
  - Measures response times
  - Tests multiple endpoints
- **Failure**: Allowed to fail (non-blocking)

### 🧹 Cleanup Stage

#### `cleanup:artifacts`
- **Purpose**: Cleans up temporary resources
- **Image**: Alpine Linux
- **Actions**:
  - Removes temporary files
  - Logs cleanup summary
- **Trigger**: Always runs regardless of previous job status

## 🎯 Key Features

### ⚡ Performance Optimizations
- **Lightweight Images**: Alpine-based images for faster startup
- **Smart Caching**: NPM and build artifact caching
- **Parallel Execution**: Independent jobs run concurrently
- **Artifact Management**: Proper expiration and cleanup

### 🛡️ Security & Quality
- **Security Scanning**: Basic secret and file detection
- **Test Coverage**: Unit and integration test reporting
- **Manual Gates**: Deployment approvals for safety
- **Environment Isolation**: Separate staging and production

### 📊 Monitoring & Reporting
- **JUnit Reports**: Test result integration
- **Coverage Reports**: Code coverage tracking
- **Health Checks**: Post-deployment verification
- **Performance Metrics**: Basic performance monitoring

## 🚦 Usage Instructions

### 1. Activate the Pipeline

```bash
# Rename the sample file to activate
mv .gitlab-ci-sample.yml .gitlab-ci.yml

# Commit the change
git add .gitlab-ci.yml
git commit -m "Activate sample CI/CD pipeline"
git push
```

### 2. Customize Variables

Update the global variables in the pipeline:

```yaml
variables:
  APP_NAME: "your-app-name"          # Change application name
  DEPLOY_ENV: "your-environment"     # Update environment name
  NODE_IMAGE: "node:18-alpine"       # Adjust Node.js version if needed
```

### 3. Configure Environments

Update environment URLs to match your infrastructure:

```yaml
environment:
  name: staging
  url: https://staging-your-app.your-domain.com  # Update URL
```

### 4. Add Real Security Tools

Replace basic security scanning with professional tools:

```yaml
# Example: Add GitLab SAST
include:
  - template: Security/SAST.gitlab-ci.yml
```

### 5. Configure Deployment

Update deployment scripts for your infrastructure:

```yaml
script:
  - echo "Deploy to your actual infrastructure"
  - kubectl apply -f k8s/  # Example Kubernetes deployment
  - helm upgrade --install myapp ./chart/  # Example Helm deployment
```

## 🎓 Learning Objectives

This pipeline demonstrates:

- ✅ **GitLab CI/CD Syntax**: YAML configuration and job structure
- ✅ **Docker Integration**: Multi-stage builds and image optimization
- ✅ **Testing Strategies**: Unit, integration, and smoke testing
- ✅ **Security Integration**: Basic scanning and secret detection
- ✅ **Deployment Patterns**: Staging/production workflow
- ✅ **Artifact Management**: Caching and artifact handling
- ✅ **Environment Management**: Multiple deployment targets
- ✅ **Manual Approvals**: Controlled deployment gates
- ✅ **Monitoring**: Health checks and performance testing
- ✅ **Cleanup**: Resource management and cleanup

## 🔄 Pipeline Flow

```
info:pipeline (always runs first)
    ↓
validate:config ──┐
                  ├─→ build:application ──┐
validate:deps ────┘                      ├─→ test:unit ──┐
                                         │               ├─→ deploy:staging (manual)
                   build:docker-image ───┤               │        ↓
                                         └─→ test:api ───┤   verify:health-check
                                             test:smoke   │        ↓
                                             security:scan┘   verify:performance
                                                               ↓
                                                          cleanup:artifacts
                                                               ↓
                                                     rollback:emergency (manual)
```

## 🛠️ Troubleshooting

### Common Issues

#### Pipeline Fails at Build Stage
```bash
# Check Node.js version compatibility
node --version
npm --version

# Clear npm cache
npm cache clean --force
```

#### Docker Build Fails
```bash
# Check Docker service status
docker info

# Verify Dockerfile syntax
docker build -f Dockerfile.sample -t test .
```

#### Tests Fail
```bash
# Run tests locally
npm test
npm run test:server
npm run test:api
```

### Performance Issues

- **Slow Job Startup**: Ensure using Alpine-based images
- **Cache Misses**: Verify cache key configuration
- **Long Build Times**: Consider multi-stage Docker builds

## 📚 Additional Resources

- [GitLab CI/CD Documentation](https://docs.gitlab.com/ee/ci/)
- [Docker Best Practices](https://docs.docker.com/develop/dev-best-practices/)
- [Alpine Linux Documentation](https://wiki.alpinelinux.org/)
- [Node.js Docker Best Practices](https://nodejs.org/en/docs/guides/nodejs-docker-webapp/)

## 🤝 Contributing

To improve this sample pipeline:

1. Fork the repository
2. Create a feature branch
3. Make your improvements
4. Add documentation for new features
5. Submit a merge request

## 📄 License

This sample pipeline configuration is provided under the same license as the OWASP Juice Shop project (MIT License).

---

**Note**: This is a sample/educational pipeline. For production use, ensure proper security scanning, secret management, and infrastructure-specific deployment configurations.
