import React, { useEffect, useState } from "react";
import { Box, Tabs, Tab, Paper, useMediaQuery, Typography, TextField, useTheme } from "@mui/material";
import * as z from "zod";
import {
  getWarehouseSetting,
  updateSalesRepSetting,
  updateItemGlobalSetting,
  updateRetailerSetting,
  updateWarehouseProfileSetting,
  getHomeSetting,
  updateHomeSetting
} from '../../../redux/apis/distrubutor/settingApis';
import SwitchInput from '../../atoms/SwitchInput';
import CustomButton from '../../atoms/CustomButton';
import TimeSlotPicker from '../../atoms/TimeSlotPicker';
import { showSuccessToast, showErrorToast } from '../../../utils/toastUtils';
import salesRepIcon from '../../../assets/salesrep.svg';
import salesRepActiveIcon from '../../../assets/salesrepactive.svg';
import itemsIcon from '../../../assets/itemsGlobal.svg';
import itemsActiveIcon from '../../../assets/itemsGlobalActive.svg';
import retailersIcon from '../../../assets/retailersGlobal.svg';
import retailersActiveIcon from '../../../assets/retailerGlobalActive.svg';
import warehouseIcon from '../../../assets/retailersGlobal.svg';
import warehouseActiveIcon from '../../../assets/retailerGlobalActive.svg';
// Placeholder icons - replace with actual demanded items icons
import demandedItemsIcon from '../../../assets/privacyPolicy (2).svg';
import demandedItemsActiveIcon from '../../../assets/privacyPolicyActive.svg';
import PromotedItemsSelector from "./PromotedItemsSelector";

interface TimeSlot {
  id: string;
  startTime: string;
  endTime: string;
}

interface DayTimeSlots {
  day: string;
  timeSlots: TimeSlot[];
}

interface SettingsData {
  id: number;
  salesRep: {
    showStock: boolean;
    viewAccountReceivable: boolean;
    allowOrderInventoryUnAvaible: boolean;
    showWithOutPrice: boolean;
  };
  itemGlobal: {
    maxOrderLimit: number;
    InventoryThreshold: number;
    MiniMumOrderAmount: number;
  };
  retailer: {
    showStock: boolean;
    allowOrderInventoryUnAvaible: boolean;
    showWithOutPrice: boolean;
  };
  warehouseProfile: {
    email: string;
    cutOffTime: string;
    storePickup: boolean;
    warehouseImage: string;
    timeSlots?: DayTimeSlots[];
  };
  demandedItems: {
    showMostSale: boolean;
    showAsPerCustomer: boolean;
    showCustomerHistory: boolean;
    showPromotedItems: boolean;
    maxPromotedItems: number;
    promotedItems: string[];
  };

}

interface FormData {
  salesRep: {
    showStock: boolean;
    viewAccountReceivable: boolean;
    allowOrderInventoryUnAvaible: boolean;
    showWithOutPrice: boolean;
  };
  itemGlobal: {
    maxOrderLimit: number;
    InventoryThreshold: number;
    MiniMumOrderAmount: number;
  };
  retailer: {
    showStock: boolean;
    allowOrderInventoryUnAvaible: boolean;
    showWithOutPrice: boolean;
  };
  warehouseProfile: {
    cutOffTime: string;
    storePickup: boolean;
    allowShipping: boolean;
    timeSlots?: DayTimeSlots[];
  };
  demandedItems: {
    showMostSale: boolean;
    showAsPerCustomer: boolean;
    showCustomerHistory: boolean;
    showPromotedItems: boolean;
    maxPromotedItems: number;
    promotedItems: string[];
  };
}

const homeSettingsSchema = z.object({
  showMostSale: z.boolean(),
  showAsPerCustomer: z.boolean(),
  showCustomerHistory: z.boolean(),
  showPromotedItems: z.boolean(),
  maxPromotedItems: z.number().min(0).optional(),
  promotedItems: z.array(z.string()).optional(),
});

const tabConfigs = [
  {
    label: 'Sales Rep',
    icon: salesRepIcon,
    activeIcon: salesRepActiveIcon,
    apiType: 'salesRep' as const,
  },
  {
    label: 'Item Global',
    icon: itemsIcon,
    activeIcon: itemsActiveIcon,
    apiType: 'itemGlobal' as const,
  },
  {
    label: 'Retailer',
    icon: retailersIcon,
    activeIcon: retailersActiveIcon,
    apiType: 'retailer' as const,
  },
  {
    label: 'Warehouse Profile',
    icon: warehouseIcon,
    activeIcon: warehouseActiveIcon,
    apiType: 'warehouseProfile' as const,
  },
  {
    label: 'Demanded Items',
    apiType: 'demandedItems' as const,
    icon: demandedItemsIcon,
    activeIcon: demandedItemsActiveIcon,
    schema: homeSettingsSchema,
    // isHomeSettings: true,
    fields: [
      { name: 'showMostSale', label: 'Show Most Sale', type: 'switch' },
      { name: 'showAsPerCustomer', label: 'Show As Per Customer', type: 'switch' },
      { name: 'showCustomerHistory', label: 'Show Customer History', type: 'switch' },
      { name: 'showPromotedItems', label: 'Show Promoted Items', type: 'switch' },
      { name: 'maxPromotedItems', label: 'Maximum Promoted Items', type: 'text', controlledBy: 'showPromotedItems' },
      { name: 'promotedItems', label: 'Promoted Items', type: 'promotedItems' },
    ],
  }
];

const SettingsTabs = () => {
  const theme = useTheme();
  const [tab, setTab] = useState(0);
  const [settings, setSettings] = useState<SettingsData | null>(null);
  const [formData, setFormData] = useState<FormData | null>(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const isMobile = useMediaQuery("(max-width: 899px)");
  const [homeSettings, setHomeSettings] = useState<any>(null);

  useEffect(() => {
    if (tabConfigs[tab].apiType === 'demandedItems') {
      // Fetch home settings for Demanded Items tab
      getHomeSetting().then((res: any) => {
        setHomeSettings(res.data?.data);
      });
    }
  }, [tab]);
  // Fetch settings on mount and whenever tab changes
  useEffect(() => {
    const fetchSettings = async () => {
      setLoading(true);
      try {
        const response: any = await getWarehouseSetting();
        const data = response.data?.data;
        setSettings(data);

        // Initialize form data with API values
        if (data) {
          setFormData({
            salesRep: {
              showStock: data.salesRep?.showStock ?? true,
              viewAccountReceivable: data.salesRep?.viewAccountReceivable ?? true,
              allowOrderInventoryUnAvaible: data.salesRep?.allowOrderInventoryUnAvaible ?? true,
              showWithOutPrice: data.salesRep?.showWithOutPrice ?? false,
            },
            itemGlobal: {
              maxOrderLimit: data.itemGlobal?.maxOrderLimit ?? 100,
              InventoryThreshold: data.itemGlobal?.InventoryThreshold ?? 10,
              MiniMumOrderAmount: data.itemGlobal?.MiniMumOrderAmount ?? 1,
            },
            retailer: {
              showStock: data.retailer?.showStock ?? true,
              allowOrderInventoryUnAvaible: data.retailer?.allowOrderInventoryUnAvaible ?? true,
              showWithOutPrice: data.retailer?.showWithOutPrice ?? false,
            },
            warehouseProfile: {
              cutOffTime: data.warehouseProfile?.cutOffTime ?? '17:00:00',
              storePickup: data.warehouseProfile?.storePickup ?? false,
              allowShipping: data.warehouseProfile?.allowShipping ?? true,
              timeSlots: data.warehouseProfile?.timeSlots || [],
            },
            demandedItems: {
              showMostSale: data.demandedItems?.showMostSale ?? true,
              showAsPerCustomer: data.demandedItems?.showAsPerCustomer ?? true,
              showCustomerHistory: data.demandedItems?.showCustomerHistory ?? true,
              showPromotedItems: data.demandedItems?.showPromotedItems ?? true,
              maxPromotedItems: data.demandedItems?.maxPromotedItems ?? 5,
              promotedItems: data.demandedItems?.promotedItems || [],
            },
          });
        }
      } catch (error) {
        console.error('Failed to fetch settings:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchSettings();
  }, []);

  // Handle field changes
  const handleFieldChange = (section: keyof FormData, field: string, value: any) => {
    if (!formData) return;

    // Special validation for warehouse profile
    if (section === 'warehouseProfile') {
      if (field === 'storePickup' || field === 'allowShipping') {
        const currentStorePickup = field === 'storePickup' ? value : formData.warehouseProfile.storePickup;
        const currentAllowShipping = field === 'allowShipping' ? value : formData.warehouseProfile.allowShipping;

        // If both are being set to false, show error
        if (!currentStorePickup && !currentAllowShipping) {
          showErrorToast('At least one option (Store Pickup or Allow Shipping) must be enabled.');
          return;
        }
      }
    }

    setFormData(prev => {
      if (!prev) return prev;

      return {
        ...prev,
        [section]: {
          ...prev[section],
          [field]: value
        }
      };
    });
  };

  // Update the handleHomeSettingChange function to handle radio button behavior
  const handleHomeSettingChange = async (field: string, value: any) => {
    if (!homeSettings) return;


    // Create updated data
    const updatedData = { ...homeSettings, [field]: value };

    // Ensure only one toggle is true at a time for the first three switches
    if (field === 'showMostSale' && value === true) {
      updatedData.showAsPerCustomer = false;
      updatedData.showCustomerHistory = false;
    } else if (field === 'showAsPerCustomer' && value === true) {
      updatedData.showMostSale = false;
      updatedData.showCustomerHistory = false;
    } else if (field === 'showCustomerHistory' && value === true) {
      updatedData.showMostSale = false;
      updatedData.showAsPerCustomer = false;
    }

    // Handle promoted items logic
    if (field === 'showPromotedItems' && value === false) {
      updatedData.maxPromotedItems = 0;
      updatedData.promotedItems = [];
    } else if (field === 'maxPromotedItems') {
      // If maxPromotedItems is changed, ensure promotedItems doesn't exceed the new limit
      const currentPromotedItems = updatedData.promotedItems || [];
      if (currentPromotedItems.length > value) {
        updatedData.promotedItems = currentPromotedItems.slice(0, value);
      }
    }

    // Update local state first
    setHomeSettings(updatedData);

    // Call updateHomeSetting API immediately
    try {
      await updateHomeSetting(updatedData);
      showSuccessToast('Setting updated successfully!');
    } catch (error) {
      console.error('Failed to update home setting:', error);
      showErrorToast('Failed to update setting. Please try again.');
      // Revert local state if API call fails
      setHomeSettings(homeSettings);
    }
  };

  // const handleUpdate = async (data: any) => {
  //   if (tabConfigs[tab].isHomeSettings) {
  //     // Handle home settings update with radio switch group behavior
  //     const updatedData = { ...homeSettings, ...data };

  //     // Ensure only one toggle is true at a time for home settings (excluding showPromotedItems)
  //     if (data.showMostSale) {
  //       updatedData.showAsPerCustomer = false;
  //       updatedData.showCustomerHistory = false;
  //     } else if (data.showAsPerCustomer) {
  //       updatedData.showMostSale = false;
  //       updatedData.showCustomerHistory = false;
  //     } else if (data.showCustomerHistory) {
  //       updatedData.showMostSale = false;
  //       updatedData.showAsPerCustomer = false;
  //     }

  //     // Handle promoted items logic
  //     if (data.showPromotedItems === false) {
  //       updatedData.maxPromotedItems = 0;
  //       updatedData.promotedItems = [];
  //     } else if (data.maxPromotedItems !== undefined) {
  //       // If maxPromotedItems is changed, ensure promotedItems doesn't exceed the new limit
  //       const currentPromotedItems = updatedData.promotedItems || [];
  //       if (currentPromotedItems.length > data.maxPromotedItems) {
  //         updatedData.promotedItems = currentPromotedItems.slice(0, data.maxPromotedItems);
  //       }
  //     }

  //     await updateHomeSetting(updatedData);
  //     setHomeSettings(updatedData);
  //   } 
  // }


  // Handle save
  const handleSave = async () => {
    if (!formData) return;

    const currentTab = tabConfigs[tab];

    // Validate warehouse profile settings
    if (currentTab.apiType === 'warehouseProfile') {
      if (!formData.warehouseProfile.storePickup && !formData.warehouseProfile.allowShipping) {
        showErrorToast('At least one option (Store Pickup or Allow Shipping) must be enabled.');
        return;
      }
    }

    setSaving(true);

    try {

      switch (currentTab.apiType) {
        case 'salesRep':
          await updateSalesRepSetting({ salesRep: formData.salesRep });
          showSuccessToast('Sales Rep settings updated successfully!');
          break;
        case 'itemGlobal':
          await updateItemGlobalSetting({ itemGlobal: formData.itemGlobal });
          showSuccessToast('Item Global settings updated successfully!');
          break;
        case 'retailer':
          await updateRetailerSetting({ retailer: formData.retailer });
          showSuccessToast('Retailer settings updated successfully!');
          break;
        case 'warehouseProfile':
          await updateWarehouseProfileSetting({ warehouseProfile: formData.warehouseProfile });
          showSuccessToast('Warehouse Profile settings updated successfully!');
          break;
        case 'demandedItems':
          // Handle home settings update with radio switch group behavior
          const updatedHomeData = { ...homeSettings };
          if (formData.demandedItems.showMostSale) {
            updatedHomeData.showAsPerCustomer = false;
            updatedHomeData.showCustomerHistory = false;
          } else if (formData.demandedItems.showAsPerCustomer) {
            updatedHomeData.showMostSale = false;
            updatedHomeData.showCustomerHistory = false;
          } else if (formData.demandedItems.showCustomerHistory) {
            updatedHomeData.showMostSale = false;
            updatedHomeData.showAsPerCustomer = false;
          }

          // Handle promoted items logic
          if (formData.demandedItems.showPromotedItems === false) {
            updatedHomeData.maxPromotedItems = 0;
            updatedHomeData.promotedItems = [];
          } else if (formData.demandedItems.maxPromotedItems !== undefined) {
            // If maxPromotedItems is changed, ensure promotedItems doesn't exceed the new limit
            const currentPromotedItems = updatedHomeData.promotedItems || [];
            if (currentPromotedItems.length > formData.demandedItems.maxPromotedItems) {
              updatedHomeData.promotedItems = currentPromotedItems.slice(0, formData.demandedItems.maxPromotedItems);
            }
          }

          // await updateHomeSetting(updatedHomeData); // Assuming updateHomeSetting is available
          setHomeSettings(updatedHomeData);
          showSuccessToast('Demanded Items settings updated successfully!');
          break;
      }

      // Refresh settings after save
      const response: any = await getWarehouseSetting();
      setSettings(response.data?.data);

    } catch (error) {
      console.error('Save failed:', error);
      showErrorToast('Failed to update settings. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" height="400px">
        <Typography>Loading settings...</Typography>
      </Box>
    );
  }

  if (!settings || !formData) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" height="400px">
        <Typography>No settings available</Typography>
      </Box>
    );
  }

  // Render form based on current tab
  const renderForm = () => {
    const currentTab = tabConfigs[tab];

    switch (currentTab.apiType) {
      case 'salesRep':
        return (
          <Box sx={{ p: 2 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
              <Typography sx={{ fontSize: 14 }}>Display inventory stock to Sales Rep.</Typography>
              <SwitchInput
                checked={formData.salesRep.showStock}
                onChange={(checked) => handleFieldChange('salesRep', 'showStock', checked)}
                sx={{ mb: 0 }}
                isShowLabel={false}
              />
            </Box>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
              <Typography sx={{ fontSize: 14 }}>Allow Order When Inventory Unavailable</Typography>
              <SwitchInput
                checked={formData.salesRep.allowOrderInventoryUnAvaible}
                onChange={(checked) => handleFieldChange('salesRep', 'allowOrderInventoryUnAvaible', checked)}
                sx={{ mb: 0 }}
                isShowLabel={false}
              />
            </Box>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
              <Typography sx={{ fontSize: 14 }}>View Account Receivable</Typography>
              <SwitchInput
                checked={formData.salesRep.viewAccountReceivable}
                onChange={(checked) => handleFieldChange('salesRep', 'viewAccountReceivable', checked)}
                sx={{ mb: 0 }}
                isShowLabel={false}
              />
            </Box>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
              <Typography sx={{ fontSize: 14 }}>Show Without Price</Typography>
              <SwitchInput
                checked={formData.salesRep.showWithOutPrice}
                onChange={(checked) => handleFieldChange('salesRep', 'showWithOutPrice', checked)}
                sx={{ mb: 0 }}
                isShowLabel={false}
              />
            </Box>
          </Box>
        );

      case 'itemGlobal':
        return (
          <Box sx={{ p: 2 }}>
            <Box sx={{ mb: 2 }}>
              <Typography sx={{ fontSize: 14, mb: 1 }}>Inventory Threshold</Typography>
              <TextField
                fullWidth
                type="number"
                value={formData.itemGlobal.InventoryThreshold || ''}
                onChange={(e) => {
                  const value = e.target.value;
                  const numValue = value === '' ? 0 : Number(value);
                  handleFieldChange('itemGlobal', 'InventoryThreshold', numValue);
                }}
                size="small"
                inputProps={{
                  min: 0,
                  step: 1
                }}
              />
            </Box>
            <Box sx={{ mb: 2 }}>
              <Typography sx={{ fontSize: 14, mb: 1 }}>Max Order Limit</Typography>
              <TextField
                fullWidth
                type="number"
                value={formData.itemGlobal.maxOrderLimit || ''}
                onChange={(e) => {
                  const value = e.target.value;
                  const numValue = value === '' ? 0 : Number(value);
                  handleFieldChange('itemGlobal', 'maxOrderLimit', numValue);
                }}
                size="small"
                inputProps={{
                  min: 0,
                  step: 1
                }}
              />
            </Box>
            <Box sx={{ mb: 2 }}>
              <Typography sx={{ fontSize: 14, mb: 1 }}>Minimum Order Amount</Typography>
              <TextField
                fullWidth
                type="number"
                value={formData.itemGlobal.MiniMumOrderAmount || ''}
                onChange={(e) => {
                  const value = e.target.value;
                  const numValue = value === '' ? 0 : Number(value);
                  handleFieldChange('itemGlobal', 'MiniMumOrderAmount', numValue);
                }}
                size="small"
                inputProps={{
                  min: 0,
                  step: 1
                }}
              />
            </Box>
          </Box>
        );

      case 'retailer':
        return (
          <Box sx={{ p: 2 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
              <Typography sx={{ fontSize: 14 }}>Display inventory stock to Retailer.</Typography>
              <SwitchInput
                checked={formData.retailer.showStock}
                onChange={(checked) => handleFieldChange('retailer', 'showStock', checked)}
                sx={{ mb: 0 }}
                isShowLabel={false}
              />
            </Box>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
              <Typography sx={{ fontSize: 14 }}>Allow Order When Inventory Unavailable</Typography>
              <SwitchInput
                checked={formData.retailer.allowOrderInventoryUnAvaible}
                onChange={(checked) => handleFieldChange('retailer', 'allowOrderInventoryUnAvaible', checked)}
                sx={{ mb: 0 }}
                isShowLabel={false}
              />
            </Box>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
              <Typography sx={{ fontSize: 14 }}>Show Without Price</Typography>
              <SwitchInput
                checked={formData.retailer.showWithOutPrice}
                onChange={(checked) => handleFieldChange('retailer', 'showWithOutPrice', checked)}
                sx={{ mb: 0 }}
                isShowLabel={false}
              />
            </Box>
          </Box>
        );

      case 'warehouseProfile':
        return (
          <Box sx={{ p: 2 }}>
            <Box sx={{ mb: 2 }}>
              <Typography sx={{ fontSize: 14 }}>Cut Off Time (UTC Time)</Typography>
              <TextField
                fullWidth
                type="time"
                value={formData.warehouseProfile.cutOffTime}
                onChange={(e) => handleFieldChange('warehouseProfile', 'cutOffTime', e.target.value)}
                size="small"
                inputProps={{ step: 1 }}
              />
            </Box>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
              <Typography sx={{ fontSize: 14 }}>Allow Shipping</Typography>
              <SwitchInput
                checked={formData.warehouseProfile.allowShipping}
                onChange={(checked) => handleFieldChange('warehouseProfile', 'allowShipping', checked)}
                sx={{ mb: 0 }}
                isShowLabel={false}
              />
            </Box>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
              <Typography sx={{ fontSize: 14 }}>Store Pickup</Typography>
              <SwitchInput
                checked={formData.warehouseProfile.storePickup}
                onChange={(checked) => handleFieldChange('warehouseProfile', 'storePickup', checked)}
                sx={{ mb: 0 }}
                isShowLabel={false}
              />
            </Box>

            {/* Time Slots Section - Only show when Store Pickup is enabled */}
            {formData.warehouseProfile.storePickup && (
              <Box sx={{ mt: 3 }}>
                <TimeSlotPicker
                  value={formData.warehouseProfile.timeSlots || []}
                  onChange={(timeSlots) => handleFieldChange('warehouseProfile', 'timeSlots', timeSlots)}
                />
              </Box>
            )}
          </Box>
        );

      case 'demandedItems':
        if (!homeSettings) {
          return (
            <Box display="flex" justifyContent="center" alignItems="center" height="400px">
              <Typography>Loading Demanded Items settings...</Typography>
            </Box>
          );
        }

        return (
          <Box sx={{ p: 2 }}>
            {/* Header */}

            {/* Retails's Legend */}
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
              <Typography component="legend" sx={{ fontSize: 14, fontWeight: 'bold', color: 'primary.main' }}>
               For Retailers
              </Typography>
            </Box>

            {/* Show Most Sale */}
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
              <Typography sx={{ fontSize: 14 }}>Show Most Sale</Typography>
              <SwitchInput
                checked={homeSettings.showMostSale}
                onChange={(checked) => handleHomeSettingChange('showMostSale', checked)}
                sx={{ mb: 0 }}
                isShowLabel={false}
              />
            </Box>

            {/* Show As Per Customer */}
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
              <Typography sx={{ fontSize: 14 }}>Show As Per Customer</Typography>
              <SwitchInput
                checked={homeSettings.showAsPerCustomer}
                onChange={(checked) => handleHomeSettingChange('showAsPerCustomer', checked)}
                sx={{ mb: 0 }}
                isShowLabel={false}
              />
            </Box>

            {/* Show Customer History */}
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
              <Typography sx={{ fontSize: 14 }}>Show Customer History</Typography>
              <SwitchInput
                checked={homeSettings.showCustomerHistory}
                onChange={(checked) => handleHomeSettingChange('showCustomerHistory', checked)}
                sx={{ mb: 0 }}
                isShowLabel={false}
              />
            </Box>

<hr/>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
              <Typography component="legend" sx={{ fontSize: 14, fontWeight: 'bold', color: 'primary.main' }}>
               For Sales Rep
              </Typography>
            </Box>
            {/* Show Promoted Items */}
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
              <Typography sx={{ fontSize: 14 }}>Show Promoted Items</Typography>
              <SwitchInput
                checked={homeSettings.showPromotedItems}
                onChange={(checked) => handleHomeSettingChange('showPromotedItems', checked)}
                sx={{ mb: 0 }}
                isShowLabel={false}
              />
            </Box>

            {/* Max Promoted Items - Only show if showPromotedItems is true */}
            {homeSettings.showPromotedItems && (
              <Box sx={{ mb: 2 }}>
                <Typography sx={{ fontSize: 14, mb: 1 }}>Maximum Promoted Items For Sales Person</Typography>
                <TextField
                  fullWidth
                  type="number"
                  value={homeSettings.maxPromotedItems || ''}
                  onChange={(e) => {
                    const value = e.target.value;
                    const numValue = value === '' ? 0 : Number(value);
                    handleHomeSettingChange('maxPromotedItems', numValue);
                  }}
                  size="small"
                  inputProps={{
                    min: 0,
                    step: 1
                  }}
                />
              </Box>
            )}

            {/* Promoted Items Selector - Only show if showPromotedItems is true and maxPromotedItems > 0 */}
            {homeSettings.showPromotedItems && homeSettings.maxPromotedItems > 0 && (
              <Box sx={{ mb: 2 }}>
                <PromotedItemsSelector
                  value={homeSettings.promotedItems || []}
                  onChange={(items) => handleHomeSettingChange('promotedItems', items)}
                  maxItems={homeSettings.maxPromotedItems}
                  disabled={!homeSettings.showPromotedItems}
                />
              </Box>
            )}
          </Box>
        );
      default:
        return null;
    }
  };

  return (
    <Box display="flex" flexDirection={{ xs: "column", md: "row" }} mt={2} gap={3} height="calc(100vh - 210px)">
      {/* Left Sidebar - Tabs */}
      <Paper sx={{ width: { xs: "100%", md: 250 }, borderRadius: 3, boxShadow: "none" }}>
        <Tabs
          orientation={isMobile ? "horizontal" : "vertical"}
          variant={isMobile ? "scrollable" : "standard"}
          value={tab}
          onChange={(_, v) => setTab(v)}
          sx={{ py: { xs: 1, md: 2 } }}
          TabIndicatorProps={{ style: { display: "none" } }}
        >
          {tabConfigs.map((t, i) => (
            <Tab
              key={i}
              label={t.label}
              icon={<img src={tab === i ? t.activeIcon : t.icon} alt={t.label} style={{ width: 20, height: 20 }} />}
              iconPosition="start"
              sx={{
                alignItems: "center",
                justifyContent: "flex-start",
                textTransform: "none",
                minHeight: { xs: 35, md: 48 },
                fontWeight: 400,
                gap: { xs: 0.3, md: 1 },
                // color: tab === i ? '#ffffff' : theme.palette.text.primary,
                // backgroundColor: tab === i ? theme.palette.primary.main : 'transparent',
                // borderRadius: '8px',
                margin: '4px 8px',
                transition: 'all 0.2s ease-in-out',
                "&.Mui-selected": {
                  color: theme.palette.primary.main,
                  fontWeight: 500,
                  borderLeft:

                    `4px solid ${theme.palette.primary.main}`,
                  // borderBottom: 
                  // ? `2px solid ${theme.palette.primary.main}`
                  // : "none",
                },
              }}
            />
          ))}
        </Tabs>
      </Paper>

      {/* Right Content - Form */}
      <Paper sx={{ flexGrow: 1, borderRadius: 3, boxShadow: "none", position: "relative", height: "100%", overflow: "auto" }}>
        <Box sx={{ position: "relative", height: "100%" }}>
          {/* Header */}
          <Box sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            bgcolor: "primary.main",
            borderRadius: "8px 8px 0 0",
            padding: "12px 20px",
            marginBottom: 2
          }}>
            <Typography sx={{ fontWeight: 500, fontSize: 16, color: "white" }}>
              {tabConfigs[tab].label}
            </Typography>
          </Box>

          {/* Form */}
          <Box sx={{ flexGrow: 1, overflow: "auto" }}>
            {renderForm()}
          </Box>

          {/* Save Button */}
          <Box sx={{
            position: "sticky",
            bottom: 0,
            bgcolor: "background.paper",
            pt: 2,
            borderTop: 1,
            borderColor: "divider",
            display: "flex",
            justifyContent: "flex-end",
            p: 2
          }}>
            <CustomButton
              onClick={handleSave}
              loading={saving}
              fullWidth={false}
              sx={{ minWidth: 120, mt: 0 }}
            >
              {saving ? 'Saving...' : 'Save'}
            </CustomButton>
          </Box>
        </Box>
      </Paper>
    </Box>
  );
};

export default SettingsTabs;
