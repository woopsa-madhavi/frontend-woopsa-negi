import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { getNewItem, getDiscountedItems, getPopularItems } from '../apis/dashboardApis';

// Interface for API product response
interface ApiProduct {
  Pack: number;
  Description: string;
  Item_Number: number;
  CaseCount: number;
  UOM: string;
  Price1: number;
  price: number;
  BaseCost: number;
  Invoice_Cost: number;
  AvgCost: number;
  NetCost: number;
  UPCList: Array<{ UPC_Number: string }>;
  SalesCategory: string;
  PriceClass: string;
  showDistributorImage: boolean;
  distributorImage: string | null;
  masterImage: string;
  Tax_Rate: number;
  priceWithTax: number;
  totalPriceWithTax: number;
  totalPrice: number;
  UnitOunces: any;
  showLowStock: boolean;
  showTheInventoryStock: boolean;
  showWithOutPrice: boolean;
  allowToOrder: boolean;
  Inventory_OnHand: number;
  // Product limit fields
  hasProductLimit: boolean;
  productLimit: number | null;
  // Quantity discount fields
  hasQtyDiscount?: boolean;
  qtyDiscount?: any;
}

// Interface for dashboard product
interface DashboardProduct {
  id: string;
  image: string;
  name: string;
  itemNumber: string;
  pack: string;
  case: string;
  size: string;
  UnitOunces: any;
  stock: 'in stock' | 'low stock';
  price: number;
  crvPrice: number;
  quantity: number;
  upc: string;
  category: string;
  subCategory: string;
  Tax_Rate: number;
  priceWithTax: number;
  totalPriceWithTax: number;
  totalPrice: number;
  showLowStock: boolean;
  showTheInventoryStock: boolean;
  showWithOutPrice: boolean;
  allowToOrder: boolean;
  Inventory_OnHand: number;
  // Product limit fields
  hasProductLimit: boolean;
  productLimit: number | null;
  // Quantity discount fields
  hasQtyDiscount?: boolean;
  qtyDiscount?: any;
  productDetails?: {
    brand: string;
    category: string;
    sku: string;
    weight: string;
    dimensions: string;
    description: string;
  };
}

// Function to get the appropriate image URL based on showDistributorImage flag
const getProductImage = (apiProduct: ApiProduct): string => {
  if (apiProduct.showDistributorImage && apiProduct.distributorImage) {
    return apiProduct.distributorImage;
  } else if (apiProduct.masterImage) {
    return apiProduct.masterImage;
  } else {
    // Fallback to dummy image - you can replace this with your actual fallback image path
    return 'https://via.placeholder.com/150';
  }
};

// Function to transform API response to DashboardProduct interface
const transformApiProduct = (apiProduct: ApiProduct): DashboardProduct => {
  return {
    id: apiProduct.Item_Number.toString(),
    image: getProductImage(apiProduct),
    name: apiProduct.Description,
    itemNumber: apiProduct.Item_Number.toString(),
    pack: apiProduct.Pack.toString(),
    case: apiProduct.CaseCount.toString(),
    size: apiProduct.UOM,
    UnitOunces: apiProduct.UnitOunces,
    stock: 'in stock', // You might want to get this from API if available
    price: apiProduct.price,
    crvPrice: apiProduct.Price1, // Using Price1 as CRV price
    quantity: 0, // Default quantity
    upc: apiProduct.UPCList[0]?.UPC_Number || '',
    subCategory: apiProduct.SalesCategory,
    category: apiProduct.PriceClass,
    productDetails: {
      brand: apiProduct.PriceClass,
      category: apiProduct.SalesCategory,
      sku: apiProduct.Item_Number.toString(),
      weight: '-', // Not available in API response 
      dimensions: '-', // Not available in API response
      description: apiProduct.Description
    },
    Tax_Rate: apiProduct.Tax_Rate,
    priceWithTax: apiProduct.priceWithTax,
    totalPriceWithTax: apiProduct.totalPriceWithTax,
    totalPrice: apiProduct.totalPrice,
    showLowStock: apiProduct.showLowStock,
    showTheInventoryStock: apiProduct.showTheInventoryStock,
    showWithOutPrice: apiProduct.showWithOutPrice,
    allowToOrder: apiProduct.allowToOrder,
    Inventory_OnHand: apiProduct.Inventory_OnHand,
    // Product limit fields
    hasProductLimit: apiProduct.hasProductLimit,
    productLimit: apiProduct.productLimit,
    // Quantity discount fields
    hasQtyDiscount: apiProduct.hasQtyDiscount,
    qtyDiscount: apiProduct.qtyDiscount
  };
};

interface DashboardState {
  newItems: DashboardProduct[];
  discountedItems: DashboardProduct[];
  popularItems: DashboardProduct[];
  loading: boolean;
  error: string | null;
}

const initialState: DashboardState = {
  newItems: [],
  discountedItems: [],
  popularItems: [],
  loading: false,
  error: null,
};

// Async thunks for fetching dashboard data
export const fetchNewItems = createAsyncThunk(
  'dashboard/fetchNewItems',
  async ({ role, c_number }: { role: string; c_number: string }, { rejectWithValue }) => {
    try {
      const response: any = await getNewItem(role,c_number);
      const apiProducts = response?.data?.finalProductList || [];
      return apiProducts.map((product: ApiProduct) => transformApiProduct(product));
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to fetch new items');
    }
  }
);

export const fetchDiscountedItems = createAsyncThunk(
  'dashboard/fetchDiscountedItems',
  async ({ role, c_number }: { role: string; c_number: string }, { rejectWithValue }) => {
    try {
      const response: any = await getDiscountedItems(role,c_number);
      const apiProducts = response?.data?.finalProductList || [];
      return apiProducts.map((product: ApiProduct) => transformApiProduct(product));
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to fetch discounted items');
    }
  }
);

export const fetchPopularItems = createAsyncThunk(
  'dashboard/fetchPopularItems',
  async ({ role, c_number }: { role: string; c_number: string }, { rejectWithValue }) => {
    try {
      const response: any = await getPopularItems(role,c_number);
      const apiProducts = response?.data?.finalProductList || [];
      return apiProducts.map((product: ApiProduct) => transformApiProduct(product));
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to fetch popular items');
    }
  }
);

const dashboardSlice = createSlice({
  name: 'dashboard',
  initialState,
  reducers: {
    clearDashboardData: (state) => {
      state.newItems = [];
      state.discountedItems = [];
      state.popularItems = [];
      state.error = null;
    },
    setDashboardError: (state, action: PayloadAction<string>) => {
      state.error = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      // New Items
      .addCase(fetchNewItems.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchNewItems.fulfilled, (state, action) => {
        state.loading = false;
        if (action.payload) {
          state.newItems = action.payload;
        }
      })
      .addCase(fetchNewItems.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Failed to fetch new items';
      })
      // Discounted Items
      .addCase(fetchDiscountedItems.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchDiscountedItems.fulfilled, (state, action) => {
        state.loading = false;
        if (action.payload) {
          state.discountedItems = action.payload;
        }
      })
      .addCase(fetchDiscountedItems.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Failed to fetch discounted items';
      })
      // Popular Items
      .addCase(fetchPopularItems.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchPopularItems.fulfilled, (state, action) => {
        state.loading = false;
        if (action.payload) {
          state.popularItems = action.payload;
        }
      })
      .addCase(fetchPopularItems.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Failed to fetch popular items';
      });
  },
});

export const { clearDashboardData, setDashboardError } = dashboardSlice.actions;
export default dashboardSlice.reducer; 