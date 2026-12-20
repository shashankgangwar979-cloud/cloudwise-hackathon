# CloudWise - Smart Cloud Service & Cost Advisor

## 1. Project Overview

**Project Name:** CloudWise  
**Student:** Shashank Gangwar  
**University Roll Number:** 2500320101054  
**Section:** CSE 3  
**Course:** Fundamental Cloud Computing (25VA302)  
**Hackathon:** ABES Cloud Hackathon 2026  
**Problem Chosen:** Problem 2 - CloudWise

### Project Summary

A cloud advisor recommending service models, comparing costs, and simulating workload scaling.

### Features

- Cloud workload input form
- IaaS, PaaS and SaaS recommendations
- Public and campus-restricted deployment recommendations
- Monthly cloud cost comparison
- 24-hour elasticity simulation
- Scaling savings calculation
- SLA breach identification
- Scenario saving using Supabase PostgreSQL
- REST API for saving scenarios
- Deployment health endpoint

## 2. System Parameters

CloudWise uses the fictional ABES Cloud rate card.

| Parameter | Value |
|---|---|
| Target utilization | 70% |
| Minimum instances | 1 |
| Scale-up delay | 1 hour |
| Billing period | 720 hours |
| IaaS Small | Rs. 4/hour, 100 req/s |
| IaaS Medium | Rs. 8/hour, 200 req/s |
| IaaS Large | Rs. 16/hour, 400 req/s |
| Reserved IaaS | 40% discount |
| PaaS | Rs. 6/hour, 150 req/s |
| SaaS | Rs. 150/user/month |
| On-premise server | Rs. 240,000 over 36 months |
| On-premise maintenance | Rs. 3,000/month |
| Storage | Rs. 2/GB-month |
| Data transfer out | Rs. 5/GB |

### Scaling Formula

Required instances = max(
  1,
  ceil(requests per second / (instance capacity * 0.70))
)

The current prototype generates a 24-hour traffic curve from
the workload input.

System constants and rates are currently defined in:

app/page.tsx

The cost comparison and elasticity simulator are prototype
implementations using the fictional rate card.

## 3. Technical Architecture

CloudWise uses a cloud-hosted web architecture.

### Frontend

Technology: Next.js, React, TypeScript and Tailwind CSS

Hosting: Vercel Hobby

Cloud service model: PaaS/serverless hosting

Responsibilities:
- Display workload forms
- Recommend cloud service models
- Calculate simulated monthly costs
- Visualize 24-hour scaling
- Display results and error messages

### Backend

Technology: Next.js API routes

Hosting: Vercel Serverless Functions

Cloud service model: FaaS/PaaS

Responsibilities:
- Process scenario-saving requests
- Communicate with Supabase
- Provide deployment health information

### Database

Technology: Supabase PostgreSQL

Cloud service model: Managed database (DBaaS/PaaS)

Responsibilities:
- Store workload scenarios
- Generate unique scenario identifiers
- Persist records independently of application restarts

Database table: scenarios

### Storage

Scenario records are stored in PostgreSQL.

No separate object storage service is required.

### Deployment Model

The application uses public cloud services.

Vercel hosts the application and Supabase hosts the database.

### Architecture Diagram

See docs/cloudwise-architecture.png

The diagram shows communication between the browser,
Vercel frontend, Next.js API routes, Supabase PostgreSQL,
and GitHub.

## 4. Proof of Zero Cost

The project uses:

- Vercel Hobby: Free hosting
- Supabase Free: Managed PostgreSQL
- GitHub Free: Source code repository

No paid cloud plan was activated.

No credit or debit card was entered.

All ABES Cloud prices are fictional and used only
for simulation.

No real cloud resources are provisioned by the calculator.

## 5. Scaling to 800 Users

If 800 students access CloudWise simultaneously:

1. Vercel receives incoming HTTPS requests.
2. The frontend performs calculations in each user's browser.
3. Next.js serverless functions process database API requests.
4. Supabase stores and retrieves scenario records.

The first bottleneck may be concurrent database requests,
database connection limits, or free-tier service limits.

Serverless functions can scale with demand within platform
limits, but the free plan does not guarantee unlimited capacity.

Possible improvements:
- Add API rate limiting
- Cache frequently requested data
- Optimize PostgreSQL queries
- Add indexes for common lookups
- Monitor Vercel and Supabase usage
- Use connection pooling where appropriate

The application does not depend on local server files
for saved scenario persistence.

## 6. Setup and API Documentation

### Requirements

- Node.js
- npm
- Git
- Supabase project

### Local Setup

Clone the repository:

git clone https://github.com/shashankgangwar979-cloud/cloudwise-hackathon.git

Open the project:

cd cloudwise-hackathon

Install dependencies:

npm install

Create a file named .env.local in the project root.

Required environment variable names:

NEXT_PUBLIC_SUPABASE_URL
NEXT_PUBLIC_SUPABASE_ANON_KEY

Use the Supabase project URL and publishable key.

Never commit .env.local.

Start the development server:

npm run dev

Open:

http://localhost:3000

### API Endpoints

#### GET /health

Returns deployment metadata.

Example response:

{
  "roll_no": "2500320101054",
  "problem": 2,
  "commit": "deployed-git-commit",
  "status": "healthy"
}

#### GET /api/test-db

Checks whether the application can read from Supabase.

#### POST /api/scenarios

Saves a workload scenario.

Example JSON request:

{
  "name": "College ERP",
  "users": 100,
  "traffic": 100,
  "storage": 50,
  "transfer": 20,
  "osControl": false,
  "campusData": false
}

Successful response:

{
  "success": true,
  "id": "generated-uuid",
  "url": "/scenario/generated-uuid"
}

Note: The API generates a scenario URL, but the scenario
detail page is not yet implemented.

### Database Security

Supabase Row Level Security is enabled.

Public demo scenario reads and inserts are permitted
under configured policies.

Only non-sensitive demonstration data should be stored.

Production improvements would require authentication,
scenario ownership policies, and rate limiting.

## 7. Important Links

### Live Application

https://cloudwise-hackathon.vercel.app

### Health Endpoint

https://cloudwise-hackathon.vercel.app/health

### GitHub Repository

https://github.com/shashankgangwar979-cloud/cloudwise-hackathon

### Demo Video

Add the final demonstration video link here before submission.

### Architecture Diagram

docs/cloudwise-architecture.png

## 8. Declaration

I, Shashank Gangwar, university roll number 2500320101054,
declare that this project was developed as my individual
submission for ABES Cloud Hackathon 2026.

I understand the application's architecture, implementation,
cloud services, and calculations.

### AI Tools Used

Microsoft Copilot was used for:
- Development guidance
- Code generation assistance
- Debugging
- Cloud deployment guidance
- Documentation preparation
- Architecture diagram generation

The project was tested and deployed using my own accounts.

### Student Details

Name: Shashank Gangwar

Roll Number: 2500320101054

Section: CSE 3

Problem: 2 - CloudWise