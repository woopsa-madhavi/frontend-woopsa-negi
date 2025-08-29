import React, { useEffect, useState, useCallback } from 'react';
import { Box, Typography, Tabs, Tab, Paper, useTheme, useMediaQuery } from '@mui/material';
import CommonTable, { TableColumn } from '../../../component/atoms/Table/CommonTable';
import { fetchLoginDevices, updateLoginDevice, fetchRetailerSignUpRequests, updateRetailerSignUpRequest } from '../../../redux/apis/distrubutor/loginDeviceApis';
import SwitchInput from '../../../component/atoms/SwitchInput';
import { DevicesOutlined, LoginOutlined } from '@mui/icons-material';
import dayjs from 'dayjs';

const signInColumns: TableColumn<any>[] = [
  { 
    id: 'customerNumber', 
    label: 'Customer Id', 
    render: (row) => (
      <Typography 
        color="text.secondary" 
        fontSize={{ xs: 12, sm: 14 }} 
        sx={{ wordBreak: 'break-word' }}
      >
        {row?.customer?.C_Number || '-'}
      </Typography>
    ) 
  },
  { 
    id: 'customerName', 
    label: 'Customer Name', 
    render: (row) => (
      <Typography 
        color="text.secondary" 
        fontSize={{ xs: 12, sm: 14 }}
        sx={{ wordBreak: 'break-word' }}
      >
        {row?.customer?.C_Name || '-'}
      </Typography>
    ) 
  },
  {
    id:'createdAt',
    label: 'Created At',
    render: (row) => (
      <Typography 
        color="text.secondary" 
        fontSize={{ xs: 12, sm: 14 }}
        sx={{ wordBreak: 'break-word' }}
      >
        {dayjs(row?.createdAt).format('DD/MM/YYYY HH:mm') || '-'}
      </Typography>
    ) 
  },
  {
    id: 'isAllow',
    label: 'Approved?',
    render: (row) => (
      <SwitchInput
        checked={row?.isAllow ?? false}
        onChange={() => row.onToggle('isAllow', !(row?.isAllow ?? false))}
        isShowLabel={false}
        sx={{ mb: 0 }}
      />
    ),
  },
];

const deviceColumns: TableColumn<any>[] = [
  { 
    id: 'customerNumber', 
    label: 'Customer Id', 
    render: (row) => (
      <Typography 
        color="text.secondary" 
        fontSize={{ xs: 12, sm: 14 }}
        sx={{ wordBreak: 'break-word' }}
      >
        {row?.customer?.C_Number || '-'}
      </Typography>
    ) 
  },
  { 
    id: 'customerName', 
    label: 'Customer Name', 
    render: (row) => (
      <Typography 
        color="text.secondary" 
        fontSize={{ xs: 12, sm: 14 }}
        sx={{ wordBreak: 'break-word' }}
      >
        {row?.customer?.C_Name || '-'}
      </Typography>
    ) 
  },
  { 
    id: 'deviceType', 
    label: 'Device Type', 
    render: (row) => (
      <Typography 
        color="text.secondary" 
        fontSize={{ xs: 12, sm: 14 }}
        sx={{ wordBreak: 'break-word' }}
      >
        {row?.deviceType || '-'}
      </Typography>
    ) 
  },
  { 
    id: 'deviceName', 
    label: 'Device Name', 
    render: (row) => (
      <Typography 
        color="text.secondary" 
        fontSize={{ xs: 12, sm: 14 }}
        sx={{ wordBreak: 'break-word' }}
      >
        {row?.deviceName || '-'}
      </Typography>
    ) 
  },
  { 
    id: 'deviceId', 
    label: 'Device ID', 
    render: (row) => (
      <Typography 
        color="text.secondary" 
        fontSize={{ xs: 12, sm: 14 }}
        sx={{ wordBreak: 'break-word' }}
      >
        {row?.deviceId || '-'}
      </Typography>
    ) 
  },
  {
    id:'createdAt',
    label: 'Created At',
    render: (row) => (
      <Typography 
        color="text.secondary" 
        fontSize={{ xs: 12, sm: 14 }}
        sx={{ wordBreak: 'break-word' }}
      >
        {dayjs(row?.createdAt).format('DD/MM/YYYY HH:mm') || '-'}
      </Typography>
    ) 
  },
  {
    id: 'isAllow',
    label: 'Approved?',
    render: (row) => (
      <SwitchInput
        checked={row.isAllow}
        onChange={() => row.onToggle('isAllow', !row.isAllow)}
        isShowLabel={false}
        sx={{mb:0}}
      />
    ),
  },
  {
    id: 'sessionActive',
    label: 'User Session Active?',
    render: (row) => (
      <SwitchInput
        checked={row.sessionActive}
        onChange={() => row.onToggle('sessionActive', !row.sessionActive)}
        isShowLabel={false}
        sx={{mb:0}}
      />
    ),
  },
];

const TrackLoginDevices = () => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const isSmallMobile = useMediaQuery(theme.breakpoints.down('sm'));
  
  // 0: Sign In Request, 1: Device Request
  const [verticalTab, setVerticalTab] = useState(0);
  // 0: Pending, 1: Approved
  const [horizontalTab, setHorizontalTab] = useState(0);
  const [devices, setDevices] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [totalItems, setTotalItems] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const pending = horizontalTab === 0;
      const isAllow = horizontalTab === 1;
      if (verticalTab === 1) { // Device Request
        const response = await fetchLoginDevices({
          pending,
          page: currentPage,
          limit: pageSize
        }) as any;
        setDevices(
          response?.data?.data?.deviceList?.map((item: any) => ({
            ...item,
            onToggle: async (field: string, value: boolean) => {
              await updateLoginDevice(item?.id, { [field]: value });
              fetchData();
            },
          })) || []
        );
        setTotalItems(response?.data?.data?.totalCount || 0);
        setTotalPages(Math.ceil((response?.data?.data?.totalCount || 0) / pageSize));
      } else { // Sign In Request
        const response = await fetchRetailerSignUpRequests({
            isAllow,
          page: currentPage,
          limit: pageSize
        }) as any;
        setDevices(
          response?.data?.data?.retailerListWithCustomer?.map((item: any) => ({
            ...item,
            onToggle: async (field: string, value: boolean) => {
              await updateRetailerSignUpRequest(item?.id, { [field]: value });
              fetchData();
            },
          })) || []
        );
        setTotalItems(response?.data?.data?.totalCount || 0);
        setTotalPages(Math.ceil((response?.data?.data?.totalCount || 0) / pageSize));
      }
    } finally {
      setLoading(false);
    }
  }, [verticalTab, horizontalTab, currentPage, pageSize]);

  useEffect(() => {
    fetchData();
    // eslint-disable-next-line
  }, [fetchData]);

  const handlePageChange = (newPage: number) => {
    setCurrentPage(newPage);
  };

  const handlePageSizeChange = (newPageSize: number) => {
    setPageSize(newPageSize);
    setCurrentPage(1); // Reset to first page when changing page size
  };

  return (
    <Box sx={{ 
      display: 'flex', 
      height: '100%', 
      flexDirection: 'column',
      px: { xs: 1, sm: 2, md: 2 }
    }}>
      <Typography 
        fontSize={{ xs: 14, sm: 16, md: 18 }} 
        fontWeight={400} 
        color="text.primary" 
        mb={{ xs: 1, sm: 2 }} 
        ml={{ xs: 0, sm: 2 }}
        sx={{ wordBreak: 'break-word' }}
      >
        Track login request
      </Typography>   
      
      <Box sx={{ 
        display: 'flex', 
        height: '100%', 
        flexDirection: { xs: 'column', md: 'row' },
        gap: { xs: 2, md: 0 }
      }}>
        {/* Vertical Tabs - Responsive */}
        <Box sx={{ 
          minWidth: { xs: '100%', md: 240 }, 
          borderRight: { xs: 0, md: 0 }, 
          borderBottom: { xs: 0, md: 0 },
          borderRadius: { xs: 2, md: 2 }, 
          borderColor: 'divider', 
          bgcolor: 'background.paper', 
          py: { xs: 1, sm: 2 },
          px: { xs: 0, md: 0 }
        }}>
          <Tabs
            orientation={isMobile ? "horizontal" : "vertical"}
            value={verticalTab} 
            onChange={(_, v) => { 
              setVerticalTab(v); 
              setHorizontalTab(0); // Reset horizontal tab to Pending
              setCurrentPage(1); 
            }}
            sx={{
              '& .MuiTabs-indicator': {
                display: { xs: 'block', md: 'block' }
              }
            }}
          >
            <Tab 
              icon={<LoginOutlined sx={{fontSize: { xs: 18, sm: 20}}} />}
              iconPosition="start"
              label="Sign Up Request" 
              sx={{ 
                alignItems: 'center', 
                textAlign: 'left',
                justifyContent: 'flex-start', 
                fontWeight: 400, 
                fontSize: { xs: 12, sm: 14, md: 16 }, 
                mb: { xs: 0, md: 1 }, 
                textTransform: 'none', 
                minHeight: { xs: '40px', md: '50px' },
                px: { xs: 1, sm: 2 },
                py: { xs: 0.5, sm: 1 }
              }} 
            />
            <Tab 
              icon={<DevicesOutlined sx={{fontSize: { xs: 18, sm: 20}}} />}
              iconPosition="start"
              label="Device Request" 
              sx={{ 
                alignItems: 'center', 
                textAlign: 'left',
                justifyContent: 'flex-start', 
                fontWeight: 400, 
                fontSize: { xs: 12, sm: 14, md: 16 }, 
                textTransform: 'none', 
                minHeight: { xs: '40px', md: '50px' },
                px: { xs: 1, sm: 2 },
                py: { xs: 0.5, sm: 1 }
              }} 
            />
          </Tabs>
        </Box>
        
        {/* Main Content Area */}
        <Box sx={{ 
          flex: 1, 
          pl: { xs: 0, md: 2 },
          width: '100%'
        }}>
          <Paper sx={{ 
            boxShadow: 'none', 
            borderRadius: 2, 
            width: '100%', 
            overflowX: 'auto', 
            mb: 0 
          }}>
            {/* Horizontal Tabs */}
            <Tabs
              value={horizontalTab}
              onChange={(_, v) => { setHorizontalTab(v); setCurrentPage(1); }}
              sx={{ 
                mt: { xs: 1, sm: 2 }, 
                minHeight: { xs: '30px !important', sm: '35px !important' },
                px: { xs: 1, sm: 2 }
              }}
              variant={isSmallMobile ? "fullWidth" : "standard"}
            >
              <Tab 
                label="Pending" 
                sx={{
                  backgroundColor: horizontalTab === 0 ? 'primary.main' : 'transparent',
                  borderRadius: { xs: '8px 8px 0 0', sm: '10px 10px 0 0' },
                  textTransform: 'none',
                  fontWeight: 400,
                  fontSize: { xs: 12, sm: 14 },
                  '&.Mui-selected': {
                    color: 'white',
                  },
                  mr: { xs: 0, sm: 1 },
                  minHeight: { xs: '30px !important', sm: '35px !important' },
                  px: { xs: 1, sm: 2 }
                }} 
              />
              <Tab 
                label="Approved" 
                sx={{
                  backgroundColor: horizontalTab === 1 ? 'primary.main' : 'transparent',
                  borderRadius: { xs: '8px 8px 0 0', sm: '10px 10px 0 0' },
                  textTransform: 'none',
                  fontWeight: 400,
                  fontSize: { xs: 12, sm: 14 },
                  '&.Mui-selected': {
                    color: 'white',
                  },
                  minHeight: { xs: '30px !important', sm: '35px !important' },
                  px: { xs: 1, sm: 2 }
                }} 
              />
            </Tabs>
            
            {/* Table */}
            <CommonTable
              data={devices}
              columns={verticalTab === 1 ? deviceColumns : signInColumns}
              currentPage={currentPage}
              totalPages={totalPages}
              totalItems={totalItems}
              pageSize={pageSize}
              onPageChange={handlePageChange}
              onPageSizeChange={handlePageSizeChange}
              loading={loading}
              containerHeight={isMobile ? "calc(100vh - 400px)" : "calc(100vh - 320px)"}
              padding={isSmallMobile ? "2px 8px 8px" : "2px 16px 16px"}
            />
          </Paper>
        </Box>
      </Box>
    </Box>
  );
};

export default TrackLoginDevices;