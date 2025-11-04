
import React, { useEffect, useState } from 'react';

interface DailyRevenue {
  date: string;
  revenue: number;
}

export default function RevenueLast7Days() {
  const [revenues, setRevenues] = useState<DailyRevenue[]>([]);
  const [selectedDate, setSelectedDate] = useState<string>('');
  const [selectedRevenue, setSelectedRevenue] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Gọi API lấy doanh thu 7 ngày gần nhất khi load trang
  useEffect(() => {
    const fetchRevenue = async () => {
      try {
        setLoading(true);
        const response = await fetch('http://127.0.0.1:8000/api/orders/revenue-last-7-days');
        if (!response.ok) {
          throw new Error('Không thể lấy dữ liệu doanh thu');
        }
        const data = await response.json();
        setRevenues(data.total_revenue);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchRevenue();
  }, []);

  // Khi người dùng chọn ngày
  const handleDateChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const date = event.target.value;
    setSelectedDate(date);
    setSelectedRevenue(null);

    if (!date) return;

    try {
      setLoading(true);
      const response = await fetch(`http://127.0.0.1:8000/api/orders/revenue-by-date?date=${date}`);
      if (!response.ok) {
        throw new Error('Không thể lấy doanh thu của ngày đã chọn');
      }
      const data = await response.json();
      setSelectedRevenue(data.revenue_by_date.revenue);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <p>Đang tải doanh thu gần đây...</p>;
  if (error) return <p>Lỗi: {error}</p>;

  return (
    <div style={{ maxWidth: '500px' }}>
      {/* Tiêu đề */}
      <h2 style={{ marginBottom: '20px', fontWeight: 'bold' }}>Doanh thu gần đây</h2>

      {/* Bộ chọn ngày */}
      <div style={{ marginBottom: '20px' }}>
        <label htmlFor="date-picker" style={{ marginRight: '10px', fontWeight: 'bold' }}>
          Chọn ngày:
        </label>
        <input
          id="date-picker"
          type="date"
          value={selectedDate}
          onChange={handleDateChange}
          style={{ padding: '5px 8px' }}
        />
      </div>

      {/* Hiển thị bảng doanh thu */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
        {/* Nếu đã chọn ngày thì chỉ hiện doanh thu ngày đó */}
        {selectedDate ? (
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              padding: '6px 0',
              borderBottom: '1px solid #eee',
            }}
          >
            <span>{selectedDate}</span>
            <span>{(selectedRevenue ?? 0).toLocaleString('vi-VN')}₫</span>
          </div>
        ) : (
          // Nếu chưa chọn ngày thì hiển thị 7 ngày gần nhất
          revenues.map((item) => (
            <div
              key={item.date}
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                padding: '6px 0',
                borderBottom: '1px solid #eee',
              }}
            >
              <span>{item.date}</span>
              <span>{item.revenue.toLocaleString('vi-VN')}₫</span>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
