const API_URL = "http://localhost:5000/api";

//ดึงสินค้า
export async function getProducts() {
    try {
        const response = await fetch(`${API_URL}/products`);
        const data = await response.json();
        return data;
    } catch (error) {
        console.error("Error:", error);
        return { success: false };
    }
}

//ดึงคูปอง
export async function getCampaigns() {
    try {
        const response = await fetch(`${API_URL}/campaigns`);
        const data = await response.json();
        return data;
    } catch (error) {
        console.error("Error:", error);
        return { success: false };
    }
}

//คำนวณส่วนลด
export async function calculateDiscount(cartItems, campaigns, points) {
    try {
        const response = await fetch(`${API_URL}/calculate`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                cart_items: cartItems,
                campaigns: campaigns,
                customer_points: points
            })
        });
        const data = await response.json();
        return data;
    } catch (error) {
        console.error("Error:", error);
        return { success: false };
    }
}