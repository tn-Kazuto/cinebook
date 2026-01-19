# Cinema-Book - Hướng dẫn Cài đặt và Sử dụng

## 📋 Giới thiệu Dự án

**Cinema-Book** là hệ thống đặt vé xem phim trực tuyến được xây dựng bằng Laravel (Backend) và ReactJS (Frontend). Hệ thống hỗ trợ:
- Đặt vé xem phim online với chọn ghế
- Quản lý rạp chiếu, phòng chiếu, suất chiếu
- Hệ thống ưu đãi và khuyến mãi
- Tích hợp thanh toán VNPay/Momo
- Trang quản trị Admin đầy đủ

---

## 🔧 Yêu cầu Hệ thống

### Backend (Laravel)
- PHP >= 8.1
- Composer
- MySQL hoặc SQLite

### Frontend (React)
- Node.js >= 16.x
- npm hoặc yarn

---

## 📦 Hướng dẫn Cài đặt

### Bước 1: Clone dự án
```bash
git clone <repository-url>
cd Cinema-Book
```

### Bước 2: Thiết lập Backend

```bash
cd backend

# Cài đặt dependencies
composer install

# Copy file cấu hình môi trường
cp .env.example .env

# Tạo application key
php artisan key:generate

# Cấu hình database trong file .env
# Sửa các dòng sau:
# DB_CONNECTION=mysql
# DB_HOST=127.0.0.1
# DB_PORT=3306
# DB_DATABASE=cinema_book
# DB_USERNAME=root
# DB_PASSWORD=

# Chạy migrations để tạo bảng
php artisan migrate

# Seed dữ liệu mẫu (tùy chọn)
php artisan db:seed

# Khởi động server
php artisan serve
```

Backend sẽ chạy tại: `http://localhost:8000`

### Bước 3: Thiết lập Frontend

```bash
cd frontend

# Cài đặt dependencies
npm install

# Khởi động development server
npm start
```

Frontend sẽ chạy tại: `http://localhost:3000`

---

## 👥 Tài khoản Mặc định

### Admin
- **Email:** admin@cinebook.com
- **Password:** admin123

### User (Khách hàng)
- **Email:** user@cinebook.com
- **Password:** user123

---

## 🎯 Hướng dẫn Sử dụng

### Dành cho KHÁCH HÀNG

#### 1. Đăng ký / Đăng nhập
- Truy cập trang chủ: `http://localhost:3000`
- Nhấn **Login** hoặc **Register** ở góc phải
- Điền thông tin và xác nhận

#### 2. Tìm kiếm và Đặt vé
1. Chọn phim từ danh sách "Now Showing" hoặc "Coming Soon"
2. Nhấn **Book Now** để xem lịch chiếu
3. Chọn rạp, ngày giờ và phòng chiếu
4. Chọn ghế ngồi (VIP, Standard, Couple)
5. Xác nhận và thanh toán
6. Nhận mã vé (QR Code) qua email

#### 3. Quản lý Đơn hàng
- Vào **Profile** > **My Bookings**
- Xem lịch sử đặt vé và trạng thái
- Tải về E-Ticket (PDF)

#### 4. Sử dụng Voucher
- Tại trang thanh toán, nhập mã voucher
- Hệ thống tự động áp dụng giảm giá

---

### Dành cho ADMIN

#### Đăng nhập Admin Panel
1. Truy cập: `http://localhost:3000/login`
2. Đăng nhập bằng tài khoản Admin
3. Tự động chuyển hướng đến `/admin/dashboard`

#### Quản lý Phim (Movies)
- **Thêm phim mới:** Nhập title, duration, release date, genres, languages
- **Sửa phim:** Cập nhật thông tin, poster, trailer
- **Xóa phim:** Chỉ được phép nếu chưa có suất chiếu

#### Quản lý Rạp (Cinemas)
- **Thêm rạp:** Chọn thành phố, nhập tên và địa chỉ
- **Sửa rạp:** Cập nhật thông tin liên hệ

#### Quản lý Phòng chiếu (Rooms)
- **Thêm phòng:** Nhập số hàng (rows) và số cột (columns)
- Hệ thống tự động tạo ghế ngồi theo layout
- **Xem sơ đồ ghế:** Kiểm tra layout trước khi xuất bản

#### Quản lý Suất chiếu (Showtimes)
- **Tạo suất chiếu:** Chọn phim, phòng, ngày giờ, giá vé
- **Xem Preview:** Hệ thống tự động tính giờ kết thúc
- **Phát hiện xung đột:** Cảnh báo nếu phòng đã có lịch trùng

#### Quản lý Đơn hàng (Bookings)
- **Xem chi tiết:** Nhấn **View** để xem thông tin booking
- **Xác nhận thanh toán:** Nút **Confirm Payment**
- **Hủy đơn:** Nút **Cancel Booking**

#### Quản lý Ưu đãi (Offers)
- **Thêm voucher:** Chọn loại (Percentage / Fixed Amount)
- **Quản lý sự kiện:** Tạo event với thông tin chi tiết

#### Kiểm duyệt Review (Reviews)
- **Approve:** Duyệt review hiển thị công khai
- **Reject:** Từ chối review vi phạm
- **Delete:** Xóa vĩnh viễn

---

## 🛠️ Cấu trúc Dự án

```
Cinema-Book/
├── backend/                # Laravel Backend
│   ├── app/
│   │   ├── Http/Controllers/  # API Controllers
│   │   ├── Models/            # Eloquent Models
│   ├── database/
│   │   ├── migrations/        # Database schema
│   │   ├── seeders/           # Sample data
│   ├── routes/
│   │   └── api.php            # API routes
│   └── .env                   # Environment config
│
├── frontend/               # React Frontend
│   ├── public/
│   ├── src/
│   │   ├── components/        # Reusable components
│   │   ├── pages/             # Page components
│   │   ├── services/          # API services
│   │   ├── context/           # React Context
│   │   └── App.js             # Main app
│   └── package.json
│
├── README.md
└── SETUP_AND_USER_GUIDE.md   # File này
```

---

## 🔑 API Endpoints Quan trọng

### Authentication
- `POST /api/auth/register` - Đăng ký
- `POST /api/auth/login` - Đăng nhập
- `POST /api/logout` - Đăng xuất

### Movies
- `GET /api/movies` - Danh sách phim
- `GET /api/movies/{id}` - Chi tiết phim

### Showtimes
- `GET /api/showtimes/{id}/seats` - Sơ đồ ghế

### Bookings
- `POST /api/bookings/hold` - Giữ ghế tạm thời
- `POST /api/bookings/create` - Tạo booking

### Admin
- `GET /admin/dashboard/stats` - Thống kê dashboard
- `PUT /admin/bookings/{id}` - Cập nhật trạng thái booking

Chi tiết API xem tại: `API_Bilingual.md`

---

## 🐛 Xử lý Lỗi Thường gặp

### Lỗi: "SQLSTATE[HY000] [1049] Unknown database"
**Giải pháp:** Tạo database thủ công
```sql
CREATE DATABASE cinema_book;
```

### Lỗi: "npm ERR! code ELIFECYCLE"
**Giải pháp:** Xóa `node_modules` và cài lại
```bash
rm -rf node_modules package-lock.json
npm install
```

### Lỗi: "Class not found" hoặc "Target class does not exist"
**Giải pháp:** Chạy lại autoload
```bash
composer dump-autoload
```

### Lỗi: Không đăng nhập được Admin
**Giải pháp:** Kiểm tra role trong database
```sql
UPDATE users SET role = 'admin' WHERE email = 'admin@cinebook.com';
```

---

## 📞 Liên hệ & Hỗ trợ

- **Email hỗ trợ:** support@cinebook.com
- **Documentation:** Xem thêm tại `CineBook.pdf`
- **API Docs:** `INTEGRATED_APIS.md`

---

## 📝 Ghi chú

- Dữ liệu mẫu (seeder) bao gồm phim, rạp và suất chiếu cho Hà Nội và TP.HCM
- Hệ thống tự động cleanup các booking hết hạn sau 10 phút
- Admin có thể export dữ liệu dashboard ra CSV
- Frontend đã tối ưu cho cả Desktop và Mobile

---

**Chúc bạn triển khai thành công! 🎬🍿**
