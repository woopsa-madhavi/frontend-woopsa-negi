import React, { useState, useEffect } from "react";
import { Box, Typography, Grid, IconButton } from "@mui/material";
import { Dayjs } from "dayjs";
import { useForm, Controller, SubmitHandler } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import TextInput from "../atoms/TextInput";
import CustomDatePicker from "../atoms/CustomDatePicker";
import FileUploadInput from "../atoms/FileUploadInput";
import SwitchInput from "../atoms/SwitchInput";
import { MultiSearchableDropdown } from "../atoms/SearchableDropdown";
import CustomButton from "../atoms/CustomButton";
import { getProductList } from "../../redux/apis/distrubutor/listApis";
import { useDebounce } from "../../hooks/useDebounce";

interface Product {
  id: number;
  Item_Number: string | number; // Can be string or number from API
  Item_Image: string;
  Item_Name: string;
  Description: string;
  pack: string;
  CaseCount: string;
  UOM: string;
  UnitOunces: string;
  Price1: number;
  Price2: number;
  BaseCost: number;
  Invoice_Cost: number;
  orderQty: number;
  shippedQty: number;
  qtyShipped: number;
  qtyOrder: number;
  AvgCost: number;
  priceWithoutTax: number;
  taxAmount: number;
  totalPrice: number;
  extendedPrice: number;
  salesTaxApplies: boolean;
  showDistributorImage: boolean;
  distributorImage: string;
  masterImage: string;
  imageId: any;
}


interface PromoFormProps {
  initialData?: PromoFormSchema;
  onSubmit: (data: PromoFormSchema) => void;
  onCancel: () => void;
  loading?: boolean;
}

const promoFormSchema = z.object({
  _id: z.string().optional(),
  image_url: z.custom<File>().nullable(),
  imagePreview: z.string().optional(),
  bannerTitle: z.string().min(1, "Banner title is required"),
  bannerDescription: z.string()
    .min(1, "Banner description is required")
    .max(100, "Banner description must be 100 characters or less"),
  startDate: z.custom<Dayjs | null>().refine(date => date !== null, "Start date is required").nullable(),
  endDate: z.custom<Dayjs | null>().refine(date => date !== null, "End date is required").nullable(),
  status: z.boolean(),
  inventors: z.array(z.string()) // Array of item number strings
});

type PromoFormSchema = z.infer<typeof promoFormSchema>;

const PromoForm: React.FC<PromoFormProps> = ({
  initialData,
  onSubmit,
  onCancel,
  loading = false,
}) => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loadingProducts, setLoadingProducts] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const debouncedSearchQuery = useDebounce(searchQuery, 500);

  const { control, handleSubmit, watch, setValue, formState: { errors } } = useForm<PromoFormSchema>({
    resolver: zodResolver(promoFormSchema),
    defaultValues: initialData || {
      image_url: null,
      bannerTitle: "",
      bannerDescription: "",
      startDate: null,
      endDate: null,
      status: true,
      inventors: [],
    }
  });


  // Fetch products on component mount and when search query changes
  useEffect(() => {
    fetchProducts();
  }, [debouncedSearchQuery]);

  const fetchProducts = async () => {
    setLoadingProducts(true);
    try {
      const params = debouncedSearchQuery ? { search: debouncedSearchQuery } : {};
      const response = await getProductList(params);
      const data = (response as any)?.data?.data || [];
      setProducts(data);
    } catch (error) {
      console.error('Error fetching products:', error);
    } finally {
      setLoadingProducts(false);
    }
  };

  const handleBannerChange = (file: File | null) => {
    setValue('image_url', file);
    if (file) {
      setValue('imagePreview', URL.createObjectURL(file));
    }
  };

  const handleProductChange = (selectedOptions: {label: string, value: string}[]) => {
    const inventors: string[] = selectedOptions.map(option => String(option.value));
    setValue('inventors', inventors);
  };

  const handleSearchChange = (searchValue: string) => {
    setSearchQuery(searchValue);
  };

  const removeProduct = (itemNumber: string) => {
    const currentInventors = watch('inventors');
    setValue('inventors', currentInventors.filter(p => p !== itemNumber));
  };

  const handleFormSubmit: SubmitHandler<PromoFormSchema> = (data) => {
    
    // Transform the data to match your desired payload format
    const transformedData = {
      ...data,
      status: data.status, // Keep as boolean
      startDate: data.startDate?.format('YYYY-MM-DD'),
      endDate: data.endDate?.format('YYYY-MM-DD'),
      image_url: data.image_url instanceof File ? data.image_url : data.imagePreview,
    };
    
    onSubmit(transformedData as any);
  };

  return (
    <Box component="form" onSubmit={handleSubmit(handleFormSubmit)}>
      
      <Grid container rowSpacing={0.5} columnSpacing={3}>
        {/* Banner Upload */}
        <Grid size={{ xs: 12, sm: 6}}>
          <Controller
            name="image_url"
            control={control}
            render={({  }) => (
              <FileUploadInput
                label="Banner Image"
                onChange={handleBannerChange}
                error={!!errors.image_url}
                helperText={errors.image_url?.message}
                preview={watch('imagePreview')}
                accept="image/*"
              />
            )}
          />
        </Grid>

        {/* Banner Title */}
        <Grid size={{ xs: 12, sm: 6}}>
          <Controller
            name="bannerTitle"
            control={control}
            render={({ field }) => (
              <TextInput
                {...field}
                label="Banner Title"
                error={!!errors.bannerTitle}
                helperText={errors.bannerTitle?.message}
                placeholder="Enter banner title"
              />
            )}
          />
        </Grid>

        {/* Banner Description */}
        <Grid size={{ xs: 12}}>
          <Controller
            name="bannerDescription"
            control={control}
            render={({ field }) => {
              const charCount = field.value ? field.value.length : 0;
              const isOverLimit = charCount > 100;
              
              return (
                <Box>
                  <TextInput
                    {...field}
                    label="Banner Description"
                    error={!!errors.bannerDescription}
                    helperText={errors.bannerDescription?.message}
                    placeholder="Enter banner description"
                    multiline
                    rows={3}
                  />
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mt: 0.5 }}>
                    <Typography 
                      variant="caption" 
                      color={isOverLimit ? "error.main" : "text.secondary"}
                      sx={{ fontSize: '0.75rem' }}
                    >
                      {charCount}/100 characters
                    </Typography>
                    {isOverLimit && (
                      <Typography 
                        variant="caption" 
                        color="error.main"
                        sx={{ fontSize: '0.75rem' }}
                      >
                        Character limit exceeded
                      </Typography>
                    )}
                  </Box>
                </Box>
              );
            }}
          />
        </Grid>

        {/* Start Date */}
        <Grid size={{ xs: 12, sm: 6}}>
          <Controller
            name="startDate"
            control={control}
            render={({ field }) => (
              <CustomDatePicker
                label="Start Date"
                value={field.value}
                onChange={field.onChange}
                error={!!errors.startDate as boolean}
                helperText={errors.startDate?.message}
              />
            )}
          />
        </Grid>

        {/* End Date */}
        <Grid size={{ xs: 12, sm: 6}}>
          <Controller
            name="endDate"
            control={control}
            render={({ field }) => (
              <CustomDatePicker
                label="End Date"
                value={field.value}
                onChange={field.onChange}
                error={!!errors.endDate as boolean}
                helperText={errors.endDate?.message}
              />
            )}
          />
        </Grid>
 {/* Product Selection */}
 <Grid size={{ xs: 12, sm: 6}}>
          <Controller
            name="inventors"
            control={control}
            render={({ field }) => {
              const dropdownValue = Array.isArray(field.value) ? field.value.map(itemNumber => {
                const product = products.find(p => String(p.Item_Number) === itemNumber);
                return {
                  label: product?.Description || itemNumber,
                  value: itemNumber,
                };
              }) : [];
              
              return (
                <MultiSearchableDropdown
                  label="Select Products"
                  options={products.map((p) => ({
                    label: p.Description,
                    value: String(p.Item_Number), // Convert to string
                  }))}
                  value={dropdownValue}
                  onChange={handleProductChange}
                  onSearchChange={handleSearchChange}
                  loading={loadingProducts}
                  placeholder="Search and select products"
                  noOptionsText="No products found"
                  error={!!errors.inventors}
                  helperText={errors.inventors?.message}
                />
              );
            }}
          />
        </Grid>
        {/* Status */}
        <Grid size={{ xs: 12, sm: 6}} sx={{display: 'flex', alignItems: 'center'}}>
          <Controller
            name="status"
            control={control}
            render={({ field }) => (
              <SwitchInput
                label="Status"
                checked={field.value}
                onChange={field.onChange}
                isShowLabel={false}
              />
            )}
          />
        </Grid>

       

        {/* Selected Products Display */}
        {watch('inventors').length > 0 && (
          <Grid size={{ xs: 12}}>
            <Box
              sx={{
                border: '1px solid',
                borderColor: 'divider',
                borderRadius: 2,
                overflow: 'hidden',
                backgroundColor: 'background.paper',
              }}
            >
              {/* Header */}
              <Box
                sx={{
                  p: 2,
                  pb: 1,
                  borderBottom: '1px solid',
                  borderColor: 'divider',
                  backgroundColor: 'grey.50',
                }}
              >
                <Typography variant="subtitle2" fontWeight={600} color="text.secondary">
                  Selected Products ({watch('inventors').length})
                </Typography>
              </Box>
              
              {/* Products List */}
              <Box sx={{ maxHeight: 200, overflow: 'auto' }}>
                {watch('inventors').map((itemNumber, index) => {
                  const product = products.find(p => String(p.Item_Number) === itemNumber);
                  return (
                    <Box
                      key={itemNumber}
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        p: 2,
                        borderBottom: index < watch('inventors').length - 1 ? '1px solid' : 'none',
                        borderColor: 'divider',
                        '&:hover': {
                          backgroundColor: 'action.hover',
                        },
                      }}
                    >
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flex: 1, minWidth: 0 }}>
                        <Box
                          sx={{
                            width: 32,
                            height: 32,
                            borderRadius: '50%',
                            backgroundColor: 'primary.main',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            flexShrink: 0,
                          }}
                        >
                          <Typography variant="caption" color="white" fontWeight={600}>
                            {index + 1}
                          </Typography>
                        </Box>
                        <Box sx={{ minWidth: 0, flex: 1 }}>
                          <Typography
                            variant="body2"
                            fontWeight={500}
                            sx={{
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                              whiteSpace: 'nowrap',
                            }}
                          >
                            {product?.Description || 'Product'}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            Item: {itemNumber}
                          </Typography>
                        </Box>
                      </Box>
                      <IconButton
                        size="small"
                        onClick={() => removeProduct(itemNumber)}
                        sx={{
                          color: 'error.main',
                          '&:hover': {
                            backgroundColor: 'error.light',
                            color: 'error.dark',
                          },
                        }}
                      >
                        <Box
                          component="span"
                          sx={{
                            fontSize: 18,
                            fontWeight: 'bold',
                            lineHeight: 1,
                          }}
                        >
                          ×
                        </Box>
                      </IconButton>
                    </Box>
                  );
                })}
              </Box>
            </Box>
          </Grid>
        )}
      </Grid>

      {/* Action Buttons */}
      <Box display="flex" gap={2} mt={3}>
        <CustomButton
          type="submit"
          appearance="filled"
          loading={loading}
          fullWidth={false}
        >
          {initialData ? "Update Promo" : "Create Promo"}
        </CustomButton>
        <CustomButton
          type="button"
          appearance="outlined"
          onClick={onCancel}
          fullWidth={false}
        >
          Cancel
        </CustomButton>
      </Box>
    </Box>
  );
};

export default PromoForm;