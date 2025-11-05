import React, { useEffect, useState } from 'react';
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';

interface StatusSummary {
  [key: string]: number;
}

const COLORS = ['#FFA500', '#1E90FF', '#32CD32', '#FFD700', '#FF6347'];
const STATUS_LABELS = ['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];

export default function OrderStatusSummary() {
  const [summary, setSummary] = useState<StatusSummary>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchSummary = async () => {
      try {
        const response = await fetch('http://127.0.0.1:8000/api/orders/status-summary');
        if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
        const data: StatusSummary = await response.json();
        console.log('Data từ API:', data);
        setSummary(data);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchSummary();
  }, []);

  if (loading) return <div>Đang tải...</div>;
  if (error) return <div>Lỗi: {error}</div>;

  const data = STATUS_LABELS.map((status) => ({
    name: status,
    value: summary[status] || 0,
  }));

  console.log('Dữ liệu biểu đồ:', data);

  return (
    <div style={{ width: '100%', height: 350 }}>
      <h2 style={{ marginBottom: '20px', fontWeight: 'bold' }}>
        Tổng các trạng thái đơn hàng
      </h2>

      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            outerRadius={110}
            fill="#8884d8"
            dataKey="value"
            label={({ name, value }) => `${name}: ${value}`}
          >
            {data.map((_, index) => (
              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
            ))}
          </Pie>
          <Tooltip />
          <Legend />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}
