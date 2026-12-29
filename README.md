# CommerceHub — E-Commerce Admin Dashboard

![React](https://img.shields.io/badge/React-Frontend-blue)
![JavaScript](https://img.shields.io/badge/JavaScript-ES6-yellow)
![Dashboard](https://img.shields.io/badge/Admin-Dashboard-green)
![Status](https://img.shields.io/badge/Status-Active-success)

CommerceHub is a modern, responsive **E-Commerce Admin Dashboard** designed to simplify store management with an intuitive interface. The dashboard lets administrators manage products, orders, customers, inventory, analytics, and app settings from a single platform.

 **Live Demo:** [CommerceHub](https://commercehub-admin-omega.vercel.app/) </br> 
 
**GitHub Repository:** https://github.com/RadhikaKapoor383/CommerceHub-Admin

---
## Admin dashboard
![Dashboard with totals, revenue chart and order status](docs/screenshots/dashboard.png)
![Orders list with filters and CSV export](docs/screenshots/orders.png)
![Analytics with 7, 30 and 90 day ranges](docs/screenshots/analytics.png)

## What works
- Search across orders, products and customers
- Products, orders and stock management, saved in the browser
- Totals and reports worked out from the orders, with 7, 30 and 90 day ranges
- CSV export and printable invoices
- Alerts for pending orders and low stock
- Customer messages with replies, quick replies and search
- Cancelled orders return their stock

With Supabase configured, orders, products and messages are shared through a database. Without it, the app is a browser-only demo with sample data.

## Customer shop
Open `#shop` to browse, add to cart, check out and track an order. With Supabase set up, orders reach the dashboard from any device. There is no real payment.

## Backend (optional)
1. Create a Supabase project and run `supabase/schema.sql` and then `supabase/messages.sql` in its SQL Editor.
2. Under Authentication, add your admin user and turn off new sign-ups.
3. In the SQL Editor run: `insert into admins select id from auth.users where email = 'YOUR_EMAIL';`
4. Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in `.env.local` and in Vercel, then redeploy. Never use the service_role key here.

Without these keys the app runs as a browser-only demo.

## Folder structure
```
src/
  components/  shared pieces (navbar, sidebar, search, invoice)
  views/       one file per screen
  store/       customer shop
  data/        sample data
  utils/       calculations, alerts and CSV export
```

## Project Overview
CommerceHub provides administrators with a complete dashboard experience for monitoring and managing e-commerce operations. The application offers a clean user interface, responsive design, and data-driven insights to improve business decision-making.
The project focuses on creating reusable UI components, efficient data management, and an engaging dashboard experience.
