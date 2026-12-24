const API_BASE_URL = "http://127.0.0.1:5001/api";

async function apiRequest(
    endpoint: string,
    options: RequestInit = {}
) {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        headers: {
            "Content-Type": "application/json",
            ...options.headers,
        },
        ...options,
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || "Something went wrong");
    }

    return data;
}


// LOGIN
export async function loginUser(
    emailOrPhone: string,
    password: string
) {
    return apiRequest("/login", {
        method: "POST",
        body: JSON.stringify({
            email_or_phone: emailOrPhone,
            password: password,
        }),
    });
}


// SIGN UP
export async function signupUser(userData: any) {
    return apiRequest("/signup", {
        method: "POST",
        body: JSON.stringify(userData),
    });
}


// BECOME FARMER
export async function registerFarmer(farmerData: any) {
    return apiRequest("/farmer/register", {
        method: "POST",
        body: JSON.stringify(farmerData),
    });
}


// GET PRODUCTS
export async function getProducts() {
    return apiRequest("/products");
}


// ADD PRODUCT
export async function addProduct(productData: any) {
    return apiRequest("/products", {
        method: "POST",
        body: JSON.stringify(productData),
    });
}
// EDIT PRODUCT
export async function updateProduct(
    productId: number,
    productData: any
) {
    return apiRequest(`/products/${productId}`, {
        method: "PUT",
        body: JSON.stringify(productData),
    });
}

// DELETE PRODUCT
export async function deleteProduct(
    productId: number,
    farmerId: number
) {
    return apiRequest(`/products/${productId}`, {
        method: 'DELETE',
        body: JSON.stringify({
            farmer_id: farmerId,
        }),
    });
}

// GET REQUIREMENTS
export async function getRequirements() {
    return apiRequest("/requirements");
}


// CREATE REQUIREMENT
export async function createRequirement(requirementData: any) {
    return apiRequest("/requirements", {
        method: "POST",
        body: JSON.stringify(requirementData),
    });
}


// GET OFFERS
export async function getOffers() {
    return apiRequest("/offers");
}


// SUBMIT OFFER
export async function submitOffer(offerData: any) {
    return apiRequest("/offers", {
        method: "POST",
        body: JSON.stringify(offerData),
    });
}


// ACCEPT OFFER
export async function acceptOffer(offerId: number) {
    return apiRequest(`/offers/${offerId}/accept`, {
        method: "POST",
    });
}


// REJECT OFFER
export async function rejectOffer(offerId: number) {
    return apiRequest(`/offers/${offerId}/reject`, {
        method: "POST",
    });
}


// GET ORDERS
export async function getOrders() {
    return apiRequest("/orders");
}


// UPDATE ORDER STATUS
export async function updateOrderStatus(
    orderId: number,
    status: string
) {
    return apiRequest(`/orders/${orderId}/status`, {
        method: "PUT",
        body: JSON.stringify({
            status: status,
        }),
    });
}