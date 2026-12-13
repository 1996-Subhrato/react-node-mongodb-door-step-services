# Layouts and Partials Analysis

## Partials Inventory

### 1. header.ejs (Public User Header)
- **Used by**: landing, vehicle-form, policy-success, home, user-dashboard, user-profile, user-change-password, user-policy-details, user-claims, claim-form, renew-policy
- **Contains**: DOCTYPE, head (Tailwind CDN, Font Awesome, Tom Select, Razorpay, style.css), nav bar, flash messages
- **Dynamic Elements**: 
  - Conditional user dropdown (if `customer` exists in `res.locals`)
  - Login/Admin links (if no customer)
  - Flash success/error messages

### 2. footer.ejs (Public Footer)
- **Used by**: Same pages as header.ejs
- **Contains**: Closing main/container divs, footer with contact info, copyright, scripts (SweetAlert2, main.js, ajaxForms.js)
- **⚠ Note**: Footer closes `</div></main>` tags opened in header — tightly coupled HTML structure

### 3. admin-header.ejs (Admin Header)
- **Used by**: All admin/* pages except login
- **Contains**: DOCTYPE, head (Tailwind CDN, Font Awesome, Tom Select, style.css), admin top bar with logo + settings dropdown
- **Dynamic Elements**: Settings dropdown (toggle via inline JS IIFE), flash messages
- **Inline JS**: ~30 lines for dropdown toggle

### 4. admin-sidebar.ejs (Admin Sidebar)
- **Used by**: All admin/* pages except login
- **Contains**: Sidebar navigation with 6 links (Dashboard, Brands, Models, Variants, Policies, Claims)
- **Dynamic Elements**: `activeTab` variable highlights current page
- **Variables Required**: `user.email`, `activeTab`

### 5. user-sidebar.ejs (User Sidebar)
- **Used by**: user-dashboard, user-profile, user-claims
- **Contains**: Sidebar with 3 links (Dashboard, My Claims, Profile) + Logout button
- **Dynamic Elements**: `activeTab` highlights current page
- **Variables Required**: `activeTab`

---

## Layout Compositions

### Public Layout
```html
<%- include('partials/header') %>
  <!-- Page content -->
<%- include('partials/footer') %>
```

### Admin Layout
```html
<%- include('partials/admin-header') %>
  <div class="flex gap-8">
    <%- include('partials/admin-sidebar') %>
    <div class="flex-1">
      <!-- Page content -->
    </div>
  </div>
  <!-- toast container + scripts -->
<%- include('partials/admin-footer') %> <!-- (inline in each page, no separate file) -->
```
**Note**: There's no dedicated `admin-footer.ejs` — each admin page closes its own HTML with inline script includes.

### User Dashboard Layout
```html
<%- include('partials/header') %>
  <div class="flex min-h-screen bg-gray-50">
    <%- include('partials/user-sidebar') %>
    <main class="flex-1 p-8">
      <!-- Page content -->
    </main>
  </div>
<%- include('partials/footer') %>
```

### Standalone Pages (No Layout)
- `otp-login.ejs` — Full standalone HTML
- `admin/login.ejs` — Full standalone HTML

---

## Migration Implications
1. **No layout engine**: EJS uses raw includes, not template inheritance → React's component composition maps naturally
2. **Coupled HTML**: header opens tags that footer closes → React components will be self-contained
3. **CDN dependencies**: All CSS/JS loaded via CDN in headers → React will use npm packages
4. **Flash messages**: Express flash in partials → React will use toast state management
5. **activeTab pattern**: Passed from every controller → React router handles active state automatically
