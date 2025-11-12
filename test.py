import google.generativeai as genai

# Dán API key của bạn vào đây
GOOGLE_API_KEY = "AIzaSyARZt_mb6BF4Yf4pHba3b8rqvbRSAiWhP8"

# Cấu hình
genai.configure(api_key=GOOGLE_API_KEY)
model = genai.GenerativeModel(
    "gemini-1.5-flash"
)  # Dùng model Flash cho nhanh và miễn phí

# Bắt đầu chat
chat = model.start_chat(history=[])

# Gửi một câu hỏi
response = chat.send_message("Bạn là ai?")

# In câu trả lời
print(response.text)

# Hỏi tiếp
response = chat.send_message("Làm sao để dùng bạn trong code Python?")
print(response.text)
# python E:/Subject/No_SQL/Web_NoSQL/Cosmetic-react-store/test.py
