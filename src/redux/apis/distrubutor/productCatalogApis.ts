import axiosInstance from "../../../config/axios";

export const getProductCatalog = async () => {
    const response = await axiosInstance.get('/distrubutor/product-catalogs');
    return response.data;
}

export const addProductCatalog = async (data: any) => {
    const formData = new FormData();
      formData.append('name', data.name);
      formData.append('description', data.description);
      formData.append('attachment', data.attachment);

    const response = await axiosInstance.post('/distrubutor/product-catalogs', formData,{
        headers: {
            'Content-Type': 'multipart/form-data',
        },
    });
    return response.data;
}

export const updateProductCatalog = async (id: string, data: any) => {
    const response = await axiosInstance.put(`/distrubutor/product-catalogs/${id}`, data);
    return response.data;
}


export const deleteProductCatalog = async (id: string) => {
    const response = await axiosInstance.delete(`/distrubutor/product-catalogs/${id}`);
    return response.data;
}
