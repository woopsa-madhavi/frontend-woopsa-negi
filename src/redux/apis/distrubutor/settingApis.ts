import axiosInstance from "../../../config/axios";

export const updateWarehouseSetting = async (data: any) => {
    return axiosInstance.put('/distrubutor/updateWarehouseSetting', data);
};

export const getWarehouseSetting = async () => {
    return axiosInstance.get('/distrubutor/warehouseSetting');
};


export const getHomeSetting = async () => {
    return axiosInstance.get('/distrubutor/homeSetting');
};

export const updateHomeSetting = async (data: any) => {
    return axiosInstance.put('/distrubutor/updateHomeSetting', data);
};

export const getProfile = async () => {
    return axiosInstance.get('/distrubutor/profile');
};

// New API functions for different settings tabs
export const updateSalesRepSetting = async (data: any) => {
    return axiosInstance.put('/distrubutor/updateSalesRepSetting', data);
};

export const updateItemGlobalSetting = async (data: any) => {
    return axiosInstance.put('/distrubutor/updateItemGlobalSetting', data);
};

export const updateRetailerSetting = async (data: any) => {
    return axiosInstance.put('/distrubutor/updateRetailerSetting', data);
};

export const updateWarehouseProfileSetting = async (data: any) => {
    return axiosInstance.put('/distrubutor/updateWarehouseProfileSetting', data);
};

export const uploadProfileImage = async (data: any) => {
    const formData = new FormData();
    formData.append('image', data);
    const response:any= await axiosInstance.post('/distrubutor/uploadWarehouseImage', formData,
        {
            headers: {
                'Content-Type': 'multipart/form-data'
            }
        }
    );
    return response?.data?.data;
};
export const setCustomerLimit = async (id: string, data: any) => {
    return axiosInstance.put(`/distrubutor/setCustomerLimit/${id}`, data);
};

