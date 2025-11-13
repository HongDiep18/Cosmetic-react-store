import React from 'react';

export type OrderStatus =
  | 'Pending' // Đã đặt
  | 'Confirmed' // Đã xác nhận
  | 'Processing' // Đang xử lý
  | 'Shipped' // Đã giao cho vận chuyển
  | 'Delivered' // Đã giao
  | 'Cancelled'; // Đã hủy

type StatusItem = {
  key: OrderStatus;
  label: string;
};

type Props = {
  currentStatus: OrderStatus;
  // optional mapping of timestamps for each status (ISO string or human)
  timestamps?: Partial<Record<OrderStatus, string>>;
  // optional compact mode for small screens
  compact?: boolean;
};

const ORDER_STEPS: StatusItem[] = [
  { key: 'Pending', label: 'Đã đặt' },
  { key: 'Confirmed', label: 'Đã xác nhận' },
  { key: 'Processing', label: 'Đang xử lý' },
  { key: 'Shipped', label: 'Đã giao cho vận chuyển' },
  { key: 'Delivered', label: 'Đã giao' },
  { key: 'Cancelled', label: 'Đã hủy' },
];

const statusIndex = (s: OrderStatus) => ORDER_STEPS.findIndex((x) => x.key === s);

const OrderStatusStepper: React.FC<Props> = ({
  currentStatus,
  timestamps = {},
  compact = false,
}) => {
  const currentIdx = statusIndex(currentStatus);

  return (
    <div className={`w-full ${compact ? 'text-sm' : 'text-base'}`}>
      <div className='flex items-center justify-between'>
        {ORDER_STEPS.map((step, idx) => {
          const finalStatuses: OrderStatus[] = ['Delivered', 'Cancelled'];
          const isDone =
            currentIdx > idx || (currentIdx === idx && finalStatuses.includes(currentStatus));
          const isActive = currentIdx === idx && !finalStatuses.includes(currentStatus);

          // special color for cancelled step
          const circleClass =
            step.key === 'Cancelled' && currentStatus === 'Cancelled'
              ? 'bg-red-600 text-white'
              : isDone
              ? 'bg-green-600 text-white'
              : isActive
              ? 'bg-blue-600 text-white'
              : 'bg-gray-200 text-gray-600';

          const lineClass =
            idx < ORDER_STEPS.length - 1 && (currentIdx > idx ? 'bg-green-600' : 'bg-gray-200');

          return (
            <div key={step.key} className='flex-1 flex flex-col items-center'>
              <div className='flex items-center w-full'>
                <div className='flex-1 flex items-center'>
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center shadow ${circleClass}`}
                  >
                    {isDone ? (
                      <svg
                        xmlns='http://www.w3.org/2000/svg'
                        className='h-5 w-5'
                        fill='none'
                        viewBox='0 0 24 24'
                        stroke='currentColor'
                      >
                        <path
                          strokeLinecap='round'
                          strokeLinejoin='round'
                          strokeWidth={3}
                          d='M5 13l4 4L19 7'
                        />
                      </svg>
                    ) : (
                      <span className='font-semibold'>{idx + 1}</span>
                    )}
                  </div>
                </div>
                {idx < ORDER_STEPS.length - 1 && (
                  <div
                    className={`h-1 flex-1 ${lineClass}`}
                    style={{ marginLeft: 8, marginRight: 8 }}
                  />
                )}
              </div>

              <div className='mt-2 text-center'>
                <div
                  className={`${
                    isActive
                      ? 'text-blue-600 font-semibold'
                      : isDone
                      ? 'text-gray-900'
                      : 'text-gray-500'
                  }`}
                >
                  {step.label}
                </div>
                {timestamps && timestamps[step.key] && (
                  <div className='text-xs text-gray-400 mt-1'>{timestamps[step.key]}</div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* If order is Cancelled show banner */}
      {currentStatus === 'Cancelled' && (
        <div className='mt-4 px-4 py-2 bg-red-50 border border-red-200 text-red-700 rounded'>
          Đơn hàng đã bị hủy.
        </div>
      )}
    </div>
  );
};

export default OrderStatusStepper;
