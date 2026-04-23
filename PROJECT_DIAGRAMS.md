# 🗺️ Project Architecture & Flowchart

This document provides a visual representation of how the Frontend and Backend interact, along with the "Critical Path" where code changes are most sensitive.

## 1. System Architecture Flow

This flowchart shows the lifecycle of a request from the User's browser to the Database.

```mermaid
graph TD
    %% User Tier
    User((User Browser)) -->|Interacts| UI[Next.js Components]
    
    %% Frontend Tier
    subgraph Frontend ["Frontend (resortsui1)"]
        UI -->|State Management| Context[Booking/Wishlist Context]
        Context -->|API Call| Axios[lib/api.ts Interceptors]
        
        subgraph Auth_FE ["Auth Layer"]
            NextAuth[NextAuth.js] -.->|Attaches JWT| Axios
            Axios -->|Token Expired| Refresh[Token Refresh Logic]
        end
    end

    %% Network
    Axios -->|HTTP Request| API_End[Express API Gateway]

    %% Backend Tier
    subgraph Backend ["Backend (resortapi1)"]
        API_End -->|Security| CorsHelmet[CORS & Helmet Config]
        CorsHelmet -->|Authentication| AuthMid[authMiddleware.js]
        AuthMid -->|Authorization| RBAC[rbacMiddleware.js]
        
        subgraph Logic_BE ["Business Logic"]
            RBAC --> Routes[API Routes]
            Routes --> Controllers[Controllers]
        end
        
        Controllers -->|Schema Validation| Models[Mongoose Models]
    end

    %% Data Tier
    Models -->|Query| MongoDB[(MongoDB Cluster)]
    Controllers -->|Upload| R2[Cloudflare R2 Storage]

    %% Styling
    style Axios fill:#f96,stroke:#333,stroke-width:2px
    style RBAC fill:#f96,stroke:#333,stroke-width:2px
    style CorsHelmet fill:#f96,stroke:#333,stroke-width:2px
    style NextAuth fill:#f96,stroke:#333,stroke-width:2px
```

---

## 2. The "Fragile Zones" (Risk Map)

| Area | File Path | Risk Level | Why is it risky? |
| :--- | :--- | :--- | :--- |
| **API Client** | `src/lib/api.ts` | 🔴 **Critical** | Centralizes all data fetching. A bug here breaks the entire UI. |
| **Auth RBAC** | `src/middleware/rbacMiddleware.js` | 🔴 **Critical** | Manages data ownership. Errors lead to massive security leaks. |
| **Security Headers**| `server.js` (CORS lines) | 🟠 **High** | Misconfiguration leads to universal "CORS Blocked" errors. |
| **NextAuth Route** | `src/app/api/auth/[...nextauth]/route.ts`| 🟠 **High** | The entry point for all frontend sessions. |
| **Password Logic** | `src/models/User.js` | 🟡 **Medium** | Controls hashing. Breaking this prevents any user from logging in. |

---

## 3. Data Interaction Guidelines

1.  **Always test RBAC**: If you add a new endpoint, wrap it in `allowRoles()` or `checkResortAccess()` in the route file.
2.  **Environment Consistency**: Ensure `NEXT_PUBLIC_API_URL` in the frontend `.env.local` matches the `PORT` in the backend `.env`.
3.  **Graceful Failures**: If the Backend is down, the Frontend `api.ts` interceptor will catch it—ensure UI components handle the `404` or `500` state using the existing `loading.tsx` or `error.tsx` patterns.

---

> [!TIP]
> Use this chart to trace the path of a new feature. If your feature touches a **Fragile Zone** (highlighted in orange/red), double-check your logic before deploying.
