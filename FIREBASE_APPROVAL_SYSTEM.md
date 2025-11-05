# 🎯 Firebase Event Approval System

## How It Works

Your events system now includes an **approval mechanism** where only events with `approved: true` will show up on your website.

## ✅ What's Been Updated

### 1. **API Query Filter** (`/src/app/api/events/route.ts`)
```javascript
// Only fetch approved events
eventsQuery = query(
  collection(db, 'events'),
  where('approved', '==', true),  // ← Only approved events
  orderBy('date', 'asc')
)
```

### 2. **Event Data Structure**
Each event now includes an `approved` field:
```javascript
{
  title: "New Year's Eve Celebration",
  description: "Live ball drop coverage...",
  location: "Times Square, New York",
  date: "2024-12-31",
  time: "20:00",
  category: "Celebration",
  approved: true,  // ← This controls visibility
  // ... other fields
}
```

## 🎮 How to Control Event Visibility

### **Method 1: Firebase Console (Easiest)**
1. Go to: https://console.firebase.google.com/project/pubcam-a9f71/firestore
2. Click on "events" collection
3. Click on any event document
4. Find the `approved` field
5. **Click the toggle:**
   - ✅ `true` = Event shows on website
   - ❌ `false` = Event hidden from website

### **Method 2: Add New Events**
When adding events through Firebase Console:
```
Field Name: approved
Field Type: boolean
Value: true (to show) or false (to hide)
```

## 🔄 Real-Time Updates

The system works with **real-time updates**:
- Change `approved` to `true` → Event appears instantly*
- Change `approved` to `false` → Event disappears instantly*

*Users need to refresh the page or navigate away and back

## 📝 Sample Event Structure for Firebase

When manually adding events, use this structure:

```javascript
{
  title: "Your Event Title",
  description: "Event description...",
  location: "City, State",
  date: "2025-01-15",
  time: "19:00",
  category: "Music", // or "Sports", "Nature", "Culture", etc.
  streamCount: 10,
  attendees: 5000,
  thumbnail: "https://images.unsplash.com/photo-xyz",
  isLive: false,
  isFeatured: true,
  approved: true,  // ← KEY FIELD for visibility
  organizer: "Event Organizer Name",
  price: "Free" // or "$25", etc.
}
```

## 🎯 Use Cases

**Content Moderation:**
- Set new events to `approved: false` by default
- Review and approve manually
- Only approved content shows publicly

**Event Scheduling:**
- Create events in advance with `approved: false`
- Switch to `approved: true` when ready to announce
- Hide outdated events by setting `approved: false`

**A/B Testing:**
- Show different events to test engagement
- Toggle visibility without deleting data

## 🛠️ Admin Workflow

1. **Add Event:** Create with `approved: false`
2. **Review:** Check content, images, details
3. **Approve:** Change `approved` to `true`
4. **Monitor:** Event appears on website
5. **Hide:** Change back to `false` if needed

The system is now ready! Only events with `approved: true` will appear on your events page.
