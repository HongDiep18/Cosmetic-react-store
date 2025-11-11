import { useState, useEffect, useRef } from 'react';
import { Form, Input, InputNumber, Select, Button, message } from 'antd';
import { PlusOutlined, DeleteOutlined } from '@ant-design/icons';
import type { Category } from '~/types/admin';
import apiClient, { resolvedBaseURL } from '~/lib/axios';

interface Brand {
  id?: string;
  _id?: string;
  BrandName: string;
  CreatedAt?: string;
  UpdatedAt?: string;
}

// Chuẩn hóa URL ảnh về dạng tuyệt đối để luôn hiển thị được preview
const toAbsoluteUrl = (src?: string): string => {
  if (!src) return '';
  try {
    if (/^https?:\/\//i.test(src)) return src;
    const base = String(resolvedBaseURL || '').replace(/\/+$/, '');
    const path = String(src).replace(/^\/+/, '');
    return `${base}/${path}`;
  } catch {
    return src;
  }
};

interface ProductFormProps {
  initialValues?: any;
  onSubmit: (values: any) => Promise<void>;
  categories: Category[];
  mode: 'add' | 'edit';
}

const InlineProductForm = ({ initialValues, onSubmit, categories, mode }: ProductFormProps) => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [previewImage, setPreviewImage] = useState<string>('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [brands, setBrands] = useState<Brand[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Fetch brands từ API
  useEffect(() => {
    const fetchBrands = async () => {
      try {
        const response = await apiClient.get('/api/brands');
        let brandList: any[] = [];
        const data = response.data;

        if (Array.isArray(data)) {
          brandList = data;
        } else if (data?.data && Array.isArray(data.data)) {
          brandList = data.data;
        } else if (data?.items && Array.isArray(data.items)) {
          brandList = data.items;
        }

        // Map từ API response (có thể có _id) sang Brand format
        const mappedBrands: Brand[] = brandList
          .filter((brand) => brand && (brand.id || brand._id) && brand.BrandName)
          .map((brand) => ({
            id: String(brand.id || brand._id || ''),
            _id: String(brand._id || brand.id || ''),
            BrandName: String(brand.BrandName || ''),
            CreatedAt: brand.CreatedAt,
            UpdatedAt: brand.UpdatedAt,
          }));

        setBrands(mappedBrands);
      } catch (error) {
        console.error('Error fetching brands:', error);
        // Không hiển thị error message vì brands là optional
        setBrands([]);
      }
    };

    fetchBrands();
  }, []);

  // Đồng bộ ảnh preview khi mở form/đổi initialValues
  useEffect(() => {
    if (mode === 'add') {
      // Reset ảnh khi thêm mới
      setPreviewImage('');
      setSelectedFile(null);
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }

    if (initialValues) {
      const imageUrl =
        initialValues.ImageURL ||
        initialValues.Image ||
        initialValues.image ||
        initialValues.imageUrl ||
        '';

      const absoluteImageUrl = imageUrl ? toAbsoluteUrl(imageUrl) : '';
      if (absoluteImageUrl) {
        setPreviewImage(absoluteImageUrl);
      }
    } else {
      setPreviewImage('');
      setSelectedFile(null);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  }, [initialValues, mode]);

  // Chỉ set CategoryID sau khi categories đã sẵn sàng để hiển thị đúng tên thay vì ID
  useEffect(() => {
    if (mode === 'add') {
      // Reset form khi thêm mới
      form.resetFields();
      return;
    }

    if (!initialValues) {
      form.resetFields();
      return;
    }

    const formValues: any = {
      ProductName: initialValues.ProductName || initialValues.name || '',
      Price:
        typeof initialValues.Price === 'number'
          ? initialValues.Price
          : typeof initialValues.price === 'string'
          ? parseFloat(initialValues.price.replace(/[₫,]/g, '') || '0')
          : Number(initialValues.Price || initialValues.price || 0),
      Stock: Number(initialValues.Stock || initialValues.stock || initialValues.quantity || 0),
      Description: initialValues.Description || initialValues.description || '',
      Brand: initialValues.Brand || initialValues.brand || undefined,
    };

    // Khi categories chưa có, tạm thời không set CategoryID để tránh Select hiển thị mã
    if (Array.isArray(categories) && categories.length > 0) {
      // Filter categories hợp lệ trước
      const validCategories = categories.filter(
        (c) => c && c.CategoryID != null && c.CategoryID !== undefined && c.CategoryName
      );
      
      if (validCategories.length > 0) {
        let catId = String(
          initialValues.CategoryID || initialValues.categoryId || initialValues.category || '',
        );
        
        if (catId && catId !== '' && catId !== 'undefined' && catId !== 'null') {
          const exists = validCategories.some((c) => String(c.CategoryID) === String(catId));
          if (!exists) {
            const matched = validCategories.find(
              (c) => String(c.CategoryID).toLowerCase() === String(catId).toLowerCase(),
            );
            if (matched) catId = String(matched.CategoryID);
          }
          (formValues as any).CategoryID = catId;
        }
      }
    }

    form.setFieldsValue(formValues);
  }, [initialValues, categories, form, mode]);

  const handleFileSelect = async (file: File) => {
    const isImage = file.type.startsWith('image/');
    if (!isImage) {
      message.error('Chỉ được phép tải lên file hình ảnh!');
      return;
    }
    const isLt5M = file.size / 1024 / 1024 < 5;
    if (!isLt5M) {
      message.error('Kích thước file phải nhỏ hơn 5MB!');
      return;
    }

    setSelectedFile(file);
    const reader = new FileReader();
    reader.onload = (e) => {
      setPreviewImage(e.target?.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (values: any) => {
    try {
      setLoading(true);
      
      // Validate CategoryID
      if (!values.CategoryID || values.CategoryID === '' || values.CategoryID === 'undefined' || values.CategoryID === 'null' || values.CategoryID === undefined || values.CategoryID === null) {
        message.error('Vui lòng chọn danh mục sản phẩm!');
        setLoading(false);
        return;
      }

      let imageUrl = '';

      // Nếu có file mới được chọn, upload ảnh trước
      if (selectedFile) {
        message.loading({ content: 'Đang tải lên hình ảnh...', key: 'uploading', duration: 0 });
        try {
          const formData = new FormData();
          formData.append('file', selectedFile);

          const uploadResponse = await apiClient.post('/api/products/upload/', formData, {
            headers: {
              'Content-Type': 'multipart/form-data',
              Authorization: `Bearer ${localStorage.getItem('access_token') || ''}`,
            },
          });

          if (uploadResponse.data?.url) {
            imageUrl = String(uploadResponse.data.url);
            message.destroy('uploading');
            message.success('Tải lên hình ảnh thành công!');
          } else {
            message.destroy('uploading');
            message.error('Không thể lấy URL hình ảnh từ server!');
            setLoading(false);
            return;
          }
        } catch (uploadError: any) {
          message.destroy('uploading');
          message.error(uploadError?.response?.data?.error || 'Lỗi khi upload ảnh!');
          setLoading(false);
          return;
        }
      } else {
        // Khi edit không chọn ảnh mới, giữ lại URL ảnh cũ từ initialValues (không dùng previewImage vì đã bị convert)
        if (mode === 'edit' && initialValues) {
          imageUrl =
            initialValues.ImageURL ||
            initialValues.Image ||
            initialValues.image ||
            initialValues.imageUrl ||
            '';
        } else {
          // Nếu không có ảnh cũ và không có file mới
          imageUrl = '';
        }
      }

      if (!imageUrl) {
        message.error('Vui lòng tải lên hình ảnh sản phẩm!');
        setLoading(false);
        return;
      }

      const transformedValues = {
        ProductName: values.ProductName,
        Description: values.Description || '',
        Price: Number(values.Price),
        Stock: Number(values.Stock),
        Status: 'Available',
        Image: imageUrl,
        CategoryID: String(values.CategoryID), // Đã validate ở trên nên luôn có giá trị
        Brand: values.Brand || undefined, // Brand là optional
      };
       
      await onSubmit(transformedValues);
      // Không show message ở đây, để ProductsView handle message
      if (mode === 'add') {
        form.resetFields();
        setPreviewImage('');
        setSelectedFile(null);
        if (fileInputRef.current) {
          fileInputRef.current.value = '';
        }
      }
    } catch (error: any) {
      message.error(error?.response?.data?.message || 'Có lỗi xảy ra');
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveImage = (e: React.MouseEvent) => {
    e.stopPropagation();
    setSelectedFile(null);
    if (!initialValues?.ImageURL && !initialValues?.Image && !initialValues?.image) {
      setPreviewImage('');
    } else {
      const imgUrl = initialValues?.ImageURL || initialValues?.Image || initialValues?.image || '';
      setPreviewImage(toAbsoluteUrl(imgUrl));
    }
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <Form
      form={form}
      layout='vertical'
      onFinish={handleSubmit}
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
            rules={[{ 
              required: true, 
              message: 'Vui lòng chọn danh mục',
              validator: (_, value) => {
                if (!value || value === '' || value === 'undefined' || value === 'null' || value === undefined || value === null) {
                  return Promise.reject('Vui lòng chọn danh mục');
                }
                return Promise.resolve();
              }
            }]}
            style={{ marginBottom: 12 }}
          >
            <Select placeholder='Chọn danh mục' size='middle'>
              {Array.isArray(categories) && categories
                .filter((category) => category && category.CategoryID != null && category.CategoryID !== undefined && category.CategoryName)
                .map((category, index) => {
                  const categoryId = String(category.CategoryID || `category-${index}`);
                  return (
                    <Select.Option
                      key={categoryId}
                      value={categoryId}
                    >
                      {category.CategoryName || `Category ${index + 1}`}
                    </Select.Option>
                  );
                })}
            </Select>
          </Form.Item>

          <Form.Item
            name='Brand'
            label='Thương hiệu'
            style={{ marginBottom: 12 }}
          >
            <Select placeholder='Chọn thương hiệu (tùy chọn)' size='middle' allowClear>
              {Array.isArray(brands) && brands
                .filter((brand) => brand && brand.BrandName)
                .map((brand, index) => {
                  const brandId = String(brand.id || brand._id || `brand-${index}`);
                  return (
                    <Select.Option
                      key={brandId}
                      value={brand.BrandName}
                    >
                      {brand.BrandName}
                    </Select.Option>
                  );
                })}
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

          <Form.Item label='Hình ảnh' required style={{ marginBottom: 12 }}>
            <div style={{ position: 'relative' }}>
              <input
                ref={fileInputRef}
                type='file'
                accept='image/*'
                style={{ display: 'none' }}
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    handleFileSelect(file);
                  }
                }}
              />
              <div
                role='button'
                tabIndex={0}
                onClick={() => {
                  fileInputRef.current?.click();
                }}
                style={{
                  display: 'inline-block',
                  width: '104px',
                  height: '104px',
                  border: '1px dashed #d9d9d9',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  textAlign: 'center',
                  backgroundColor: '#fafafa',
                  transition: 'border-color 0.3s',
                  position: 'relative',
                  overflow: 'hidden',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.borderColor = '#40a9ff';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderColor = '#d9d9d9';
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    fileInputRef.current?.click();
                  }
                }}
              >
                {previewImage ? (
                  <>
                    <img
                      src={previewImage}
                      alt='preview'
                      style={{
                        width: '100%',
                        height: '100%',
                        objectFit: 'cover',
                        borderRadius: '8px',
                        display: 'block',
                      }}
                    />
                    <div
                      role='button'
                      tabIndex={0}
                      style={{
                        position: 'absolute',
                        top: '4px',
                        right: '4px',
                        cursor: 'pointer',
                        background: 'rgba(0,0,0,0.6)',
                        color: 'white',
                        padding: '4px 6px',
                        borderRadius: '4px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        handleRemoveImage(e);
                      }}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          e.stopPropagation();
                          handleRemoveImage(e as any);
                        }
                      }}
                    >
                      <DeleteOutlined />
                    </div>
                  </>
                ) : (
                  <div
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'center',
                      height: '100%',
                      padding: '8px',
                    }}
                  >
                    <PlusOutlined
                      style={{ fontSize: '24px', color: '#8c8c8c', marginBottom: '4px' }}
                    />
                    <div style={{ fontSize: '12px', color: '#8c8c8c' }}>Chọn ảnh</div>
                  </div>
                )}
              </div>
            </div>
            {selectedFile && (
              <div style={{ marginTop: 8, fontSize: '12px', color: '#666' }}>
                Ảnh sẽ được upload khi bạn nhấn{' '}
                {mode === 'add' ? '&quot;Thêm sản phẩm&quot;' : '&quot;Cập nhật sản phẩm&quot;'}
              </div>
            )}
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
