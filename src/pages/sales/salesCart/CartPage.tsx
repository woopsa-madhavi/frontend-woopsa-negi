import React, { useState, useEffect, useCallback } from "react";
import { Box, Grid, Typography } from "@mui/material";
// import FrequentlyBoughtTogether from "../../../component/molecules/FrequentlyBoughtTogether";
import ShippingDetails from "../../../component/molecules/ShippingDetails";
import PriceDetails from "../../../components/PriceDetails";
import product1 from "../../../assets/Default-Product-Image.jpg";
// import product2 from "../../../assets/product2.png";
// import product3 from "../../../assets/product3.png";
import CommonTable from "../../../component/atoms/Table/CommonTable";
import { TableColumn } from "../../../component/atoms/Table/CommonTable";
import RemoveIcon from "@mui/icons-material/Remove";
import AddIcon from "@mui/icons-material/Add";
import deleteIcon from "../../../assets/icons/delete.svg";
import { updateCartItem, removeFromCart, placeOrder, getSalesWarehouseProfile, getDeliveryCharge, addToCart } from '../../../redux/apis/sales/salesOrderApis';
import DeleteConfirmationModal from '../../../component/atoms/DeleteConfirmationModal';
import PriceChangeModal from '../../../component/molecules/PriceChangeModal';
import InactiveItemsModal from '../../../component/molecules/InactiveItemsModal';
import OrderCelebration from '../../../component/atoms/OrderCelebration';
import QuantityDiscountModal from '../../../component/molecules/QuantityDiscountModal';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { RootState, useAppDispatch } from '../../../redux/store';
import { fetchSalesCartItems, clearSalesCart } from '../../../redux/slices/salesCartSlice';
import toast from 'react-hot-toast';
import { validateUpdateQuantity, validateCartForCheckout } from '../../../utils/cartValidationUtils';

// Interface for cart item from API
interface CartItem {
  Description: string;
  Item_Number: number;
  CaseCount: number;
  UOM: string;
  Price1: number;
  price: number;
  priceWithTax?: number;
  Tax_Rate: number;
  BaseCost: number;
  Invoice_Cost: number;
  AvgCost: number;
  NetCost: number;
  isPriceChanged: boolean;
  oldPrice: number;
  newPrice: number;
  showDistributorImage: boolean;
  distributorImage: string | null;
  masterImage: string;
  itemInActive?: boolean; // Add this field
  // New inventory fields
  showTheInventoryStock?: boolean;
  Inventory_OnHand?: number;
  showWithOutPrice?: boolean;
  allowToOrder?: boolean;
  showLowStock?: boolean;
  hasProductLimit?: boolean; // Add this field
  productLimit?: number | null; // Add this field
  // Quantity discount fields
  hasQtyDiscount?: boolean;
  qtyDiscount?: any;
  Product: {
    id: number;
    Customer_Number: number;
    Item_Number: number;
    Price: number;
    Tax_Rate: number;
    Price_With_Tax: number;
    TotalPriceWithTax: number;
    Qty: number;
    TotalPrice: number;
    isActive: boolean;
    createdAt: string;
    updatedAt: string;
    originalPrice: number;
  };
}

interface WarehouseProfile {
  timeSlots: Array<{
    day: string;
    timeSlots: Array<{
      startTime: string;
      endTime: string;
    }>;
  }>;
  cutOffTime: string;
  storePickup: boolean;
  allowShipping: boolean;
}

const CartPage: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const [shippingMethod, setShippingMethod] = useState<"delivery" | "pickup">("delivery");
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [itemToDelete, setItemToDelete] = useState<CartItem | null>(null);
  const [deliveryCharge, setDeliveryCharge] = useState<number>(0);
  const [priceChangeModalOpen, setPriceChangeModalOpen] = useState(false);
  const [priceChangeItems, setPriceChangeItems] = useState<any[]>([]);
  const [inactiveItemsModalOpen, setInactiveItemsModalOpen] = useState(false);
  const [inactiveItems, setInactiveItems] = useState<any[]>([]);
  const [inactiveItemsLoading, setInactiveItemsLoading] = useState(false);
  const [placeOrderLoading, setPlaceOrderLoading] = useState(false);
  const [deliveryInstructions, setDeliveryInstructions] = useState('');
  const [pickupTime, setPickupTime] = useState('10:00');
  console.log(pickupTime,'pickupTime');
  const [showCelebration, setShowCelebration] = useState(false);
  const [orderNumber, setOrderNumber] = useState<string>('');
  const [warehouseProfileLoading, setWarehouseProfileLoading] = useState(false);
  const [warehouseProfile, setWarehouseProfile] = useState<WarehouseProfile | null>(null);
  const [selectedTimeSlot, setSelectedTimeSlot] = useState<string>('');
  
  // Quantity discount modal state
  const [discountModalOpen, setDiscountModalOpen] = useState(false);
  const [selectedDiscountProduct, setSelectedDiscountProduct] = useState<CartItem | null>(null);
  const [selectedDiscountData, setSelectedDiscountData] = useState<any>(null);

  // Get cart state from Redux
  const { items: cartItems, userLimitMinOrderAmount, totalAmountWithTax, totalAmount } = useSelector((state: RootState) => state.salesCart) as any;
  const { selectedCustomer } = useSelector((state: RootState) => state.auth);
  const shippingAddress = `${selectedCustomer?.C_Name || 'Customer'}`;
  const warehouseAddress = `Warehouse Address`;

  const loadWarehouseProfile = async () => {
    setWarehouseProfileLoading(true);
    try {
      const response: any = await getSalesWarehouseProfile();
      console.log('Warehouse profile response:', response);
      if (response?.data) {
        console.log('Setting warehouse profile:', response.data);
        setWarehouseProfile(response.data.warehouseProfile);
      }
    } catch (error) {
      console.error('Failed to load warehouse profile:', error);
      // Set default values if API fails
      setWarehouseProfile({
        timeSlots: [],
        cutOffTime: "23:00:00",
        storePickup: false,
        allowShipping: true
      });
    } finally {
      setWarehouseProfileLoading(false);
    }
  }

  // Load cart items
  const loadCartItems = useCallback(async () => {
    try {
      const result = await dispatch(fetchSalesCartItems());
      if (fetchSalesCartItems.fulfilled.match(result)) {
        const response = result.payload;
        if (response) {
          // Check for price changes
          const itemsWithPriceChanges = response?.finalCartItems?.filter((item: any) => item.isPriceChanged);
          
          if (itemsWithPriceChanges && itemsWithPriceChanges.length > 0) {
            setPriceChangeItems(itemsWithPriceChanges);
            setPriceChangeModalOpen(true);
          }

          // Check for inactive items
          const itemsWithInactive = response?.finalCartItems?.filter((item: any) => item.itemInActive);
          
          if (itemsWithInactive && itemsWithInactive.length > 0) {
            setInactiveItems(itemsWithInactive);
            setInactiveItemsModalOpen(true);
          }
        }
      }
    } catch (error) {
      console.error('Failed to load cart items:', error);
    }
  }, [dispatch]);

  useEffect(() => {
    loadCartItems();
  }, [loadCartItems]);

  useEffect(() => {
    loadWarehouseProfile();
  }, []);
  

  // Handle quantity change
  const handleQuantityChange = async (item: CartItem, change: number) => {
    const newQuantity = item.Product.Qty + change;
    
    if (newQuantity <= 0) {
      setItemToDelete(item);
      setDeleteModalOpen(true);
      return;
    }

    // Create product limit data for validation
    const productLimitData = {
      hasProductLimit: item.hasProductLimit || false,
      productLimit: item.productLimit || null
    };

    // Validate quantity limit before updating
    if (!validateUpdateQuantity(newQuantity, productLimitData, item.Description)) {
      return;
    }

    // Check if this is the first time adding this product and if it has quantity discount
    const isFirstTimeAdding = item.Product.Qty === 0;
    if (isFirstTimeAdding && item.hasQtyDiscount && item.qtyDiscount) {
      // Open discount modal automatically for first-time additions
      setSelectedDiscountProduct(item);
      setSelectedDiscountData(item.qtyDiscount);
      setDiscountModalOpen(true);
      
      // Show toast message about discount modal
      toast.success(`Quantity discount available for ${item.Description}! Please review discount options.`);
      return; // Don't update cart yet, wait for modal confirmation
    }

    try {
      // Check if quantity discount should be applied
      // Always calculate from original base price to prevent compounding discounts
      const originalBasePrice = Number(item.Product.originalPrice) + Number(item.Product.Tax_Rate);
      let finalPrice = originalBasePrice;
      
      if (item.hasQtyDiscount && item.qtyDiscount) {
        if (item.qtyDiscount.isCaseDiscount && newQuantity >= item.qtyDiscount.minimumQtyForCaseDiscount) {
          // Apply case discount from original base price
          const discountAmount = (originalBasePrice * item.qtyDiscount.percentageCaseDiscount) / 100;
          finalPrice = originalBasePrice - discountAmount;
        } else if (item.qtyDiscount.isQtyDiscount) {
          // Find applicable quantity discount tier from original base price
          const applicableDiscount = item.qtyDiscount.qtyDiscount
            .filter((discount: any) => newQuantity >= discount.minQty)
            .sort((a: any, b: any) => b.minQty - a.minQty)[0];
          
          if (applicableDiscount) {
            if (applicableDiscount.hasPercentageDiscount) {
              const discountAmount = (originalBasePrice * applicableDiscount.perDiscount) / 100;
              finalPrice = originalBasePrice - discountAmount;
            } else {
              finalPrice = originalBasePrice - applicableDiscount.amountDiscount;
            }
          }
        }
      }
      
      // Ensure price doesn't go below 0
      finalPrice = Math.max(0, finalPrice);

      if (item.Product?.id) {
        // Update existing item
        await updateCartItem(item.Product.id.toString(), {
          Qty: newQuantity,
          Price: Number(item.Product.originalPrice) - (originalBasePrice - finalPrice),
          Price_With_Tax: finalPrice, // Use discounted price if applicable
          Tax_Rate: Number(item.Product.Tax_Rate), // Ensure tax rate is a number
          TotalPrice: (Number(item.Product.Price) * newQuantity).toFixed(2),
          TotalPriceWithTax: (finalPrice * newQuantity).toFixed(2),
          originalPrice: Number(item.Product.originalPrice)
        }, selectedCustomer?.C_Number?.toString() || '');
      } else {
        // Add new item
        await addToCart(selectedCustomer?.C_Number?.toString() || '', {
          Item_Number: item.Item_Number,
          Price: Number(item.Product.originalPrice) - (originalBasePrice - finalPrice),
          Price_With_Tax: finalPrice, // Use discounted price if applicable
          Qty: newQuantity,
          Tax_Rate: Number(item.Product.Tax_Rate), // Ensure tax rate is a number
          TotalPrice: (Number(item.Product.Price) * newQuantity).toFixed(2),
          TotalPriceWithTax: (finalPrice * newQuantity).toFixed(2),
          originalPrice: Number(item.Product.originalPrice)
        });
      }
      await loadCartItems(); // Refresh cart from server
    } catch (error) {
      console.error('Failed to update quantity:', error);
    }
  };

  // Handle quantity input change
  const handleQuantityInputChange = async (item: CartItem, newQuantity: number) => {
    if (newQuantity <= 0) {
      setItemToDelete(item);
      setDeleteModalOpen(true);
      return;
    }

    // Create product limit data for validation
    const productLimitData = {
      hasProductLimit: item.hasProductLimit || false,
      productLimit: item.productLimit || null
    };

    // Validate quantity limit before updating
    if (!validateUpdateQuantity(newQuantity, productLimitData, item.Description)) {
      return;
    }

    // Check if this is the first time adding this product and if it has quantity discount
    const isFirstTimeAdding = item.Product.Qty === 0;
    if (isFirstTimeAdding && item.hasQtyDiscount && item.qtyDiscount) {
      // Open discount modal automatically for first-time additions
      setSelectedDiscountProduct(item);
      setSelectedDiscountData(item.qtyDiscount);
      setDiscountModalOpen(true);
      
      // Show toast message about discount modal
      toast.success(`Quantity discount available for ${item.Description}! Please review discount options.`);
      return; // Don't update cart yet, wait for modal confirmation
    }

    try {
      // Check if quantity discount should be applied
      // Always calculate from original base price to prevent compounding discounts
      const originalBasePrice = Number(item.Product.originalPrice) + Number(item.Product.Tax_Rate);
      let finalPrice = originalBasePrice;
      
      if (item.hasQtyDiscount && item.qtyDiscount) {
        if (item.qtyDiscount.isCaseDiscount && newQuantity >= item.qtyDiscount.minimumQtyForCaseDiscount) {
          // Apply case discount from original base price
          const discountAmount = (originalBasePrice * item.qtyDiscount.percentageCaseDiscount) / 100;
          finalPrice = originalBasePrice - discountAmount;
        } else if (item.qtyDiscount.isQtyDiscount) {
          // Find applicable quantity discount tier from original base price
          const applicableDiscount = item.qtyDiscount.qtyDiscount
            .filter((discount: any) => newQuantity >= discount.minQty)
            .sort((a: any, b: any) => b.minQty - a.minQty)[0];
          
          if (applicableDiscount) {
            if (applicableDiscount.hasPercentageDiscount) {
              const discountAmount = (originalBasePrice * applicableDiscount.perDiscount) / 100;
              finalPrice = originalBasePrice - discountAmount;
            } else {
              finalPrice = originalBasePrice - applicableDiscount.amountDiscount;
            }
          }
        }
      }
      
      // Ensure price doesn't go below 0
      finalPrice = Math.max(0, finalPrice);

      if (item.Product?.id) {
        // Update existing item
        await updateCartItem(item.Product.id.toString(), {
          Qty: newQuantity,
          Price: Number(item.Product.originalPrice) - (originalBasePrice - finalPrice),
          Price_With_Tax: finalPrice, // Use discounted price if applicable
          Tax_Rate: Number(item.Product.Tax_Rate), // Ensure tax rate is a number
          TotalPrice: (Number(item.Product.Price) * newQuantity).toFixed(2),
          TotalPriceWithTax: (finalPrice * newQuantity).toFixed(2),
          originalPrice: Number(item.Product.originalPrice)
        }, selectedCustomer?.C_Number?.toString() || '');
      } else {
        // Add new item
        await addToCart(selectedCustomer?.C_Number?.toString() || '', {
          Item_Number: item.Item_Number,
          Price: Number(item.Product.originalPrice) - (originalBasePrice - finalPrice),
          Price_With_Tax: finalPrice, // Use discounted price if applicable
          Qty: newQuantity,
          Tax_Rate: Number(item.Product.Tax_Rate), // Ensure tax rate is a number
          TotalPrice: (Number(item.Product.Price) * newQuantity).toFixed(2),
          TotalPriceWithTax: (finalPrice * newQuantity).toFixed(2),
          originalPrice: Number(item.Product.originalPrice)
        });
      }
      await loadCartItems(); // Refresh cart from server
    } catch (error) {
      console.error('Failed to update quantity:', error);
    }
  };

  // Handle delete item
  const handleDeleteItem = async (item: CartItem) => {
    try {
      await removeFromCart(item.Product.id.toString(), selectedCustomer?.C_Number?.toString() || '');
      await loadCartItems(); // Refresh cart from server
    } catch (error) {
      console.error('Failed to delete item:', error);
    }
  };

  // Handle price change modal close
  const handlePriceChangeClose = async () => {
    try {
      // Update all items with new prices automatically
      for (const item of priceChangeItems) {
        // Get the cart item data to check for discounts
        const cartItem = cartItems.find((cartItem: CartItem) => cartItem.Item_Number === item.Item_Number);
        
        let finalPrice = Number(item.newPrice);
        // let discountApplied = false;

        // Check if quantity discount should be applied to the new price
        if (cartItem?.hasQtyDiscount && cartItem?.qtyDiscount) {
          const currentQuantity = item.Product?.Qty || 0;
          
          if (cartItem.qtyDiscount.isCaseDiscount && currentQuantity >= cartItem.qtyDiscount.minimumQtyForCaseDiscount) {
            // Apply case discount to new price
            const discountAmount = (Number(item.newPrice) * cartItem.qtyDiscount.percentageCaseDiscount) / 100;
            finalPrice = Number(item.newPrice) - discountAmount;
            // discountApplied = true;
          } else if (cartItem.qtyDiscount.isQtyDiscount) {
            // Find applicable quantity discount tier for new price
            const applicableDiscount = cartItem.qtyDiscount.qtyDiscount
              .filter((discount: any) => currentQuantity >= discount.minQty)
              .sort((a: any, b: any) => b.minQty - a.minQty)[0];
            
            if (applicableDiscount) {
              if (applicableDiscount.hasPercentageDiscount) {
                const discountAmount = (Number(item.newPrice) * cartItem.qtyDiscount.perDiscount) / 100;
                finalPrice = Number(item.newPrice) - discountAmount;
              } else {
                finalPrice = Number(item.newPrice) - applicableDiscount.amountDiscount;
              }
              // discountApplied = true;
            }
          }
        }
        
        // Ensure price doesn't go below 0
        finalPrice = Math.max(0, finalPrice);
        
        await updateCartItem(item.Product.id.toString(), {
          Qty: item.Product.Qty,
          Price: finalPrice, // Use discounted price if applicable
          Price_With_Tax: finalPrice + Number(item.Product.Tax_Rate), // Ensure tax rate is a number
          Tax_Rate: Number(item.Product.Tax_Rate) || 0, // Ensure tax rate is a number
          TotalPrice: (finalPrice * item.Product.Qty).toFixed(2),
          TotalPriceWithTax: (finalPrice + Number(item.Product.Tax_Rate)) * item.Product.Qty,
          originalPrice: Number(item.newPrice) // Keep original new price for reference
        }, selectedCustomer?.C_Number?.toString() || '');
      }
      
      // Refresh cart items and update Redux state
      await loadCartItems();
      setPriceChangeModalOpen(false);
      
      // Show success message if discounts were applied
      const itemsWithDiscounts = priceChangeItems.filter((item: any) => {
        const cartItem = cartItems.find((cartItem: CartItem) => cartItem.Item_Number === item.Item_Number);
        return cartItem?.hasQtyDiscount && cartItem?.qtyDiscount;
      });
      
      if (itemsWithDiscounts.length > 0) {
        toast.success(`Price changes applied with automatic discounts for ${itemsWithDiscounts.length} item(s)`);
      } else {
        toast.success('Price changes applied successfully');
      }
    } catch (error) {
      console.error('Failed to update price changes:', error);
      setPriceChangeModalOpen(false);
      toast.error('Failed to update price changes. Please try again.');
    }
  };

  // Handle inactive items modal close
  const handleInactiveItemsClose = async () => {
    setInactiveItemsLoading(true);
    try {
      // Remove all inactive items from cart
      for (const item of inactiveItems) {
        await removeFromCart(item.Product.id.toString(), selectedCustomer?.C_Number?.toString() || '');
      }
      
      // Refresh cart items and update Redux state
      await loadCartItems();
      setInactiveItemsModalOpen(false);
      toast.success('Inactive items have been removed from your cart.');
    } catch (error) {
      console.error('Failed to remove inactive items:', error);
      setInactiveItemsModalOpen(false);
    } finally {
      setInactiveItemsLoading(false);
    }
  };

  // Handle inactive items modal close without removing items
  const handleInactiveItemsModalClose = () => {
    setInactiveItemsModalOpen(false);
  };

  // Handle place order
  const handlePlaceOrder = async () => {
    // Validate cart before placing order
    const cartItemsForValidation = cartItems.map((item: CartItem) => ({
      id: item.Description,
      quantity: item.Product.Qty,
      price: item.Product.Price,
      priceWithTax: item.Product.Price_With_Tax,
      hasProductLimit: item.hasProductLimit || false,
      productLimit: item.productLimit || null
    }));

    const validationData = {
      userLimitMinOrderAmount,
      totalAmountWithTax,
      totalAmount
    };

    if (!validateCartForCheckout(cartItemsForValidation, validationData)) {
      return;
    }

    setPlaceOrderLoading(true);
    try {
      // Prepare order payload
      const orderPayload = cartItems.map((item: any) => ({
        Customer_Number: item.Product.Customer_Number,
        Item_Number: item.Item_Number,
        Price: item.Product.Price,
        Price_With_Tax: item.Product.Price_With_Tax, // Use Price as Price_With_Tax since it's already the main price
        Qty: item.Product.Qty,
        Tax_Rate: item.Product.Tax_Rate, // Default tax rate
        TotalPrice: item.Product.TotalPrice,
        TotalPriceWithTax: item.Product.TotalPriceWithTax, // Use TotalPrice as TotalPriceWithTax
        id: item.Product.id
      }));

      const payload = {
        Delivery_Charge: deliveryCharge,
        orderPlayload: orderPayload,
        shippingMethod: shippingMethod,
        pickupTime: shippingMethod === 'pickup' ? selectedTimeSlot : null,
        deliveryInstructions: deliveryInstructions,
        selectedTimeSlot: shippingMethod === 'pickup' ? selectedTimeSlot : null,
        // Additional shipping details
        shippingDetails: {
          method: shippingMethod,
          pickupTime: shippingMethod === 'pickup' ? selectedTimeSlot : null,
          instructions: deliveryInstructions,
          warehouseAddress: warehouseAddress,
          shippingAddress: shippingAddress,
          selectedTimeSlot: shippingMethod === 'pickup' ? selectedTimeSlot : null
        }
      };

      // Call place order API
      const response: any = await placeOrder(selectedCustomer?.C_Number?.toString() || '', payload);
      if(response?.success){
        setOrderNumber(response?.data?.orderHeader?.Order_Number);
        setShowCelebration(true);
        await dispatch(clearSalesCart());
      }else{
        toast.error(response?.message || 'Failed to place order. Please try again.');
      }
    } catch (error: any) {
      console.error('Failed to place order:', error);
      toast.error(error?.response?.data?.message || 'Failed to place order. Please try again.');
    } finally {
      setPlaceOrderLoading(false);
    }
  };

  // Handle save changes
  // const handleSaveChanges = () => {
  //   // This can be used to save shipping preferences or other changes
  //   console.log('Saving changes...');
  // };

  useEffect(() => {
    const fetchDeliveryCharge = async () => {
      const response: any = await getDeliveryCharge(selectedCustomer?.C_Number?.toString() || '');
      setDeliveryCharge(response.data);
    }
    fetchDeliveryCharge();
  }, []);

  // Calculate price details
  const calculatePriceDetails = () => {
    const subtotal = cartItems.reduce((sum: any, item: any) => sum + (item.Product.Price_With_Tax * item.Product.Qty), 0);
    //  const discount = 0; // No discount for now
    const crv = 0; // No CRV for now
    const deliveryCharges = deliveryCharge; // No delivery charges for now
    const estimatedTotal = subtotal + crv + deliveryCharges;

    return {
      subtotal,
      // discount,
      crv,
      deliveryCharges,
      estimatedTotal,
    };
  };

  // Get product image
  const getProductImage = (item: CartItem): string => {
    if (item.showDistributorImage && item.distributorImage) {
      return item.distributorImage;
    } else if (item.masterImage && item.masterImage !== "https://woopsacdn.blob.core.windows.net/product-images/undefined.jpg") {
      return item.masterImage;
    } else {
      return product1; // Fallback image
    }
  };

  // Mock data for frequently bought together products
  // const frequentlyBoughtProducts = [
  //   {
  //     id: "1",
  //     name: "Clew 3 MG Citrus",
  //     totalPrice: "1254.0",
  //     stock: "In Stock",
  //     discount: "0",
  //     size: "5/SLV",
  //     image: product1,
  //   },
  //   {
  //     id: "2",
  //     name: "Clew 3 MG Citrus",
  //     totalPrice: "1254.0",
  //     stock: "In Stock",
  //     discount: "0",
  //     size: "5/SLV",
  //     image: product2,
  //   },
  //   {
  //     id: "3",
  //     name: "Clew 3 MG Citrus",
  //     totalPrice: "1254.0",
  //     stock: "In Stock",
  //     discount: "0",
  //     size: "5/SLV",
  //     image: product3,
  //   },
  // ];

  const columns: TableColumn<CartItem>[] = [
    {
      id: "products",
      label: "Products",
      render: (row) => (
        <Box display="flex" alignItems="center" gap={2} justifyContent="flex-start">
          <img
            src={getProductImage(row)}
            alt={row.Description}
            style={{ width: 40, height: 40, objectFit: "contain" }}
            onError={(e) => {
              e.currentTarget.src = product1;
            }}
          />
          <Box>
            <Typography fontSize={14} fontWeight={500} noWrap sx={{ maxWidth: '150px' }}>
              {row.Description}
            </Typography>
            <Typography fontSize={12} color="text.secondary">
              Pack: {row.CaseCount} Case: {row.CaseCount} Size: {row.UOM} Unit: {row.UOM}
            </Typography>
          </Box>
        </Box>
      ),
    },
    {
      id: "stock",
      label: "Stock",
      render: (row) => {
        // If showing inventory stock, show only the count
        if (row.showTheInventoryStock) {
          return (
            <Typography fontSize={12} fontWeight={400} color="text.secondary">
              {row.Inventory_OnHand}
            </Typography>
          );
        }
        
        // Otherwise show stock status based on showLowStock
        const stockStatus = row.showLowStock ? 'Out of Stock' : 'In Stock';
        return (
          <Typography fontSize={12} fontWeight={400} color="text.secondary">
            {stockStatus}
          </Typography>
        );
      },
    },
    {
      id: "price",
      label: "Price",
      render: (row) => (
        <Box display="flex" alignItems="center" gap={1}>
          <Typography fontSize={12} fontWeight={400} color="text.secondary">
            {row.showWithOutPrice ? '-' : `$${row.Product.Price_With_Tax}`} 
          </Typography>
        </Box>
      ),
    },
    {
      id: "totalPrice",
      label: "Total Price",
      render: (row) => (
        <Box display="flex" alignItems="center" gap={1}>
          <Typography fontSize={12} fontWeight={400} color="text.secondary">
            {row.showWithOutPrice ? '-' : `$${row.Product.TotalPriceWithTax}`}
          </Typography>
        </Box>
      ),
    },
    // {
    //   id: "discount",
    //   label: "Discount",
    //   render: (row) => (
    //     <Box display="flex" alignItems="center" gap={1}>
    //       <Typography fontSize={12} fontWeight={400} color="text.secondary">
    //         {row.showWithOutPrice ? '-' : (row.isPriceChanged ? `$${(row.oldPrice - row.newPrice).toFixed(2)}` : "$0.00")}
    //       </Typography>
    //     </Box>
    //   ),
    // },
    {
      id: "action",
      label: "",
      render: (row) => (
        <Box display="flex" alignItems="center" gap={2} justifyContent="space-between">
          <Box 
            sx={{
              backgroundColor: (theme) => theme.palette.background.paper,
              borderRadius: 1.5,
              border: (theme) => `1px solid ${theme.palette.divider}`,
              padding: "2px 4px",
              boxShadow: "0 1px 2px rgba(0,0,0,0.05)",
              width: 'fit-content',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 1,
              '&:hover': {
                borderColor: (theme) => theme.palette.primary.main,
              },
              animation: "fadeIn 0.3s ease-in",
              "@keyframes fadeIn": {
                "0%": {
                  opacity: 0,
                  transform: "scale(0.9)"
                },
                "100%": {
                  opacity: 1,
                  transform: "scale(1)"
                }
              }
            }}
          >
            <RemoveIcon 
              onClick={() => handleQuantityChange(row, -1)}
              sx={{ 
                fontSize: "16px", 
                color: "primary.main",
                cursor: "pointer"
              }} 
            />
            <input
              type="text"
              value={row.Product.Qty}
              onChange={(e) => {
                const newQuantity = parseInt(e.target.value) || 0;
                if (newQuantity >= 0) {
                  handleQuantityInputChange(row, newQuantity);
                }
              }}
              style={{
                width: '40px',
                textAlign: 'center',
                border: 'none',
                outline: 'none',
                fontSize: '14px',
                backgroundColor: 'transparent',
              }}
            />
            <AddIcon 
              onClick={() => handleQuantityChange(row, 1)}
              sx={{ 
                fontSize: "16px", 
                color: "primary.main",
                cursor: "pointer"  
              }}
            />
          </Box>
          <Box 
            component={"img"}
            src={deleteIcon}
            sx={{
              width: '16px',
              height: '16px',
              cursor: 'pointer'
            }}
            onClick={() => {
              setItemToDelete(row);
              setDeleteModalOpen(true);
            }}
          />
        </Box>
      ),
    },
  ];

  // const handleAddProduct = (productId: string) => {
  //   console.log("Adding product:", productId);
  //   // Navigate to order page to add more products
  //   navigate('/sales/order');
  // };

  const priceDetails = calculatePriceDetails();

  // Quantity discount modal handlers
  const handleDiscountConfirm = (discountInfo: any) => {
    if (selectedDiscountProduct && discountInfo) {
      try {
        // Apply the discount and add the specified quantity to cart
        const item: any = selectedDiscountProduct;
        
        // Use the quantity that was manually typed by user, or fall back to minimum discount quantity
        const currentQuantity = item.Product?.Qty || 0;
        const quantity = currentQuantity > 0 ? currentQuantity : discountInfo.minQty;
        
        // Calculate discounted price
        // Always calculate from original base price to prevent compounding discounts
        const originalBasePrice = Number(item.Product.originalPrice) + Number(item.Product.Tax_Rate);
        let discountedPrice = originalBasePrice;
        
        if (discountInfo.type === 'case') {
          // Case discount: apply percentage discount from original base price
          const discountAmount = (originalBasePrice * discountInfo.discountPercentage) / 100;
          discountedPrice = originalBasePrice - discountAmount;
        } else if (discountInfo.type === 'quantity') {
          // Quantity discount: apply based on discount tier from original base price
          if (discountInfo.discount.hasPercentageDiscount) {
            const discountAmount = (originalBasePrice * discountInfo.discount.perDiscount) / 100;
            discountedPrice = originalBasePrice - discountAmount;
          } else {
            discountedPrice = originalBasePrice - discountInfo.discount.amountDiscount;
          }
        }
        
        // Ensure price doesn't go below 0
        discountedPrice = Math.max(0, discountedPrice);
        
        // Add to cart via API with discounted price
        setTimeout(async () => {
          try {
            if (item.Product?.id) {
              // Update existing item
              await updateCartItem(item.Product.id.toString(), {
                Qty: quantity,
                Price: Number(item.Product.originalPrice) - (originalBasePrice - discountedPrice), // Ensure price is a number
                Price_With_Tax: discountedPrice, // Use discounted price
                Tax_Rate: Number(item.Product.Tax_Rate), // Ensure tax rate is a number
                TotalPrice: (Number(item.Product.Price) * quantity).toFixed(2),
                TotalPriceWithTax: (discountedPrice * quantity).toFixed(2),
                originalPrice: Number(item.Product.originalPrice)
              }, selectedCustomer?.C_Number?.toString() || '');
            } else {
              // Add new item
              await addToCart(selectedCustomer?.C_Number?.toString() || '', {
                Item_Number: item.Item_Number,
                Price: Number(item.Product.originalPrice) - (originalBasePrice - discountedPrice), // Ensure price is a number
                Price_With_Tax: discountedPrice, // Use discounted price
                Qty: quantity,
                Tax_Rate: Number(item.Product.Tax_Rate), // Ensure tax rate is a number
                TotalPrice: (Number(item.Product.Price) * quantity).toFixed(2),
                TotalPriceWithTax: (discountedPrice * quantity).toFixed(2),
                originalPrice: Number(item.Product.originalPrice)
              });
            }
            
            // Refresh cart data
            await loadCartItems();
            
            toast.success(`Discount applied! Updated ${item.Description} quantity to ${quantity} with discounted price.`);
          } catch (error) {
            console.error('Failed to update discounted item in cart:', error);
            toast.error('Failed to update discounted item in cart. Please try again.');
          }
        }, 300);
        
        // Close the modal
        setDiscountModalOpen(false);
        setSelectedDiscountProduct(null);
        setSelectedDiscountData(null);
      } catch (error) {
        console.error('Error applying discount:', error);
        toast.error('Failed to apply discount. Please try again.');
      }
    }
  };

  // Function to handle opening discount modal
  // const handleDiscountModalOpen = (item: CartItem, discountData: any) => {
  //   setSelectedDiscountProduct(item);
  //   setSelectedDiscountData(discountData);
  //   setDiscountModalOpen(true);
  // };

  // Function to handle no discount selection - add 1 quantity without discount
  const handleNoDiscount = async () => {
    if (selectedDiscountProduct) {
      try {
        const item: any = selectedDiscountProduct;
        
        // Add 1 quantity without discount
        const quantity = 1;
        
        // Add to cart via API with original price
        setTimeout(async () => {
          try {
            if (item.Product?.id) {
              // Update existing item
              await updateCartItem(item.Product.id.toString(), {
                Qty: quantity,
                Price: Number(item.Product.Price),
                Price_With_Tax: Number(item.Product.Price_With_Tax), // Use original price
                Tax_Rate: Number(item.Product.Tax_Rate),
                TotalPrice: (Number(item.Product.Price) * quantity).toFixed(2),
                TotalPriceWithTax: (Number(item.Product.Price_With_Tax) * quantity).toFixed(2),
                originalPrice: Number(item.Product.originalPrice)
              }, selectedCustomer?.C_Number?.toString() || '');
            } else {
              // Add new item
              await addToCart(selectedCustomer?.C_Number?.toString() || '', {
                Item_Number: item.Item_Number,
                Price: Number(item.Product.Price),
                Price_With_Tax: Number(item.Product.Price_With_Tax), // Use original price
                Qty: quantity,
                Tax_Rate: Number(item.Product.Tax_Rate),
                TotalPrice: (Number(item.Product.Price) * quantity).toFixed(2),
                TotalPriceWithTax: (Number(item.Product.Price_With_Tax) * quantity).toFixed(2),
                originalPrice: Number(item.Product.originalPrice)
              });
            }
            
            // Refresh cart data
            await loadCartItems();
            
            toast.success(`Added ${quantity} ${item.Description} to cart without discount.`);
          } catch (error) {
            console.error('Failed to add item to cart:', error);
            toast.error('Failed to add item to cart. Please try again.');
          }
        }, 300);
        
        // Close the modal
        setDiscountModalOpen(false);
        setSelectedDiscountProduct(null);
        setSelectedDiscountData(null);
      } catch (error) {
        console.error('Error adding item without discount:', error);
        toast.error('Failed to add item to cart. Please try again.');
      }
    }
  };

  return (
    <Box sx={{ p: 2, pt: 0 }}>
      <Typography
        fontSize={20}
        fontWeight={500}
        color="text.primary"
        sx={{ mb: 2 }}
      >
        My Cart
      </Typography>
      <Grid container spacing={3}>
        <Grid size={{ xs: 12, lg: 8 }}>
          <Grid container spacing={3}>
            {/* <Grid size={12}>
              <FrequentlyBoughtTogether
                products={frequentlyBoughtProducts}
                onAddProduct={handleAddProduct}
              />
            </Grid> */}
            <Grid size={12}>
              <CommonTable
                currentPage={1}
                stickyLastColumn={true}
                totalPages={1}
                totalItems={cartItems.length}
                pageSize={10}
                onPageChange={() => {}}
                onPageSizeChange={() => {}}
                data={cartItems}
                columns={columns}
                isPagination={false}
                loading={false}
                containerHeight="calc(100vh - 300px)"
              />
            </Grid>
          </Grid>
        </Grid>

        <Grid size={{ xs: 12, lg: 4 }}>
          <Grid container spacing={3}>
{cartItems.length > 0 && cartItems.some((item: any) => !item.showWithOutPrice) && (
            <Grid size={12}>
              <PriceDetails {...priceDetails} />
            </Grid>
            )}
            <Grid size={12}>
            <ShippingDetails
                deliveryDate="16 June"
                shippingAddress={shippingAddress}
                warehouseAddress={warehouseAddress}
                shippingMethod={shippingMethod}
                onShippingMethodChange={setShippingMethod}
                onInstructionsChange={setDeliveryInstructions}
                onPickupTimeChange={setPickupTime}
                onPlaceOrder={handlePlaceOrder}
                loading={placeOrderLoading || warehouseProfileLoading}
                itemLength={cartItems.length}
                timeSlots={warehouseProfile?.timeSlots || []}
                cutOffTime={warehouseProfile?.cutOffTime || "23:00:00"}
                storePickup={warehouseProfile?.storePickup || false}
                onTimeSlotChange={setSelectedTimeSlot}
                allowShipping={warehouseProfile?.allowShipping || false}
              />
            </Grid>
          </Grid>
        </Grid>
      </Grid>

      {/* Delete Confirmation Modal */}
      <DeleteConfirmationModal
        open={deleteModalOpen}
        onClose={() => {
          setDeleteModalOpen(false);
          setItemToDelete(null);
        }}
        onConfirm={() => {
          if (itemToDelete) {
            handleDeleteItem(itemToDelete);
          }
          setDeleteModalOpen(false);
          setItemToDelete(null);
        }}
        title="Remove Item"
        message={`Are you sure you want to remove "${itemToDelete?.Description}" from your cart?`}
      />

      {/* Price Change Modal */}
      <PriceChangeModal
        open={priceChangeModalOpen}
        onClose={handlePriceChangeClose}
        priceChangeItems={priceChangeItems}
      />

      {/* Inactive Items Modal */}
      <InactiveItemsModal
        open={inactiveItemsModalOpen}
        onClose={handleInactiveItemsModalClose}
        onConfirm={handleInactiveItemsClose}
        inactiveItems={inactiveItems}
        loading={inactiveItemsLoading}
      />

      {/* Order Celebration */}
      <OrderCelebration
        open={showCelebration}
        onClose={() => {
          setShowCelebration(false);
          navigate(`/sales/order/details/${orderNumber}`);
        }}
        // orderNumber={orderNumber}
      />

      {/* Quantity Discount Modal */}
      <QuantityDiscountModal
        open={discountModalOpen}
        onClose={() => {
          setDiscountModalOpen(false);
          setSelectedDiscountProduct(null);
          setSelectedDiscountData(null);
        }}
        onConfirm={handleDiscountConfirm}
        onNoDiscount={handleNoDiscount}
        product={selectedDiscountProduct}
        qtyDiscountData={selectedDiscountData}
      />
    </Box>
  );
};

export default CartPage;
