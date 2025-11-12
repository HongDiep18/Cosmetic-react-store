# Luồng Chatbot AI — Giới thiệu và mô tả chi tiết

## 📌 Mục tiêu

Mô tả luồng hoạt động của Chatbot AI trong ứng dụng: từ giao diện người dùng (frontend) → tới backend xử lý → tới mô-đun AI/NLP → trả kết quả về UI. Tập trung vào: kiến trúc, luồng dữ liệu, event sequence, state machine, các use-case chính, xử lý lỗi và hướng kiểm thử.

---

## 1. Tổng quan

Chatbot AI cung cấp giao tiếp theo ngôn ngữ tự nhiên giữa người dùng và hệ thống. Mục tiêu chính:

- Hỗ trợ khách hàng (FAQ, trạng thái đơn hàng, thông tin sản phẩm)
- Hỗ trợ admin (truy vấn nghiệp vụ, báo cáo nhanh)
- Tự động hoá tác vụ (gợi ý, phân loại, chuyển tiếp tới agent thực)

Luồng cơ bản:

1. Người dùng gửi tin nhắn từ UI (component Chatbot)
2. Frontend gửi request tới backend (API chat)
3. Backend nhận, tiền xử lý và/hoặc chuyển request tới service AI (local model hoặc external API như OpenAI)
4. Service AI trả về câu trả lời (text, rich content, action)
5. Backend xử lý response (chuyển định dạng, lưu log, quyết định action)
6. Frontend nhận response và render cho người dùng

---

## 2. Kiến trúc (components)

- Frontend (React)

  - `Chatbot.tsx` (UI): nhập tin nhắn, hiển thị luồng hội thoại, hint/quick replies, file upload
  - State: messages[], connectionStatus, isTyping, context/sessionId
  - Communication: axios/fetch → POST `/api/chat/message` hoặc websocket

- Backend (FastAPI)

  - Route: `/api/chat/message` (POST) — nhận message và trả response
  - Optional: WebSocket endpoint `/ws/chat` cho realtime typing/delivery
  - Controller: xử lý validation, session management, logging, gọi AI service

- AI Service

  - External API (OpenAI, Anthropic) hoặc internal model
  - Module: prompt builder, context window, tools/plugin calls

- Persistence

  - Store conversation logs, user metadata, rates
  - DB collection: `conversations` hoặc `chat_logs`

- Optional: Dispatcher/Worker
  - Xử lý bất đồng bộ, rate-limit, retry, retry queue cho các yêu cầu tới AI provider

---

## 3. Luồng dữ liệu chi tiết (Sequence)

1. User → Frontend

   - User nhập tin nhắn và ấn gửi
   - Frontend thêm message tạm (optimistic) vào `messages[]` với status `sending`

2. Frontend → Backend

   - POST /api/chat/message
   - Payload ví dụ:
     ```json
     {
       "session_id": "abc123",
       "user_id": "user-1",
       "message": "Tình trạng đơn hàng #ORD-123",
       "context": { "last_messages": [...] }
     }
     ```

3. Backend nhận

   - Validate payload
   - Retrieve/attach conversation context (last N messages) từ DB hoặc cache
   - Build prompt bằng Prompt Builder (chèn system instructions, user messages, metadata)
   - Optionally, log request to `chat_logs`

4. Backend → AI Service

   - Gọi API external hoặc module nội bộ với prompt
   - Nếu external: xử lý network retry, timeout
   - Nếu internal: gọi model inference, có thể async via worker

5. AI Service → Backend

   - Response có thể là: text, structured data (JSON action), hoặc cho biết cần chuyển agent
   - Ví dụ response: {"text":"Đơn hàng #ORD-123 đang giao","actions":[]}

6. Backend post-process

   - Nếu response chứa `action` (ví dụ: `lookup_order`, `open_ticket`) → thực hiện action (gọi orders API) và có thể gọi AI lại để hoàn thiện câu trả lời
   - Lưu response vào DB
   - Trả kết quả cho frontend

7. Frontend nhận kết quả
   - Update message status → `delivered`
   - Hiển thị message; nếu có quick-replies/hyperlinks thì render accordingly

---

## 4. Tương tác bất đồng bộ (Realtime)

- WebSocket được dùng nếu cần streaming (token streaming) hoặc typing indicators
- Sequence ví dụ (stream): Backend tạo kết nối stream tới OpenAI, truyền token dần dần tới frontend để hiển thị typing/streaming response

---

## 5. State Machine (ở mức UI và Backend)

UI message status transitions:

- draft -> sending -> delivered
- sending -> failed (retry option)

Conversation session states (backend):

- new -> active -> idle -> archived

Handler states for a message pipeline:

- RECEIVED -> VALIDATED -> SENT_TO_AI -> AI_RESPONSE_RECEIVED -> POST_PROCESSED -> RESPONDED

---

## 6. API Endpoints (gợi ý)

| Method | Endpoint                         | Mô tả                                         |
| ------ | -------------------------------- | --------------------------------------------- |
| POST   | `/api/chat/message`              | Gửi message, nhận response trả về ngay (sync) |
| POST   | `/api/chat/message/async`        | Gửi message bất đồng bộ, trả về task-id       |
| GET    | `/api/chat/history/{session_id}` | Lấy lịch sử hội thoại                         |
| WS     | `/ws/chat?session_id=...`        | Realtime: nhận/stream response và typing      |

Payloads/Responses mẫu (sync):
Request:

```json
{ "session_id": "s1", "user_id": "u1", "message": "Xin chào" }
```

Response:

```json
{
  "message_id": "m2",
  "text": "Xin chào! Tôi có thể giúp gì cho bạn?",
  "actions": [],
  "timestamp": "..."
}
```

---

## 7. Use-cases & Kịch bản (Examples)

UC1 - Hỏi trạng thái đơn hàng

1. User: "Đơn hàng #ORD-123 ở đâu?"
2. Backend: prompt builder + attach last messages
3. AI trả lời: "Đơn hàng đang trong trạng thái Giao - Shipper ABC, dự kiến ..." hoặc trả về action `lookup_order` nếu cần
4. Nếu action: backend gọi Orders API, gom data, trả lại message hoàn chỉnh

UC2 - FAQ về sản phẩm

1. User: "Sản phẩm X có dùng cho da nhạy cảm không?"
2. AI trả lời dựa trên knowledge base (có thể tích hợp vector search)

UC3 - Chuyển agent

1. AI/Rule detect user cần trợ giúp chuyên sâu
2. Backend tạo ticket và chuyển cuộc hội thoại tới agent thực
3. Thông báo cho user: "Tôi đã chuyển bạn tới nhân viên hỗ trợ"

---

## 8. Xử lý lỗi & an toàn

- Timeout/Retry: cho các cuộc gọi tới AI provider (ex: timeout 15s, retry 2 lần với backoff)
- Rate limiting: giới hạn request / user / API key
- Validation: sanitize user input, xss-safe rendering
- Sensitive info: mask/avoid logging PII, support redaction
- Moderation: chạy check nội dung (toxic, policy) trước khi hiển thị

---

## 9. Logging, Tracking & Metrics

- Lưu `chat_logs` với: session_id, user_id, request, response, latency, model_used
- Metrics: avg latency, success rate, error rate, fallback count, escalations to human
- Tracing: dùng request-id để trace xuyên suốt frontend→backend→AI provider

---

## 10. Testing & QA

- Unit tests: prompt builder, response post-processing, action handling
- Integration tests: backend→AI provider (mocked), backend→orders API
- E2E tests: simulate conversation flows (happy path + edge cases)
- Load test: simulate many concurrent users to check rate limits and queueing

---

## 11. Demo / Try-it steps (ngắn)

1. Mở UI Chatbot (frontend)
2. Gửi câu hỏi: "Tình trạng đơn hàng #ORD-123"
3. Quan sát: message status (sending → delivered), response text, có hay không action
4. Kiểm tra logs backend: entry cho request/response, latency, api calls

---

## 12. Gợi ý cải tiến (tương lai)

- Thêm vector DB + semantic search để tăng độ chính xác trả lời sản phẩm/FAQ
- Thêm tool integrations (order lookup, refund initiation) để AI tự động thực thi
- Streaming token-level response cho UX mượt hơn
- Hệ thống fallback robust (canned answers, chuyển agent)

---

## 13. Tóm tắt nhanh (1-2 câu)

Chatbot AI kết hợp frontend (Chatbot UI), backend orchestration và một AI service để xử lý ngôn ngữ tự nhiên. Luồng chính là nhận message → dựng prompt + context → gọi AI → post-process → trả về UI; kèm theo lưu log, xử lý action và các cơ chế an toàn.

---

File created: `CHATBOT_FLOW.md` — bạn muốn tôi bổ sung ví dụ request/response cụ thể từ code hiện có (`src/components/Chatbot.tsx` hoặc backend `app/modules/chat`) không? Nếu có, tôi sẽ lấy nội dung file để đính kèm và update tài liệu.
