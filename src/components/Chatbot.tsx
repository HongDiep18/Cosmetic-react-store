import React, { useMemo, useRef, useState } from 'react';
import { chatWithBot, ChatMessage } from '../modules/Customer/api/chat.api';

type BubbleProps = { sender: 'user' | 'assistant'; text: string };
const Bubble: React.FC<BubbleProps> = ({ sender, text }) => {
  const isUser = sender === 'user';
  return (
    <div className='w-full flex' style={{ justifyContent: isUser ? 'flex-end' : 'flex-start' }}>
      <div
        className={`max-w-[80%] rounded-xl px-3 py-2 text-sm whitespace-pre-wrap ${
          isUser ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-900'
        }`}
      >
        {text}
      </div>
    </div>
  );
};

const Chatbot: React.FC = () => {
  const [open, setOpen] = useState(false);
  const [sending, setSending] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const scrollRef = useRef<HTMLDivElement>(null);

  const canSend = useMemo(() => input.trim().length > 0 && !sending, [input, sending]);

  const send = async () => {
    if (!canSend) return;
    const text = input.trim();
    setInput('');
    const next: ChatMessage[] = [...messages, { role: 'user', content: text }];
    setMessages(next);
    setSending(true);

    // Cuộn xuống cuối khi người dùng gửi tin nhắn
    setTimeout(() => scrollRef.current?.scrollTo({ top: 999999, behavior: 'smooth' }), 0);

    try {
      // Gọi API
      const res = await chatWithBot(text, next);
      const reply = res?.reply || 'Xin lỗi, tôi chưa thể trả lời câu này.';

      // Thêm độ trễ thực tế: 1-2 giây để mô phỏng việc suy nghĩ/đang gõ
      const minDelay = 1000; // 1 giây
      const maxDelay = 2000; // 2 giây
      const delay = Math.floor(Math.random() * (maxDelay - minDelay + 1)) + minDelay;

      // Chờ độ trễ trước khi hiển thị phản hồi
      await new Promise((resolve) => setTimeout(resolve, delay));

      setMessages((prev) => [...prev, { role: 'assistant', content: reply }]);
      setTimeout(() => scrollRef.current?.scrollTo({ top: 999999, behavior: 'smooth' }), 100);
    } catch (e: any) {
      console.error('Chat error:', e);
      const errorMsg = e?.response?.data?.detail || e?.message || 'Đã xảy ra lỗi khi gọi chat bot.';

      // Thêm độ trễ ngay cả khi xảy ra lỗi
      await new Promise((resolve) => setTimeout(resolve, 800));

      setMessages((prev) => [
        ...prev,
        { role: 'assistant', content: `Lỗi: ${errorMsg}. Vui lòng thử lại sau.` },
      ]);
      setTimeout(() => scrollRef.current?.scrollTo({ top: 999999, behavior: 'smooth' }), 100);
    } finally {
      setSending(false);
    }
  };

  return (
    <>
      <button
        onClick={() => setOpen((v) => !v)}
        className='fixed bottom-4 right-4 z-50 rounded-full bg-blue-600 text-white px-4 py-3 shadow-lg hover:bg-blue-700 transition'
        aria-label='Chat bot'
      >
        {open ? 'Đóng Chat' : 'Chat AI'}
      </button>

      {open && (
        <div className='fixed bottom-20 right-4 z-50 w-[320px] sm:w-[380px] h-[480px] bg-white rounded-xl shadow-2xl border border-gray-200 flex flex-col'>
          <div className='px-4 py-3 border-b font-semibold'>Trợ lý AI - Mỹ phẩm</div>
          <div ref={scrollRef} className='flex-1 overflow-auto p-3 space-y-2'>
            {messages.length === 0 ? (
              <div className='text-sm text-gray-500'>
                Xin chào! Hãy hỏi tôi về sản phẩm, giá, thương hiệu, tồn kho...
              </div>
            ) : (
              messages.map((m, idx) =>
                m.role === 'system' ? null : (
                  <Bubble key={idx} sender={m.role as any} text={m.content} />
                ),
              )
            )}
            {sending && <Bubble sender='assistant' text='Đang suy nghĩ...' />}
          </div>
          <div className='p-2 border-t flex items-center gap-2'>
            <input
              className='flex-1 border rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-400'
              placeholder='Nhập câu hỏi...'
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') send();
              }}
            />
            <button
              onClick={send}
              disabled={!canSend}
              className={`px-3 py-2 rounded-lg text-sm text-white ${
                canSend ? 'bg-blue-600 hover:bg-blue-700' : 'bg-gray-400 cursor-not-allowed'
              }`}
            >
              Gửi
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export default Chatbot;
