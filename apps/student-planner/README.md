# Planner

<p align="center"><img src="assets/logo.png" width="120" alt="Planner" /></p>

Ứng dụng **React Native (Expo)** cho sinh viên và giảng viên. Lần đầu mở app, bạn chọn **Sinh viên** hoặc **Giảng viên**. Có thể chuyển lại trong **Cài đặt → Chế độ sử dụng**. Dữ liệu của mỗi chế độ được lưu riêng trên thiết bị.

## Chế độ giảng viên

- Lịch dạy theo tuần, xếp tiết một lần hoặc lặp hằng tuần, đổi ngày giờ hoặc phòng cho từng buổi và bật nhắc trước giờ dạy trên điện thoại.
- Danh sách lớp, nhập nhiều tên sinh viên cùng lúc, điểm danh có mặt, vắng, có phép và đi muộn.
- Sổ dạy học theo buổi, xem nội dung tiết trước và ghi việc cần làm cho tiết sau.
- Theo dõi bài chưa nộp, đã nộp và đã chấm. Sổ điểm quá trình · giữa kỳ · cuối kỳ với trọng số chọn cho từng lớp. Lưu điểm và nhận xét, xuất báo cáo lớp dạng CSV để mở bằng Excel.

## Chế độ sinh viên

**Hôm nay**
- Tổng quan trong ngày: tiết đang học / sắp học (kèm đếm ngược), bài tập cần chú ý, thời gian tập trung.
- Hiển thị họ tên, trường, lớp và học kỳ đang dùng.

**Học kỳ & hồ sơ**
- Nhiều học kỳ: môn học, lịch, bài tập và ghi chú tách riêng theo kỳ; có thể lưu trữ kỳ cũ.
- Sinh viên năm 2 trở đi nhập được GPA và số tín chỉ tích lũy của các kỳ trước để điểm tích lũy tính đúng.
- Điểm trung bình từng học kỳ và các học kỳ, thang 4, kèm xếp loại (Xuất sắc, Giỏi, Khá, Trung bình, Yếu, Kém).
- Hồ sơ sinh viên (họ tên, mã sinh viên, trường, lớp sinh hoạt); app nhắc điền khi mở lần đầu.

**Lịch học**
- Thời khóa biểu theo thứ, báo trùng giờ, nhắc trước giờ học (lặp hằng tuần).
- Lịch tháng xem bài tập và tiết học theo ngày.

**Môn học & điểm**
- Mỗi môn có màu, giảng viên, số tín chỉ (0 = không tính GPA) và **các cột điểm có trọng số**, có sẵn bộ 0.2 · 0.2 · 0.6, 0.3 · 0.7, 0.4 · 0.6 hoặc tự định nghĩa.
- Điểm môn = Σ(điểm × trọng số) ÷ Σ trọng số, quy đổi điểm chữ (A, B+, B... F) và thang 4, cho biết **điểm cần đạt** ở các cột còn lại.
- GPA tính theo tín chỉ; môn mới có một phần điểm được ghi là tạm tính.

**Bài tập**
- Loại (bài tập, thi, dự án), mức ưu tiên, mô tả, hạn nộp; nhắc trước hạn.
- Gom nhóm theo thời gian (quá hạn, hôm nay, ngày mai, tuần này...), lọc theo môn.

**Ghi chú**
- Gắn môn học, ghim, tìm kiếm.
- Checklist việc cần làm, **ảnh đính kèm** (chụp bảng, tài liệu hoặc chọn từ thư viện) và **tệp đính kèm** (PDF, Word, Excel, slide... tối đa 50 MB mỗi tệp); chạm vào tệp để mở hoặc chia sẻ sang app khác.

**Lịch thi**
- Mỗi kỳ thi có môn, loại (thi giữa kỳ / thi cuối kỳ / kiểm tra quá trình), ngày giờ, thời lượng, phòng thi, số báo danh, hình thức và danh sách đồ **mang theo** (thẻ sinh viên, máy tính...).
- Đếm ngược theo từng học kỳ; nhắc tối hôm trước thi (kèm các món chưa chuẩn bị) và trước giờ thi 2 tiếng; tóm tắt buổi sáng có cả kỳ thi trong ngày.

**Trợ lý AI (Google Gemini)**
- Tóm tắt ghi chú: đoạn tóm tắt, ý chính, từ khóa.
- Tạo câu hỏi ôn tập (trắc nghiệm và câu hỏi ngắn) và **làm bài chấm điểm**, nhớ điểm cao nhất.
- Lập kế hoạch ôn thi từ lịch thi và các ghi chú của môn, lưu thành ghi chú có checklist.
- Dùng khóa API của bạn (có gói miễn phí tại [Google AI Studio](https://aistudio.google.com/apikey)), nhập trong Cài đặt. Khóa lưu mã hóa trên máy, không nằm trong bản sao lưu. Chỉ nội dung bạn chọn gửi đi mới được gửi tới Gemini.

**Điểm danh**
- Mỗi môn đặt số buổi được vắng tối đa; bấm "Có mặt / Vắng" ngay trên trang Hôm nay hoặc trong chi tiết tiết học (xem lại 6 buổi gần nhất).
- Đồng hồ buổi vắng đổi màu xanh → vàng → đỏ, và gửi thông báo khi còn 1 buổi hoặc đã chạm giới hạn.

**Pomodoro**
- Tập trung, nghỉ ngắn, nghỉ dài; thời lượng tùy chỉnh; báo khi hết giờ kể cả lúc app chạy nền.
- Ghi nhận thời gian học **theo từng môn**, thống kê 7 ngày và **chuỗi ngày học liên tiếp**.

**Tổng kết tuần**
- Thời gian tập trung theo ngày, so với tuần trước (±%), số phiên, số ngày có học.
- Bài tập đến hạn trong tuần đã hoàn thành bao nhiêu, thời gian học theo môn, số buổi vắng; xem lại được các tuần trước.

**Thông báo**
- Nhắc giờ học, hạn nộp và **tóm tắt buổi sáng** ("Hôm nay có 3 tiết, 2 bài tập...") với giờ gửi tùy chỉnh.

**Cài đặt & dữ liệu**
- Giao diện sáng / tối / theo hệ thống, thời gian nhắc, thời lượng Pomodoro.
- Xuất và khôi phục bản sao lưu (JSON), xóa toàn bộ dữ liệu.

## Công nghệ

| Mảng | Thư viện |
|---|---|
| Nền tảng | Expo SDK 58, React Native 0.88, React 19, TypeScript |
| Điều hướng | React Navigation (bottom tabs + native stack) |
| Trạng thái & lưu trữ | Zustand + `persist` trên AsyncStorage |
| Thông báo | `expo-notifications` |
| AI | Google Gemini API (gọi trực tiếp REST), khóa lưu bằng `expo-secure-store` |
| Ảnh | `expo-image-picker`, `expo-file-system` |
| Giao diện | `@expo/vector-icons` (Ionicons), `react-native-svg`, `@react-native-community/datetimepicker` |

## Chạy dự án

Yêu cầu: Node.js 20+ và ứng dụng **Expo Go** trên điện thoại (hoặc giả lập Android / iOS).

```bash
git clone https://github.com/tranvanhuy-hichan/student-planner.git
cd student-planner
npm install
npx expo start
```

Quét mã QR bằng Expo Go. Một số lệnh hữu ích:

```bash
npx expo start --web     # xem nhanh trên trình duyệt
npx expo start --tunnel  # khi điện thoại và máy tính không cùng Wi-Fi
npx tsc --noEmit         # kiểm tra kiểu TypeScript
npx expo-doctor          # kiểm tra cấu hình và phiên bản thư viện
```

> Nếu Expo Go báo "signed in to Expo Go but not signed in to Expo CLI", chạy `npx expo login` bằng cùng tài khoản.

## Lưu ý

- Bản web không hẹn được thông báo. **Thông báo hẹn giờ** hoạt động đầy đủ trên thiết bị thật; trên Android, Expo Go bị hạn chế nên cần build bản cài đặt (development build hoặc APK) để dùng ổn định.
- **Camera và thư viện ảnh** cần chạy trên điện thoại thật. Trên bản web, ảnh được lưu dạng nhúng nên không bền bằng trên điện thoại.
- Date picker không chạy trên bản web.
- Dữ liệu chỉ nằm trên thiết bị. **Bản sao lưu hiện chỉ gồm dữ liệu dạng chữ, chưa gồm ảnh và tệp đính kèm** — chuyển sang máy khác thì ghi chú còn nhưng ảnh và tệp sẽ mất.
- Trên bản web, tệp đính kèm tối đa 1,5 MB và lưu trong bộ nhớ trình duyệt.

## Cấu trúc thư mục

```
App.tsx                      Điều hướng, nhắc điền hồ sơ, hẹn thông báo tóm tắt
src/
  store.ts                   Trạng thái toàn app (Zustand), học kỳ, thông báo, sao lưu
  types.ts                   Kiểu dữ liệu
  utils.ts                   Hằng số, định dạng thời gian, công thức điểm trung bình, xếp loại
  notifications.ts           Hẹn và hủy thông báo
  summary.ts                 Tóm tắt buổi sáng và bộ lên lịch tự động
  ai.ts                      Trợ lý AI (Gemini): khóa API, tóm tắt, câu hỏi ôn tập, kế hoạch ôn thi
  images.ts                  Chụp / chọn ảnh, chọn / mở tệp đính kèm và lưu bền trên máy
  dialog.ts                  Hộp thoại dùng chung cho điện thoại và web
  ui.tsx                     Bảng màu và các thành phần giao diện dùng chung
  DateTimeField.tsx          Ô chọn ngày giờ
  ImageViewer.tsx            Xem ảnh toàn màn hình
  screens/
    TodayScreen, ScheduleScreen, DeadlineScreen (tab "Bài tập"), NotesScreen, PomodoroScreen
    CalendarScreen, WeeklyReviewScreen, ExamListScreen, QuizScreen, SubjectListScreen, SemesterListScreen, SettingsScreen
    forms/                   Thêm / sửa môn học, tiết học, bài tập, ghi chú, học kỳ, hồ sơ
    details/                 Chi tiết môn học, tiết học, bài tập, ghi chú
```

## Hướng phát triển

- Widget màn hình chính hiện tiết sắp tới (cần build bản cài đặt riêng).
- Nhập thời khóa biểu hàng loạt từ sổ liên lạc / thời khóa biểu của trường (có bảng quy đổi tiết sang giờ).
- Nhập thời khóa biểu hàng loạt (CSV) và xuất lịch `.ics`.
- Việc con trong bài tập, bài tập lặp lại.
- Đồng bộ đám mây giữa nhiều thiết bị.

## Giấy phép

MIT, xem [LICENSE](LICENSE).

## Bản web cài được (PWA)

```bash
npm run build:web     # expo export -p web, rồi scripts/pwa.mjs thêm manifest, biểu tượng và service worker vào dist/
npm run serve:web     # xem thử ở http://localhost:8092
```

Đưa thư mục `dist/` lên bất kỳ hosting tĩnh nào có HTTPS đặt ở gốc tên miền (Vercel, Netlify, Cloudflare Pages, GitHub Pages bản tên miền riêng). Mở bằng Chrome hoặc Safari rồi chọn "Cài đặt ứng dụng" / "Thêm vào Màn hình chính". Sau lần mở đầu tiên app mở được cả khi mất mạng. Dữ liệu vẫn lưu trên trình duyệt của thiết bị. Trên web, thông báo nhắc lịch không hoạt động.
