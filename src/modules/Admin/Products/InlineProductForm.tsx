import { useState, useEffect } from 'react';
import { Form, Input, InputNumber, Select, Upload, Button, message } from 'antd';
import { PlusOutlined } from '@ant-design/icons';
import type { Category } from '~/data/categories';

interface ProductFormProps {
  initialValues?: any;
  onSubmit: (values: any) => Promise<void>;
  categories: Category[];
  mode: 'add' | 'edit';
}

const InlineProductForm = ({ initialValues, onSubmit, categories, mode }: ProductFormProps) => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (initialValues) {
      // Map initialValues sang format mà form cần
      const formValues: any = {
        ProductName: initialValues.ProductName || initialValues.name || '',
        CategoryID:
          initialValues.CategoryID || initialValues.categoryId || initialValues.category || '',
        Price:
          typeof initialValues.Price === 'number'
            ? initialValues.Price
            : typeof initialValues.price === 'string'
            ? parseFloat(initialValues.price.replace(/[₫,]/g, '') || '0')
            : Number(initialValues.Price || initialValues.price || 0),
        Stock: Number(initialValues.Stock || initialValues.stock || initialValues.quantity || 0),
        Description: initialValues.Description || initialValues.description || '',
        ImageURL:
          initialValues.ImageURL ||
          initialValues.Image ||
          initialValues.image ||
          initialValues.imageUrl ||
          '',
      };
      form.setFieldsValue(formValues);
    } else {
      // Reset form nếu không có initialValues (mode add)
      form.resetFields();
    }
  }, [initialValues, form]);

  const handleSubmit = async (values: any) => {
    try {
      setLoading(true);
      const transformedValues = {
        ProductName: values.ProductName,
        Description: values.Description || '',
        Price: Number(values.Price),
        Stock: Number(values.Stock),
        Status: 'Available',
        Image: values.ImageURL,
        CategoryID: values.CategoryID,
      };

      await onSubmit(transformedValues);
      message.success(`Sản phẩm đã được ${mode === 'add' ? 'thêm' : 'cập nhật'} thành công`);
      if (mode === 'add') {
        form.resetFields();
      }
    } catch (error: any) {
      message.error(error?.response?.data?.message || 'Có lỗi xảy ra');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Form
      form={form}
      layout='vertical'
      onFinish={handleSubmit}
      initialValues={{
        status: 'active',
        stock: 0,
        price: 0,
      }}
    >
      <div className='grid grid-cols-1 lg:grid-cols-2 gap-4'>
        {/* Phần 1: Thông tin cơ bản */}
        <div className='space-y-2'>
          <h3 className='text-base font-semibold mb-2 pb-1 border-b'>Thông tin cơ bản</h3>

          <Form.Item
            name='ProductName'
            label='Tên sản phẩm'
            rules={[{ required: true, message: 'Vui lòng nhập tên sản phẩm' }]}
            style={{ marginBottom: 12 }}
          >
            <Input placeholder='Nhập tên sản phẩm' size='middle' />
          </Form.Item>

          <Form.Item
            name='CategoryID'
            label='Danh mục'
            rules={[{ required: true, message: 'Vui lòng chọn danh mục' }]}
            style={{ marginBottom: 12 }}
          >
            <Select placeholder='Chọn danh mục' size='middle'>
              {categories.map((category) => (
                <Select.Option key={category.CategoryID} value={category.CategoryID}>
                  {category.CategoryName}
                </Select.Option>
              ))}
            </Select>
          </Form.Item>

          <div className='grid grid-cols-2 gap-3'>
            <Form.Item
              name='Price'
              label='Giá'
              rules={[{ required: true, message: 'Vui lòng nhập giá' }]}
              style={{ marginBottom: 12 }}
            >
              <InputNumber
                min={0}
                style={{ width: '100%' }}
                size='middle'
                formatter={(value) => `₫ ${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                parser={
                  ((value: string | undefined) => {
                    const num = parseFloat(value?.replace(/₫\s?|(,*)/g, '') || '0');
                    return isNaN(num) ? 0 : num;
                  }) as any
                }
              />
            </Form.Item>

            <Form.Item
              name='Stock'
              label='Số lượng trong kho'
              rules={[{ required: true, message: 'Vui lòng nhập số lượng' }]}
              style={{ marginBottom: 12 }}
            >
              <InputNumber min={0} style={{ width: '100%' }} size='middle' />
            </Form.Item>
          </div>

          <Form.Item name='Description' label='Mô tả' style={{ marginBottom: 12 }}>
            <Input.TextArea rows={4} placeholder='Nhập mô tả sản phẩm' />
          </Form.Item>
        </div>

        {/* Phần 2: Hình ảnh và hành động */}
        <div className='space-y-2'>
          <h3 className='text-base font-semibold mb-2 pb-1 border-b'>Hình ảnh sản phẩm</h3>

          <Form.Item
            name='ImageURL'
            label='Hình ảnh'
            rules={[{ required: true, message: 'Vui lòng tải lên hình ảnh sản phẩm!' }]}
            style={{ marginBottom: 12 }}
            getValueFromEvent={(e) => {
              if (Array.isArray(e)) {
                return e;
              }
              return e?.fileList;
            }}
          >
            <Upload
              name='file'
              action={`${import.meta.env.VITE_API_BASE_URL}/products/upload/`}
              listType='picture-card'
              maxCount={1}
              accept='image/*'
              headers={{
                Authorization: `Bearer ${localStorage.getItem('access_token')}`,
              }}
              beforeUpload={(file) => {
                const isImage = file.type.startsWith('image/');
                if (!isImage) {
                  message.error('Chỉ được phép tải lên file hình ảnh!');
                }
                const isLt5M = file.size / 1024 / 1024 < 5;
                if (!isLt5M) {
                  message.error('Kích thước file phải nhỏ hơn 5MB!');
                }
                return isImage && isLt5M;
              }}
              onChange={({ file }) => {
                if (file.status === 'done') {
                  (form as any).setFieldsValue({ ImageURL: (file as any).response.url });
                } else if (file.status === 'error') {
                  message.error('Tải lên hình ảnh thất bại. Vui lòng thử lại!');
                }
              }}
            >
              <div>
                <PlusOutlined />
                <div style={{ marginTop: 8 }}>Tải lên</div>
              </div>
            </Upload>
          </Form.Item>

          <div className='mt-4 pt-3 border-t'>
            <Form.Item style={{ marginBottom: 0 }}>
              <Button type='primary' htmlType='submit' loading={loading} size='middle' block>
                {mode === 'add' ? 'Thêm sản phẩm' : 'Cập nhật sản phẩm'}
              </Button>
            </Form.Item>
          </div>
        </div>
      </div>
    </Form>
  );
};

export default InlineProductForm;
