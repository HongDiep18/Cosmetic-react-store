import React, { useEffect, useState } from 'react';

interface StatusSummary {
  [key: string]: number; // key là status, value là số lượng
}

export default function OrderStatusSummary() {
  const [summary, setSummary] = useState<StatusSummary>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchSummary = async () => {
      try {
        const response = await fetch('http://127.0.0.1:8000/api/v1/orders/status-summary');
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        const data: StatusSummary = await response.json();
        setSummary(data);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchSummary();
  }, []);

  if (loading) return <div>Loading...</div>;
  if (error) return <div>Error: {error}</div>;

  return (
    <div>
      <h2 style={{ marginBottom: '20px', paddingLeft: '2px', fontWeight: 'bold' }}>
        Tổng các trạng thái đơn hàng
      </h2>

      <ul>
        {Object.entries(summary).map(([status, count]) => (
          <li key={status} style={{ fontSize: '15px', fontWeight: 'normal', marginBottom: '10px' }}>
            {status}: {count}
          </li>
        ))}
      </ul>
    </div>
  );
}
