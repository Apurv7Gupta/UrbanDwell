# 🏠 UrbanDwell – Room Finder Web Application

**UrbanDwell** is a responsive web application that helps users find rental rooms and allows room owners to manage their listings.

---

## 📌 Features

### User Side – Room Finder

* Search available rooms with filters:

  * Location
  * Price range
  * Property type (1 BHK, 2 BHK, 1/2/3 Bed)
  * Tenant preference (Bachelor, Family, Girls, Working)
* Each room card displays:

  * Room image
  * Title
  * Location
  * Rent price
  * Property type
  * Tenant preference
  * Owner contact information

### Owner Side – Room Management

* Add new room listings with multiple images.
* Edit or delete existing listings.
* Enter room details:

  * Location
  * Rent price
  * Property type
  * Tenant preference
  * Contact number
* View all rooms added by the owner.

---

## ⚡ Technical Stack

**Frontend:**

* React 18
* Tailwind CSS for responsive, clean UI
* React Router for page navigation
* Lucide icons and Radix UI for components

**Backend / Database:**

* Supabase for:

  * Authentication (Email / OTP)
  * Database for room listings
  * Storage for room images

---

## 🛠 Installation & Running Locally

Clone the repository:

```bash
git clone https://github.com/Apurv7Gupta/UrbanDwell
cd UrbanDwell
```

Install dependencies:

```bash
npm install
```

Create a `.env` file with your Supabase credentials:

```env
VITE_SUPABASE_URL=your-supabase-url
VITE_SUPABASE_ANON_KEY=your-supabase-anon-key
```

Run the development server:

```bash
npm run dev
```

Open the app at [http://localhost:5173](http://localhost:5173).

---

## 🚀 Deployment

Frontend deployed on Vercel

Backend deployed on render
