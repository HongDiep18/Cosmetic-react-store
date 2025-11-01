import { Form, Input, Modal, Upload, message } from 'antd';
import { RcFile } from 'antd/es/upload';
import type { AdminProduct } from '~/types/admin';
import { PlusOutlined } from '@ant-design/icons';
import { useState } from 'react';

interface ProductFormProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (values: Partial<AdminProduct>) => Promise<void>;
  initialValues?: Partial<AdminProduct>;
  title: string;
}

export default function ProductForm({
  open,
  onClose,
  onSubmit,
  initialValues,
  title,
}: ProductFormProps) {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [imageUrl, setImageUrl] = useState<string>();

  const beforeUpload = (file: RcFile) => {
    const isImage = file.type.startsWith('image/');
    if (!isImage) {
      message.error('You can only upload image files!');
    }
    return isImage;
  };

  const handleSubmit = async (values: Partial<AdminProduct>) => {
    try {
      setLoading(true);
      await onSubmit({
        ...values,
        image: imageUrl || initialValues?.image,
        status: values.status || initialValues?.status || 'Hoạt động',
        quantity: (values as any).quantity ?? (values as any).stock ?? 0,
      });
      form.resetFields();
      setImageUrl(undefined);
      onClose();
      message.success('Lưu sản phẩm thành công!');
    } catch (error) {
      message.error('Có lỗi xảy ra, vui lòng thử lại!');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = async (info: any) => {
    if (info.file.status === 'uploading') {
      setLoading(true);
      return;
    }
    if (info.file.status === 'done') {
      setLoading(false);
      setImageUrl(info.file.response.url);
    }
  };

  return (
    <Modal
      open={open}
      onCancel={onClose}
      title={title}
      okText='Lưu'
      cancelText='Hủy'
      confirmLoading={loading}
      onOk={() => form.submit()}
    >
      <Form form={form} layout='vertical' initialValues={initialValues} onFinish={handleSubmit}>
        <Form.Item
          name='name'
          label='Tên sản phẩm'
          rules={[{ required: true, message: 'Vui lòng nhập tên sản phẩm!' }]}
        >
          <Input placeholder='Nhập tên sản phẩm' />
        </Form.Item>
        <Form.Item
          name='price'
          label='Giá'
          rules={[{ required: true, message: 'Vui lòng nhập giá sản phẩm!' }]}
        >
          <Input type='number' min={0} placeholder='Nhập giá sản phẩm' />
        </Form.Item>
        <Form.Item
          name='quantity'
          label='Số lượng'
          rules={[{ required: true, message: 'Vui lòng nhập số lượng!' }]}
        >
          <Input type='number' min={0} placeholder='Nhập số lượng' />
        </Form.Item>
        <Form.Item
          name='description'
          label='Mô tả'
          rules={[{ required: true, message: 'Vui lòng nhập mô tả sản phẩm!' }]}
        >
          <Input.TextArea rows={4} placeholder='Nhập mô tả sản phẩm' />
        </Form.Item>
        <Form.Item label='Hình ảnh' required>
          <Upload
            name='file'
            listType='picture-card'
            showUploadList={false}
            action={`${import.meta.env.VITE_API_BASE_URL}/products/upload/`}
            beforeUpload={beforeUpload}
            onChange={handleChange}
            headers={{
              Authorization: `Bearer ${localStorage.getItem('access_token') || ''}`,
            }}
          >
            {imageUrl ? (
              <img src={imageUrl} alt='avatar' style={{ width: '100%' }} />
            ) : (
              <div>
                <PlusOutlined />
                <div style={{ marginTop: 8 }}>Tải lên</div>
              </div>
            )}
          </Upload>
        </Form.Item>
      </Form>
    </Modal>
  );
}
