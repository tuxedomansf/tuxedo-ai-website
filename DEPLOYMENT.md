# Deployment Guide

This document outlines the deployment process for the Tuxedo AI website.

## Prerequisites

1. **Vercel Account**: Create an account at [vercel.com](https://vercel.com)
2. **GitHub Repository**: Code should be hosted on GitHub
3. **Domain**: Custom domain configured (optional)
4. **Environment Variables**: All required API keys and configuration

## Environment Variables

### Required for Production

Set these in the Vercel dashboard under Project Settings > Environment Variables:

```bash
# OpenAI Integration
OPENAI_API_KEY=your_openai_api_key_here

# CRM Integration
CRM_PROVIDER=salesforce  # or hubspot, pipedrive
CRM_API_KEY=your_crm_api_key_here
CRM_API_URL=https://your-crm-instance.com/api
CRM_WEBHOOK_URL=https://your-webhook-url.com/webhook

# Email Service
EMAIL_PROVIDER=sendgrid  # or mailgun, resend
EMAIL_API_KEY=your_email_api_key_here
FROM_EMAIL=hello@tuxedoai.com
FROM_NAME=Tuxedo AI
REPLY_TO_EMAIL=hello@tuxedoai.com
SALES_EMAIL=sales@tuxedoai.com

# Analytics
NEXT_PUBLIC_GA_MEASUREMENT_ID=G-XXXXXXXXXX

# Site Configuration
NEXT_PUBLIC_SITE_URL=https://tuxedoai.com
```

### GitHub Secrets

Set these in GitHub repository settings under Secrets and Variables > Actions:

```bash
VERCEL_TOKEN=your_vercel_token
VERCEL_ORG_ID=your_vercel_org_id
VERCEL_PROJECT_ID=your_vercel_project_id
GA_MEASUREMENT_ID=G-XXXXXXXXXX
OPENAI_API_KEY=your_openai_api_key_here
```

## Deployment Methods

### 1. Automatic Deployment (Recommended)

The CI/CD pipeline automatically deploys:
- **Preview deployments** for pull requests
- **Production deployments** when code is merged to `main` branch

### 2. Manual Deployment via CLI

```bash
# Install Vercel CLI
npm install -g vercel@latest

# Login to Vercel
vercel login

# Deploy to preview
./scripts/deploy.sh preview

# Deploy to production
./scripts/deploy.sh production
```

### 3. Vercel Dashboard

1. Connect your GitHub repository to Vercel
2. Configure environment variables
3. Deploy automatically on git push

## CI/CD Pipeline

The GitHub Actions workflow includes:

1. **Code Quality Checks**
   - ESLint linting
   - TypeScript type checking
   - Unit tests with coverage
   - E2E tests with Playwright

2. **Security Scanning**
   - npm audit for vulnerabilities
   - Dependency security check

3. **Build Verification**
   - Production build test
   - Asset optimization

4. **Deployment**
   - Preview deployment for PRs
   - Production deployment for main branch

## Domain Configuration

### Custom Domain Setup

1. In Vercel dashboard, go to Project Settings > Domains
2. Add your custom domain (e.g., `tuxedoai.com`)
3. Configure DNS records as instructed by Vercel
4. SSL certificate is automatically provisioned

### DNS Records

```
Type: CNAME
Name: www
Value: cname.vercel-dns.com

Type: A
Name: @
Value: 76.76.19.61
```

## SSL/TLS Configuration

- SSL certificates are automatically provisioned by Vercel
- HTTPS is enforced via Next.js configuration
- HSTS headers are configured for security

## Performance Optimization

The deployment includes:

- **CDN**: Global edge network via Vercel
- **Image Optimization**: Next.js Image component
- **Code Splitting**: Automatic bundle optimization
- **Caching**: Static assets cached at edge
- **Compression**: Gzip/Brotli compression enabled

## Monitoring Setup

After deployment, configure:

1. **Vercel Analytics**: Built-in performance monitoring
2. **Google Analytics**: User behavior tracking
3. **Error Tracking**: Sentry integration (see monitoring setup)
4. **Uptime Monitoring**: External service recommended

## Rollback Procedure

### Via Vercel Dashboard
1. Go to Deployments tab
2. Find previous successful deployment
3. Click "Promote to Production"

### Via CLI
```bash
# List recent deployments
vercel ls

# Promote specific deployment
vercel promote [deployment-url] --scope=[team-name]
```

## Troubleshooting

### Common Issues

1. **Build Failures**
   - Check environment variables are set
   - Verify all dependencies are installed
   - Review build logs in Vercel dashboard

2. **API Errors**
   - Verify API keys are correctly configured
   - Check API rate limits
   - Review function logs in Vercel

3. **Performance Issues**
   - Monitor Core Web Vitals
   - Check image optimization
   - Review bundle size

### Debug Commands

```bash
# Local build test
npm run build

# Check environment variables
vercel env ls

# View deployment logs
vercel logs [deployment-url]
```

## Security Considerations

- All API keys stored as environment variables
- HTTPS enforced with security headers
- Content Security Policy configured
- Input validation and sanitization
- Rate limiting on API endpoints

## Maintenance

### Regular Tasks

1. **Dependency Updates**: Monthly security updates
2. **Performance Monitoring**: Weekly Core Web Vitals review
3. **Error Tracking**: Daily error log review
4. **Backup**: Environment variables backup

### Update Process

1. Create feature branch
2. Make changes and test locally
3. Create pull request
4. Review preview deployment
5. Merge to main for production deployment

## Support

For deployment issues:
1. Check Vercel status page
2. Review deployment logs
3. Contact Vercel support if needed
4. Escalate to development team