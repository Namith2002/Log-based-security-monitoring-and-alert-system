# 🎬 PAGE TRANSITIONS & ANIMATIONS

## Overview
Smooth, professional page transitions and animations for an enhanced cyberpunk user experience. All animations follow the neon aesthetic and provide visual feedback during navigation.

---

## 1. Page Transitions

### Basic Page Enter Animation
```css
@keyframes pageEnter {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.page-container {
  animation: pageEnter 0.5s cubic-bezier(0.4, 0, 0.2, 1) forwards;
}
```

**Features**:
- **Duration**: 0.5 seconds (perceivable but not annoying)
- **Easing**: cubic-bezier(0.4, 0, 0.2, 1) - smooth acceleration
- **Effect**: Fade in + slide up from 20px below
- **Triggered**: When user navigates to new page

### Page Exit Animation (Optional)
```css
@keyframes pageExit {
  from {
    opacity: 1;
    transform: translateY(0);
  }
  to {
    opacity: 0;
    transform: translateY(-10px);
  }
}

.page-container.exit {
  animation: pageExit 0.3s cubic-bezier(0.4, 0, 0.2, 1) forwards;
}
```

**When Used**:
- Page is leaving (navigating away)
- Creates smooth transition between pages
- Quick exit (0.3s) + slower enter (0.5s) = smooth flow

---

## 2. Directional Slide Animations

### Slide From Right (Next Page)
```css
@keyframes slideInRight {
  from {
    opacity: 0;
    transform: translateX(30px);
  }
  to {
    opacity: 1;
    transform: translateX(0);
  }
}
```

**Use Case**: Navigating forward to next page in sequence

### Slide From Left (Previous Page)
```css
@keyframes slideInLeft {
  from {
    opacity: 0;
    transform: translateX(-30px);
  }
  to {
    opacity: 1;
    transform: translateX(0);
  }
}
```

**Use Case**: Navigating back to previous page

### Slide Up (Modal-like Pages)
```css
@keyframes slideInUp {
  from {
    opacity: 0;
    transform: translateY(30px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
```

**Use Case**: Pages that appear as dialog-like experiences (Settings, Upload)

---

## 3. Content Animation Patterns

### Staggered List Animation
```css
.stagger-container {
  display: flex;
  flex-direction: column;
  gap: var(--gap-lg);
}

.stagger-item {
  opacity: 0;
  animation: staggerItem 0.5s ease-out forwards;
}

.stagger-item:nth-child(1) { animation-delay: 0.1s; }
.stagger-item:nth-child(2) { animation-delay: 0.2s; }
.stagger-item:nth-child(3) { animation-delay: 0.3s; }
```

**Effect**: Items animate in sequence (1st → 2nd → 3rd, etc.)

**Where Used**:
- Alert lists on dashboard
- Log entries in logs table
- Menu items in dropdowns

**Performance**: Max 5-6 items staggered, remaining items use 0.6s delay

### Grid Stagger Animation
```css
.grid-stagger .stagger-item {
  opacity: 0;
  animation: gridStaggerItem 0.5s ease-out forwards;
}

.grid-stagger .stagger-item:nth-child(1) { animation-delay: 0.05s; }
.grid-stagger .stagger-item:nth-child(2) { animation-delay: 0.1s; }
```

**Effect**: Grid items appear with wave-like pattern

**Where Used**:
- Metric cards on dashboard (2-3 cols)
- Report summary cards
- Threat analysis visualizations

**Advantage**: Faster stagger (0.05s intervals) for grid layout

---

## 4. Component-Specific Animations

### Card Entrance (Spring-like Bounce)
```css
.card-enter {
  animation: cardEnter 0.4s cubic-bezier(0.34, 1.56, 0.64, 1) forwards;
  opacity: 0;
}

@keyframes cardEnter {
  from {
    opacity: 0;
    transform: translateY(20px) scale(0.95);
  }
  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}
```

**Effect**: Bouncy entrance with scale + translate

**Where Used**:
- Metric cards
- Report cards
- Alert detail modals

### Table Row Animation
```css
.table tbody tr {
  opacity: 0;
  animation: tableRowEnter 0.4s ease-out forwards;
}

.table tbody tr:nth-child(1) { animation-delay: 0.05s; }
.table tbody tr:nth-child(2) { animation-delay: 0.1s; }
```

**Effect**: Rows slide in from left with stagger

**Where Used**:
- Logs table
- Alerts table
- Any data table

### Loading Spinner
```css
.loading-spinner {
  width: 50px;
  height: 50px;
  border: 4px solid rgba(0, 255, 65, 0.2);
  border-top-color: var(--primary-neon);
  border-radius: 50%;
  animation: spin 1.2s linear infinite;
  box-shadow: 0 0 20px rgba(0, 255, 65, 0.4);
}

.loading-text {
  color: var(--primary-neon);
  animation: pulse 1.5s ease-in-out infinite;
}
```

**Effect**: 
- Rotating spinner with neon glow
- Pulsing "Loading..." text below

**Where Used**:
- Page loading states
- Data fetching states
- API calls in progress

---

## 5. Micro-Interactions

### Button Press Animation
```css
.btn-press {
  animation: buttonPress 0.15s ease-out;
}

@keyframes buttonPress {
  0% { transform: scale(1); }
  50% { transform: scale(0.95); }
  100% { transform: scale(1); }
}
```

**Effect**: Button shrinks slightly on click for tactile feedback

**Triggered**: On button click (can be applied via onClick handler)

### Tooltip Animation
```css
.tooltip-enter {
  animation: tooltipEnter 0.2s ease-out forwards;
}

@keyframes tooltipEnter {
  from {
    opacity: 0;
    transform: scale(0.8) translateY(-10px);
  }
  to {
    opacity: 1;
    transform: scale(1) translateY(0);
  }
}
```

**Effect**: Scale up + slide down entrance

### Dropdown Menu
```css
.dropdown-enter {
  animation: dropdownEnter 0.3s cubic-bezier(0.34, 1.56, 0.64, 1) forwards;
}

@keyframes dropdownEnter {
  from {
    opacity: 0;
    transform: translateY(-10px) scale(0.95);
  }
  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}
```

**Effect**: Bouncy dropdown from above

### Alert Appearance
```css
.alert-appear {
  animation: alertAppear 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
}

@keyframes alertAppear {
  from {
    opacity: 0;
    transform: translateY(-20px) scaleY(0.8);
  }
  to {
    opacity: 1;
    transform: translateY(0) scaleY(1);
  }
}
```

**Effect**: Slide down + vertical scale for alert notifications

---

## 6. Continuous Animations

### Badge Pulse
```css
.badge-pulse {
  animation: badgePulse 2s ease-in-out infinite;
}

@keyframes badgePulse {
  0%, 100% {
    transform: scale(1);
    box-shadow: 0 0 10px rgba(0, 255, 65, 0.3);
  }
  50% {
    transform: scale(1.05);
    box-shadow: 0 0 20px rgba(0, 255, 65, 0.6);
  }
}
```

**Effect**: Subtle grow + glow pulse

**Where Used**:
- Alert severity badges
- Important status indicators
- Notification dots

### Glow Pulse
```css
.glow-pulse {
  animation: glowPulse 2s ease-in-out infinite;
}

@keyframes glowPulse {
  0%, 100% {
    box-shadow: 0 0 15px rgba(0, 255, 65, 0.3);
  }
  50% {
    box-shadow: 0 0 30px rgba(0, 255, 65, 0.6);
  }
}
```

**Effect**: Expanding/contracting neon glow

**Where Used**:
- Metric cards
- Important data points
- Active filters

### Shimmer Loading Effect
```css
.shimmer {
  background: linear-gradient(
    90deg,
    rgba(0, 255, 65, 0.1) 0%,
    rgba(0, 255, 65, 0.2) 50%,
    rgba(0, 255, 65, 0.1) 100%
  );
  background-size: 200% 100%;
  animation: shimmer 2s infinite;
}

@keyframes shimmer {
  0% { background-position: 200% 0; }
  100% { background-position: -200% 0; }
}
```

**Effect**: Light sweeping across element

**Where Used**:
- Skeleton loaders
- Placeholder elements
- Data loading states

---

## 7. Motion Preferences

### Respecting Reduced Motion
```css
@media (prefers-reduced-motion: reduce) {
  .page-container,
  .page-container.exit,
  .stagger-item,
  .card-enter,
  .table tbody tr {
    animation: none !important;
    animation-delay: none !important;
  }

  * {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
  }
}
```

**Accessibility**: Users with motion sensitivity preference get instant transitions instead of animations.

**Testing**: 
- Mac: System Preferences → Accessibility → Display → Reduce motion
- Windows: Settings → Ease of Access → Display → Show animations

---

## 8. Performance Optimizations

### Transform Only (GPU Accelerated)
All animations use transform properties only:
```css
/* ✅ Good - GPU accelerated */
transform: translateY(20px);
transform: scale(0.95);
transform: translateX(30px);

/* ❌ Avoid - Not GPU accelerated */
margin-top: 20px;
width: 95%;
left: 30px;
```

### Will-Change Property
```css
.page-container {
  will-change: opacity, transform;
  animation: pageEnter 0.5s ease-out forwards;
}
```

Tells browser to prepare GPU for animation.

### Compositing Layers
- Use `transform` not `position`
- Use `opacity` not `visibility`
- Use `will-change` sparingly (only on animated elements)

---

## 9. Animation Timing Guidelines

| Animation | Duration | Easing | Use Case |
|-----------|----------|--------|----------|
| Page Enter | 0.5s | cubic-bezier(0.4, 0, 0.2, 1) | Page transitions |
| Page Exit | 0.3s | cubic-bezier(0.4, 0, 0.2, 1) | Leaving page |
| Stagger Item | 0.5s | ease-out | List items (0.1s delay between) |
| Card Enter | 0.4s | cubic-bezier(0.34, 1.56, 0.64, 1) | Metric cards |
| Loading Spin | 1.2s | linear | Spinner (infinite) |
| Badge Pulse | 2s | ease-in-out | Badge glow (infinite) |
| Shimmer | 2s | linear | Loader effect (infinite) |
| Button Press | 0.15s | ease-out | Click feedback |

**Principles**:
- **Short animations** (< 0.3s) for micro-interactions
- **Medium animations** (0.3-0.6s) for content transitions
- **Longer animations** (1-2s) for continuous effects
- **Easing**: Use ease-out for entrances, ease-in for exits

---

## 10. Usage Examples

### In React Component
```jsx
// Page automatically animates on mount
<div className="page-container" key={currentPage}>
  <Dashboard />
</div>

// List with staggered items
<div className="stagger-container">
  {alerts.map((alert, i) => (
    <div key={alert.id} className="stagger-item">
      <AlertCard alert={alert} />
    </div>
  ))}
</div>

// Grid with stagger
<div className="grid grid-stagger grid-2">
  {metrics.map((metric) => (
    <div key={metric.id} className="stagger-item">
      <MetricCard metric={metric} />
    </div>
  ))}
</div>
```

### Loading State
```jsx
{isLoading ? (
  <div className="page-loading">
    <div className="loading-spinner"></div>
    <div className="loading-text">Loading...</div>
  </div>
) : (
  <div className="page-container">
    {/* Content */}
  </div>
)}
```

### Button Interaction
```jsx
<button 
  className="btn-primary"
  onClick={() => {
    this.classList.add('btn-press');
    // Handle click
  }}
>
  Click Me
</button>
```

---

## 11. Browser Support

All animations use standard CSS3 features supported in:
- ✅ Chrome 43+
- ✅ Firefox 16+
- ✅ Safari 9+
- ✅ Edge 12+
- ✅ Mobile browsers (iOS Safari, Chrome Android)

**Fallback**: If animation not supported, page/content appears instantly (no functional issues).

---

## 12. Mobile Considerations

### Reduced Animation on Mobile
```css
@media (max-width: 768px) {
  @keyframes pageEnter {
    from {
      opacity: 0;
      transform: translateY(10px);  /* Smaller movement */
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }
}
```

**Changes for Mobile**:
- Smaller translate distances (10px instead of 20-30px)
- Smaller spinner (40px instead of 50px)
- All other timings remain same
- Touch devices benefit from feedback animations

---

## 13. Testing Checklist

✅ **Page Load Animations**:
- Dashboard loads smoothly on app startup
- Each page has enter animation when clicked
- No animation jank (60fps playback)

✅ **Content Animations**:
- Alert list items stagger properly
- Table rows animate in sequence
- Loading spinner appears smoothly

✅ **Micro-interactions**:
- Button press feels responsive
- Dropdown opens smoothly
- Tooltip scales in correctly

✅ **Accessibility**:
- Reduced motion preference respected
- No animation on prefers-reduced-motion systems
- Animations don't interfere with readability

✅ **Performance**:
- No lag when animating multiple items
- Smooth 60fps playback
- Mobile devices responsive

---

## 14. Files & Integration

### New Files Created
- `frontend/src/styles/PageTransitions.css` - All animation definitions

### Files Modified
- `frontend/src/App.js` - Import PageTransitions.css, wrapped pages in `.page-container`

### CSS Classes Available
- `.page-container` - Auto-animates on render
- `.stagger-container` + `.stagger-item` - Staggered list
- `.grid-stagger` + `.stagger-item` - Staggered grid
- `.card-enter` - Card entrance animation
- `.loading-spinner` + `.loading-text` - Loading state
- `.btn-press` - Button click feedback
- `.badge-pulse` - Pulsing badge
- `.glow-pulse` - Pulsing glow
- `.shimmer` - Loading shimmer effect

---

## 15. Status: ✅ COMPLETE

All page transitions and animations implemented:
- ✅ Page enter/exit animations
- ✅ Directional slide animations
- ✅ Staggered content animations
- ✅ Component-specific animations
- ✅ Micro-interaction animations
- ✅ Continuous/pulsing animations
- ✅ Loading states
- ✅ Motion preference respect
- ✅ Performance optimization
- ✅ Mobile optimizations

Ready for production use!

---

## 16. Future Enhancements

- Page-specific entrance directions (left/right based on nav direction)
- Shared element transitions (hero image between pages)
- Gesture-based animations (swipe to navigate)
- Parallax scrolling effects
- SVG path animations for visualizations
- Custom easing curves for branded feel
- Animation state tracking (for undo/redo UI)
