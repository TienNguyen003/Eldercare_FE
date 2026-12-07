# YÊU CẦU PHÁT TRIỂN BACKEND – DỰ ÁN ELDERCARE

> **Mục đích:** Đặc tả nghiệp vụ (BRD) gửi Backend triển khai **14 chức năng mới** chia **3 cấp độ**.
>
> **Frontend:** React 19 + TypeScript + Vite, MUI, RTK Query, React Hook Form + Yup. JWT lưu trong `localStorage`.
>
> **Yêu cầu:** Thiết kế API phù hợp để FE tích hợp, **không làm hỏng API cũ**.

## 1. Quy ước kỹ thuật chung

### 1.1 Base URL & Versioning
- Prefix: `/api/v1`
- Ví dụ: `GET /api/v1/elderly`

### 1.2 Định dạng phản hồi chuẩn
```typescript
export interface ApiResponse<T> {
  code: number;
  message: string;
  data: T;
}

export interface PagedData<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  size: number;
  number: number;
}
```

### 1.3 Xác thực & Phân quyền
- JWT Access + Refresh Token. Header: `Authorization: Bearer <accessToken>`.
- Endpoint cần có: `/auth/refresh`, `/auth/logout`, `/auth/forgot-password`, `/auth/reset-password`, `/auth/2fa/enable`, `/auth/2fa/verify`.
- Role: `ADMIN`, `CAREGIVER`, `FAMILY`, `ELDERLY`, `SUPER_ADMIN`.

### 1.4 Xử lý lỗi

## 2. Tổng quan 14 chức năng theo 3 cấp độ

| STT | Mã | Tên chức năng | Cấp độ | Ưu tiên |
|-----|----|---------------|--------|---------|
| 1 | F01 | Trung tâm cảnh báo thực thời | 1 | Cao |
| 2 | F02 | Lịch chăm sóc trực quan | 1 | Cao |
| 3 | F03 | Nhắc nhở & tuân thuốc | 1 | Cao |
| 4 | F04 | Hóa đơn / biên lai & cổng thanh toán | 1 | Cao |
| 5 | F05 | Quên mật khẩu & 2FA | 1 | Cao |
| 6 | F06 | Đề xuất kế hoạch chăm sóc từ đánh giá | 2 | Trung bình |
| 7 | F07 | Tương tác & đồng ý trung tâm - người nhà | 2 | Trung bình |
| 8 | F08 | Báo cáo nâng cao & xuất PDF | 2 | Trung bình |
| 9 | F09 | Kiểm tra tương tác thuốc | 2 | Trung bình |
| 10 | F10 | Cảnh báo chỉ số sinh hiệu vượt ngưỡng | 2 | Trung bình |
| 11 | F11 | Khám từ xa / gọi video | 3 | Thấp |
| 12 | F12 | Đồ đeo & IoT kết nối | 3 | Thấp |
| 13 | F13 | API cho app di động nhân viên | 3 | Thấp |
| 14 | F14 | Dự báo rủi ro sức khỏe (AI/ML) | 3 | Thấp |

### CẤP ĐỘ 1 – NÊN LÀM NGAY

#### F01. Trung tâm cảnh báo thực thời

**Mô tả:** Đẩy cảnh báo khi có sự cố, sinh hiệu bất thường, thuốc quá giờ chưa xác nhận. Nhân viên/Admin xem và đánh dấu "đã xử lý".

**Actor:** ADMIN, CAREGIVER

**Yêu cầu:**
1. Tự động tạo alert khi VitalSign vượt ngưỡng; MedicationSchedule quá giờ và chưa `TAKEN`; IncidentReport severity CAO.
2. Mức độ: `CAO`, `TRUNG BÌNH`, `THẤP`.
3. Đánh dấu `READ` / `RESOLVED`.
4. Phân trang, lọc theo `elderlyId`, `severity`, `status`.

**API:**

| Method | Path | Mô tả | Query | Response |
|--------|------|-------|-------|----------|
| GET | `/api/v1/alerts` | Danh sách cảnh báo | `page, size, elderlyId?, severity?, status?` | `ApiResponse<PagedData<Alert>>` |
| GET | `/api/v1/alerts/unread-count` | Đếm chưa đọc | `userId` | `ApiResponse<number>` |
| PATCH | `/api/v1/alerts/{id}/read` | Đánh dấu đã đọc | id | `ApiResponse<void>` |
| PATCH | `/api/v1/alerts/{id}/resolve` | Đánh dấu đã xử lý | id | `ApiResponse<void>` |

**Bảo mật:** ADMIN/CAREGIVER xem/resolve toàn bộ; FAMILY chỉ xem alert của elderly mình phụ trách.

**Ghi chú:** Real-time qua WebSocket `/ws/alerts` hoặc SSE `/api/v1/alerts/stream`.

#### F02. Lịch chăm sóc trực quan

**Mô tả:** Xem ca chăm sóc, công việc, lịch thuốc theo ngày/tuần/tháng. Kéo-thả thay đổi giờ, phân công nhân viên, xem đụng điểm ca.

**Actor:** ADMIN, CAREGIVER

#### F03. Nhắc nhở & theo dõi tuân thuốc

**Mô tả:** Gửi nhắc nhở uống thuốc (push/SMS/email), ghi nhận trạng thái đã uống/bỏ lỡ/muộn, báo cáo tỉ lệ tuân thuốc, cảnh báo bỏ lỡ liên tục.

**Actor:** CAREGIVER, FAMILY, ELDERLY (xem)

**Yêu cầu:**
1. Khi đến `timeToTake` của `MedicationSchedule`, tạo nhắc nhở.
2. Xác nhận trạng thái: `TAKEN`, `MISSED`, `LATE`.
3. Tỉ lệ tuân thuốc = (số lần đúng / tổng số lần) × 100 theo ngày/tuần/tháng.
4. Cảnh báo nếu bỏ lỡ ≥ 2 lần liên tiếp.

**API:**

| Method | Path | Mô tả | Query / Body | Response |
|--------|------|-------|--------------|----------|
| GET | `/api/v1/medication-adherence/{elderlyId}` | Lịch sử tuân thuốc | `from, to` | `ApiResponse<MedicationAdherence[]>` |
| POST | `/api/v1/medication-adherence/{scheduleId}/confirm` | Xác nhận uống/bỏ lỡ | body: `{ status, note?, confirmedAt? }` | `ApiResponse<MedicationSchedule>` |
| GET | `/api/v1/medication-adherence/report/{elderlyId}` | Báo cáo tỉ lệ tuân thuốc | `period: DAILY\|WEEKLY\|MONTHLY` | `ApiResponse<AdherenceReportDto>` |
| POST | `/api/v1/medication-adherence/reminders` | Gửi nhắc nhở | body: `ReminderSendDto` | `ApiResponse<void>` |

#### F04. Hóa đơn / biên lai & cổng thanh toán

**Mô tả:** Sinh hóa đơn PDF sau thanh toán thành công; lưu lịch sử hóa đơn; hỗ trợ thanh toán online (MoMo/Zalopay/VNPAY); thống kê nợ công/đã thu.

**Actor:** ADMIN, FAMILY (thanh toán)

**Yêu cầu:**
1. Mỗi `Payment` thành công sinh một `Invoice` (mã, ngày, tổng tiền, chi tiết, trạng thái).
2. Xuất PDF có logo, thông tin elderly, bảng chi tiết, chữ ký số (nếu có).
3. Tạo `PaymentIntent` với cổng thanh toán, nhận webhook callback.
4. `Payment.status`: `PENDING`, `PAID`, `FAILED`, `REFUNDED`.

**API:**

| Method | Path | Mô tả | Query / Body | Response |
|--------|------|-------|--------------|----------|
| POST | `/api/v1/payments` | Tạo yêu cầu thanh toán | body: `PaymentCreateDto` | `ApiResponse<Payment>` |
| POST | `/api/v1/payments/{id}/invoice` | Sinh hóa đơn PDF | id | `ApiResponse<InvoiceDto>` (có fileUrl) |
| GET | `/api/v1/invoices` | Danh sách hóa đơn | `page, size, elderlyId?, status?` | `ApiResponse<PagedData<Invoice>>` |
| GET | `/api/v1/invoices/{id}/pdf` | Tải PDF hóa đơn | id | file pdf (attachment) |
| POST | `/api/v1/payments/webhook/{gateway}` | Nhận callback cổng thanh toán | body webhook | `ApiResponse<void>` |
| GET | `/api/v1/payments/debt-summary/{elderlyId}` | Tóm tắt nợ công | id elderly | `ApiResponse<DebtSummaryDto>` |

**Ghi chú:** Lưu file PDF (local/S3), trả về `fileUrl` để FE tải.

#### F05. Quên mật khẩu & Xác thực hai lớp (2FA)


### CẤP ĐỘ 2 – NĂNG TẦM NGHIỆP VỤ

#### F06. Đề xuất kế hoạch chăm sóc từ đánh giá

**Mô tả:** Dựa trên đánh giá chức năng (ADL), tinh thần và bệnh lý, hệ thống đề xuất mục cần chăm sóc. Nhân viên duyệt và chuyển thành CarePlan.

**Actor:** CAREGIVER, ADMIN

**Yêu cầu:**
1. Nhận `elderlyId`, lấy `FunctionalAssessment`, `MentalHealthAssessment`, `ElderlyDisease` gần nhất.
2. Áp dụng quy tắc (ADL < 40 → hỗ trợ tắm, di chuyển; DepressionScore cao → hỗ trợ tinh thần).
3. Trả về `CarePlanItemProposal` (mục chăm sóc, tần suất, mô tả, ưu tiên).
4. Nhân viên chọn mục → sinh thành `CarePlan`.

**API:**

| Method | Path | Mô tả | Body | Response |
|--------|------|-------|------|----------|
| GET | `/api/v1/care-plans/proposals/{elderlyId}` | Lấy đề xuất kế hoạch | id elderly | `ApiResponse<CarePlanProposalDto[]>` |
| POST | `/api/v1/care-plans/proposals/{elderlyId}/approve` | Duyệt & tạo kế hoạch | `{ selectedProposalIds[], notes? }` | `ApiResponse<CarePlan>` |

#### F07. Tương tác & đồng ý trung tâm – người nhà

**Mô tả:** Người nhà xem tiến độ ca, sinh hiệu, ảnh/video, ký đồng ý điện tử thay đổi kế hoạch, gửi yêu cầu chỉnh sửa dịch vụ.

**Actor:** FAMILY, CAREGIVER, ADMIN

**Yêu cầu:**
1. Người nhà xem `Elderly` mà họ là `familyUserId`.
2. Gửi `FamilyRequest` thay đổi dịch vụ, tăng/giảm ca, phản hồi ý kiến.
3. Ký `ElectronicConsent` khi trung tâm chỉnh sửa CarePlan liên quan.
4. Thống kê yêu cầu chờ xử lý.

**API:**

| Method | Path | Mô tả | Query / Body | Response |
|--------|------|-------|--------------|----------|
| GET | `/api/v1/family/elderlies` | Danh sách elderly phụ trách | `page, size` | `ApiResponse<PagedData<Elderly>>` |
| GET | `/api/v1/family/requests` | Danh sách yêu cầu | `page, size, status?` | `ApiResponse<PagedData<FamilyRequest>>` |
| POST | `/api/v1/family/requests` | Tạo yêu cầu mới | body: `FamilyRequestCreateDto` | `ApiResponse<FamilyRequest>` |
| PATCH | `/api/v1/family/requests/{id}/respond` | Trung tâm phản hồi | `{ status: APPROVED\|REJECTED, responseNote }` | `ApiResponse<FamilyRequest>` |
| POST | `/api/v1/consents` | Ký đồng ý điện tử | body: `ElectronicConsentCreateDto` | `ApiResponse<ElectronicConsent>` |
| GET | `/api/v1/consents/elderly/{elderlyId}` | Lịch sử đồng ý | id elderly | `ApiResponse<ElectronicConsent[]>` |

#### F08. Báo cáo nâng cao & xuất PDF

**Mô tả:** Báo cáo theo khoảng thời gian tùy chọn, xuất PDF in được, gửi báo cáo tự động qua email theo lịch, theo dõi KPI.

**Actor:** ADMIN, SUPER_ADMIN

**Yêu cầu:**
1. Lọc theo `fromDate`, `toDate`, `elderlyId`, `caregiverId`.
2. Xuất PDF có biểu đồ: elderly theo trạng thái, doanh thu theo tháng, sự cố theo mức độ, tỉ lệ hoàn thành ca, tỉ lệ tuân thuốc.
3. Gửi báo cáo định kỳ qua email (cron job).
4. Lưu lịch sử xuất báo cáo (`ReportJob`).

**API:**

| Method | Path | Mô tả | Query / Body | Response |
|--------|------|-------|--------------|----------|
| GET | `/api/v1/reports/overview` | Dữ liệu tổng hợp báo cáo | `from, to, elderlyId?, caregiverId?` | `ApiResponse<ReportOverviewDto>` |
| POST | `/api/v1/reports/export/pdf` | Xuất báo cáo PDF | body: `ReportExportDto` | `ApiResponse<ReportFileDto>` (fileUrl) |
| GET | `/api/v1/reports/history` | Lịch sử xuất báo cáo | `page, size` | `ApiResponse<PagedData<ReportJob>>` |
| POST | `/api/v1/reports/schedule` | Lên lịch gửi báo cáo email | body: `ReportScheduleDto` | `ApiResponse<void>` |

#### F09. Kiểm tra tương tác thuốc & alerts thuốc

**Mô tả:** Khi kê đơn/lập lịch thuốc, cảnh báo tương tác thuốc, thuốc trùng lâm, liều vượt ngưỡng an toàn.

**Actor:** CAREGIVER, ADMIN

**Yêu cầu:**
1. Có bảng `DrugInteraction` và `MaxDosage`.

### CẤP ĐỘ 3 – DÀI HẠN / PHÂN BỐ SẢN PHẨM

#### F11. Khám từ xa / gọi video (Telehealth)

**Mô tả:** Kết nối bác sĩ – người cao tuổi – người nhà qua gọi video, ghi chú chẩn đoán từ xa, gửi đơn thuốc điện tử.

**Actor:** DOCTOR, CAREGIVER, FAMILY, ELDERLY

**Yêu cầu:**
1. Tạo cuộc hẹn `TelehealthAppointment` (ngày giờ, bác sĩ, elderly, liên kết gọi video).
2. Sau cuộc gọi, bác sĩ ghi `TelehealthNote` (chẩn đoán, chỉ định, đơn thuốc điện tử).
3. Lưu thông tin phiên gọi (thời gian, ghi Record nếu có) cho lưu trữ y tế.

**API:**

| Method | Path | Mô tả | Body | Response |
|--------|------|-------|------|----------|
| POST | `/api/v1/telehealth/appointments` | Tạo cuộc hẹn gọi video | body: `TelehealthAppointmentCreateDto` | `ApiResponse<TelehealthAppointment>` |
| GET | `/api/v1/telehealth/appointments/{elderlyId}` | Lịch hẹn của elderly | id elderly | `ApiResponse<TelehealthAppointment[]>` |
| POST | `/api/v1/telehealth/notes` | Ghi chú chẩn đoán từ xa | body: `TelehealthNoteCreateDto` | `ApiResponse<TelehealthNote>` |
| GET | `/api/v1/telehealth/notes/{appointmentId}` | Xem ghi chú cuộc hẹn | id appointment | `ApiResponse<TelehealthNote>` |

#### F12. Đồ đeo & IoT kết nối (Smartwatch / IoT)

**Mô tả:** Nhập dữ liệu sinh hiệu tự động từ thiết bị đeo vào hệ thống, phát hiện rủi ro bằng quy tắc đơn giản.

**Actor:** CAREGIVER, ADMIN (system)

**Yêu cầu:**

#### F13. API cho app di động nhân viên (Mobile/PWA)

**Mô tả:** API tối thiểu cho nhân viên chăm sóc trên thiết bị di động: xem công việc, đánh dấu hoàn thành, nhập chỉ số, ghi sự cố.

**Actor:** CAREGIVER

**Yêu cầu:**
1. API轻量, ít dữ liệu trả về, hỗ trợ offline sync (trả về `lastSyncedAt`).
2. Danh sách công việc hôm nay của caregiver (`MyTasksToday`).
3. Đánh dấu công việc hoàn thành/bỏ lỡ từ mobile.
4. Nhập chỉ số sinh hiệu nhanh (`QuickVitalSign`).
5. Ghi sự cố nhanh (`QuickIncident`).
6. Xem thông tin elderly được phân công (hạn chế dữ liệu nhạy cảm).

**API:**

| Method | Path | Mô tả | Query / Body | Response |
|--------|------|-------|--------------|----------|
| GET | `/api/v1/mobile/caregiver/tasks/today` | Công việc hôm nay | query: `caregiverId` | `ApiResponse<MobileTaskDto[]>` |
| PATCH | `/api/v1/mobile/caregiver/tasks/{id}/status` | Cập nhật trạng thái công việc | body: `{ status }` | `ApiResponse<void>` |
| POST | `/api/v1/mobile/vital-signs/quick` | Nhập chỉ số nhanh | body: `QuickVitalSignDto` | `ApiResponse<VitalSign>` |
| POST | `/api/v1/mobile/incidents/quick` | Ghi sự cố nhanh | body: `QuickIncidentDto` | `ApiResponse<IncidentReport>` |
| GET | `/api/v1/mobile/sync` | Đồng bộ dữ liệu thay đổi | query: `since` (timestamp) | `ApiResponse<MobileSyncDto>` |

#### F14. Dự báo rủi ro sức khỏe (AI/ML Risk Scoring)

**Mô tả:** Dựa trên lịch sử bệnh lý, chỉ số sinh hiệu, tuân thuốc để dự báo nguy cơ ngã, nhiễm trùng tái, bệnh mạn tính cấp tính.

**Actor:** ADMIN, DOCTOR, CAREGIVER (xem chỉ số rủi ro)

**Yêu cầu:**

## 3. Yêu cầu phi chức năng (Non-functional Requirements)

| Tiêu chí | Yêu cầu |
|----------|---------|
| **Bảo mật** | Mã hóa dữ liệu nhạy cảm (CMND, số thẻ, historial y tế). JWT access ngắn hạn (15–30 phút), refresh dài hạn. Rate limit cho auth endpoints. |
| **Hiệu suất** | API danh sách phân trang mặc định, tối đa 50 bản ghi/trang. Truy vấn báo cáo cần index thích hợp. |
| **Khả năng mở rộng** | Thiết kế module rõ ràng (auth, elderly, medication, payment, report, alert…), microservice-ready. |
| **Khả năng quan sát** | Log request/response (trừ dữ liệu nhạy cảm), theo dõi latency, error rate. |
| **Tương thích** | Không thay đổi/xóa API cũ đang dùng bởi FE. API mới phải backward compatible. |
| **Ngôn ngữ** | Thông điệp lỗi/thành công bằng tiếng Việt, không hardcode tiếng Anh vào response message. |

## 4. Tiêu chí chấp nhận (Acceptance Criteria)

Backend giao hàng hoàn tất khi:

1. Swagger UI đầy đủ tất cả 14 chức năng, có thể test trực tiếp trên Swagger.
2. Tất cả endpoint trả về định dạng `ApiResponse<T>` và mã HTTP chuẩn.
3. Có unit test cho controller/service nghiệp vụ quan trọng (thanh toán, cảnh báo, tuân thuốc, 2FA).
4. Có migration script tạo bảng mới và seed dữ liệu mặc định (ngưỡng sinh hiệu, tương tác thuốc, roles…).
5. Handoff document kèm Postman collection hoặc Swagger JSON để FE tích hợp.
6. Không làm hỏng các API cũ đang dùng bởi frontend.

## 5. File docs đầu ra mong muốn

Backend cung cấp 1 file Markdown (hoặc thư mục docs) chứa:

1. Swagger/OpenAPI JSON/YAML (hoặc link Swagger UI).
2. ERD cập nhật cho các bảng mới.
3. Hướng dẫn cài đặt biến môi trường (API gateway, cổng thanh toán, SMTP, WebSocket/SSE nếu có).
4. Danh sách API mới đã triển khai kèm ví dụ curl.

---

**Lưu ý:** Vui lòng xem xét và xác nhận lại endpoint, DTO và nghiệp vụ trước khi bắt đầu code. Nếu có trường cần bổ sung hoặc điều chỉnh, hãy phản hồi lại để đồng bộ với Frontend trước khi triển khai.

1. Tính điểm rủi ro `RiskScore` cho mỗi elderly theo tháng (0–100).
2. Yếu tố đầu vào: tuổi, bệnh lý, ADL gần đây, VitalSign trung bình, tỉ lệ tuân thuốc, số sự cố gần đây.
3. Phân loại: `THẤP`, `TRUNG BÌNH`, `CAO`.
4. Danh sách elderly rủi ro cao để can thiệp sớm.

**API:**

| Method | Path | Mô tả | Query / Body | Response |
|--------|------|-------|--------------|----------|
| GET | `/api/v1/risk-scores` | Danh sách điểm rủi ro | `page, size, riskLevel?` | `ApiResponse<PagedData<RiskScoreDto>>` |
| GET | `/api/v1/risk-scores/{elderlyId}` | Chi tiết rủi ro của elderly | id elderly | `ApiResponse<RiskScoreDetailDto>` |
| POST | `/api/v1/risk-scores/calculate` | Tính toán lại điểm rủi ro (batch) | body: `{ elderlyIds[], recalculateAll? }` | `ApiResponse<CalculationResultDto>` |

1. Đăng ký thiết bị `IoTDevice` gán cho elderly.
2. Nhận dữ liệu từ thiết bị qua API (MQTT/HTTP webhook) hoặc nhập thủ công.
3. Dữ liệu tự động sinh `VitalSign` và kiểm tra ngưỡng (liên quan F10).
4. Lịch sử dữ liệu thiết bị truy xuất theo thời gian.

**API:**

| Method | Path | Mô tả | Body | Response |
|--------|------|-------|------|----------|
| POST | `/api/v1/iot/devices` | Đăng ký thiết bị IoT | body: `IoTDeviceCreateDto` | `ApiResponse<IoTDevice>` |
| GET | `/api/v1/iot/devices/{elderlyId}` | Thiết bị của elderly | id elderly | `ApiResponse<IoTDevice[]>` |
| POST | `/api/v1/iot/data/ingest` | Nhận dữ liệu từ thiết bị | body: `IoTDataIngestDto` | `ApiResponse<VitalSign>` |
| GET | `/api/v1/iot/data/{deviceId}` | Lịch sử dữ liệu thiết bị | id device, `from, to` | `ApiResponse<IoTDataPoint[]>` |

2. Khi tạo `Prescription` hoặc `MedicationSchedule`, kiểm tra từng cặp thuốc với thuốc đang dùng của elderly.
3. Nếu rủi ro, trả về cảnh báo trước khi lưu (hoặc lưu với status `PENDING_REVIEW`).
4. Xem lại danh sách cảnh báo thuốc.

**API:**

| Method | Path | Mô tả | Query / Body | Response |
|--------|------|-------|--------------|----------|
| POST | `/api/v1/medications/check-interaction` | Kiểm tra tương tác trước khi kê | body: `{ elderlyId, medicationIds[], dosage[] }` | `ApiResponse<DrugInteractionCheckDto>` |
| GET | `/api/v1/medications/alerts/{elderlyId}` | Danh sách cảnh báo thuốc | id elderly | `ApiResponse<MedicationAlertDto[]>` |
| GET | `/api/v1/drug-interactions` | Danh sách tương tác thuốc | `page, size, q?` | `ApiResponse<PagedData<DrugInteraction>>` |

#### F10. Cảnh báo chỉ số sinh hiệu vượt ngưỡng

**Mô tả:** Thiết lập ngưỡng cảnh báo cho mỗi elderly. Khi nhập chỉ số mới vượt ngưỡng, tạo cảnh báo cao và thông báo bác sĩ / nhân viên trực.

**Actor:** CAREGIVER, ADMIN, DOCTOR (nếu có)

**Yêu cầu:**
1. Mỗi elderly có `VitalSignThreshold` tùy chỉnh (huyết áp, nhịp tim, nhiệt độ, đường huyết…). Nếu không có, dùng ngưỡng mặc định.
2. Khi tạo `VitalSign`, so sánh ngưỡng. Nếu vượt → tạo `HealthAlert` severity `CAO`.
3. Danh sách chỉ số bất thường hiển thị Dashboard và Alert Center.

**API:**

| Method | Path | Mô tả | Query / Body | Response |
|--------|------|-------|--------------|----------|
| GET | `/api/v1/vital-signs/thresholds/{elderlyId}` | Lấy ngưỡng cảnh báo | id elderly | `ApiResponse<VitalSignThreshold>` |
| PUT | `/api/v1/vital-signs/thresholds/{elderlyId}` | Cập nhật ngưỡng | body: `VitalSignThresholdUpdateDto` | `ApiResponse<VitalSignThreshold>` |
| GET | `/api/v1/vital-signs/abnormal` | Danh sách chỉ số bất thường | `page, size, elderlyId?` | `ApiResponse<PagedData<VitalSign>>` |
| POST | `/api/v1/vital-signs` | Nhập chỉ số mới (tự động kiểm tra) | body: `VitalSignCreateDto` | `ApiResponse<VitalSign>` |

**Mô tả:** Khôi phục tài khoản qua email; bật/tắt 2FA (OTP email hoặc authenticator).

**Actor:** Tất cả người dùng

**Yêu cầu:**
1. `Forgot password`: gửi OTP reset về email, hết hạn 15 phút, đặt lại mật khẩu mới.
2. `2FA`: bật/tắt xác thực hai lớp; sau mật khẩu đúng, yêu cầu OTP 6 số.
3. Lưu `isTwoFactorEnabled` trong bảng `User`.
4. Giới hạn số lần yêu cầu OTP (rate limit) ngăn brute-force.

**API:**

| Method | Path | Mô tả | Body | Response |
|--------|------|-------|------|----------|
| POST | `/api/v1/auth/forgot-password` | Yêu cầu reset mật khẩu | `{ email }` | `ApiResponse<void>` |
| POST | `/api/v1/auth/reset-password` | Đặt lại mật khẩu | `{ token, newPassword }` | `ApiResponse<void>` |
| POST | `/api/v1/auth/2fa/enable` | Bật 2FA | `{ userId, password }` | `ApiResponse<TwoFactorSetupDto>` |
| POST | `/api/v1/auth/2fa/verify` | Xác thực OTP 2FA | `{ userId, otp }` | `ApiResponse<TokenResponse>` |
| POST | `/api/v1/auth/2fa/disable` | Tắt 2FA | `{ userId, password, otp }` | `ApiResponse<void>` |


**Yêu cầu:**
1. Truy vấn `CareSchedule` và `CareTask` trong khoảng `startDate`–`endDate`.
2. Trả về sự kiện: id, title, start, end, caregiverId, elderlyId, status, color.
3. Tạo/cập nhật/xóa sự kiện từ view lịch.
4. Kiểm tra trùng ca: CAREGIVER không nhận 2 ca cùng khung giờ.

**API:**

| Method | Path | Mô tả | Query / Body | Response |
|--------|------|-------|--------------|----------|
| GET | `/api/v1/calendar/events` | Sự kiện lịch | `start, end, caregiverId?, elderlyId?` | `ApiResponse<CalendarEvent[]>` |
| POST | `/api/v1/calendar/events` | Tạo sự kiện | body: `CalendarEventCreateDto` | `ApiResponse<CalendarEvent>` |
| PUT | `/api/v1/calendar/events/{id}` | Cập nhật sự kiện | body: `CalendarEventUpdateDto` | `ApiResponse<CalendarEvent>` |
| DELETE | `/api/v1/calendar/events/{id}` | Xóa sự kiện | id | `ApiResponse<void>` |
| GET | `/api/v1/care-schedules/availability` | Kiểm tra trùng ca | `caregiverId, start, end` | `ApiResponse<boolean>` |

**DTO:** `CalendarEvent` có `type` (`CARE_SCHEDULE`, `CARE_TASK`, `MEDICATION`), `title`, `start`, `end`, `caregiverId`, `elderlyId`, `status`.

- Mã HTTP chuẩn + `ApiResponse` với `message` tiếng Việt.
- 400, 401, 403, 404, 409, 500.

### 1.5 Swagger / OpenAPI
- Swagger UI tại `/swagger-ui` hoặc `/api/docs`. Mô tả tiếng Việt, ví dụ request/response, role yêu cầu.

### 1.6 Logging & Audit
- Ghi Audit Log cho CREATE/UPDATE/DELETE (actor, action, entityType, entityId, details, createdAt).
- Soft delete (`isDeleted` / `deletedAt`), không hard delete dữ liệu quan trọng.
