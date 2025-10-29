import React, { useEffect, useState } from 'react';

interface DailyRevenue {
  date: string;
  revenue: number;
}

export default function RevenueLast7Days() {
  const [revenues, setRevenues] = useState<DailyRevenue[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchRevenue = async () => {
      try {
        setLoading(true);
        const response = await fetch('http://127.0.0.1:8000/api/v1/orders/revenue-last-7-days');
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

  if (loading) return <p>Đang tải doanh thu...</p>;
  if (error) return <p>Lỗi: {error}</p>;

  return (
    <div>
      <h2 style={{ marginBottom: '20px', paddingLeft: '2px', fontWeight: 'bold' }}>
        Doanh thu 7 ngày qua
      </h2>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
        {revenues.map((item) => (
          <div
            key={item.date}
            style={{ display: 'flex', flexDirection: 'row', alignItems: 'center' }}
          >
            <span style={{ width: '300px' }}>{item.date}</span>
            <span>{item.revenue.toLocaleString('vi-VN')}₫</span>
          </div>
        ))}
      </div>
    </div>
  );
}
