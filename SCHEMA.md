# TrimTime — Database Schema

## Users Collection
```json
{
  "_id": "ObjectId",
  "name": "String (required)",
  "phone": "String (unique, sparse)",
  "email": "String (unique, sparse)",
  "password": "String (hashed, select:false)",
  "role": "enum: customer | barber | admin",
  "profileImage": "String (URL)",
  "googleId": "String (unique, sparse)",
  "fcmToken": "String",
  "isVerified": "Boolean",
  "isActive": "Boolean",
  "isBanned": "Boolean",
  "loyaltyPoints": "Number (default: 0)",
  "referralCode": "String (unique, auto-generated)",
  "referredBy": "ObjectId → User",
  "preferences": {
    "notifications": "Boolean",
    "darkMode": "Boolean",
    "language": "String"
  },
  "lastLogin": "Date",
  "createdAt": "Date",
  "updatedAt": "Date"
}
```

## Barbers Collection
```json
{
  "_id": "ObjectId",
  "userId": "ObjectId → User (unique)",
  "shopName": "String (required)",
  "description": "String",
  "address": {
    "street": "String",
    "city": "String",
    "state": "String",
    "pincode": "String",
    "fullAddress": "String"
  },
  "location": {
    "type": "Point",
    "coordinates": "[longitude, latitude]"
  },
  "phone": "String",
  "services": [{
    "_id": "ObjectId",
    "name": "String",
    "description": "String",
    "price": "Number",
    "duration": "Number (minutes)",
    "image": "String",
    "isActive": "Boolean"
  }],
  "images": ["String (URLs)"],
  "coverImage": "String",
  "workingHours": [{
    "day": "enum: monday..sunday",
    "isOpen": "Boolean",
    "openTime": "String (HH:MM)",
    "closeTime": "String (HH:MM)"
  }],
  "slotDuration": "Number (minutes, default: 30)",
  "maxAdvanceBookingDays": "Number (default: 7)",
  "isVerified": "Boolean",
  "isActive": "Boolean",
  "isBusy": "Boolean",
  "isOnBreak": "Boolean",
  "breakEndTime": "Date",
  "ratings": {
    "average": "Number (0-5)",
    "count": "Number"
  },
  "earnings": {
    "today": "Number",
    "thisWeek": "Number",
    "thisMonth": "Number",
    "total": "Number"
  },
  "membershipPlans": [{
    "name": "String",
    "price": "Number",
    "duration": "Number (days)",
    "benefits": ["String"],
    "isActive": "Boolean"
  }],
  "bankDetails": {
    "accountNumber": "String",
    "ifscCode": "String",
    "accountHolderName": "String",
    "razorpayAccountId": "String"
  },
  "totalBookings": "Number"
}
```
**Indexes:** `{ location: '2dsphere' }`, `{ 'address.city': 1 }`, `{ 'ratings.average': -1 }`

## Appointments Collection
```json
{
  "_id": "ObjectId",
  "customerId": "ObjectId → User",
  "barberId": "ObjectId → Barber",
  "service": {
    "serviceId": "ObjectId",
    "name": "String",
    "price": "Number",
    "duration": "Number"
  },
  "appointmentDate": "Date",
  "timeSlot": {
    "start": "String (HH:MM)",
    "end": "String (HH:MM)"
  },
  "tokenNumber": "Number",
  "status": "enum: pending | confirmed | in_queue | in_service | completed | cancelled | no_show",
  "isWalkIn": "Boolean",
  "isPreBooked": "Boolean",
  "payment": {
    "status": "enum: pending | paid | refunded | failed",
    "method": "enum: upi | card | wallet | cash | razorpay",
    "amount": "Number",
    "razorpayOrderId": "String",
    "razorpayPaymentId": "String",
    "razorpaySignature": "String",
    "paidAt": "Date",
    "refundId": "String",
    "refundedAt": "Date"
  },
  "estimatedStartTime": "Date",
  "actualStartTime": "Date",
  "actualEndTime": "Date",
  "notes": "String",
  "cancellationReason": "String",
  "cancelledBy": "enum: customer | barber | admin | system",
  "reminderSent": "Boolean",
  "review": {
    "rating": "Number (1-5)",
    "comment": "String",
    "createdAt": "Date"
  }
}
```
**Indexes:** `{ customerId, appointmentDate }`, `{ barberId, appointmentDate }`, `{ status }`, `{ 'payment.status' }`

## Queues Collection
```json
{
  "_id": "ObjectId",
  "barberId": "ObjectId → Barber (unique per date)",
  "date": "String (YYYY-MM-DD)",
  "currentToken": "Number",
  "lastIssuedToken": "Number",
  "currentlyServing": "ObjectId → User",
  "queue": [{
    "appointmentId": "ObjectId → Appointment",
    "customerId": "ObjectId → User",
    "customerName": "String",
    "tokenNumber": "Number",
    "service": {
      "name": "String",
      "duration": "Number"
    },
    "status": "enum: waiting | in_service | completed | skipped",
    "joinedAt": "Date",
    "startedAt": "Date",
    "completedAt": "Date",
    "estimatedWait": "Number (minutes)",
    "isWalkIn": "Boolean"
  }],
  "averageServiceTime": "Number (minutes)",
  "isAcceptingCustomers": "Boolean",
  "totalServedToday": "Number"
}
```
**Index:** `{ barberId: 1, date: 1 }` (unique)

## Notifications Collection
```json
{
  "_id": "ObjectId",
  "userId": "ObjectId → User",
  "title": "String",
  "body": "String",
  "type": "enum: appointment_confirmed | appointment_cancelled | appointment_reminder | queue_update | your_turn_soon | payment_success | payment_refund | review_request | promotion | system",
  "data": "Mixed (extra payload)",
  "isRead": "Boolean",
  "readAt": "Date",
  "sentVia": {
    "push": "Boolean",
    "whatsapp": "Boolean",
    "sms": "Boolean"
  },
  "createdAt": "Date"
}
```
