# EthioSwadKart — Implementation Plan

Converting SwadKart from India context to Ethiopia context with Wha3Words location service, rider GPS tracking app and live customer tracking + WhatsApp notifications.

---

## Phase 1: Ethio Localization (Foundation)

**Goal:** Remove all India-specific assumptions so the platform works in Ethiopia from the ground up.

### 1A. Currency & Payment
- Replace INR symbol (Rs.) with ETB Birr (Br) — frontend templates, invoice generator, delivery card
- Update `PlaceOrder.jsx` default shipping threshold and price to ETB values
- Comment out or replace Razorpay integration; add placeholder for Chapa Telebirr payment gateway

### 1B. Phone Number Format
- Change the Indian phone regex (`/^[6-9]\d{9}$/`) to Ethiopian format (`/^(\+251|0)?(9|7)\d{8}$/`)
- Update all `shippingAddress.phone` validation everywhere it appears

### 1C. Geography
- Replace "Rajasthan" default state with "Addis Ababa"
- Add a city list for Ethiopia: Addis Ababa, Adama, Bahir Dar, Hawassa, Mekelle, Jimma, Dire Dawa, Nekemte, Kombolcha, Gondar
- Update `PlaceOrder.jsx` country defaults from "India" to "Ethiopia"

### 1D. Language & Labels
- Translate delivery-related labels: "Logistics" -> keep as role but localize UI text in Amharic/English toggle
- Keep English for now but prepare i18n context for future Amharic support

**Files touched:**
- `frontend/src/pages/Register.jsx` — phone validation
- `frontend/src/pages/Shipping.jsx` — default state
- `frontend/src/pages/PlaceOrder.jsx` — currency, country default
- `backend/models/orderModel.js` — review Ethiopia relevance of fields
- `frontend/src/utils/invoiceGenerator.js` — currency symbol
- `frontend/src/components/delivery/DeliveryCard.jsx` — currency symbol

---

## Phase 2: Wha3Words Integration

**Goal:** Replace Nominatim/OSM geocoding with W3W API for both address search and reverse geocoding.

### 2A. Backend: Wha3Words Service
- Install `w3w-client` or use `axios` directly to call W3W API
- Create `backend/services/wha3words.js` service with methods:
  - `convertToThreeWords(lat, lng)` — reverse geocode lat/lng => 3-word address
  - `suggestWords(query)` — forward geocode search => list of location suggestions with coordinates
- Add `W3W_API_KEY=...` to `.env`

### 2B. Backend: Order Controller Update
- In order creation endpoint, when customer sends lat/lng + W3W string, merge both into the shippingAddress subdocument
- Add new field `shippingAddress.threeWords` to Model if not already there

### 2C. Frontend: Shipping Page Rewrite
- Replace Nominatim reverse geocoding call (`nominatim.openstreetmap.org/reverse`) with W3W API call in `fetchAddressFromCoords()`
- Replace Nominatim search (`nominatim.openstreetmap.org/search?...&countrycodes=in`) with W3W suggestions endpoint
- The user taps a map pin => we reverse geocode to 3 words => display that address + allow form edit
- User can also type a 3-word address into the search bar => forward geocode => pan/map center there

### 2D. Frontend: Map Component Update
- `AddressMap.jsx` — replace Google Maps (or whatever is currently rendering) with a map tile layer that supports W3W lookups
- For now, keep OpenStreetMap tiles but swap the address lookup logic

**Files touched:**
- `backend/services/wha3words.js` (NEW)
- `backend/models/userModel.js` — if needed, add W3W field to user schema? No, just store in order.shippingAddress.threeWords
- `frontend/src/pages/Shipping.jsx` — geocoding logic
- `frontend/src/components/order/AddressMap.jsx` — map interactions

---

## Phase 3: Rider GPS Tracking

**Goal:** Riders periodically send their GPS coordinates; admin and order details pages show rider live position.

### 3A. Backend Model Changes
- Add to `orders` model:
  ```js
  riderLocation: {
    lat: Number,
    lng: Number,
    updatedAt: Date
  }
  ```

### 3B. Backend Socket Handler
- In `server.js` / socket setup:
  - On `"joinOrder"` event, also register riders for live tracking rooms like `"rider:<orderID>"`
  - Listen for `"riderPosition"` events from rider apps and broadcast to all members of that room

### 3C. Backend API Endpoint
- `PUT /api/v1/orders/:id/rider-location` — only delivery_partner with matching order can POST
  - Validates the order is assigned to this rider (deliveryPartner === req.user._id)
  - Stores lat, lng in orders.riderLocation.updatedAt
  - Broadcastes via socket

### 3D. Frontend: Rider Live Tracker Component
- New component `frontend/src/components/delivery/RiderTracker.jsx`
  - During "Out for Delivery" status, every 5s posts rider's `navigator.geolocation.getCurrentPosition()` to `/api/v1/orders/:id/rider-location`
  - Falls back gracefully if GPS unavailable

### 3E. Frontend: Order Tracking Map
- Update `OrderDetails.jsx` — add a live tracking map using Leaflet/OSM
  - Subscribes to socket room `"order:<orderId>"` 
  - When riderPosition broadcast arrives, updates marker on map
  - Shows ETA as distance / avg delivery speed (est. 20 km/h for Addis Ababa traffic)

**Files touched:**
- `backend/models/orderModel.js` — add riderLocation field
- `backend/server.js` — socket handler additions
- `backend/controllers/orderController.js` — new rider-location endpoint
- `frontend/src/components/delivery/RiderTracker.jsx` (NEW)
- `frontend/src/components/order/LiveTrackingMap.jsx` — update for live tracking
- `frontend/src/pages/OrderDetails.jsx` — integrate live map + ETA

---

## Phase 4: WhatsApp Messaging Integration

**Goal:** Send order status updates to customers via WhatsApp Business API.

### 4A. Setup
- Create Meta WhatsApp Business Account and get Cloud API access token
- Add environment variables: `WHATSAPP_TOKEN`, `WHATSAPP_PHONE_NUMBER_ID`

### 4B. Backend Service
- New file: `backend/services/whatsapp.js`
  - Function `sendTemplate(phone, templateName, locale, components)` — for order status updates using WhatsApp template format
  - Handle number formatting: convert Ethiopian local format (+2519...) to E.164

### 4C. Trigger Points
Add WhatsApp sends at these lifecycle events in controllers:
- Order placed => "order_placed" template to customer + rider notification
- Rider accepted => "delivery_accepted" 
- Order preparing => "order_preparing" 
- Out for delivery => "out_for_delivery"
- Delivered => "order_delivered"

### 4D. Delivery OTP via WhatsApp
When delivery is confirmed OTP is correct: send confirmation message to customer ("Your order has been successfully delivered!")

**Files touched:**
- `backend/services/whatsapp.js` (NEW)
- `backend/controllers/orderController.js` — add whatsapp sends at lifecycle events
- `backend/.env` — add WhatsApp credentials

---

## Phase 5: Rider Dashboard Enhancements

### 5A. Map Integration in Delivery Dashboard
- Show active order locations on a map for the rider (where they need to go)
- Calculate distance from rider current position to delivery address using W3W reverse geocoding
- Show route summary: distance + estimated time

### 5B. Navigation Integration
- Use `geo.google.com/dirapi/` open in browser or use OSM routing (`https://router.project-osrm.org/route/v1/driving/{lng},{lat};{lng2},{lat2}`) for directions link
- Open external maps app for turn-by-turn navigation

### 5C. Earnings with ETB Currency
- Update `EarningsHistory.jsx` to show Birr instead of Rupees

---

## Phase 6: Admin & Restaurant Updates

### 6A. Live Rider Tracking in Admin Panel
- Add a "Live Tracking" section on admin dashboard showing all active rider positions on a single map
- Filter by city — Addis Ababa, Adama, etc.

### 6B. Dispatcher View (Optional / Future)
- Map view of all deliveries in progress with rider markers

---

## Technical Notes

**Dependencies to add:**
| Package | Purpose |
|---------|---------|
| `w3w-client` or just use `axios` directly | Wha3Words API client |
| No new frontend deps needed if using Leaflet (already available) | Maps |

**Socket events summary (new):**
```javascript
// Rider -> Server
socket.emit("riderPosition", { orderId, lat, lng })

// Server -> Admin/Order page
socket.on("riderUpdated", (data) => { /* update map marker */ })
```

**Order Model new field:**
```js
riderLocation: {
  lat: Number,
  lng: Number,
  updatedAt: Date
}
```

---

## Recommended Order of Execution

1. **Phase 1 (Localization)** — lowest risk, blocks nothing, can be done in parallel with everything else
2. **Phase 2 (Wha3Words)** — core feature, unblock the Ethiopia-specific location system
3. **Phase 3 (Rider GPS Tracking)** — build and test with rider tracking + admin live map together
4. **Phase 6 (Admin Tracking)** — use Phase 3 infrastructure as a foundation
5. **Phase 4 (WhatsApp)** — depends on having working orders to send templates for
6. **Phase 5 (Rider Dashboard Enhancements)** — polish after core tracking works

---

## Estimation

| Phase | Estimated Effort | Risk |
|-------|-----------------|------|
| Phase 1: Localization | 2-3 hours | Low |
| Phase 2: Wha3Words | 4-6 hours | Medium (API key setup + integration) |
| Phase 3: Rider GPS Tracking | 4-5 hours | Medium (socket plumbing) |
| Phase 4: WhatsApp Integration | 3-4 hours | Medium (WhatsApp Business API approval process takes days) |
| Phase 5: Rider Dashboard Polish | 1-2 hours | Low |
| Phase 6: Admin Tracking View | 1-2 hours | Low |

**Total estimated effort: ~16-22 hours of development work**

---

## Prerequisites (Action Items Before Coding)

1. Signup for Wha3Words developer account and get API key
2. Setup Meta WhatsApp Business Account with Cloud API access token and phone number ID
3. Install Leaflet in frontend (if not already present — check `frontend/package.json`)
4. Confirm MongoDB connection works locally before deploying backend changes

---

## Risks & Mitigations

| Risk | Mitigation |
|------|-----------|
| WhatsApp Business API approval takes days | Start template drafting now; integrate once approved |
| W3W free tier limits (1k requests/month) | Cache results; use reverse geocoding as primary + fallback to manual address entry |
| Addis Ababa address system doesn't strictly use streets for delivery | W3W solves this well — 3-word addresses are widely used in Ethiopia |
| Rider phone GPS accuracy in urban Addis | Encourage rider to open GPS settings; add manual position correction on rider dashboard |
