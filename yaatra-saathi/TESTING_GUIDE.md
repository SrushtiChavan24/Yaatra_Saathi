# Yaatra Saathi - Testing Guide

## Overview
This document provides a manual testing checklist and explains how to test all new features implemented in the Yaatra Saathi frontend.

## localStorage Keys Used

The application uses the following localStorage keys for data persistence:

- `ys_recent_activities` - Stores recent activity/trip data
- `ys_bot_planned_trips` - Stores AI-generated trip suggestions
- `ys_confirmed_trips` - Stores user-confirmed trips
- `ys_trip_history` - Stores completed trip history
- `ys_theme` - Stores theme preference ('light' or 'dark')
- `ys_whatsapp_connected` - Stores WhatsApp connection status ('connected' or 'not_connected')
- `ys_whatsapp_phone` - Stores connected WhatsApp phone number
- `ys_language` - Stores language preference ('en' or 'hi')
- `ys_personalization` - Stores personalization toggle ('true' or 'false')
- `ys_map_pins` - Stores map pins with coordinates and metadata

## Testing Checklist

### 1. Recent Activity Section (Homepage)
- [ ] Navigate to homepage (`/`)
- [ ] Verify Recent Activity cards are displayed
- [ ] Click on any Recent Activity card
- [ ] Verify it navigates to `/recent-activity/:id`
- [ ] Verify detail page shows:
  - [ ] Trip title and banner image
  - [ ] Trip summary
  - [ ] Budget comparison (planned vs actual)
  - [ ] Cost breakdown (transport, lodging, food, activities)
  - [ ] Travel modes used
  - [ ] Places visited with images
  - [ ] Feedback and rating (if available)
- [ ] Click "Back" button to return to homepage
- [ ] Test keyboard navigation (Tab to focus, Enter to activate)

### 2. Trip Planner Page
- [ ] Navigate to `/planner`
- [ ] Verify three sections are visible:
  - [ ] "Recent Bot-Suggested Trips"
  - [ ] "Confirmed Trips"
  - [ ] "Trip History"
- [ ] For each trip card, test:
  - [ ] "View Details" button → navigates to detail page
  - [ ] "Re-plan" button → navigates to planner with pre-filled data
  - [ ] "Confirm" button (for bot-suggested trips) → moves trip to confirmed
  - [ ] "Share" button → opens share modal with options
  - [ ] "Export" button → downloads JSON file
- [ ] Verify empty state appears when no trips exist

### 3. Navigation Bar
- [ ] Verify new menu items are visible:
  - [ ] Settings
  - [ ] FAQs
  - [ ] Maps
  - [ ] Contact
- [ ] Click each link and verify correct page loads
- [ ] Test responsive behavior (hamburger menu on mobile)

### 4. Settings Page
- [ ] Navigate to `/settings`
- [ ] **Theme Toggle:**
  - [ ] Click "Light" theme → verify theme changes
  - [ ] Click "Dark" theme → verify theme changes
  - [ ] Refresh page → verify theme persists
  - [ ] Check localStorage for `ys_theme`
- [ ] **WhatsApp Connectivity:**
  - [ ] Click "Connect to WhatsApp"
  - [ ] Verify modal opens
  - [ ] Enter phone number and click "Connect"
  - [ ] Verify status changes to "Connected"
  - [ ] Check localStorage for `ys_whatsapp_connected` and `ys_whatsapp_phone`
  - [ ] Click "Disconnect" → verify status changes
- [ ] **Language Selection:**
  - [ ] Change language to Hindi
  - [ ] Verify UI labels change (some headings)
  - [ ] Refresh page → verify language persists
  - [ ] Check localStorage for `ys_language`
- [ ] **Privacy Toggle:**
  - [ ] Toggle personalization off
  - [ ] Verify notice appears about generic recommendations
  - [ ] Toggle back on
  - [ ] Check localStorage for `ys_personalization`

### 5. FAQs Page
- [ ] Navigate to `/faqs`
- [ ] Verify categories are displayed:
  - [ ] Top Questions
  - [ ] Account & Profile
  - [ ] Booking & Trips
  - [ ] EcoTokens
  - [ ] WhatsApp Integration
- [ ] Click on FAQ questions → verify accordion expands/collapses
- [ ] Verify only one FAQ can be open at a time (or multiple, depending on implementation)
- [ ] Test keyboard navigation
- [ ] Click "Contact Support" link → navigates to contact page

### 6. Maps Page
- [ ] Navigate to `/maps`
- [ ] Verify map loads with OpenStreetMap tiles
- [ ] **Pin Creation:**
  - [ ] Click anywhere on map
  - [ ] Verify modal opens
  - [ ] Enter pin name and optional note
  - [ ] Mark as favorite (optional)
  - [ ] Click "Add Pin"
  - [ ] Verify pin appears on map
  - [ ] Check localStorage for `ys_map_pins`
- [ ] **Pin Management:**
  - [ ] Click on a pin → verify popup shows
  - [ ] Click "Edit" → verify modal opens with pin data
  - [ ] Modify pin and save
  - [ ] Click "Favorite" → verify star icon appears
  - [ ] Click "Delete" → verify pin is removed
- [ ] **Sidebar:**
  - [ ] Verify recommendation panel shows:
    - [ ] Total pins count
    - [ ] Favorite pins count
    - [ ] Budget adjustment percentage
  - [ ] Verify pins list shows all pins
  - [ ] Test pin actions in sidebar (favorite, edit, delete)
- [ ] **Search:**
  - [ ] Type in search bar
  - [ ] Verify pins filter on map
- [ ] Test responsive layout (sidebar moves below map on mobile)

### 7. Contact Page
- [ ] Navigate to `/contact`
- [ ] Verify contact information cards:
  - [ ] Phone numbers (clickable on mobile)
  - [ ] Email addresses (mailto links)
  - [ ] Office address
- [ ] Verify support hours section
- [ ] **Contact Form:**
  - [ ] Fill in name, email, message
  - [ ] Submit form
  - [ ] Verify success message appears
  - [ ] Verify form clears after submission
- [ ] Test form validation (required fields)

### 8. Homepage Enhancements
- [ ] Navigate to homepage
- [ ] Scroll below Recent Activity section
- [ ] Verify "Featured FAQ" card appears
- [ ] Click "See FAQs" → navigates to FAQs page
- [ ] Verify "Contact & Support" card appears
- [ ] Verify contact information is displayed
- [ ] Click "Contact Us" → navigates to contact page

## Mock Data Simulation

### Simulating Recent Activities
The app uses mock data from `src/data/mockActivities.js`. To test with different data:
1. Open browser DevTools
2. Go to Application/Storage → Local Storage
3. Clear `ys_recent_activities` or modify it directly

### Simulating Bot-Planned Trips
1. Data is stored in `ys_bot_planned_trips`
2. You can add trips programmatically or via localStorage
3. Example structure:
```json
[{
  "id": "bot_001",
  "title": "Test Trip",
  "destination": "Mumbai",
  "dates": "2025-03-01 to 2025-03-05",
  "budget": 10000,
  "duration": 5,
  "itinerary": "Test itinerary...",
  "status": "suggested"
}]
```

### Simulating WhatsApp Connection
1. Go to Settings page
2. Click "Connect to WhatsApp"
3. Enter any phone number
4. Click "Connect"
5. Status will be saved to localStorage

## Common Issues & Solutions

### Leaflet Map Not Loading
- Ensure `leaflet` and `react-leaflet` are installed: `npm install leaflet react-leaflet`
- Check browser console for errors
- Verify Leaflet CSS is imported in `main.jsx`

### Theme Not Persisting
- Check localStorage for `ys_theme`
- Verify `applyTheme` function is called on mount
- Check browser DevTools → Application → Local Storage

### Pins Not Saving
- Check localStorage for `ys_map_pins`
- Verify pin data structure matches expected format
- Check browser console for errors

## Performance Notes

- All animations use CSS-only (no JavaScript libraries)
- Map pins are stored in localStorage (limited to ~5-10MB)
- Theme changes apply instantly via CSS variables
- Page transitions are smooth and lightweight

## Accessibility Testing

- [ ] All interactive elements are keyboard accessible
- [ ] Focus indicators are visible
- [ ] ARIA labels are present on interactive elements
- [ ] Screen reader compatibility (test with NVDA/JAWS)
- [ ] Color contrast meets WCAG standards

## Browser Compatibility

Test in:
- [ ] Chrome/Edge (latest)
- [ ] Firefox (latest)
- [ ] Safari (latest)
- [ ] Mobile browsers (iOS Safari, Chrome Mobile)

## Notes

- All data is stored in localStorage until backend integration
- Mock data is provided for development/testing
- Some features (WhatsApp connection, form submission) are mocked
- Map requires internet connection for OpenStreetMap tiles

