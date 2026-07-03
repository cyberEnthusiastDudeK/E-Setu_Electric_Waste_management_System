# e-Setu Enterprise e-Waste Exchange & Tracking Platform Architecture Specification

## 1. System Architecture Overview
e-Setu is built on a distributed Microservices Architecture adhering to Domain-Driven Design (DDD), Clean Architecture principles, CQRS (Command Query Responsibility Segregation), and Event-Driven Architecture.

```
+-----------------------------------------------------------------------------------+
|                            Clients & Edge Layer                                  |
|  +-----------------------+   +-----------------------+   +---------------------+  |
|  | React 18 Web Portal   |   | .NET MAUI Mobile App  |   | Enterprise APIs /   |  |
|  | (Consumer, Corporate, |   | (Collector &          |   | Third-Party Webhooks|  |
|  | Recycler, Admin)      |   | Generator Field App)  |   |                     |  |
|  +-----------+-----------+   +-----------+-----------+   +----------+----------+  |
+--------------|---------------------------|--------------------------|-------------+
               |                           |                          |
               v                           v                          v
+-----------------------------------------------------------------------------------+
|                        Azure API Gateway / Reverse Proxy                          |
|  (OAuth2 / OIDC JWT Validation, Rate Limiting, CORS, Key Vault Integration)       |
+-----------------------------------------------------------------------------------+
                                           |
    +------------------+-------------------+------------------+------------------+
    |                  |                   |                  |                  |
    v                  v                   v                  v                  v
+---------+       +---------+         +---------+        +---------+        +---------+
| Identity|       | Listing |         | Matching|        |Logistics|        |Tracking |
| Service |       | Service |         | Engine  |        | Service |        | Service |
+----+----+       +----+----+         +----+----+        +----+----+        +----+----+
     |                 |                   |                  |                  |
     +-----------------+---------+---------+------------------+------------------+
                                 |
                                 v
                     +-----------------------+
                     | Azure Service Bus     | (Async Domain Events / Integration)
                     +-----------+-----------+
                                 |
    +------------------+---------+---------+------------------+
    |                  |                   |                  |
    v                  v                   v                  v
+---------+       +---------+         +---------+        +---------+
|Compliance|      | Payment |         |Notification     | Analytics|
| Service |       | Service |         | Service |        | Audit   |
+---------+       +---------+         +---------+        +---------+
```

---

## 2. Microservices Breakdown & Domain Boundaries

| Service | Primary Domain Responsibility | Key Technologies / Interfaces |
| :--- | :--- | :--- |
| **Identity Service** | AuthN/AuthZ, RBAC/ABAC, JWT + Refresh tokens, MFA/OTP, KYC & Verification (Generator, Corporate, Collector, Recycler, Refurbisher, Admin). | ASP.NET Core 8, EF Core, Azure AD B2C, Key Vault, Argon2id. |
| **Listing Service** | e-Waste item cataloging, categorization, hazardous classification, quantity, photo upload, condition rating. | ASP.NET Core 8, EF Core, Azure Blob Storage. |
| **Matching Engine** | Geospatial pickup matching, automated collector assignment, distance metrics, weight & capacity calculation. | ASP.NET Core 8, PostGIS / PostgreSQL, NetTopologySuite. |
| **Logistics Service** | Route optimization, scheduling, pickup dispatching, vehicle assignment. | ASP.NET Core 8, Redis Caching, MediatR. |
| **Tracking Service** | Real-time GPS tracking, SignalR live websockets, Chain of Custody immutable hash log, QR generation & scan verification. | ASP.NET Core 8, SignalR, Azure SQL, System.Security.Cryptography. |
| **Compliance Service**| EPR (Extended Producer Responsibility) report generation, Green Certificates, Digital Signatures, Audit Compliance. | ASP.NET Core 8, QuestPDF / Digital Cert Signatures. |
| **Payment Service** | Escrow, payout calculation, invoicing, transaction logs, incentive points. | ASP.NET Core 8, Stripe/Razorpay SDKs, Azure SQL. |
| **Notification Service**| Multi-channel notifications: SMS, WhatsApp (Twilio/Meta API), Web Push, Email. | ASP.NET Core 8, Azure Service Bus consumer, SignalR. |
| **Analytics Service** | Aggregated dashboards for Corporate, Recycler, Collector, Consumer, and Admin. | ASP.NET Core 8, Redis, PostgreSQL aggregate views. |
| **Audit Service** | System-wide immutable security audit logging, transition logs, access logs. | ASP.NET Core 8, Serilog, Elasticsearch / OpenTelemetry. |

---

## 3. Pickup State Machine Specification

The e-Waste Pickup lifecycle is enforced by a strict, validated State Machine:

```
[Requested] ----(Schedule Pickup)----> [Scheduled]
     |                                    |
     +----------(Cancel)------------------+-----------> [Cancelled]
                                          |
                                    (Collector EnRoute)
                                          |
                                          v
                                     [EnRoute]
                                          |
                                   (Collect & Scan QR)
                                          |
                                          v
                                    [Collected]
                                          |
                                    (Transport to Facility)
                                          |
                                          v
                                    [InTransit]
                                          |
                                   (Facility Sorting)
                                          |
                                          v
                                     [Sorted]
                                          |
                                  (Recycle / Refurbish)
                                          |
                                          v
                                    [Processed]
                                          |
                                   (Issue EPR Cert)
                                          |
                                          v
                                   [Certified]
                                          |
                                          v
                                     [Closed]

* At any stage prior to Closed, a dispute can transition the state to [Disputed].
```

---

## 4. Chain of Custody Cryptographic Hash Chaining

For each stage transition $i$ in the chain:
$$H_i = \text{SHA256}(H_{i-1} \parallel \text{PickupId} \parallel \text{State} \parallel \text{TimestampIso8601} \parallel \text{ActorId} \parallel \text{GpsCoordinates} \parallel \text{PhotoHash})$$
Where:
- $H_0 = \text{SHA256}(\text{PickupId} \parallel \text{GeneratorId} \parallel \text{InitialTimestamp} \parallel \text{ItemCatalogHash})$
- $H_i$ is saved in `ChainOfCustodyEvents.CurrentHash` with `PreviousHash = H_{i-1}`.

---

## 5. Directory Architecture Plan

```
f:\e-Setu
├── src/
│   ├── Backend/
│   │   ├── Shared/
│   │   │   └── eSetu.BuildingBlocks/         # Cross-cutting concerns, domain base classes, MediatR pipeline behaviors, Security, SignalR
│   │   ├── Services/
│   │   │   ├── Identity/                     # Identity Microservice (DDD Clean Arch)
│   │   │   ├── Listing/                      # Listing Microservice
│   │   │   ├── Matching/                     # Matching Microservice (Geo/PostGIS)
│   │   │   ├── Logistics/                    # Logistics & Route Optimization Microservice
│   │   │   ├── Tracking/                     # Tracking & Chain of Custody Microservice
│   │   │   ├── Compliance/                   # Compliance & EPR Certificate Microservice
│   │   │   ├── Payment/                      # Invoicing & Payout Microservice
│   │   │   ├── Notification/                 # SMS / Push / WhatsApp Microservice
│   │   │   ├── Analytics/                    # BI & Multi-Role Analytics Microservice
│   │   │   └── Audit/                        # System Security & Activity Audit Service
│   │   └── Docker/                           # Multi-container orchestrations
│   ├── Frontend/                             # React 18 + TS + Vite + MUI Web Portal
│   └── Mobile/                               # .NET MAUI Cross-platform Mobile App
├── k8s/                                      # Kubernetes Helm Charts & AKS Deployment Manifests
└── README.md
```
