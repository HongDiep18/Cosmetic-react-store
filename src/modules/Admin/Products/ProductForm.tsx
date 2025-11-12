import { Form, Input, Modal, message, Select } from 'antd';
import type { AdminProduct, Category } from '~/types/admin';
import { PlusOutlined, DeleteOutlined } from '@ant-design/icons';
import { useState, useEffect, useRef } from 'react';
import apiClient, { resolvedBaseURL } from '~/lib/axios';

interface Brand {
  id?: string;
  _id?: string;
  BrandName: string;
  CreatedAt?: string;
  UpdatedAt?: string;
}

// Chuẩn hóa URL ảnh về dạng tuyệt đối để luôn hiển thị được preview
const toAbsoluteUrl = (src?: string): string | undefined => {
  if (!src) return undefined;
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
  console.log('🎬 ProductForm component rendered, open:', open);

  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [imageUrl, setImageUrl] = useState<string>(); // URL ảnh đã upload (từ server)
  const [previewImage, setPreviewImage] = useState<string>(); // Preview ảnh local trước khi upload
  const [selectedFile, setSelectedFile] = useState<File | null>(null); // File được chọn
  const [categories, setCategories] = useState<Category[]>([]);
  const [brands, setBrands] = useState<Brand[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false); // Tránh double submit
  const fileInputRef = useRef<HTMLInputElement>(null); // Ref cho file input

  // Fetch categories từ API
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await apiClient.get('/api/categories');
        let categoryList: any[] = [];
        const data = response.data;

        if (Array.isArray(data)) {
          categoryList = data;
        } else if (data?.data && Array.isArray(data.data)) {
          categoryList = data.data;
        } else if (data?.items && Array.isArray(data.items)) {
          categoryList = data.items;
        }

        // Đảm bảo categoryList luôn là array
        if (!Array.isArray(categoryList)) {
          console.warn('⚠️ Categories response is not an array:', categoryList);
          categoryList = [];
        }

        // Map từ API response (có thể có _id) sang Category format (cần CategoryID)
        const mappedCategories: Category[] = categoryList
          .filter((cat) => cat && (cat.CategoryID || cat._id) && cat.CategoryName)
          .map((cat) => ({
            CategoryID: String(cat.CategoryID || cat._id || ''),
            CategoryName: String(cat.CategoryName || ''),
            CreatedAt: cat.CreatedAt,
            UpdatedAt: cat.UpdatedAt,
          }));

        setCategories(mappedCategories);
      } catch (error) {
        console.error('Error fetching categories from API:', error);
        message.error('Không thể tải danh sách danh mục từ API');
        setCategories([]); // Set empty array nếu lỗi
      }
    };

    if (open) {
      fetchCategories();
    }
  }, [open]);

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
        console.error('Error fetching brands from API:', error);
        // Không hiển thị error message vì brands là optional
        setBrands([]);
      }
    };

    if (open) {
      fetchBrands();
    }
  }, [open]);

  // Khởi tạo preview image ngay khi mở form (không cần đợi categories)
  useEffect(() => {
    if (open && initialValues?.image) {
      const imgUrl = initialValues.image;
      if (typeof imgUrl === 'string' && imgUrl.trim() !== '') {
        const abs = toAbsoluteUrl(imgUrl);
        setImageUrl(abs);
        setPreviewImage(abs); // Hiển thị ảnh cũ khi sửa
      }
    } else if (open && !initialValues) {
      // Reset khi thêm mới
      setImageUrl(undefined);
      setPreviewImage(undefined);
    }
  }, [open, initialValues]);

  // Reset form ngay khi mở modal để thêm mới (không đợi categories)
  useEffect(() => {
    if (open && !initialValues) {
      // Reset form ngay lập tức khi mở modal để thêm mới
      form.resetFields();
      setImageUrl(undefined);
      setPreviewImage(undefined);
      setSelectedFile(null);
      setIsSubmitting(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  }, [open, initialValues, form]);

  // Khởi tạo form values sau khi categories đã được load (chỉ khi sửa)
  useEffect(() => {
    if (open && categories.length > 0 && initialValues) {
      // Filter categories hợp lệ trước
      const validCategories = categories.filter(
        (cat) => cat && cat.CategoryID != null && cat.CategoryID !== undefined && cat.CategoryName,
      );

      // Set form values với CategoryID được convert sang string
      // Đảm bảo CategoryID match với value trong Select
      let categoryId: string | undefined = initialValues.CategoryID
        ? String(initialValues.CategoryID)
        : undefined;
      if (categoryId && validCategories.length > 0) {
        // Kiểm tra xem categoryId có tồn tại trong categories không
        const categoryExists = validCategories.some((cat) => String(cat.CategoryID) === categoryId);
        if (!categoryExists) {
          console.warn('⚠️ CategoryID not found in categories:', categoryId);
          // Thử tìm theo case-insensitive hoặc partial match
          const matchedCategory = validCategories.find(
            (cat) =>
              String(cat.CategoryID).toLowerCase() === categoryId!.toLowerCase() ||
              String(cat.CategoryID) === categoryId,
          );
          if (matchedCategory) {
            categoryId = String(matchedCategory.CategoryID);
          } else {
            categoryId = undefined; // Reset nếu không tìm thấy
          }
        }
      }

      const formValues: any = {
        ProductName: initialValues.name || initialValues.ProductName || '',
        CategoryID: categoryId || undefined,
        Price:
          initialValues.price || initialValues.Price
            ? String(initialValues.price || initialValues.Price).replace(/[₫,]/g, '')
            : '',
        Stock: initialValues.quantity ?? initialValues.stock ?? initialValues.Stock ?? '',
        Description: initialValues.description || initialValues.Description || '',
        Brand: initialValues.Brand || initialValues.brand || undefined,
      };
      console.log('🔵 Setting form values:', formValues);
      console.log(
        '🔵 Available categories:',
        validCategories.map((c) => ({ id: c.CategoryID, name: c.CategoryName })),
      );
      form.setFieldsValue(formValues);
    }
  }, [open, categories, initialValues, form]);

  // Reset tất cả khi đóng modal
  useEffect(() => {
    if (!open) {
      form.resetFields();
      setImageUrl(undefined);
      setPreviewImage(undefined);
      setSelectedFile(null);
      setIsSubmitting(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  }, [open, form]);

  const beforeUpload = (file: File): boolean => {
    console.log('📸 beforeUpload called with file:', file.name, file.size, file.type);

    const isImage = file.type.startsWith('image/');
    if (!isImage) {
      console.error('❌ File is not an image:', file.type);
      message.error('Chỉ được phép tải lên file hình ảnh!');
      return false;
    }
    const isLt5M = file.size / 1024 / 1024 < 5;
    if (!isLt5M) {
      console.error('❌ File too large:', file.size);
      message.error('Kích thước file phải nhỏ hơn 5MB!');
      return false;
    }

    // Lưu file và tạo preview URL
    console.log('✅ File validated, saving to state');
    setSelectedFile(file);
    setImageUrl(undefined); // Reset URL cũ khi chọn ảnh mới
    const reader = new FileReader();
    reader.onload = (e) => {
      console.log('🖼️ Preview image set');
      setPreviewImage(e.target?.result as string);
    };
    reader.onerror = (error) => {
      console.error('❌ Error reading file:', error);
    };
    reader.readAsDataURL(file);

    console.log('📸 beforeUpload returning false (no auto upload)');
    return false; // Không upload ngay, sẽ upload khi submit form
  };

  const handleSubmit = async (values: Partial<AdminProduct>) => {
    // Log ngay từ đầu để đảm bảo function được gọi
    console.log('🚀 ========== handleSubmit STARTED ==========');
    console.log('🚀 handleSubmit called with values:', values);
    console.log('🚀 Current state - imageUrl:', imageUrl);
    console.log('🚀 Current state - selectedFile:', selectedFile?.name);
    console.log('🚀 Current state - isSubmitting:', isSubmitting);

    // Tránh double submit
    if (isSubmitting) {
      console.warn('⚠️ Already submitting, ignoring duplicate call');
      return;
    }

    try {
      setIsSubmitting(true);
      setLoading(true);

      console.log('🔍 handleSubmit - After set state:', {
        imageUrl,
        selectedFile: selectedFile?.name,
        initialValuesImage: initialValues?.image,
      });

      let finalImageUrl: string | undefined =
        imageUrl || (initialValues?.image as string | undefined);

      // Nếu có file mới được chọn, upload ảnh trước
      if (selectedFile) {
        console.log('📤 Uploading file:', selectedFile.name);
        try {
          message.loading({ content: 'Đang tải lên hình ảnh...', key: 'uploading', duration: 0 });

          const formData = new FormData();
          formData.append('file', selectedFile);

          const uploadResponse = await apiClient.post('/api/products/upload/', formData, {
            headers: {
              'Content-Type': 'multipart/form-data',
              Authorization: `Bearer ${localStorage.getItem('access_token') || ''}`,
            },
          });

          console.log('📥 Upload response:', uploadResponse.data);

          if (uploadResponse.data?.url) {
            finalImageUrl = String(uploadResponse.data.url);
            console.log('✅ Got image URL from upload:', finalImageUrl);
            // Set state để lần sau nếu submit lại vẫn có URL
            setImageUrl(finalImageUrl);
            // Xóa selectedFile sau khi upload thành công để tránh upload lại
            setSelectedFile(null);
            message.destroy('uploading');
            message.success('Tải lên hình ảnh thành công!');
          } else {
            console.error('❌ No URL in response:', uploadResponse.data);
            message.destroy('uploading');
            message.error('Không thể lấy URL hình ảnh từ server!');
            setLoading(false);
            setIsSubmitting(false);
            return;
          }
        } catch (uploadError: any) {
          console.error('❌ Upload error:', uploadError);
          message.destroy('uploading');
          message.error(uploadError?.response?.data?.error || 'Lỗi khi upload ảnh!');
          setLoading(false);
          setIsSubmitting(false);
          return;
        }
      } else {
        console.log('⚠️ No selectedFile, using imageUrl or initialValues');
      }

      // Kiểm tra nếu chưa có ảnh
      if (!finalImageUrl) {
        console.error('❌ No image URL available!');
        message.error('Vui lòng tải lên hình ảnh sản phẩm!');
        setLoading(false);
        return;
      }

      // Get category and brand info
      const categoryId = (values as any).CategoryID || initialValues?.CategoryID;
      const selectedCategory = categories.find(
        (cat) => String(cat.CategoryID) === String(categoryId),
      );

      const brandName = (values as any).Brand || initialValues?.Brand;
      const selectedBrand = brands.find((b) => b.BrandName === brandName);

      // Submit thông tin sản phẩm với URL ảnh và embedded structure
      const submitData: any = {
        productName: values.ProductName || (values as any).name || '',
        description: (values as any).Description || (values as any).description || '',
        price: Number((values as any).Price ?? (values as any).price ?? 0),
        stock: Number(
          (values as any).Stock ?? (values as any).quantity ?? (values as any).stock ?? 0,
        ),
        status: (values as any).Status || initialValues?.status || 'available',
        image: finalImageUrl,
        category: selectedCategory
          ? {
              categoryId: String(selectedCategory.CategoryID),
              name: selectedCategory.CategoryName,
            }
          : undefined,
        brand: selectedBrand
          ? {
              brandId: String(selectedBrand.id || selectedBrand._id),
              name: selectedBrand.BrandName,
            }
          : undefined,
      };

      console.log('📤 Submitting data with image:', submitData.image);
      console.log('📤 Full submitData:', JSON.stringify(submitData, null, 2));

      // Đảm bảo image có giá trị trước khi submit
      if (!submitData.image) {
        console.error('❌ CRITICAL: submitData.image is undefined!');
        message.error('Lỗi: Không có URL ảnh để lưu!');
        setLoading(false);
        return;
      }

      // Đảm bảo category có giá trị
      if (!submitData.category || !submitData.category.categoryId) {
        console.error('❌ CRITICAL: submitData.category is missing!');
        message.error('Lỗi: Vui lòng chọn danh mục!');
        setLoading(false);
        return;
      }

      // Gọi onSubmit (ProductsView.handleSubmit) - nó sẽ handle message và đóng modal
      await onSubmit(submitData);

      // Nếu đến đây mà không có lỗi, nghĩa là submit thành công
      // Reset tất cả state sau khi submit thành công
      form.resetFields();
      setImageUrl(undefined);
      setPreviewImage(undefined);
      setSelectedFile(null);
      // Không cần gọi onClose() vì ProductsView đã đóng modal
      // Không show message ở đây, để ProductsView handle message
    } catch (error: any) {
      // Error đã được handle trong ProductsView.handleSubmit
      // Không cần show duplicate error message
      console.error('❌ Error caught in ProductForm (already handled in ProductsView):', error);
    } finally {
      setLoading(false);
      setIsSubmitting(false);
    }
  };

  // Xóa ảnh đã chọn
  const handleRemoveImage = (e: React.MouseEvent) => {
    e.stopPropagation();
    setSelectedFile(null);
    if (!initialValues?.image) {
      setImageUrl(undefined);
      setPreviewImage(undefined);
    } else {
      const imgUrl = initialValues.image;
      if (typeof imgUrl === 'string') {
        setPreviewImage(imgUrl);
      }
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
      onOk={async () => {
        console.log('🔘 Modal onOk clicked');
        try {
          await form.validateFields();
          form.submit();
        } catch (error) {
          console.error('❌ Form validation failed:', error);
        }
      }}
    >
      <Form
        form={form}
        layout='vertical'
        onFinish={handleSubmit}
        onFinishFailed={() => {
          message.error('Vui lòng điền đầy đủ thông tin!');
        }}
      >
        <Form.Item
          name='ProductName'
          label='Tên sản phẩm'
          rules={[{ required: true, message: 'Vui lòng nhập tên sản phẩm!' }]}
        >
          <Input placeholder='Nhập tên sản phẩm' />
        </Form.Item>
        <Form.Item
          name='CategoryID'
          label='Danh mục'
          rules={[{ required: true, message: 'Vui lòng chọn danh mục!' }]}
        >
          <Select placeholder='Chọn danh mục'>
            {Array.isArray(categories) && categories.length > 0 ? (
              categories
                .filter(
                  (category) =>
                    category &&
                    category.CategoryID != null &&
                    category.CategoryID !== undefined &&
                    category.CategoryName,
                )
                .map((category, index) => {
                  const categoryId = String(category.CategoryID || `category-${index}`);
                  return (
                    <Select.Option key={categoryId} value={categoryId}>
                      {category.CategoryName || `Category ${index + 1}`}
                    </Select.Option>
                  );
                })
            ) : (
              <Select.Option value='' disabled>
                Đang tải danh mục...
              </Select.Option>
            )}
          </Select>
        </Form.Item>
        <Form.Item name='Brand' label='Thương hiệu'>
          <Select placeholder='Chọn thương hiệu (tùy chọn)' allowClear>
            {Array.isArray(brands) && brands.length > 0 ? (
              brands
                .filter((brand) => brand && brand.BrandName)
                .map((brand, index) => {
                  const brandId = String(brand.id || brand._id || `brand-${index}`);
                  return (
                    <Select.Option key={brandId} value={brand.BrandName}>
                      {brand.BrandName}
                    </Select.Option>
                  );
                })
            ) : (
              <Select.Option value='' disabled>
                Đang tải thương hiệu...
              </Select.Option>
            )}
          </Select>
        </Form.Item>
        <Form.Item
          name='Price'
          label='Giá'
          rules={[{ required: true, message: 'Vui lòng nhập giá sản phẩm!' }]}
        >
          <Input type='number' min={0} placeholder='Nhập giá sản phẩm' />
        </Form.Item>
        <Form.Item
          name='Stock'
          label='Số lượng'
          rules={[{ required: true, message: 'Vui lòng nhập số lượng!' }]}
        >
          <Input type='number' min={0} placeholder='Nhập số lượng' />
        </Form.Item>
        <Form.Item
          name='Description'
          label='Mô tả'
          rules={[{ required: true, message: 'Vui lòng nhập mô tả sản phẩm!' }]}
        >
          <Input.TextArea rows={4} placeholder='Nhập mô tả sản phẩm' />
        </Form.Item>
        <Form.Item label='Hình ảnh' required tooltip='Vui lòng chọn ảnh sản phẩm (chỉ 1 ảnh)'>
          <div style={{ position: 'relative' }}>
            <input
              ref={fileInputRef}
              type='file'
              accept='image/*'
              style={{ display: 'none' }}
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) {
                  beforeUpload(file);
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
                      handleRemoveImage(e as any);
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
              Ảnh sẽ được upload khi bạn nhấn &quot;Lưu&quot;
            </div>
          )}
        </Form.Item>
      </Form>
    </Modal>
  );
}
