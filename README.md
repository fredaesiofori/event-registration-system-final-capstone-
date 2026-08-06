# Event Registration & Ticketing System

![AWS](https://img.shields.io/badge/AWS-232F3E?style=flat&logo=amazonaws&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-24.x-339933?style=flat&logo=nodedotjs&logoColor=white)
![DynamoDB](https://img.shields.io/badge/DynamoDB-4053D6?style=flat&logo=amazondynamodb&logoColor=white)
![AWS SAM](https://img.shields.io/badge/AWS_SAM-FF9900?style=flat&logo=amazonaws&logoColor=white)
![GitHub Actions](https://img.shields.io/badge/GitHub_Actions-2088FF?style=flat&logo=githubactions&logoColor=white)
![License](https://img.shields.io/badge/license-MIT-blue?style=flat)

A fully serverless REST API that replaces the manual, error-prone workflow of collecting event registrations via Microsoft Forms and tracking them in Excel spreadsheets. Built on AWS, it provides a scalable, cost-efficient backend with a lightweight S3-hosted frontend — handling registration, lookup, and cancellation in real time with zero server management.

---

## Architecture

```mermaid
flowchart TB

%% =========================
%% STYLES
%% =========================

classDef brand fill:#0F172A,color:#FFF,stroke:#38BDF8,stroke-width:4px
classDef user fill:#1E293B,color:#FFF,stroke:#60A5FA,stroke-width:2px
classDef edge fill:#F59E0B,color:#FFF,stroke:#FBBF24,stroke-width:2px
classDef app fill:#E67E22,color:#FFF,stroke:#F8C471,stroke-width:2px
classDef compute fill:#D81B60,color:#FFF,stroke:#FF80AB,stroke-width:2px
classDef data fill:#3F51B5,color:#FFF,stroke:#A5B4FC,stroke-width:2px
classDef security fill:#B71C1C,color:#FFF,stroke:#FCA5A5,stroke-width:2px
classDef monitor fill:#166534,color:#FFF,stroke:#4ADE80,stroke-width:2px
classDef cicd fill:#6D28D9,color:#FFF,stroke:#C4B5FD,stroke-width:2px

%% =========================
%% PLATFORM
%% =========================

TIXORA["🎟️ TIXORA<br/>Event Registration & Digital Ticketing Platform<br/><br/>Production-Ready Serverless AWS Architecture"]:::brand

%% =========================
%% USER LAYER
%% =========================

subgraph USERS["👥 Users"]
    ATTENDEE["Attendees<br/>Event Participants"]:::user
    ADMIN["Event Organizers<br/>Administrators"]:::user
end

%% =========================
%% EDGE & DELIVERY
%% =========================

subgraph EDGE["🌍 Edge & Content Delivery"]
    DNS["Route 53<br/>Custom Domain"]:::edge
    CF["CloudFront CDN<br/>HTTPS + Caching"]:::edge
    WAF["AWS WAF<br/>Threat Protection"]:::security
end

%% =========================
%% FRONTEND
%% =========================

subgraph FRONTEND["✨ Frontend"]
    S3["Amazon S3<br/>React SPA Hosting"]:::app
end

%% =========================
%% API
%% =========================

subgraph API["🚪 API Layer"]
    APIGW["Amazon API Gateway<br/>REST APIs"]:::app
end

%% =========================
%% BUSINESS SERVICES
%% =========================

subgraph SERVICES["⚡ Serverless Services"]

    EVENT["Event Service<br/>Create & Manage Events"]:::compute

    REG["Registration Service<br/>Ticket Registration"]:::compute

    TICKET["Ticket Service<br/>QR Ticket Generation"]:::compute

    REPORT["Reporting Service<br/>Analytics & Insights"]:::compute

end

%% =========================
%% DATA LAYER
%% =========================

subgraph DATA["🗄 Data Layer"]

    EVENTS["Events Table<br/>DynamoDB"]:::data

    REGS["Registrations Table<br/>DynamoDB<br/>Email GSI"]:::data

    TICKETS["Tickets Table<br/>DynamoDB"]:::data

end

%% =========================
%% NOTIFICATIONS
%% =========================

subgraph NOTIFY["📧 Notifications"]
    SNS["Amazon SNS"]:::app
    SES["Amazon SES<br/>Email Delivery"]:::app
end

%% =========================
%% SECURITY
%% =========================

subgraph SECURITY["🔐 Security"]

    IAM["IAM Roles & Policies"]:::security

    SECRETS["AWS Secrets Manager"]:::security

end

%% =========================
%% OBSERVABILITY
%% =========================

subgraph OBS["📊 Monitoring"]

    CW["CloudWatch<br/>Logs & Metrics"]:::monitor

    XRAY["AWS X-Ray<br/>Tracing"]:::monitor

    ALARMS["CloudWatch Alarms"]:::monitor

end

%% =========================
%% DEVOPS
%% =========================

subgraph DEVOPS["🚀 DevOps Pipeline"]

    GH["GitHub"]:::cicd

    ACTIONS["GitHub Actions"]:::cicd

    SAM["AWS SAM / CloudFormation"]:::cicd

end

%% =========================
%% FLOW
%% =========================

TIXORA --> ATTENDEE
TIXORA --> ADMIN

ATTENDEE --> DNS
ADMIN --> DNS

DNS --> CF
CF --> WAF
WAF --> S3
WAF --> APIGW

APIGW --> EVENT
APIGW --> REG
APIGW --> TICKET
APIGW --> REPORT

EVENT --> EVENTS
REG --> REGS
TICKET --> TICKETS

REG --> SNS
SNS --> SES

EVENT --> CW
REG --> CW
TICKET --> CW
REPORT --> CW

CW --> ALARMS
EVENT --> XRAY
REG --> XRAY

IAM -.-> EVENT
IAM -.-> REG
IAM -.-> TICKET
IAM -.-> REPORT

SECRETS -.-> EVENT
SECRETS -.-> REG

GH --> ACTIONS
ACTIONS --> SAM

SAM --> S3
SAM --> APIGW
SAM --> EVENT
SAM --> REG
SAM --> TICKET
SAM --> REPORT
SAM --> EVENTS
SAM --> REGS
SAM --> TICKETS



```





    


---

<p align="center">
  <img src="./assets/architecture-animated.svg" alt="Animated Architecture Diagram" width="100%"/>
</p>

---

## Tech Stack

| Layer | Technology |
|---|---|
| Runtime | Node.js 24.x |
| Compute | AWS Lambda |
| API | Amazon API Gateway |
| Database | Amazon DynamoDB (PAY_PER_REQUEST) |
| IaC / Deploy | AWS SAM (CloudFormation) |
| Frontend Hosting | Amazon S3 Static Website |
| Logging & Monitoring | Amazon CloudWatch |
| CI/CD | GitHub Actions |
| Cost Control | AWS Budgets alert |

---

## API Endpoints

| Method | Path | Description |
|---|---|---|
| `POST` | `/register` | Register an attendee for an event |
| `GET` | `/events` | List all available events |
| `GET` | `/registrations/{email}` | Get all registrations for an email |
| `DELETE` | `/registration/{id}` | Cancel a registration by ID |

**Base URL:** `https://iuhpgheeee.execute-api.us-east-1.amazonaws.com/Prod`

### Example Request — Register

```bash
curl -X POST https://iuhpgheeee.execute-api.us-east-1.amazonaws.com/Prod/register \
  -H "Content-Type: application/json" \
  -d '{"eventId": "E001", "eventName": "AWS re:Invent", "email": "user@example.com"}'
```

---

## Setup & Deployment

### Prerequisites

- [AWS CLI](https://docs.aws.amazon.com/cli/latest/userguide/install-cliv2.html) configured with valid credentials
- [AWS SAM CLI](https://docs.aws.amazon.com/serverless-application-model/latest/developerguide/serverless-sam-cli-install.html)
- [Node.js 20+](https://nodejs.org/)
- [Docker](https://www.docker.com/) (for local testing only)

### CI/CD — Automatic Deployment via GitHub Actions

Every push to the `main` branch automatically builds and deploys the application via `.github/workflows/deploy.yml`. No manual steps needed after the initial setup.

**Required GitHub Secrets** (Settings → Secrets and variables → Actions):

| Secret | Description |
|---|---|
| `AWS_ACCESS_KEY_ID` | IAM user access key with SAM deploy permissions |
| `AWS_SECRET_ACCESS_KEY` | Corresponding IAM secret key |
| `AWS_ACCOUNT_ID` | 12-digit AWS account ID for S3 frontend sync |

The pipeline runs these steps on every push:
1. Install dependencies
2. Run tests (skipped gracefully if none exist)
3. `sam build`
4. `sam deploy` (non-interactive, reads config from `samconfig.toml`)
5. `aws s3 sync` frontend to S3

### Manual Deploy to AWS

```bash
sam build
sam deploy --guided
```

Follow the prompts to set your stack name, region, and confirm IAM role creation. Subsequent deploys only need:

```bash
sam deploy
```

### Test Locally

```bash
# Start local DynamoDB
docker run --rm -p 8000:8000 amazon/dynamodb-local

# Create tables locally
aws dynamodb create-table --table-name EventsTable \
  --attribute-definitions AttributeName=eventId,AttributeType=S \
  --key-schema AttributeName=eventId,KeyType=HASH \
  --billing-mode PAY_PER_REQUEST \
  --endpoint-url http://127.0.0.1:8000

aws dynamodb create-table --table-name RegistrationsTable \
  --attribute-definitions AttributeName=registrationId,AttributeType=S AttributeName=email,AttributeType=S \
  --key-schema AttributeName=registrationId,KeyType=HASH \
  --billing-mode PAY_PER_REQUEST \
  --global-secondary-indexes '[{"IndexName":"email-index","KeySchema":[{"AttributeName":"email","KeyType":"HASH"}],"Projection":{"ProjectionType":"ALL"}}]' \
  --endpoint-url http://127.0.0.1:8000

# Start the local API
sam local start-api --env-vars env.json --host 0.0.0.0
```

---

## Frontend

The frontend is a plain HTML/JS single-page app (Tixora) that calls the live API directly from the browser.

**Live:** [event-registration-frontend-402275401176.s3-website-us-east-1.amazonaws.com](http://event-registration-frontend-402275401176.s3-website-us-east-1.amazonaws.com)

**Run locally:** Open `frontend/index.html` directly in your browser. Make sure the API base URL in the JS matches your deployed API Gateway URL.

**Deploy to S3:**
```bash
aws s3 sync frontend/ s3://event-registration-frontend-<your-account-id>/
```

---

## Design Decisions

- **GSI on `email` in RegistrationsTable** — Registrations are keyed by `registrationId` for uniqueness, but users look up by email. A GSI avoids a full table scan and keeps queries O(1) at scale.
- **PAY_PER_REQUEST billing** — A capstone/event-driven workload has unpredictable, bursty traffic. On-demand pricing eliminates over-provisioning costs and requires zero capacity planning.
- **Least-privilege IAM per function** — Each Lambda has only the permissions it needs (`DynamoDBReadPolicy`, `DynamoDBWritePolicy`, or `DynamoDBCrudPolicy`). A compromised function cannot affect resources it has no business touching.
- **PITR + TTL on both tables** — Point-in-time recovery guards against accidental data loss; TTL enables automatic cleanup of stale records without application-level logic.
- **CORS at the API Gateway level** — Configured globally via SAM's `Globals.Api.Cors` so all endpoints share the same CORS policy without duplicating headers in every Lambda response.
- **S3 static website hosting for the frontend** — Decouples the frontend from the backend entirely. The HTML/JS app is served directly from S3 with no web server needed, keeping costs near zero.
- **CloudWatch error rate alarms** — One alarm per Lambda function triggers if errors exceed 5% of invocations over a 5-minute window, using metric math (`Errors / Invocations * 100`). `TreatMissingData: notBreaching` prevents false alarms during idle periods.

---

## Project Management

![Jira](https://img.shields.io/badge/Jira-0052CC?style=flat&logo=jira&logoColor=white)

This project was planned and tracked using **Jira** before a single line of code was written. Rather than diving straight into building, the work was broken down into epics, user stories, and tasks — each mapped to a real deliverable.

**[View the Jira Board →](https://oforiwaa0241.atlassian.net/jira/software/projects/FFC/boards/34)**

The board covers the full project lifecycle:

- **Planning** — Defined the problem, identified the AWS services needed, and mapped out the data model (tables, keys, GSI) before touching the template
- **Backend** — Individual tasks for each Lambda function, DynamoDB table setup, IAM policies, and API Gateway configuration
- **Security & Reliability** — Separate tasks for PITR, TTL, least-privilege IAM, input validation, and CloudWatch alarms — treated as first-class requirements, not afterthoughts
- **Frontend** — S3 bucket setup, CORS configuration, and static website deployment
- **CI/CD** — GitHub Actions pipeline task tracked independently so deployment automation was a planned deliverable, not a last-minute addition
- **Documentation** — README and architecture diagram tracked as a task, not skipped

Each Jira issue is linked to its corresponding GitHub commit using the `FFC-` issue key, so you can trace every code change back to a planned requirement directly from the Jira board.

---

## Live Demo

- **Frontend:** [event-registration-frontend-402275401176.s3-website-us-east-1.amazonaws.com](http://event-registration-frontend-402275401176.s3-website-us-east-1.amazonaws.com)
- **API Base URL:** `https://iuhpgheeee.execute-api.us-east-1.amazonaws.com/Prod/`

---

## Lessons Learned

Debugging CORS preflight failures taught me that `Access-Control-Allow-Origin` headers must be present on both the Lambda response *and* the API Gateway level — fixing one without the other still breaks the browser request. I also hit an IAM permissions gap where the delete function was silently failing on the existence check because it only had write permissions; switching to `DynamoDBCrudPolicy` resolved it and reinforced why testing each function's full execution path matters, not just the happy path.

---

## Author

Built by **Freda Ofori** as a capstone project for the [Azubi Africa / getINNOtized](https://www.azubiafrica.org/) Cloud Computing program.
