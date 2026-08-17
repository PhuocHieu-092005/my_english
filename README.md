# English Interview Practice - Merchandiser / Order Management

Website luyện phỏng vấn tiếng Anh dành cho vị trí Merchandiser / Quản lý đơn hàng. Được xây dựng bằng React + Vite.

---

## Tính năng nổi bật (Features)

*   **Interview Practice**: Luyện tập 18 câu hỏi phỏng vấn thường gặp kèm dịch nghĩa câu hỏi và đáp án mẫu (Tiếng Anh + Tiếng Việt).
*   **Mock Interview**: Chế độ phỏng vấn giả định xáo trộn câu hỏi ngẫu nhiên, ẩn dịch nghĩa để luyện phản xạ nói trực tiếp.
*   **Text-to-Speech (Đọc thành tiếng)**: Phát âm tiếng Anh chuẩn (en-US) cho câu hỏi và câu trả lời. Có tùy chọn tốc độ đọc (**Slow** - 0.75x hoặc **Normal** - 0.95x) và tính năng tự động đọc (**Auto-Read**) khi đổi câu hỏi trong chế độ phỏng vấn giả định.
*   **Vocabulary (Từ vựng chuyên ngành)**: Danh sách từ vựng được phân loại theo các chủ đề: *Order, Production, Communication, Problem Solving, Office, Interview*. Hỗ trợ thanh tìm kiếm thời gian thực (Anh - Việt) và lọc theo phân loại.
*   **Vocabulary Flashcards (Thẻ ghi nhớ)**: Luyện học từ vựng nhanh trên điện thoại với giao diện ẩn/hiện nghĩa và câu ví dụ, hỗ trợ tính năng xáo trộn ngẫu nhiên.
*   **Vocabulary Progress**: Đánh dấu từ vựng đã nhớ và theo dõi tiến độ học tập trực quan.
*   **Useful Sentence Patterns**: Cheatsheet 20 mẫu câu hữu ích kèm ví dụ thực tế liên quan đến Merchandiser giúp tự xây dựng câu trả lời.
*   **Quick Sentence Builder (Tự ghép câu)**: Công cụ lắp ghép câu nói tiếng Anh từ 3 nhóm từ cụ thể (*Start*, *Action*, *Object*) kèm nút phát âm.
*   **Emergency English & Ending Phrases**: Bộ thẻ cheatsheets giúp ứng biến khi nghe không rõ hoặc kết thúc phỏng vấn lịch thiệp.
*   **localStorage Persistence**: Lưu trữ tiến trình học tập của câu hỏi (`interview_question_progress`) và từ vựng (`interview_vocabulary_progress`) riêng biệt, không bị mất khi tải lại trang.

---

## 1. Cách chạy local

Để chạy ứng dụng ở môi trường phát triển cục bộ:

```bash
# 1. Cài đặt các thư viện phụ thuộc
npm install

# 2. Khởi động môi trường phát triển local
npm run dev
```

Sau khi khởi chạy, truy cập vào đường link local hiển thị trên terminal (thường là `http://localhost:5173`).

---

## 2. Cách build dự án

Để tạo mã nguồn tối ưu cho môi trường production:

```bash
npm run build
```

---

## 3. Thư mục chứa tệp tin build

Sau khi build thành công, toàn bộ các tệp tin tĩnh (HTML, JS, CSS) sẽ được tạo ra tại thư mục:

```text
dist/
```

Đây là thư mục bạn sẽ sử dụng để deploy lên các dịch vụ hosting tĩnh.

---

## 4. Cách deploy lên Vercel

### Cách 1: Sử dụng Vercel CLI (Nhanh nhất từ Terminal)

1. Cài đặt Vercel CLI:
   ```bash
   npm install -g vercel
   ```
2. Đăng nhập và deploy dự án:
   ```bash
   vercel
   ```
3. Làm theo hướng dẫn trên màn hình:
   - *Link to existing project?* Chọn **No**
   - *Project Name:* Để mặc định hoặc nhập tên dự án mới
   - *In which directory is your code located?* Chọn `./`
   - *Want to modify these settings?* Chọn **No** (Vercel tự động nhận diện Vite project và cấu hình lệnh build là `npm run build` và thư mục output là `dist`)
4. Để deploy lên môi trường Production chính thức:
   ```bash
   vercel --prod
   ```

### Cách 2: Deploy từ Github (Tự động cập nhật khi đẩy code)

1. Đẩy mã nguồn lên một kho lưu trữ GitHub mới.
2. Truy cập [Vercel Dashboard](https://vercel.com/dashboard) và đăng nhập bằng tài khoản GitHub.
3. Nhấp vào **Add New** -> **Project**.
4. Import kho lưu trữ của bạn.
5. Vercel sẽ tự cấu hình sẵn Framework Preset là **Vite**. Nhấn **Deploy**.

---

## 5. Cách deploy lên Netlify

### Cách 1: Sử dụng Netlify CLI

1. Cài đặt Netlify CLI:
   ```bash
   npm install -g netlify-cli
   ```
2. Đăng nhập tài khoản Netlify:
   ```bash
   netlify login
   ```
3. Khởi tạo dự án mới và deploy:
   ```bash
   netlify init
   ```
4. Khi deploy, Netlify sẽ yêu cầu bạn cung cấp:
   - Lệnh build: `npm run build`
   - Thư mục publish: `dist`

### Cách 2: Kéo và thả trực tiếp (Không cần Git)

1. Chạy lệnh `npm run build` trên máy cá nhân để tạo thư mục `dist`.
2. Đăng nhập vào [Netlify](https://www.netlify.com/).
3. Đi tới tab **Sites** và cuộn xuống phần **"Want to deploy a new site without connecting to Git? Drag and drop your site folder here"**.
4. Kéo toàn bộ thư mục `dist` và thả vào khu vực đó. Dự án của bạn sẽ được deploy ngay lập tức!
