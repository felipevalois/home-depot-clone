# Kevel Ad Integration - Architecture Decision Record

## Overview
This document describes the Kevel ad server integration for the Nubank Clone demo application.

---

## Configuration

### Network Details
- **Network ID**: `11853`
- **Site ID**: `1307101`
- **API Key**: `CE4C7E77aFB65a4E5Da892CaFE72298BCA8D`

### Required Headers
All UserDB API calls require:
```
X-Adzerk-ApiKey: CE4C7E77aFB65a4E5Da892CaFE72298BCA8D
Content-Type: application/json
```

---

## User Configuration

### User Key
The user key is a unique identifier for targeting and personalization:
- **Configurable via**: Profile icon → User Settings Modal
- **Storage**: localStorage (`kevel_user_settings`)
- **Load from API**: Enter user key and click "Carregar do Kevel"

---

## Audience Segments

| ID | Name | Category | Description |
|----|------|----------|-------------|
| 1716 | Under 30 Beauty Enthusiasts | Behavioral | Card Members under 30 with frequent beauty product purchases |
| 1746 | Frequent Travelers | Behavioral | Regular spending on airlines, hotels, travel booking |
| 1747 | Gen Z | Demographic | Under 25 with digital services and fast fashion patterns |
| 1748 | Fitness & Wellness Enthusiasts | Behavioral | Gyms, fitness equipment, health supplements spending |
| 1749 | Youth | Demographic | 25 years old and under |

---

## API Endpoints

### 1. Decision API (Ad Requests)
**Base URL**: `https://e-11853.adzerk.net/api/v2`
**Method**: POST

#### Products Placement
```json
{
  "placements": [
    {
      "divName": "products",
      "networkId": 11853,
      "siteId": 1307101,
      "adTypes": [18],
      "count": 3
    }
  ],
  "user": {
    "key": "{{USER_KEY}}"
  }
}
```

---

### 2. UserDB API Endpoints

#### Read User Record
**Endpoint**: `GET https://e-11853.adzerk.net/udb/11853/read?userKey={{USER_KEY}}`

Returns all user data including:
- `interests` - Array of interest categories
- `custom` - Custom properties object
- `retargetingSegments` - Object with segment memberships
- `optOut` - Boolean opt-out status
- `consent` - GDPR consent object

#### Set Custom Properties
**Endpoint**: `POST https://e-11853.adzerk.net/udb/11853/customProperties?userKey={{USER_KEY}}`
```json
{
  "favoriteColor": "blue",
  "age": 25,
  "isPremium": true
}
```

#### Add Interest
**Endpoint**: `GET https://e-11853.adzerk.net/udb/11853/interest/i.gif?userKey={{USER_KEY}}&interest={{INTEREST}}`

#### Remove Interests
**Endpoint**: `DELETE https://e-11853.adzerk.net/udb/11853/interests?userKey={{USER_KEY}}`
```json
["interest1", "interest2"]
```

#### Add to Segments (Audience)
**Endpoint**: `POST https://e-11853.adzerk.net/udb/11853/segments?userKey={{USER_KEY}}`
```json
{
  "segments": [1716, 1746, 1747]
}
```

#### Remove Segments (Audience)
**Endpoint**: `DELETE https://e-11853.adzerk.net/udb/11853/segments?userKey={{USER_KEY}}`
```json
{
  "segments": [1716]
}
```
Send empty body to remove all segments.

#### Set Opt-Out
**Endpoint**: `GET https://e-11853.adzerk.net/udb/11853/optout/i.gif?userKey={{USER_KEY}}`

---

## Local Proxy Endpoints

The app uses server-side proxies to avoid CORS and secure the API key:

| Local Endpoint | Method | Kevel Endpoint |
|----------------|--------|----------------|
| `/api/userdb/read?userKey=` | GET | Read user record |
| `/api/userdb/custom` | POST | Set custom properties |
| `/api/userdb/interest` | POST | Add interest |
| `/api/userdb/interests` | DELETE | Remove interests |
| `/api/userdb/segments` | POST | Add to segments |
| `/api/userdb/segments` | DELETE | Remove segments |
| `/api/userdb/optout` | POST | Set opt-out |
| `/api/userdb/sync` | POST | Sync all settings |
| `/api/ads/products` | POST | Fetch product ads |

---

## UserDB Record Structure

| Field | Type | Description |
|-------|------|-------------|
| key | string | Unique user ID (max 1024 chars) |
| isNew | boolean | If record was just created |
| interests | string[] | Flight Category interests |
| custom | object | Custom targeting properties |
| retargetingSegments | object | `{ "b{advertiserId}": [segmentId, ...] }` |
| blockedItems | object | Blocked advertisers/campaigns |
| optOut | boolean | Opted out of data collection |
| consent | object | `{ "gdpr": true/false }` |

---

## User Settings Modal Features

1. **User Key Input** - Enter any user key to load/create profile
2. **Load from Kevel** - Fetches existing profile and populates UI
3. **Sync to Kevel** - Pushes local changes to Kevel APIs
4. **Interests** - Add/remove interest categories
5. **Custom Properties** - Key-value pairs with type selection
6. **Audience Segments** - Toggle segment membership (5 available)
7. **Opt-Out Toggle** - Disable data collection

---

## References

- [Kevel UserDB API Documentation](https://dev.kevel.com/reference/read-a-users-record)
- [Kevel Decision API](https://dev.kevel.com/reference/decision-api)
