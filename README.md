# 🎓 UniBaaazar — Campus Marketplace

UniBaaazar is a full-stack MERN web application designed for students to **buy, sell, and manage items within their campus**. It also includes a **Lost & Found system** to help students recover misplaced belongings.

---

## 🚀 Features

### 🛒 Buy & Sell Marketplace

* Post items with image, price, and description
* Browse products with filters (category, college, search)
* Mark items as **sold / available**
* Delete listings

### 🔍 Lost & Found System

* Report lost or found items
* Upload item details with image
* Track and manage your reports

### 🔐 Authentication

* User registration & login
* User-specific listings and reports

### 🎨 UI/UX Enhancements

* Toast notifications for actions
* Image preview before upload
* Responsive modern UI (custom CSS system)
* Typing animation on homepage

### ⚡ Smart Data Handling

* Uses backend (MongoDB) when available
* Falls back to **localStorage** if backend is offline

---

## 🏗️ Tech Stack

### Frontend

* React (with Hooks)
* React Router
* Custom CSS (Design Tokens + Responsive UI)

### Backend

* Node.js
* Express.js
* MongoDB (Mongoose)

### Other Tools

* Multer (file uploads)
* LocalStorage (fallback storage)

---

## 📂 Project Structure

```
UniBaaazar/
│
├── frontend/
│   ├── components/
│   │   ├── Navbar.jsx
│   │   ├── Footer.jsx
│   │   └── ToastContainer.jsx
│   │
│   ├── pages/
│   │   ├── Home.jsx
│   │   ├── Upload.jsx
│   │   ├── LostFound.jsx
│   │   └── Login.jsx
│   │
│   ├── styles/
│   │   ├── index.css
│   │   ├── upload.css
│   │   ├── login.css
│   │   └── lost-found.css
│   │
│   ├── utils.js
│   └── App.jsx
│
├── backend/
│   ├── config/
│   │   └── db.js
│   │
│   ├── controllers/
│   │   ├── authController.js
│   │   └── productController.js
│   │
│   ├── routes/
│   ├── models/
│   ├── middleware/
│   │   └── authMiddleware.js
│   │
│   ├── uploads/
│   └── server.js
│
└── README.md
```

---

## ⚙️ Installation & Setup

### 1️⃣ Clone the repository

```bash
git clone https://github.com/your-username/unibaazar.git
cd unibaazar
```

---

### 2️⃣ Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file:

```env
MONGO_URI=your_mongodb_connection_string
PORT=5001
```

Run backend:

```bash
npm start
```

---

### 3️⃣ Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

---

## 🌐 API Endpoints

### Auth Routes

```
POST /api/auth/register
POST /api/auth/login
```

### Product Routes

```
GET    /api/products
POST   /api/products
GET    /api/products/:id
PUT    /api/products/:id
DELETE /api/products/:id
```

### Lost & Found Routes

```
GET    /api/lostfound
POST   /api/lostfound
PUT    /api/lostfound/:id
DELETE /api/lostfound/:id
```

---

## 📸 Key Functionalities

### Upload Product

* Add item details
* Upload image
* Stored in backend (or localStorage fallback)

### Manage Listings

* Toggle availability
* Delete items
* View personal listings

### Lost & Found

* Submit lost/found reports
* Track status
* Delete/update reports

---

## ⚠️ Known Limitations

* No JWT authentication (basic auth only)
* localStorage can be modified manually
* Mixed image handling (base64 + multer)
* No real-time chat between users

---

## 🚀 Future Improvements

* 🔐 JWT Authentication & route protection
* 💬 Chat system between buyers & sellers
* ❤️ Wishlist / Favorites
* 📍 Location-based filtering
* 📷 Multiple image uploads
* ☁️ Cloud storage (Cloudinary / AWS S3)
* 🌐 Deployment (Render / Vercel / MongoDB Atlas)

---

## 🧠 Learning Outcomes

This project demonstrates:

* Full-stack MERN development
* REST API design
* State management with React Hooks
* File handling with Multer
* UI/UX design principles
* Error handling & fallback strategies

---

## 🤝 Contributing

Contributions are welcome!

1. Fork the repo
2. Create a new branch
3. Make your changes
4. Submit a pull request

---

## 📜 License

This project is open-source and available under the MIT License.

---

## ⭐ Final Note

UniBaaazar is a **real-world campus utility app** that combines marketplace functionality with a lost & found system—built to solve actual student problems.

If you like this project, consider giving it a ⭐ on GitHub!
