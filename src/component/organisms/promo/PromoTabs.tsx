import React, { useState, useEffect, useCallback } from 'react';
import {
    Box,
    Tabs,
    Tab,
    Paper,
    useMediaQuery,
    Typography,
    IconButton,
    Avatar,
    Menu,
    MenuItem,
    ListItemIcon,
    ListItemText,
    useTheme
} from '@mui/material';
import {
    Campaign as CampaignIcon,
    Article as StoriesIcon,
    Inventory as ProductCatalogIcon,
    Web as WebViewIcon,
    Link as LinksIcon,
    Add as AddIcon,
    Visibility as ViewIcon,
    Edit as EditIcon,
    Delete as DeleteIcon,
    MoreVert as MoreVertIcon
} from '@mui/icons-material';
import dayjs from 'dayjs';
import CommonModal from '../../atoms/CommonModal';
import CommonTable, { TableColumn } from '../../atoms/Table/CommonTable';
import CustomButton from '../../atoms/CustomButton';
import PromoForm from '../../molecules/PromoForm';
import PromoViewModal from '../../molecules/PromoViewModal';
import SwitchInput from '../../atoms/SwitchInput';
import DeleteModal from '../../atoms/DeleteModal';
import { createPromo, updatePromo, getPromoList, deletePromo } from '../../../redux/apis/distrubutor/promoApis';
import { toast } from 'react-hot-toast';
import Links from '../../../pages/admin/links/Links';
import ProductCatalog from './ProductCatalog';
import Stories from './Stories';
import WebView from './WebView';

interface Promo {
    id: number;
    bannerTitle: string;
    bannerDescription: string;
    inventors: string[];
    inventoryItems: any[];
    startDate: string;
    endDate: string;
    image_url?: string;
    status?: boolean;
}

const tabConfigs = [
    {
        label: 'Active Promos',
        icon: <CampaignIcon />,
        value: 'active',
        filter: (promo: Promo) => {
            const endDate = dayjs(promo.endDate);
            const currentDate = dayjs();
            const isValid = endDate.isAfter(currentDate);
            return isValid;
        },
        description: 'Manage currently active promotional campaigns'
    },
    {
        label: 'Stories',
        icon: <StoriesIcon />,
        value: 'stories',
        filter: () => false,
    },
    {
        label: 'Product Catalog',
        icon: <ProductCatalogIcon />,
        value: 'productCatalog',
        filter: () => false,
        description: 'Manage product catalog and inventory'
    },
    {
        label: 'WebView',
        icon: <WebViewIcon />,
        value: 'webView',
        filter: () => false,
        description: 'Web view configuration and settings'
    },
    {
        label: 'Links',
        icon: <LinksIcon />,
        value: 'links',
        filter: () => false,
        description: 'Manage promotional links and URLs'
    }
];

const PromoTabs = () => {
    const theme = useTheme();
    const [tab, setTab] = useState(0);
    const [promos, setPromos] = useState<Promo[]>([]);
    const [loading, setLoading] = useState(false);
    const [modalOpen, setModalOpen] = useState(false);
    const [viewModalOpen, setViewModalOpen] = useState(false);
    const [selectedPromo, setSelectedPromo] = useState<Promo | null>(null);
    const [formLoading, setFormLoading] = useState(false);
    const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
    const [selectedActionPromo, setSelectedActionPromo] = useState<Promo | null>(null);
    const [deleteModalOpen, setDeleteModalOpen] = useState(false);
    const [deleteLoading, setDeleteLoading] = useState(false);
    const isMobile = useMediaQuery("(max-width: 899px)");

    // Pagination states
    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize, setPageSize] = useState(10);
    const [totalItems, setTotalItems] = useState(0);
    const [totalPages, setTotalPages] = useState(0);
    
    const fetchPromos = useCallback(async () => {
        setLoading(true);
        try {
            const response = await getPromoList({
                page: currentPage,
                limit: pageSize
            });
            
            const data = (response as any)?.data || {};
            
            setPromos(data?.data?.bannerList || []);
            setTotalItems(data?.data?.totalCount|| 0);
            setTotalPages(Math.ceil((data?.data?.totalCount || 0) / pageSize));
        } catch (error) {
            console.error('Error fetching promos:', error);
            toast.error('Failed to load promos');
        } finally {
            setLoading(false);
        }
    }, [currentPage, pageSize]);
    
    useEffect(() => {
        if (tabConfigs[tab].value === 'active') {
            fetchPromos();
        }
    }, [currentPage, pageSize, tab, fetchPromos]);

    const handleStatusChange = async (promo: Promo) => {
        try {
            const form = new FormData();
            form.append('status', (!promo.status).toString());

            await updatePromo(promo.id.toString(), form);
            fetchPromos();

            toast.success('Status updated successfully');
        } catch (error) {
            console.error('Error updating status:', error);
            toast.error('Failed to update status');
        }
    };

    const handlePageChange = (newPage: number) => {
        setCurrentPage(newPage);
    };

    const handlePageSizeChange = (newPageSize: number) => {
        setPageSize(newPageSize);
        setCurrentPage(1);
    };

    const handleAddPromo = () => {
        setSelectedPromo(null);
        setModalOpen(true);
    };

    const handleEditPromo = (promo: Promo) => {
        setSelectedPromo(promo);
        setModalOpen(true);
    };

    const handleViewPromo = (promo: Promo) => {
        setSelectedPromo(promo);
        setViewModalOpen(true);
    };

    const handleDeletePromo = async (promo: Promo) => {
        setSelectedActionPromo(promo);
        setDeleteModalOpen(true);
    };

    const confirmDelete = async () => {
        if (!selectedActionPromo) return;

        setDeleteLoading(true);
        try {
            await deletePromo(selectedActionPromo.id.toString());
            await fetchPromos();
            toast.success('Promo deleted successfully');
            setDeleteModalOpen(false);
            setSelectedActionPromo(null);
        } catch (error) {
            console.error('Error deleting promo:', error);
            toast.error('Failed to delete promo');
        } finally {
            setDeleteLoading(false);
        }
    };

    const handleMenuOpen = (event: React.MouseEvent<HTMLElement>, promo: Promo) => {
        setAnchorEl(event.currentTarget);
        setSelectedActionPromo(promo);
    };

    const handleMenuClose = () => {
        setAnchorEl(null);
        setSelectedActionPromo(null);
    };

    const handleMenuAction = (action: 'view' | 'edit' | 'delete') => {
        if (!selectedActionPromo) return;

        handleMenuClose();

        switch (action) {
            case 'view':
                handleViewPromo(selectedActionPromo);
                break;
            case 'edit':
                handleEditPromo(selectedActionPromo);
                break;
            case 'delete':
                handleDeletePromo(selectedActionPromo);
                break;
        }
    };

    const handleFormSubmit = async (formData: any) => {
        setFormLoading(true);

        try {
            const form = new FormData();
            form.append('bannerTitle', formData.bannerTitle);
            form.append('bannerDescription', formData.bannerDescription);
            form.append('startDate', formData.startDate || '');
            form.append('endDate', formData.endDate || '');
            form.append('status', formData.status ? 'true' : 'false');

            if (formData.image_url instanceof File) {
                form.append('image_url', formData.image_url);
            } else if (formData.imagePreview) {
                form.append('image_url', formData.imagePreview);
            }

            formData.inventors.forEach((itemNumber: string, index: number) => {
                form.append(`inventors[${index}]`, itemNumber);
            });

            if (selectedPromo) {
                await updatePromo(selectedPromo.id.toString(), form);
                toast.success('Promo updated successfully');
            } else {
                await createPromo(form);
                toast.success('Promo created successfully');
            }

            fetchPromos();
            setModalOpen(false);
            setSelectedPromo(null);
        } catch (error) {
            console.error('Error saving promo:', error);
            toast.error(selectedPromo ? 'Failed to update promo' : 'Failed to create promo');
        } finally {
            setFormLoading(false);
        }
    };

    const columns: TableColumn<Promo>[] = [
        {
            id: 'image',
            label: 'Banner',
            render: (row) => (
                <Avatar
                    src={row.image_url}
                    alt={row.bannerTitle}
                    sx={{ width: 50, height: 35, borderRadius: 1 }}
                    variant="rounded"
                />
            ),
        },
        {
            id: 'bannerTitle',
            label: 'Title',
            render: (row) => (
                <Typography fontSize={14} color="text.secondary" sx={{ lineHeight: 1.2 }}>
                    {row.bannerTitle || "-"}
                </Typography>
            ),
        },
        {
            id: 'bannerDescription',
            label: 'Description',
            render: (row) => (
                <Typography fontSize={14} color="text.secondary" sx={{
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                    maxWidth: 180,
                    lineHeight: 1.2
                }}>
                    {row.bannerDescription || "-"}
                </Typography>
            ),
        },
        {
            id: 'inventors',
            label: 'Products',
            render: (row) => (
                <Typography fontSize={14} color="text.secondary" sx={{ lineHeight: 1.2 }}>
                    {row.inventors?.length || "-"}
                </Typography>
            ),
        },
        {
            id: 'startDate',
            label: 'Start Date',
            render: (row) => (
                <Typography fontSize={14} color="text.secondary" sx={{ lineHeight: 1.2 }}>
                    {dayjs(row.startDate).format('MMM DD, YYYY') || "-"}
                </Typography>
            ),
        },
        {
            id: 'endDate',
            label: 'End Date',
            render: (row) => (
                <Typography fontSize={14} color="text.secondary" sx={{ lineHeight: 1.2 }}>
                    {dayjs(row.endDate).format('MMM DD, YYYY') || "-"}
                </Typography>
            ),
        },
        {
            id: 'status',
            label: 'Status',
            render: (row) => (
                <SwitchInput
                    checked={row.status}
                    onChange={() => handleStatusChange(row)}
                    isShowLabel={false}
                    sx={{ mb: 0 }}
                />
            ),
        },
        {
            id: 'actions',
            label: 'Actions',
            align: 'center',
            render: (row) => (
                <IconButton
                    size="small"
                    onClick={(e) => handleMenuOpen(e, row)}
                    sx={{
                        color: 'text.secondary',
                        '&:hover': {
                            backgroundColor: 'action.hover',
                        }
                    }}
                >
                    <MoreVertIcon fontSize="small" />
                </IconButton>
            ),
        },
    ];

    // Filter promos based on active tab
    const getFilteredPromos = () => {
        const currentTabConfig = tabConfigs[tab];
        
        if (currentTabConfig.value === 'active') {
            const filtered = promos.filter(currentTabConfig.filter);
            return filtered;
        }
        return [];
    };

    // Render content based on active tab
    const renderTabContent = () => {
        const currentTab = tabConfigs[tab];

        switch (currentTab.value) {
            case 'active':
                const filteredPromos = getFilteredPromos();
                // console.log(filteredPromos,'filteredPromoss')
                return (
                    <Box sx={{ p: 2, height: '100%', display: 'flex', flexDirection: 'column' }}>
                        {/* Add Promo Button */}
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', px:2 }}>
                            <Typography fontSize={16} color="text.primary">Promo Management</Typography>
                            <CustomButton
                                sx={{mt:0}}
                                fullWidth={false}
                                appearance="filled"
                                onClick={handleAddPromo}
                                icon={<AddIcon fontSize='small' sx={{fontSize:16}}/>}
                                size="small"
                            >
                                Add
                            </CustomButton>
                        </Box>

                        {/* Table */}
                        <Box sx={{ flexGrow: 1, minHeight: 0 }}>
                            <CommonTable
                                data={filteredPromos}
                                columns={columns}
                                currentPage={currentPage}
                                totalPages={totalPages}
                                totalItems={totalItems}
                                pageSize={pageSize}
                                onPageChange={handlePageChange}
                                onPageSizeChange={handlePageSizeChange}
                                loading={loading}
                            />
                        </Box>
                    </Box>
                );

            case 'stories':
                return (
                    <Box sx={{ p: 2, height: '100%', display: 'flex', flexDirection: 'column' }}>
                        <Box sx={{ flexGrow: 1, minHeight: 0 }}>
                            <Stories />
                        </Box>
                    </Box>
                );

            case 'productCatalog':
                return (
                    <Box sx={{ p: 2, height: '100%', display: 'flex', flexDirection: 'column' }}>
                        <Box sx={{ flexGrow: 1, minHeight: 0 }}>
                            <ProductCatalog />
                        </Box>
                    </Box>
                );

            case 'webView':
                return (
                    <Box sx={{ p: 2, height: '100%', display: 'flex', flexDirection: 'column' }}>
                        <Box sx={{ flexGrow: 1, minHeight: 0 }}>
                            <WebView />
                        </Box>
                    </Box>
                );

            case 'links':
                return (
                    <Box sx={{ P:2, height: '100%', display: 'flex', flexDirection: 'column' }}>
                        <Box sx={{ flexGrow: 1, minHeight: 0 }}>
                            <Links />
                        </Box>
                    </Box>
                );

            default:
                return null;
        }
    };

    if (loading && promos.length === 0 && tabConfigs[tab].value === 'active') {
        return (
            <Box display="flex" justifyContent="center" alignItems="center" height="400px">
                <Typography>Loading promos...</Typography>
            </Box>
        );
    }

    return (
        <Box
            display="flex"
            flexDirection={{ xs: "column", md: "row" }}
            mt={2}
            gap={3}
            sx={{
                height: { xs: 'auto', md: 'calc(100vh - 200px)' }
            }}
        >
            {/* Left Sidebar - Tabs */}
            <Paper sx={{
                width: { xs: "100%", md: 250 },
                minWidth: { xs: "100%", md: 250 },
                maxWidth: { xs: "100%", md: 250 },
                borderRadius: 3,
                boxShadow: "none",
                height: { xs: "auto", md: '100%' },
                display: 'flex',
                flexDirection: 'column',
                flexShrink: 0
            }}>
                <Tabs
                    orientation={isMobile ? "horizontal" : "vertical"}
                    variant={isMobile ? "scrollable" : "standard"}
                    value={tab}
                    onChange={(_, v) => setTab(v)}
                    sx={{
                        py: { xs: 1, md: 2 },
                        flexGrow: 1,
                        height: isMobile ? 'auto' : '100%'
                    }}
                    TabIndicatorProps={{ style: { display: "none" } }}
                >
                    {tabConfigs.map((t, i) => (
                        <Tab
                            key={i}
                            label={t.label}
                            icon={t.icon}
                            iconPosition="start"
                            sx={{
                                alignItems: "center",
                                justifyContent: "flex-start",
                                textTransform: "none",
                                minHeight: { xs: 35, md: 48 },
                                fontWeight: 400,
                                gap: { xs: 0.3, md: 1 },
                                margin: '4px 8px',
                                transition: 'all 0.2s ease-in-out',
                                "&.Mui-selected": {
                                    color: theme.palette.primary.main,
                                    fontWeight: 500,
                                    borderLeft: `4px solid ${theme.palette.primary.main}`,
                                },
                            }}
                        />
                    ))}
                </Tabs>
            </Paper>

            {/* Right Content - Form */}
            <Paper sx={{
                flexGrow: 1,
                minWidth: 0,
                borderRadius: 3,
                boxShadow: "none",
                height: { xs: "auto", md: '100%' },
                display: 'flex',
                flexDirection: 'column'
            }}>
                <Box sx={{ height: { xs: "auto", md: '100%' }, display: 'flex', flexDirection: 'column' }}>
                    {/* Header */}
                    {/* <Box sx={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        bgcolor: "primary.main",
                        borderRadius: "8px 8px 0 0",
                        padding: "12px 20px",
                        flexShrink: 0
                    }}>
                        <Typography sx={{ fontWeight: 500, fontSize: 16, color: "white" }}>
                            {tabConfigs[tab].label}
                        </Typography>
                    </Box> */}

                    {/* Content */}
                    <Box sx={{ flexGrow: 1, overflow: 'auto', minHeight: 0 }}>
                        {renderTabContent()}
                    </Box>
                </Box>
            </Paper>

            {/* Add/Edit Modal - Only show for Active Promos tab */}
            <CommonModal
                open={modalOpen}
                onClose={() => {
                    setModalOpen(false);
                    setSelectedPromo(null);
                }}
                size="xl"
                title={selectedPromo ? "Edit Promo" : "Add Promo"}
            >
                <PromoForm
                    initialData={selectedPromo ? {
                        _id: selectedPromo.id.toString(),
                        image_url: null,
                        imagePreview: selectedPromo.image_url,
                        bannerTitle: selectedPromo.bannerTitle,
                        bannerDescription: selectedPromo.bannerDescription,
                        startDate: dayjs(selectedPromo.startDate),
                        endDate: dayjs(selectedPromo.endDate),
                        status: selectedPromo.status ?? true,
                        inventors: selectedPromo.inventors || [],
                    } : undefined}
                    onSubmit={handleFormSubmit}
                    onCancel={() => {
                        setModalOpen(false);
                        setSelectedPromo(null);
                    }}
                    loading={formLoading}
                />
            </CommonModal>

            {/* View Modal - Only show for Active Promos tab */}
            <PromoViewModal
                promo={selectedPromo}
                open={viewModalOpen}
                onClose={() => {
                    setViewModalOpen(false);
                    setSelectedPromo(null);
                }}
            />

            {/* Actions Menu - Only show for Active Promos tab */}
            <Menu
                anchorEl={anchorEl}
                open={Boolean(anchorEl)}
                onClose={handleMenuClose}
                PaperProps={{
                    sx: {
                        boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
                        borderRadius: 2,
                        minWidth: 150,
                    }
                }}
            >
                <MenuItem onClick={() => handleMenuAction('view')}>
                    <ListItemIcon>
                        <ViewIcon fontSize="small" />
                    </ListItemIcon>
                    <ListItemText primary="View" />
                </MenuItem>
                <MenuItem onClick={() => handleMenuAction('edit')}>
                    <ListItemIcon>
                        <EditIcon fontSize="small" />
                    </ListItemIcon>
                    <ListItemText primary="Edit" />
                </MenuItem>
                <MenuItem onClick={() => handleMenuAction('delete')}>
                    <ListItemIcon>
                        <DeleteIcon fontSize="small" />
                    </ListItemIcon>
                    <ListItemText primary="Delete" />
                </MenuItem>
            </Menu>

            {/* Delete Modal - Only show for Active Promos tab */}
            <DeleteModal
                open={deleteModalOpen}
                onClose={() => {
                    setDeleteModalOpen(false);
                    setSelectedActionPromo(null);
                }}
                onConfirm={confirmDelete}
                message="Are you sure you want to delete this promo? This action will permanently remove the promo and cannot be undone."
                itemName={selectedActionPromo?.bannerTitle}
                loading={deleteLoading}
            />
        </Box>
    );
};

export default PromoTabs; 