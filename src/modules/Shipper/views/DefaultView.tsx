interface ShipperDeliveryListProps {
  onSelectDelivery: (id: string) => void;
}

export function ShipperDeliveryList({ onSelectDelivery }: ShipperDeliveryListProps) {
  const shipperName = 'Nguyễn Văn Phong';

  return (
    <div className='flex flex-col min-h-screen'>
      {/* Header */}
      <header className='bg-primary text-primary-foreground shadow-lg'>
        <div className='max-w-2xl mx-auto px-4 py-8'>
          <h1 className='text-3xl font-bold text-balance'>Vận đơn của tôi</h1>
          <p className='text-primary-foreground/90 mt-2'>
            Xin chào, <span className='font-semibold'>{shipperName}</span>, bạn có{' '}
            <span className='font-bold text-lg'>{deliveries.length}</span> đơn hàng cần giao.
          </p>
        </div>
      </header>

      {/* Delivery List */}
      <div className='flex-1 bg-muted/30 py-6'>
        <div className='max-w-2xl mx-auto px-4 space-y-4'>
          {deliveries.map((delivery) => (
            <Card
              key={delivery.id}
              className='border-2 border-border bg-card hover:shadow-md transition-shadow overflow-hidden'
            >
              <div className='p-5 space-y-4'>
                {/* Address */}
                <div className='flex gap-3'>
                  <MapPin className='w-5 h-5 text-primary flex-shrink-0 mt-0.5' />
                  <h3 className='text-lg font-bold text-foreground text-pretty'>
                    {delivery.address}
                  </h3>
                </div>

                {/* Customer Name */}
                <p className='text-sm text-muted-foreground pl-8'>
                  Khách hàng:{' '}
                  <span className='font-semibold text-foreground'>{delivery.customerName}</span>
                </p>

                {/* COD Amount */}
                <div className='bg-destructive/10 border border-destructive/30 rounded-lg p-3 pl-8 flex items-center gap-2'>
                  <DollarSign className='w-4 h-4 text-destructive flex-shrink-0' />
                  <p className='font-bold text-destructive'>
                    Tổng tiền thu hộ: {delivery.codAmount.toLocaleString('vi-VN')}đ
                  </p>
                </div>

                {/* View Details Button */}
                <Button
                  onClick={() => onSelectDelivery(delivery.id)}
                  className='w-full bg-primary hover:bg-primary/90 text-primary-foreground font-semibold'
                >
                  Xem chi tiết & Cập nhật
                </Button>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
