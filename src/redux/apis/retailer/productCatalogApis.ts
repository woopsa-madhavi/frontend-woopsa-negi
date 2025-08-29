import axiosInstance from "../../../config/axios";

export const getProductCatalog = async () => {
    const response = await axiosInstance.get('/retailer/product-catalogs');
    return response.data;
}

export const addProductCatalog = async (data: any) => {
    const formData = new FormData();
      formData.append('name', data.name);
      formData.append('description', data.description);
      formData.append('attachment', data.attachment);

    const response = await axiosInstance.post('/retailer/product-catalogs', formData,{
        headers: {
            'Content-Type': 'multipart/form-data',
        },
    });
    return response.data;
}

export const updateProductCatalog = async (id: string, data: any) => {
    const response = await axiosInstance.put(`/retailer/product-catalogs/${id}`, data);
    return response.data;
}