# UI Components Analysis

## Reusable UI Patterns (EJS → React Components)

### Layout Components
| EJS Pattern | React Component | Description |
|-------------|-----------------|-------------|
| header.ejs | `<PublicLayout>` | Nav, user dropdown, flash messages |
| footer.ejs | Part of `<PublicLayout>` | Footer + scripts |
| admin-header.ejs + admin-sidebar.ejs | `<AdminLayout>` | Admin shell with sidebar |
| user-sidebar.ejs | `<UserLayout>` | User dashboard shell |

### Navigation Components
| Pattern | React Component |
|---------|-----------------|
| Public navbar with conditional user menu | `<Navbar>` |
| Admin sidebar with activeTab | `<AdminSidebar>` |
| User sidebar with activeTab | `<UserSidebar>` |
| Admin settings dropdown | `<SettingsDropdown>` |
| User profile dropdown | `<UserDropdown>` |

### Data Display Components
| Pattern | React Component |
|---------|-----------------|
| Stats cards (admin dashboard) | `<StatCard>` |
| Data table with filter tabs | `<DataTable>` |
| Policy card (user dashboard) | `<PolicyCard>` |
| Status badge | `<StatusBadge>` |
| Claim stage indicator | `<ClaimStageProgress>` |
| Premium breakdown display | `<PremiumBreakdown>` |
| Plan comparison cards | `<PlanCard>` |
| Add-on toggle cards | `<AddonCard>` |

### Form Components
| Pattern | React Component |
|---------|-----------------|
| Add/Edit modal form | `<CrudModal>` |
| Tom Select dropdown | `<SearchableSelect>` |
| Stepper progress indicator | `<StepperProgress>` |
| Radio card group (fuel type) | `<RadioCardGroup>` |
| File upload with preview | `<FileUploader>` |
| Password input with strength | `<PasswordInput>` |
| OTP input (6 digits) | `<OtpInput>` |

### Feedback Components
| Pattern | React Component |
|---------|-----------------|
| Toast notifications | `<Toast>` / toast hook |
| Custom confirm modal | `<ConfirmDialog>` |
| SweetAlert2 modals | `<AlertDialog>` |
| Flash messages | Part of toast system |
| Loading spinner | `<Spinner>` |
| Empty state | `<EmptyState>` |

---

## Component Hierarchy (Proposed)

```
<App>
├── <PublicLayout>
│   ├── <Navbar>
│   ├── <LandingPage>
│   ├── <VehicleFormPage>
│   │   ├── <StepperProgress>
│   │   ├── <BrandStep> → <SearchableSelect>
│   │   ├── <ModelStep> → <SearchableSelect>
│   │   ├── <DetailsStep> → <RadioCardGroup>
│   │   ├── <PlanStep> → <PlanCard>, <AddonCard>, <PremiumBreakdown>
│   │   ├── <CustomerStep> → form fields
│   │   ├── <PaymentStep>
│   │   └── <ConfirmationStep>
│   └── <PolicySuccessPage>
│
├── <UserLayout>
│   ├── <UserSidebar>
│   ├── <UserDashboard> → <PolicyCard>
│   ├── <UserProfile>
│   ├── <UserPolicyDetails> → <PremiumBreakdown>
│   ├── <UserClaims>
│   ├── <ClaimForm> → <FileUploader>
│   ├── <RenewPolicy>
│   └── <ChangePassword> → <PasswordInput>
│
├── <AdminLayout>
│   ├── <AdminSidebar>
│   ├── <AdminDashboard> → <StatCard>
│   ├── <BrandsPage> → <DataTable>, <CrudModal>
│   ├── <ModelsPage> → <DataTable>, <CrudModal>
│   ├── <VariantsPage> → <DataTable>, <CrudModal>
│   ├── <PoliciesPage> → <DataTable>
│   ├── <ClaimsPage> → <DataTable>, <ClaimStageProgress>
│   └── <ChangePassword>
│
├── <OtpLoginPage> → <OtpInput>
├── <AdminLoginPage>
└── <ToastProvider>
```
