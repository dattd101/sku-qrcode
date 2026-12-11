# QR Studio — Next.js 15

Ứng dụng tạo QR Code tĩnh từ URL, sử dụng App Router, TypeScript, Tailwind CSS và qrcode. Không cần API key, database hay biến môi trường.

## Cài đặt
Yêu cầu Node.js 20 trở lên và npm.

```bash
npm install
npm run dev
```
Mở http://localhost:3000.

## Production
```bash
npm run typecheck
npm run build
npm start
```
Có thể triển khai lên Vercel bằng cách import repository Next.js.

## Sử dụng
Nhập URL, chọn kích thước, màu tối và mức sửa lỗi, bấm Tạo mã QR. Tải PNG hoặc SVG. Thay đổi thiết lập rồi bấm tạo lại để cập nhật ảnh. QR chứa URL trực tiếp, không hỗ trợ đổi đích sau khi in hay thống kê lượt quét. URL không tự hết hạn nhưng trang đích có thể ngừng hoạt động. Nên quét thử trên điện thoại trước khi sử dụng.

## Kiểm thử thủ công
- Nhập example.com, tạo QR và kiểm tra đích https://example.com/.
- Nhập javascript:alert(1), kiểm tra thông báo lỗi.
- Chọn màu trắng, kiểm tra cảnh báo tương phản.
- Tải PNG và SVG, mở và quét thử cả hai.
- Kiểm tra nút đặt lại và giao diện trên màn hình nhỏ.

Không đóng gói node_modules; npm install sẽ tải các phụ thuộc. Các bước build và kiểm thử trình duyệt cần được thực hiện sau khi cài đặt.
