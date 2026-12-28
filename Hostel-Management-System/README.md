# Hostel Management System

A modern, responsive, browser-based Hostel Management System built with HTML5, CSS3 and Vanilla JavaScript.

## Features
- Add, edit, view and delete resident records
- Manage resident ID, phone, room, rent, joining date and payment status
- Add hostel rooms with room type, bed capacity and rent per bed
- View room occupancy and available beds
- Prevent assigning residents to a room that has reached its configured capacity
- Track paid and due monthly rent
- Dashboard statistics for residents, rooms, occupied beds and payment dues
- Search resident records and filter by payment status
- Mark a resident's payment as paid or due
- Export resident records to CSV
- Save data in browser Local Storage
- Responsive interface for desktop, tablet and mobile

## Technologies
- HTML5
- CSS3
- Vanilla JavaScript
- Browser Local Storage

## Project Structure
```text
Hostel-Management-System/
├── index.html
├── css/
│   └── style.css
├── js/
│   ├── app.js
│   ├── hostel.js
│   └── storage.js
├── README.md
└── .gitignore
```

## How to Run
1. Download or clone this repository.
2. Keep the folder structure unchanged.
3. Open `index.html` in a modern web browser.
4. Add rooms first, then add residents and assign them to rooms.

No installation or build tool is required.

## Data Storage
This project stores data locally in the current browser using Local Storage. Data is not synchronized across devices or users. Export CSV backups regularly.

## Important
This is a front-end demonstration project. It does not include user authentication, a server-side database, online payment processing, or multi-user access control. Do not use it as a production hostel administration system without adding secure backend services and access controls.
