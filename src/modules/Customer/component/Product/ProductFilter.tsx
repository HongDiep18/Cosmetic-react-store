import { useMemo, useState } from 'react';
import { useCategories } from '~/modules/Customer/hooks/useCategories';
import { useBrands } from '~/modules/Customer/hooks/useBrands';

interface ProductFiltersProps {
  onFilterChange: (filters: FilterState) => void;
}

export interface FilterState {
  categories: string[];
  brands: string[];
  priceRange: [number, number];
}

export function ProductFilters({ onFilterChange }: ProductFiltersProps) {
  const { data: categories = [], isLoading, error } = useCategories();
  const { data: brands = [], isLoading: isLoadingBrands, error: brandsError } = useBrands();
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [selectedBrands, setSelectedBrands] = useState<string[]>([]);
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 3000000]);

  const uniqueBrands = useMemo(() => {
    return (brands || []).map((b) => ({ id: b.id, name: b.BrandName }));
  }, [brands]);

  const handleCategoryChange = (category: string, checked: boolean) => {
    const newCategories = checked
      ? [...selectedCategories, category]
      : selectedCategories.filter((c) => c !== category);
    setSelectedCategories(newCategories);
    onFilterChange({ categories: newCategories, brands: selectedBrands, priceRange });
  };

  const handleBrandChange = (brand: string, checked: boolean) => {
    const newBrands = checked
      ? [...selectedBrands, brand]
      : selectedBrands.filter((b) => b !== brand);
    setSelectedBrands(newBrands);
    onFilterChange({ categories: selectedCategories, brands: newBrands, priceRange });
  };

  const handlePriceChange = (value: number[]) => {
    const newRange: [number, number] = [value[0], value[1]];
    setPriceRange(newRange);
    onFilterChange({
      categories: selectedCategories,
      brands: selectedBrands,
      priceRange: newRange,
    });
  };

  const clearFilters = () => {
    setSelectedCategories([]);
    setSelectedBrands([]);
    setPriceRange([0, 3000000]);
    onFilterChange({ categories: [], brands: [], priceRange: [0, 3000000] });
  };

  const hasActiveFilters = selectedCategories.length > 0 || selectedBrands.length > 0;

  return (
    <div className='space-y-6'>
      <div className='flex items-center justify-between'>
        <h3 className='font-semibold text-lg'>Bộ lọc</h3>
        {hasActiveFilters && (
          <button onClick={clearFilters} className='h-8 px-2 text-sm underline'>
            Xóa
          </button>
        )}
      </div>

      <div className='space-y-3'>
        <h4 className='font-medium'>Danh mục</h4>
        {isLoading ? (
          <div className='text-sm text-gray-500'>Đang tải danh mục...</div>
        ) : error ? (
          <div className='text-sm text-red-500'>Không thể tải danh mục</div>
        ) : (
          <div className='space-y-2'>
            {categories.map((category) => (
              <label key={category.CategoryID} className='flex items-center gap-2 text-sm'>
                <input
                  type='checkbox'
                  checked={selectedCategories.includes(category.CategoryName)}
                  onChange={(e) => handleCategoryChange(category.CategoryName, e.target.checked)}
                />
                <span>{category.CategoryName}</span>
              </label>
            ))}
          </div>
        )}
      </div>

      <div className='space-y-3'>
        <h4 className='font-medium'>Thương hiệu</h4>
        {isLoadingBrands ? (
          <div className='text-sm text-gray-500'>Đang tải thương hiệu...</div>
        ) : brandsError ? (
          <div className='text-sm text-red-500'>Không thể tải thương hiệu</div>
        ) : (
          <div className='space-y-2 max-h-48 overflow-y-auto'>
            {uniqueBrands.map((brand) => (
              <label key={brand.id} className='flex items-center gap-2 text-sm'>
                <input
                  type='checkbox'
                  checked={selectedBrands.includes(brand.name)}
                  onChange={(e) => handleBrandChange(brand.name, e.target.checked)}
                />
                <span>{brand.name}</span>
              </label>
            ))}
          </div>
        )}
      </div>

      <div className='space-y-3'>
        <h4 className='font-medium'>Khoảng giá</h4>
        <div className='space-y-4'>
          <input
            type='range'
            aria-label='...'
            min={0}
            max={3000000}
            step={100000}
            value={priceRange[0]}
            onChange={(e) => handlePriceChange([Number(e.target.value), priceRange[1]])}
            className='w-full'
          />
          <input
            type='range'
            aria-label='...'
            min={0}
            max={3000000}
            step={100000}
            value={priceRange[1]}
            onChange={(e) => handlePriceChange([priceRange[0], Number(e.target.value)])}
            className='w-full'
          />
          <div className='flex items-center justify-between text-sm text-gray-600'>
            <span>{priceRange[0].toLocaleString('vi-VN')}₫</span>
            <span>{priceRange[1].toLocaleString('vi-VN')}₫</span>
          </div>
        </div>
      </div>
    </div>
  );
}
