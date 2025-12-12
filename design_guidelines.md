# Design Guidelines: Collaborative TODO App for Couples

## Design Approach

**Selected Approach**: Design System - Apple Human Interface Guidelines + Linear-inspired productivity aesthetics

**Rationale**: As an iPhone-focused productivity tool, we'll follow iOS design patterns for familiarity while incorporating Linear's clean, modern task management aesthetics for a polished experience.

## Core Design Elements

### A. Typography
- **Primary Font**: SF Pro (iOS native) via system font stack
- **Headings**: 
  - Screen titles: 24px, semibold
  - Section headers: 18px, semibold
  - Card titles: 16px, medium
- **Body Text**: 15px, regular for task titles and descriptions
- **Meta Text**: 13px, regular for dates, assignee labels, counts

### B. Layout System

**Spacing Primitives**: Tailwind units of 2, 3, 4, 6, 8, 12
- Component padding: p-4
- Section spacing: space-y-6
- Card gaps: gap-3
- Touch targets: min-h-12 (48px minimum)

**Screen Structure**:
- Top navigation bar: Fixed header with filter chips, h-16
- Main content area: Scrollable task list with max-w-2xl container
- Bottom action bar: Sticky footer for primary actions, h-16
- Safe area insets: Account for iPhone notch/home indicator

### C. Component Library

**Navigation**:
- Top bar: App title centered, filter toggle right, menu/profile left
- Filter chips: Horizontal scrollable pills (All, This Week, This Month, Assignee filters)
- Bottom tab bar: Tasks, Statistics, Add Task (center, elevated)

**Task Cards**:
- Full-width cards with left accent border indicating assignee
- Checkbox (left): 24px touch target with checkmark animation
- Task content (center): Title (bold), description (truncated), metadata row
- Due date badge: Rounded pill with icon, color-coded urgency
- Assignee avatar: Small circular badge (32px) in top-right
- Swipe actions: Complete (right), Delete (left)

**Forms** (Add/Edit Task):
- Full-screen modal with slide-up animation
- Text inputs: Borderless with bottom border, h-12
- Date picker: iOS native wheel picker
- Assignee selector: Segmented control or radio buttons with names
- Submit button: Full-width at bottom, h-12, rounded-lg

**Statistics Dashboard**:
- Summary cards grid: 2-column on mobile
- Progress rings: Circular completion indicators (80px diameter)
- Week/Month comparison: Horizontal bar chart
- Breakdown by assignee: Split statistics with profile photos

**Filters**:
- Status filter: Segmented control (All, Active, Completed)
- Assignee filter: Pills with profile photos
- Date filter: Dropdown with presets (Today, This Week, This Month, Custom)
- Active filter indicator: Subtle badge count on filter icon

**Empty States**:
- Illustration placeholder (simple line art)
- Encouraging message: "No tasks yet - tap + to get started"
- Secondary action: "View completed tasks" if filter active

### D. Interaction Patterns

**Gestures**:
- Pull to refresh: Tasks list updates
- Swipe right: Quick complete
- Swipe left: Delete with confirmation
- Long press: Quick edit menu
- Tap checkbox: Toggle completion with haptic feedback

**Animations**:
- Task completion: Checkbox fills, card fades slightly, slides to completed section
- Add task: Modal slides up from bottom with spring animation
- Filter change: Smooth list re-ordering, 200ms transition
- Statistics: Count-up animations on numbers when view loads

**Visual Feedback**:
- Active state: Cards slightly scale down on press (0.98)
- Loading: Skeleton screens for initial load
- Error states: Inline validation messages below inputs
- Success: Toast notification at top for actions

## Mobile Optimization

**Touch Targets**: All interactive elements minimum 44x44px
**Typography Scale**: Responsive sizing - slightly larger on smaller screens for readability
**Spacing**: More generous padding on mobile (p-4 to p-6) for easier interaction
**Navigation**: Bottom tab bar for thumb-friendly access
**Forms**: Single-column layout, large input fields, native keyboards

## Images

No hero images required - this is a utility-focused productivity app. Use simple iconography and profile photos only:
- Profile avatars: User photos or initials in colored circles (32px in cards, 48px in headers)
- Empty state illustrations: Minimalist line drawings (200x200px max)
- Icons: SF Symbols via system icons for checkboxes, calendars, filters

## Key Design Principles

1. **Immediate Clarity**: Status, assignee, and due date visible at a glance
2. **Quick Actions**: Common tasks (add, complete) accessible in 1-2 taps
3. **Visual Hierarchy**: Use size, weight, and spacing - not excessive decoration
4. **Gestural Efficiency**: Swipe and tap patterns match iOS conventions
5. **Couple-Centric**: Equal visual weight for both users, paired statistics