import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { getNewItem, getDiscountedItems, getPromotedItems } from '../apis/dashboardApis';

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
  showLowStockToSalesRep: boolean;
  showTheInventoryStockToSalesRep: boolean;
  showWithOutPriceToSalesRep: boolean;
  allowToOrderSalesRep: boolean;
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
  productDetails?: {
    brand: string;
    category: string;
    sku: string;
    weight: string;
    dimensions: string;
    description: string;
  };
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

// Helper function to get product image
const getProductImage = (product: ApiProduct): string => {
  if (product.showDistributorImage && product.distributorImage) {
    return product.distributorImage;
  }
  return product.masterImage || '';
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
    showLowStock: apiProduct.showLowStockToSalesRep,
    showTheInventoryStock: apiProduct.showTheInventoryStockToSalesRep,
    showWithOutPrice: apiProduct.showWithOutPriceToSalesRep,
    allowToOrder: apiProduct.allowToOrderSalesRep,
    Inventory_OnHand: apiProduct.Inventory_OnHand,
    // Product limit fields
    hasProductLimit: apiProduct.hasProductLimit,
    productLimit: apiProduct.productLimit,
    // Quantity discount fields
    hasQtyDiscount: apiProduct.hasQtyDiscount,
    qtyDiscount: apiProduct.qtyDiscount
  };
};

interface SalesDashboardState {
  newItems: DashboardProduct[];
  discountedItems: DashboardProduct[];
  popularItems: DashboardProduct[];
  loading: boolean;
  error: string | null;
}

const initialState: SalesDashboardState = {
  newItems: [],
  discountedItems: [],
  popularItems: [],
  loading: false,
  error: null,
};

// Async thunks for fetching dashboard data
export const fetchSalesNewItems = createAsyncThunk(
  'salesDashboard/fetchNewItems',
  async ({ role, c_number }: { role: string; c_number: string }, { rejectWithValue }) => {
    try {
      const response: any = await getNewItem(role, c_number);
      const apiProducts = response?.data?.finalProductList || [];
      return apiProducts.map((product: ApiProduct) => transformApiProduct(product));
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to fetch new items');
    }
  }
);

export const fetchSalesDiscountedItems = createAsyncThunk(
  'salesDashboard/fetchDiscountedItems',
  async (
    params: { role: string; c_number: string },
    { rejectWithValue }
  ) => {
    try {
      const response: any = await getDiscountedItems(params.role, params.c_number);
      const apiProducts = response?.data?.finalProductList || [];
      return apiProducts.map((product: ApiProduct) => transformApiProduct(product));
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to fetch discounted items');
    }
  }
);

export const fetchSalesPromotedItems = createAsyncThunk(
  'salesDashboard/fetchPromotedItems',
  async ({ role, c_number }: { role: string; c_number: string }, { rejectWithValue }) => {
    try {
      const response: any = await getPromotedItems(role, c_number);
      const apiProducts = response?.data?.promotedItemsList || [];
      return apiProducts.map((product: ApiProduct) => transformApiProduct(product));
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to fetch popular items');
    }
  }
);

const salesDashboardSlice = createSlice({
  name: 'salesDashboard',
  initialState,
  reducers: {
    clearSalesDashboardData: (state) => {
      state.newItems = [];
      state.discountedItems = [];
      state.popularItems = [];
      state.error = null;
    },
    setSalesDashboardError: (state, action: PayloadAction<string>) => {
      state.error = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      // New Items
      .addCase(fetchSalesNewItems.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchSalesNewItems.fulfilled, (state, action) => {
        state.loading = false;
        if (action.payload) {
          state.newItems = action.payload;
        }
      })
      .addCase(fetchSalesNewItems.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Failed to fetch new items';
      })
      // Discounted Items
      .addCase(fetchSalesDiscountedItems.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchSalesDiscountedItems.fulfilled, (state, action) => {
        state.loading = false;
        if (action.payload) {
          state.discountedItems = action.payload;
        }
      })
      .addCase(fetchSalesDiscountedItems.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Failed to fetch discounted items';
      })
      // Popular Items
      .addCase(fetchSalesPromotedItems.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchSalesPromotedItems.fulfilled, (state, action) => {
        state.loading = false;
        if (action.payload) {
          state.popularItems = action.payload;
        }
      })
      .addCase(fetchSalesPromotedItems.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Failed to fetch popular items';
      });
  },
});

export const { clearSalesDashboardData, setSalesDashboardError } = salesDashboardSlice.actions;
export default salesDashboardSlice.reducer; 