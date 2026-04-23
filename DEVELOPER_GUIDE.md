# 🚀 Developer Navigation Guide

Welcome to the Resort Booking Application! This guide is designed to help you navigate the codebase efficiently and understand the interaction between the Frontend and Backend.

---

## 1. PROJECT SITEMAP

### 🖥️ Frontend (`resortsui1`)
```text
resortsui1/
├── src/
│   ├── app/                # Next.js App Router (Pages & API Routes)
│   │   ├── admin/          # Admin Dashboard pages
│   │   ├── api/            # Local API handlers & Next-Auth
│   │   ├── login/          # Login page
│   │   ├── owner/          # Owner Dashboard pages
│   │   ├── resorts/        # Resort listing & details
│   │   └── layout.tsx      # Root design layout
│   ├── components/         # Reusable UI components (Navbar, Footer, etc.)
│   ├── context/            # React Context (Booking, Wishlist)
│   ├── lib/                # API client (Axios instances) & Utilities
│   └── types/              # TypeScript definitions
├── public/                 # Static assets (images, icons)
├── .env.local              # Local environment configs
├── next.config.ts          # Next.js configuration
└── package.json            # Frontend dependencies
```

### ⚙️ Backend (`resortapi1`)
```text
resortapi1/
├── src/
│   ├── config/             # DB & Swagger configurations
│   ├── controllers/        # Request handling logic
│   ├── middleware/          # Auth, RBAC & Validation
│   ├── models/              # Mongoose schemas (User, Resort, Booking)
│   ├── routes/              # API endpoint definitions
│   ├── services/            # External services (Cloudflare R2)
│   └── utils/               # Helper functions
├── server.js                # Main entry point
├── .env                     # Backend environment configs
├── Dockerfile               # Containerization
└── package.json             # Backend dependencies
```

---

## 2. ROUTE MAPPING

### 🌐 Frontend Routes (Next.js)
| URL Path | File Responsible | Description |
| :--- | :--- | :--- |
| `/` | `src/app/page.tsx` | Home Page with Hero search |
| `/login` | `src/app/login/page.tsx` | User Login |
| `/resorts` | `src/app/resorts/page.tsx` | Listing all resorts |
| `/resorts/[id]` | `src/app/resorts/[id]/page.tsx` | Resort Details |
| `/admin/*` | `src/app/admin/` | Superadmin panels |
| `/owner/*` | `src/app/owner/` | Resort Owner dashboard |
| `/manager/*` | `src/app/manager/` | Resort Manager dashboard |

### 🔌 Backend API Routes
| Endpoint | Controller Function | Description |
| :--- | :--- | :--- |
| `POST /api/auth/login` | `authController.login` | Handle authentication |
| `GET /api/resorts` | `resortController.getAllResorts` | Fetch resort listings |
| `POST /api/resorts` | `resortController.createResort` | Add a new resort |
| `GET /api/bookings` | `bookingController.getBookings` | List user bookings |
| `GET /api/admin/stats` | `dashboardController.getStats` | Stats for Superadmin |

---

## 3. FEATURE → FILE MAPPING

For common actions, edit these files:

- **Change UI Text**: 
  - Look in `src/app/page.tsx` for Homepage.
  - Look in `src/components/` for specific UI parts (e.g., `Footer.tsx`, `Navbar.tsx`).
- **Change API Logic**: 
  - Go to `resortapi1/src/controllers/`. Logic for resorts is in `resortController.js`.
- **Change Database Query**: 
  - Most queries are using Mongoose in `resortapi1/src/controllers/` or `resortapi1/src/models/`.
- **Add New Page**: 
  - Create a new folder in `resortsui1/src/app/` with a `page.tsx` file.
- **Modify Authentication**: 
  - **Frontend**: `src/app/api/auth/[...nextauth]/route.ts` and `src/lib/auth.ts`.
  - **Backend**: `src/routes/authRoutes.js` and `src/controllers/authController.js`.
- **Modify Form Submission**: 
  - Check `src/components/LoginForm.tsx` or `src/components/RegisterForm.tsx`.

---

## 4. DATA FLOW EXPLANATION

1.  **User Action**: User clicks "Book Now" in the UI.
2.  **Frontend**: `BookingWidget.tsx` triggers an API call via `src/lib/api.ts`.
3.  **Backend Request**: Request hits `server.js` → `bookingRoutes.js` → `authMiddleware.js` (to verify user).
4.  **Backend Logic**: `bookingController.js` processes the request and saves to MongoDB using `Booking.js` model.
5.  **Database**: MongoDB storage.
6.  **Response**: Backend sends JSON response → Frontend updates state → User sees "Booking Successful".

---

## 5. ENTRY POINTS

- **Frontend Entry**: `src/app/layout.tsx` defines the root HTML structure and providers. `src/app/page.tsx` is the first rendered page.
- **Backend Entry**: `server.js` initializes Express, connects to MongoDB, and registers all routes.

---

## 6. CONFIG FILES

- **`.env` (Backend)**: Controls Database URI, Port, JWT Secrets, and Cloudflare R2 credentials.
- **`.env.local` (Frontend)**: Controls the `NEXT_PUBLIC_API_URL` (where it talks to the backend).
- **`next.config.ts` (Frontend)**: Standard Next.js config, includes remote image patterns for Unsplash/Cloudflare.
- **`package.json`**: Controls dependencies and start/dev/build scripts.

---

## 7. DEPENDENCY MAP

- **Frontend depends on**:
  - `next-auth`: For session management.
  - `@mui/material`: For UI components.
  - `axios`: For making API requests to the backend.
- **Backend depends on**:
  - `express`: Core framework.
  - `mongoose`: For MongoDB interaction.
  - `jsonwebtoken`: For security.
  - `cloudinary/r2-sdk`: For image storage.

---

## 8. EDITING GUIDE (STEP-BY-STEP)

- **To change homepage Hero text**:
  1. Open `resortsui1/src/app/page.tsx`.
  2. Find the `<HeroSearch />` or inline text and edit it.
- **To modify Superadmin Logic**:
  1. Open `resortapi1/src/controllers/superadmin.controller.js`.
  2. Modify the relevant function.
- **To add a new database field to Resorts**:
  1. Open `resortapi1/src/models/Resort.js`.
  2. Add the field to the schema.
  3. Update `resortController.js` to handle the new field in CRUD operations.

---

## 9. USER ROLES & PERMISSIONS

### Role Definitions
| Role | Description | Access Level |
|:-----|:------------|:-------------|
| `user` | Regular guest user | Can browse resorts, make bookings |
| `resort_owner` | Property owner | Owner's dashboard, manage their resorts |
| `resort_manager` | Property manager | Manager's dashboard, assigned resort access |
| `superadmin` | Platform administrator | Full admin dashboard access |
| `admin` | (Legacy) | Similar to superadmin |

### User Interface Schema
```typescript
// src/types/index.ts
interface User {
  id?: string;
  _id?: string;
  name: string;
  email: string;
  phone?: string;
  role: 'user' | 'resort_owner' | 'resort_manager' | 'admin' | 'superadmin';
  isActive?: boolean;
  wantsToBeOwner?: boolean;  // Tracks users who clicked "Add your property"
  businessName?: string;
  createdAt?: string;
  updatedAt?: string;
  createdBy?: string;
  permissions?: string[];
}
```

---

## 10. ADMIN DASHBOARD (`/admin`)

### Overview
The admin dashboard is located at `src/app/admin/page.tsx` and provides comprehensive management capabilities for superadmins.

### Sidebar Navigation (`src/components/AdminSidebar.tsx`)
```typescript
const menuItems = [
  { group: 'CORE', items: [
    { id: 'overview', label: 'Dashboard', icon: <GridView /> },
    { id: 'resorts', label: 'Resorts', icon: <Hotel /> },
    { id: 'bookings', label: 'Bookings', icon: <BookOnline /> },
    { id: 'users', label: 'Users', icon: <People /> },
    { id: 'owners', label: 'Owners', icon: <People /> },
    { id: 'superadmins', label: 'Super Admins', icon: <People /> },
  ]},
  { group: 'SYSTEM', items: [
    { id: 'audit', label: 'Audit Logs', icon: <History /> },
    { id: 'messages', label: 'Messages', icon: <ChatBubble /> },
    { id: 'reviews', label: 'Reviews', icon: <Star /> },
    { id: 'settings', label: 'Settings', icon: <SettingsIcon /> },
  ]}
];
```

### Dashboard Tabs

#### 10.1 Users Tab
**Purpose**: Manage regular user accounts (guests who browse and book)

**Shows**: Only users with `role === 'user'`

**Actions Available**:
| Action | Button | Description |
|:-------|:-------|:------------|
| Edit Details | "Edit Details" (black) | Opens modal to edit name, email, phone |

**Code Location**: `src/app/admin/page.tsx` - lines 512-528

```typescript
// Filter: Only show users
data.users.filter(u => u.role === 'user')

// Actions: Edit only (no activate/deactivate)
<button onClick={() => {
  setSelectedUser(u);
  setUserForm({ name: u.name || '', email: u.email || '', phone: u.phone || '', businessName: u.businessName || '' });
  setShowUserModal(true);
}} className="px-4 py-2 bg-[#111827] text-white rounded-xl text-xs font-bold hover:bg-gray-800">
  Edit Details
</button>
```

#### 10.2 Owners Tab
**Purpose**: Manage resort property owners

**Shows**: 
- Users with `role === 'resort_owner'`
- Users with `role === 'user'` AND `wantsToBeOwner === true` (pending approval)

**Actions Available**:
| Action | Button | Condition | Description |
|:-------|:-------|:----------|:------------|
| Approve Owner | "Approve Owner" (green) | `role === 'user'` AND `wantsToBeOwner === true` | Promotes user to resort_owner |
| Edit | "Edit" (black) | All owners | Opens edit modal |
| Delete | "Delete" (red) | All owners | Deletes the owner |
| Dashboard | "Dashboard" (blue) | `resort_owner` or `resort_manager` | Opens owner dashboard in new tab |

**Pending Approval Badge**:
Users waiting for approval show a badge:
```typescript
{u.wantsToBeOwner && u.role === 'user' && (
  <span className="ml-2 px-2 py-0.5 bg-orange-100 text-orange-700 text-[10px] font-bold rounded-full">
    Pending Approval
  </span>
)}
```

**Approve Owner Flow**:
```typescript
// When "Approve Owner" is clicked:
await userAPI.update(userId, { role: 'resort_owner', wantsToBeOwner: false });
// Updates local state to reflect change
```

**Code Location**: `src/app/admin/page.tsx` - lines 530-630

#### 10.3 Super Admins Tab
**Purpose**: Manage other superadmin accounts

**Shows**: Only users with `role === 'superadmin'`

**Actions Available**:
| Action | Button | Description |
|:-------|:-------|:------------|
| Edit Details | "Edit Details" (black) | Opens modal to edit admin details |

**Code Location**: `src/app/admin/page.tsx` - lines 632-652

#### 10.4 Resorts Tab
**Purpose**: Manage all resort properties on the platform

**Actions Available**:
| Action | Button | Icon | Description |
|:-------|:-------|:-----|:------------|
| Add Resort | "Add Resort" (top right) | + | Opens create modal |
| Approve | "Approve" | ✓ | Approves pending resort (green) |
| Reject | "Reject" | ✗ | Rejects pending resort (red) |
| Edit | "Edit" | ✏️ | Opens edit modal |
| Delete | "Delete" | 🗑️ | Deletes the resort |

**Add Resort Modal** (`showResortModal`):
```typescript
// Form fields:
- name: string
- description: string
- location: string
- pricePerNight: number
- maxGuests: number
- rooms: number

// Creates via:
resortAPI.create(payload)

// Updates via:
resortAPI.update(resortId, payload)
```

**Code Location**: `src/app/admin/page.tsx` - lines 456-510 (table rows), 947-996 (modal)

#### 10.5 Bookings Tab
**Purpose**: View and manage all bookings across the platform

**Shows**: All bookings with search by ID, guest name, or resort name

**Actions Available**:
| Action | Button | Description |
|:-------|:-------|:------------|
| View Details | "View Details" | Opens booking details modal |

**Code Location**: `src/app/admin/page.tsx` - lines 491-509

#### 10.6 Overview Tab
**Purpose**: Dashboard statistics and quick access cards

**Shows**:
- Platform Revenue card
- Total Resorts card (clickable → Resorts tab)
- Total Bookings card (clickable → Bookings tab)
- Users/Owners summary cards

#### 10.7 Audit Logs Tab
**Purpose**: Security and compliance tracking

**Shows**: System-wide activity logs

**Log Details Modal**: Shows timestamp, action, resource, user, IP address, and full details

#### 10.8 Messages Tab
**Purpose**: Platform-wide messaging/communication

**Shows**: Messages between users and admins

#### 10.9 Reviews Tab
**Purpose**: Manage resort reviews and ratings

**Actions Available**:
| Action | Button | Icon | Description |
|:-------|:-------|:-----|:------------|
| Delete | "Delete" | 🗑️ | Removes the review |

#### 10.10 Analytics Tab
**Purpose**: Platform traffic and usage analytics

**Shows**:
- Total Page Views
- Unique Visitors
- Average Views/Day
- Top Referrers
- Daily Traffic chart
- Top Pages list
- Recent Page Views with performance metrics

---

## 11. USER REGISTRATION FLOW

### Standard User Registration (`/register`)
```typescript
// Registration payload:
{
  name: string,
  email: string,
  password: string,
  confirmPassword: string,
  phone: string,
  wantsToBeOwner: false  // Default
}
```

### Owner Registration (`/owner` → Register Form)
When a user clicks "Add your property" in the navbar, they are directed to `/owner` page for owner registration.

```typescript
// src/app/owner/page.tsx
<RegisterForm 
  wantsToBeOwner={true}  // Special flag for owner registration
  // ... other props
/>
```

The `wantsToBeOwner` flag is passed to the registration API:

```typescript
// src/components/RegisterForm.tsx
const res = await authAPI.register({ 
  name, 
  email, 
  password, 
  confirmPassword, 
  phone, 
  wantsToBeOwner  // This flag marks the user for owner approval
});
```

### Backend Expectations
The backend should handle the `wantsToBeOwner` field:
```javascript
// Expected backend behavior:
// 1. Create user with role: 'user'
// 2. Set wantsToBeOwner: true
// 3. User appears in Admin → Owners tab as "Pending Approval"
```

---

## 12. API ENDPOINTS FOR ADMIN OPERATIONS

### User APIs (`src/lib/api.ts`)
```typescript
export const userAPI = {
  getAll: () => api.get('/users'),                    // List all users
  create: (data: any) => api.post('/users', data),   // Create new user/owner
  getById: (id: string) => api.get(`/users/${id}`), // Get single user
  update: (id: string, data: any) => api.put(`/users/${id}`, data),  // Update user
  toggleStatus: (id: string, isActive: boolean) => api.put(`/users/${id}`, { isActive }), // Toggle active
  delete: (id: string) => api.delete(`/users/${id}`),  // Delete user
};
```

### Resort APIs (`src/lib/api.ts`)
```typescript
export const resortAPI = {
  getAll: (params?: Record<string, any>) => api.get('/resorts', { params }),
  getById: (id: string) => api.get(`/resorts/${id}`),
  create: (data: any) => api.post('/resorts', data),   // Admin creates resort
  update: (id: string, data: any) => api.put(`/resorts/${id}`, data),
  delete: (id: string) => api.delete(`/resorts/${id}`),
  verify: (id: string, status: 'approved' | 'rejected') => api.patch(`/resorts/${id}/verify`, { status }),
  // ... other methods
};
```

### Dashboard APIs (`src/lib/api.ts`)
```typescript
export const dashboardAPI = {
  getSuperAdminStats: () => api.get('/dashboard/super-admin'),
  getAuditLogs: (params?: Record<string, any>) => api.get('/superadmin/logs', { params }),
  getMessages: (params?: Record<string, any>) => api.get('/superadmin/messages', { params }),
  getDetailedBooking: (id: string) => api.get(`/bookings/${id}`),
};
```

---

## 13. ADMIN DASHBOARD STATE MANAGEMENT

### Main State Variables (`src/app/admin/page.tsx`)
```typescript
const [tab, setTab] = useState<'overview' | 'resorts' | 'bookings' | 'users' | 
  'audit' | 'reviews' | 'messages' | 'owners' | 'settings' | 'analytics' | 'superadmins'>('overview');

const [data, setData] = useState<{
  resorts: any[];
  bookings: any[];
  users: any[];
  stats: any;
  auditLogs: any[];
  reviews: any[];
  messages: any[];
}>({...});

// Modal states
const [showResortModal, setShowResortModal] = useState(false);
const [showOwnerModal, setShowOwnerModal] = useState(false);
const [showUserModal, setShowUserModal] = useState(false);

// Form states
const [resortForm, setResortForm] = useState({...});
const [ownerForm, setOwnerForm] = useState({...});
const [userForm, setUserForm] = useState({...});
```

### Modal Modes
```typescript
// For create vs edit operations:
const [resortModalMode, setResortModalMode] = useState<'create' | 'edit'>('create');
const [ownerModalMode, setOwnerModalMode] = useState<'create' | 'edit'>('create');

// Selected items for editing:
const [selectedResort, setSelectedResort] = useState<any>(null);
const [selectedOwner, setSelectedOwner] = useState<any>(null);
const [selectedUser, setSelectedUser] = useState<any>(null);
```

---

## 14. KEY COMPONENTS

### AdminSidebar (`src/components/AdminSidebar.tsx`)
Navigation sidebar for the admin dashboard.

**Features**:
- Grouped menu items (CORE, SYSTEM)
- Active tab highlighting
- Icon support for each menu item
- Logout functionality
- Current admin profile display

### RegisterForm (`src/components/RegisterForm.tsx`)
Reusable registration form component.

**Props**:
```typescript
interface RegisterFormProps {
  title?: string;           // Form title
  subtitle?: string;        // Form subtitle
  onSuccess?: (data: any) => void;  // Success callback
  onSwitchToLogin?: () => void;     // Login switch callback
  wantsToBeOwner?: boolean;         // Owner registration flag
}
```

### UserMenu (`src/components/UserMenu.tsx`)
Dropdown menu for logged-in users.

**Features**:
- Conditional menu items based on user role
- "Add your property" link for guests
- Admin toolbar access for admins
- Owner dashboard access for owners

---

## 15. COMMON DEVELOPMENT TASKS

### Adding a New Admin Tab
1. **Add to state** in `src/app/admin/page.tsx`:
   ```typescript
   const [tab, setTab] = useState<'...' | 'newtab'>('overview');
   ```

2. **Add to sidebar** in `src/components/AdminSidebar.tsx`:
   ```typescript
   { id: 'newtab', label: 'New Tab', icon: <NewIcon /> }
   ```

3. **Add to valid tabs** in `src/app/admin/page.tsx`:
   ```typescript
   const validTabs = ['...', 'newtab'];
   ```

4. **Add to conditional rendering**:
   ```typescript
   {(tab === 'resorts' || tab === 'newtab' || ...) && (
     // Tab content
   )}
   ```

### Adding a New User Role
1. **Update TypeScript types** in `src/types/index.ts`:
   ```typescript
   role: 'user' | 'resort_owner' | 'resort_manager' | 'admin' | 'superadmin' | 'newrole';
   ```

2. **Update permissions** in `src/lib/permissions.ts`

3. **Update UI** to handle new role (badges, buttons, etc.)

### Modifying the Owner Approval Flow
The approval flow is in `src/app/admin/page.tsx` around lines 592-604:
```typescript
<button onClick={async () => {
  try {
    if (session?.accessToken) setAuthToken(session.accessToken);
    const userId = u.id || u._id;
    await userAPI.update(userId, { role: 'resort_owner', wantsToBeOwner: false });
    setData(prev => ({
      ...prev, 
      users: prev.users.map(user => 
        (user.id === userId || user._id === userId) 
          ? { ...user, role: 'resort_owner', wantsToBeOwner: false } 
          : user
      )
    }));
    alert('User approved as Resort Owner!');
  } catch (err) { alert('Failed to approve'); }
}} className="px-4 py-2 bg-green-600 text-white rounded-xl text-xs font-bold">
  Approve Owner
</button>
```

---

## 16. TESTING CHECKLIST

### Admin Dashboard
- [ ] Login as superadmin
- [ ] Navigate to Users tab - verify only `user` role shown
- [ ] Navigate to Owners tab - verify `resort_owner` and pending shown
- [ ] Navigate to Super Admins tab - verify only `superadmin` role shown
- [ ] Add a new owner via "Add Owner" button
- [ ] Edit an existing owner
- [ ] Delete an owner
- [ ] Approve a pending owner (user with `wantsToBeOwner: true`)
- [ ] Add a new resort via "Add Resort" button
- [ ] Edit an existing resort
- [ ] Delete a resort
- [ ] Approve/Reject pending resorts

### Owner Registration Flow
- [ ] Click "Add your property" in navbar (guest)
- [ ] Register as new owner
- [ ] Verify `wantsToBeOwner: true` is set in database
- [ ] Login as superadmin
- [ ] Find user in Owners tab with "Pending Approval" badge
- [ ] Click "Approve Owner"
- [ ] Verify user role changes to `resort_owner`

---

> [!TIP]
> **Pro Tip**: Use the `NEXT_PUBLIC_API_URL` to point your frontend to different environments (local vs production).
