# System UML Diagrams

## Table of Contents
1. [System Diagram](#system-diagram)
2. [Sequence Diagram](#sequence-diagram)
3. [Class Diagram](#class-diagram)
4. [Component Diagram](#component-diagram)

## System Diagram

```mermaid
graph TD
    A[Browser / Client] -->|HTTPS| B(Next.js Frontend)
    B -->|REST API + JWT| C{FastAPI Backend}
    B -->|Auth Login| D[Supabase Auth]
    C -->|SQLAlchemy| E[(PostgreSQL Database)]
    C -->|Verify JWT via JWKS| D
```

## Sequence Diagram

### User Login & Dashboard Load

```mermaid
sequenceDiagram
    participant User
    participant Frontend
    participant Supabase
    participant FastAPI
    participant DB

    User->>Frontend: Enters Credentials
    Frontend->>Supabase: signInWithPassword()
    Supabase-->>Frontend: Returns JWT Access Token
    Frontend->>FastAPI: GET /companies/me (Bearer Token)
    FastAPI->>Supabase: Fetch JWKS (Validate Token)
    FastAPI->>DB: Fetch Company Data
    DB-->>FastAPI: Raw Data (last_updated)
    FastAPI->>FastAPI: Lazy Evaluate Offline Revenue
    FastAPI->>DB: Update new cash & last_updated
    FastAPI-->>Frontend: Returns Updated Company JSON
    Frontend-->>User: Displays Dashboard
```

### Hire Employee Transaction

```mermaid
sequenceDiagram
    participant User
    participant Frontend
    participant FastAPI
    participant DB

    User->>Frontend: Clicks "Hire Intern"
    Frontend->>FastAPI: POST /companies/me/transaction {action: "hire_intern"}
    FastAPI->>DB: Fetch Company (Row-Level Lock)
    FastAPI->>FastAPI: Calculate lazy revenue
    FastAPI->>FastAPI: Verify Cost <= Cash
    FastAPI->>DB: Deduct Cash, Increment Interns
    FastAPI->>DB: Insert Transaction Log
    FastAPI->>DB: Commit Session
    FastAPI-->>Frontend: Return Transaction Success
    Frontend->>FastAPI: GET /companies/me
    FastAPI-->>Frontend: Returns new state
    Frontend-->>User: Updates UI
```

### Leaderboard Request

```mermaid
sequenceDiagram
    participant User
    participant Frontend
    participant FastAPI
    participant DB

    User->>Frontend: Clicks Leaderboard
    Frontend->>FastAPI: GET /leaderboard
    FastAPI->>DB: Query Top 50 Companies ORDER BY company_value DESC
    DB-->>FastAPI: List of Companies
    FastAPI-->>Frontend: Returns JSON Array
    Frontend-->>User: Renders Ranking Table
```

## Class Diagram

```mermaid
classDiagram
    class Company {
        +UUID id
        +UUID user_id
        +String company_name
        +Float cash
        +Int interns
        +Int juniors
        +Int seniors
        +Int upgrade_level
        +Float company_value
        +DateTime last_updated
    }
    
    class Transaction {
        +UUID id
        +UUID company_id
        +String action_type
        +Float amount
        +DateTime created_at
    }

    class CompanyCreate {
        <<Pydantic Schema>>
        +String company_name
    }

    class LeaderboardEntry {
        <<Pydantic Schema>>
        +Int rank
        +String company_name
        +Float company_value
        +Int upgrade_level
    }

    class Services {
        <<Backend Services>>
        +create_company()
        +get_company_by_user_id()
        +process_transaction()
        +update_offline_revenue()
        +get_leaderboard()
    }

    Company "1" *-- "many" Transaction : has
```

## Component Diagram

```mermaid
graph LR
    subgraph Frontend [Next.js Application]
        A1[Pages: login, dashboard, leaderboard]
        A2[Components: dashboard-ui, action-buttons]
        A3[Lib: api.ts, supabase.ts]
    end

    subgraph Backend [FastAPI Application]
        B1[Routers: companies, leaderboard]
        B2[Services: revenue engine, math]
        B3[Dependencies: auth_guard, db_session]
        B4[Database: SQLAlchemy ORM]
    end

    subgraph Infrastructure
        C1[Supabase Auth Server]
        C2[(PostgreSQL Cloud Database)]
    end

    A1 --> A2
    A1 --> A3
    A3 -->|HTTP/REST| B1
    A3 -->|Auth| C1
    B1 --> B3
    B1 --> B2
    B2 --> B4
    B3 --> C1
    B4 --> C2
```
