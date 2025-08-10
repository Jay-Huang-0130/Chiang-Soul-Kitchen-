// 購物車數據結構
let cart = [];
let cartIdCounter = 0;

// 商品基礎價格
const baseProducts = {
    '經典白玉銀耳': 60,
    '蜂蜜白玉銀耳': 70,
    '紅棗枸杞白玉銀耳': 70
};

// 加料價格
const addonPrices = {
    '薏仁': 5,
    '大麥仁': 5
};

// 添加商品到購物車
function addToCart(productName, basePrice) {
    // 獲取甜度選擇
    let sweetness = '';
    if (productName === '蜂蜜白玉銀耳') {
        sweetness = '蜂蜜（固定）';
    } else {
        const sweetnessSelect = document.getElementById(`${productName}-sweetness`);
        sweetness = sweetnessSelect ? sweetnessSelect.value : '微糖';
    }
    
    // 獲取加料選擇
    const addons = [];
    const addonCheckboxes = [
        document.getElementById(`${productName}-薏仁`),
        document.getElementById(`${productName}-大麥仁`)
    ];
    
    addonCheckboxes.forEach(checkbox => {
        if (checkbox && checkbox.checked) {
            const addonName = checkbox.id.split('-')[1];
            addons.push({
                name: addonName,
                price: addonPrices[addonName]
            });
        }
    });
    
    // 計算總價
    const addonTotal = addons.reduce((sum, addon) => sum + addon.price, 0);
    const totalPrice = basePrice + addonTotal;
    
    // 檢查是否已存在相同配置的商品
    const existingItem = cart.find(item => {
        return item.productName === productName &&
               item.sweetness === sweetness &&
               item.addons.length === addons.length &&
               item.addons.every(addon => 
                   addons.some(newAddon => newAddon.name === addon.name)
               );
    });
    
    if (existingItem) {
        // 如果存在相同配置，增加數量
        existingItem.quantity += 1;
        showToast(`${productName} 數量 +1（相同配置合併）`, 'success');
    } else {
        // 創建新的購物車項目
        const cartItem = {
            id: ++cartIdCounter,
            productName: productName,
            basePrice: basePrice,
            sweetness: sweetness,
            addons: addons,
            quantity: 1,
            totalPrice: totalPrice
        };
        
        // 添加到購物車
        cart.push(cartItem);
        showToast(`已加入購物車：${productName}`, 'success');
    }
    
    // 重置選項
    resetProductOptions(productName);
    
    // 更新顯示
    updateCartDisplay();
    saveCart();
    
    // 添加動畫效果
    const button = event.target;
    button.style.transform = 'scale(0.95)';
    setTimeout(() => {
        button.style.transform = 'scale(1)';
    }, 150);
}

// 重置商品選項
function resetProductOptions(productName) {
    // 重置甜度選擇
    if (productName !== '蜂蜜白玉銀耳') {
        const sweetnessSelect = document.getElementById(`${productName}-sweetness`);
        if (sweetnessSelect) {
            sweetnessSelect.value = '微糖';
        }
    }
    
    // 重置加料選擇
    const addonCheckboxes = [
        document.getElementById(`${productName}-薏仁`),
        document.getElementById(`${productName}-大麥仁`)
    ];
    
    addonCheckboxes.forEach(checkbox => {
        if (checkbox) {
            checkbox.checked = false;
        }
    });
}

// 更新購物車顯示
function updateCartDisplay() {
    const cartList = document.getElementById('cart-list');
    const cartCount = document.getElementById('cart-count');
    const subtotalPrice = document.getElementById('subtotal-price');
    const shippingFee = document.getElementById('shipping-fee');
    const totalPrice = document.getElementById('total-price');
    
    // 更新購物車數量
    cartCount.textContent = cart.length;
    
    // 計算小計
    const subtotal = cart.reduce((sum, item) => sum + (item.totalPrice * item.quantity), 0);
    subtotalPrice.textContent = subtotal;
    
    // 計算運費
    const selectedShipping = document.querySelector('input[name="shipping"]:checked');
    const shipping = selectedShipping ? parseInt(selectedShipping.dataset.price) : 0;
    shippingFee.textContent = shipping;
    
    // 計算總價
    const total = subtotal + shipping;
    totalPrice.textContent = total;
    
    // 清空購物車列表
    cartList.innerHTML = '';
    
    if (cart.length === 0) {
        cartList.innerHTML = '<div class="empty-cart">購物車是空的<br>快來選購您喜愛的白玉銀耳吧！</div>';
        return;
    }
    
    // 渲染購物車項目
    cart.forEach(item => {
        const cartItemElement = createCartItemElement(item);
        cartList.appendChild(cartItemElement);
    });
}

// 獲取選中的運費選項
function getSelectedShipping() {
    const selectedShipping = document.querySelector('input[name="shipping"]:checked');
    if (!selectedShipping) return null;
    
    const shippingNames = {
        'pickup': '自取',
        '711': '7-11店到店',
        'delivery': '宅配'
    };
    
    return {
        type: selectedShipping.value,
        name: shippingNames[selectedShipping.value],
        price: parseInt(selectedShipping.dataset.price)
    };
}

// 創建購物車項目元素
function createCartItemElement(item) {
    const div = document.createElement('div');
    div.className = 'cart-item';
    div.dataset.itemId = item.id;
    
    // 構建加料文字
    const addonsText = item.addons.length > 0 
        ? `加料：${item.addons.map(addon => addon.name).join('、')}` 
        : '無加料';
    
    div.innerHTML = `
        <div class="cart-item-header">
            <div class="cart-item-name">${item.productName}</div>
            <div class="cart-item-price">NT$ ${item.totalPrice * item.quantity}</div>
        </div>
        <div class="cart-item-details">
            甜度：${item.sweetness} | ${addonsText}
        </div>
        <div class="cart-item-controls">
            <div class="quantity-controls">
                <button class="quantity-btn" onclick="updateCartItemQuantity(${item.id}, -1)">-</button>
                <span class="quantity-display">${item.quantity}</span>
                <button class="quantity-btn" onclick="updateCartItemQuantity(${item.id}, 1)">+</button>
            </div>
            <button class="remove-btn" onclick="removeCartItem(${item.id})">移除</button>
        </div>
    `;
    
    return div;
}

// 更新購物車項目數量
function updateCartItemQuantity(itemId, change) {
    const item = cart.find(item => item.id === itemId);
    if (!item) return;
    
    item.quantity += change;
    
    // 如果數量為0或負數，移除項目
    if (item.quantity <= 0) {
        removeCartItem(itemId);
        return;
    }
    
    // 限制最大數量
    if (item.quantity > 99) {
        item.quantity = 99;
        showToast('單項商品最多99個', 'warning');
    }
    
    updateCartDisplay();
    saveCart();
    
    // 震動反饋
    if (navigator.vibrate) {
        navigator.vibrate(50);
    }
}

// 移除購物車項目
function removeCartItem(itemId) {
    const itemIndex = cart.findIndex(item => item.id === itemId);
    if (itemIndex === -1) return;
    
    const item = cart[itemIndex];
    cart.splice(itemIndex, 1);
    
    updateCartDisplay();
    saveCart();
    
    showToast(`已移除：${item.productName}`, 'info');
}

// 清空購物車
function clearCart() {
    if (cart.length === 0) {
        showToast('購物車已經是空的了', 'info');
        return;
    }
    
    if (confirm('確定要清空購物車嗎？')) {
        cart = [];
        updateCartDisplay();
        saveCart();
        showToast('購物車已清空', 'success');
    }
}

// 生成LINE訂單 - 第一步：顯示客戶資訊輸入表單
function generateOrder() {
    if (cart.length === 0) {
        showToast('購物車是空的，無法生成訂單', 'warning');
        return;
    }
    
    // 檢查是否選擇了運費方式
    const shippingInfo = getSelectedShipping();
    if (!shippingInfo) {
        showToast('請選擇配送方式', 'warning');
        return;
    }
    
    // 根據配送方式顯示相應的輸入欄位
    const addressGroup = document.getElementById('address-group');
    const storeGroup = document.getElementById('store-group');
    const customerAddress = document.getElementById('customer-address');
    const storeName = document.getElementById('store-name');
    
    // 重置所有欄位
    addressGroup.style.display = 'none';
    storeGroup.style.display = 'none';
    customerAddress.required = false;
    storeName.required = false;
    
    // 根據配送方式顯示對應欄位
    if (shippingInfo.type === 'delivery') {
        addressGroup.style.display = 'block';
        customerAddress.required = true;
    } else if (shippingInfo.type === '711') {
        storeGroup.style.display = 'block';
        storeName.required = true;
    }
    
    // 顯示客戶資訊輸入模態框
    document.getElementById('customer-info-modal').style.display = 'block';
}

// 生成LINE訂單 - 第二步：處理表單提交並生成最終訂單
function generateFinalOrder(customerInfo) {
    const shippingInfo = getSelectedShipping();
    
    let orderText = '🥛 姜心小灶訂單\n';
    orderText += '═════════════════\n';
    orderText += `👤 訂購者姓名：${customerInfo.name}\n`;
    orderText += `📞 訂購者電話：${customerInfo.phone}\n`;
    orderText += '═════════════════\n';
    orderText += '🛍️ 訂購品項：\n\n';
    
    let subtotalAmount = 0;
    
    cart.forEach((item, index) => {
        const itemTotal = item.totalPrice * item.quantity;
        subtotalAmount += itemTotal;
        
        orderText += `${index + 1}. ${item.productName}\n`;
        orderText += `   ├ 甜度：${item.sweetness}\n`;
        
        if (item.addons.length > 0) {
            orderText += `   ├ 加料：${item.addons.map(addon => addon.name).join('、')}\n`;
        } else {
            orderText += `   ├ 加料：無\n`;
        }
        
        orderText += `   └ 數量：${item.quantity} 杯\n\n`;
    });
    
    orderText += `💰 商品總計：NT$ ${subtotalAmount}\n`;
    orderText += `📊 商品總數：${cart.reduce((sum, item) => sum + item.quantity, 0)} 杯\n\n`;
    orderText += '═════════════════\n';
    orderText += `🚚 取貨方式：${shippingInfo.name}`;
    
    // 根據配送方式添加額外資訊
    if (shippingInfo.type === 'delivery' && customerInfo.address) {
        orderText += `\n📍 配送地址：${customerInfo.address}`;
    } else if (shippingInfo.type === '711' && customerInfo.storeName) {
        orderText += `（${customerInfo.storeName}）`;
    }
    
    orderText += `\n\n💰 訂單總計：NT$ ${subtotalAmount + shippingInfo.price}\n\n`;
    orderText += '📝 訂單備註：\n';
    orderText += '• 送出前請確認以上訂單內容，如有任何問題請聯繫我們。\n';
    orderText += '• 訂購完成後請先匯款，並在LINE@回覆匯款後五碼，以利我們對帳。\n\n';
    orderText += '🙏 再次感謝您的訂購，期待再次為您服務';
    
    // 自動複製到剪貼簿
    copyToClipboard(orderText);
    
    // 顯示訂單模態框
    document.getElementById('order-text').value = orderText;
    document.getElementById('order-modal').style.display = 'block';
    
    // 關閉客戶資訊模態框
    closeCustomerInfoModal();
}

// 複製到剪貼簿的通用函數
function copyToClipboard(text) {
    try {
        // 優先使用現代的 Clipboard API
        if (navigator.clipboard && window.isSecureContext) {
            navigator.clipboard.writeText(text).then(() => {
                showToast('✅ 訂單已自動複製到剪貼簿', 'success');
            }).catch(() => {
                fallbackCopyTextToClipboard(text);
            });
        } else {
            fallbackCopyTextToClipboard(text);
        }
    } catch (err) {
        fallbackCopyTextToClipboard(text);
    }
}

// 備用複製方法
function fallbackCopyTextToClipboard(text) {
    try {
        // 創建臨時文本區域
        const textArea = document.createElement('textarea');
        textArea.value = text;
        textArea.style.position = 'fixed';
        textArea.style.left = '-999999px';
        textArea.style.top = '-999999px';
        document.body.appendChild(textArea);
        textArea.focus();
        textArea.select();
        
        const successful = document.execCommand('copy');
        document.body.removeChild(textArea);
        
        if (successful) {
            showToast('✅ 訂單已自動複製到剪貼簿', 'success');
        } else {
            showToast('⚠️ 自動複製失敗，請手動複製', 'warning');
        }
    } catch (err) {
        showToast('⚠️ 自動複製失敗，請手動複製', 'warning');
    }
}

// 複製訂單文字
function copyOrder() {
    const orderText = document.getElementById('order-text');
    
    try {
        orderText.select();
        orderText.setSelectionRange(0, 99999); // 移動端支援
        
        const successful = document.execCommand('copy');
        
        if (successful) {
            showToast('訂單已複製到剪貼板', 'success');
            
            // 按鈕視覺反饋
            const copyBtn = document.getElementById('copy-btn');
            const originalText = copyBtn.textContent;
            copyBtn.textContent = '✅ 已複製';
            copyBtn.style.background = '#51cf66';
            
            setTimeout(() => {
                copyBtn.textContent = originalText;
                copyBtn.style.background = '';
            }, 2000);
        } else {
            throw new Error('複製失敗');
        }
    } catch (err) {
        // 備用方案：使用 Clipboard API
        if (navigator.clipboard) {
            navigator.clipboard.writeText(orderText.value).then(() => {
                showToast('訂單已複製到剪貼板', 'success');
            }).catch(() => {
                showToast('複製失敗，請手動複製', 'error');
            });
        } else {
            showToast('請手動選擇並複製訂單文字', 'info');
        }
    }
}

// 關閉模態框
function closeModal() {
    document.getElementById('order-modal').style.display = 'none';
}

// 關閉客戶資訊模態框
function closeCustomerInfoModal() {
    document.getElementById('customer-info-modal').style.display = 'none';
    // 清空表單
    document.getElementById('customer-info-form').reset();
}

// 處理客戶資訊表單提交
function handleCustomerInfoSubmit(event) {
    event.preventDefault();
    
    const customerName = document.getElementById('customer-name').value.trim();
    const customerPhone = document.getElementById('customer-phone').value.trim();
    const customerAddress = document.getElementById('customer-address').value.trim();
    const storeName = document.getElementById('store-name').value.trim();
    
    // 驗證必填欄位
    if (!customerName) {
        showToast('請輸入訂購者姓名', 'warning');
        return;
    }
    
    if (!customerPhone) {
        showToast('請輸入訂購者電話', 'warning');
        return;
    }
    
    const shippingInfo = getSelectedShipping();
    
    // 根據配送方式驗證額外欄位
    if (shippingInfo.type === 'delivery' && !customerAddress) {
        showToast('請輸入配送地址', 'warning');
        return;
    }
    
    if (shippingInfo.type === '711' && !storeName) {
        showToast('請輸入7-11店名', 'warning');
        return;
    }
    
    // 組織客戶資訊
    const customerInfo = {
        name: customerName,
        phone: customerPhone,
        address: customerAddress,
        storeName: storeName
    };
    
    // 生成最終訂單
    generateFinalOrder(customerInfo);
}

// Toast 通知系統
function showToast(message, type = 'info') {
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.textContent = message;
    
    const toastContainer = document.getElementById('toast-container') || createToastContainer();
    toastContainer.appendChild(toast);
    
    // 觸發動畫
    setTimeout(() => toast.classList.add('show'), 100);
    
    // 自動移除
    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => {
            if (toast.parentNode) toast.parentNode.removeChild(toast);
        }, 300);
    }, 3000);
}

function createToastContainer() {
    const container = document.createElement('div');
    container.id = 'toast-container';
    container.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        z-index: 10000;
        pointer-events: none;
    `;
    document.body.appendChild(container);
    return container;
}

// 保存購物車到本地存儲
function saveCart() {
    try {
        localStorage.setItem('whiteJellyCart', JSON.stringify({
            cart: cart,
            cartIdCounter: cartIdCounter
        }));
    } catch (error) {
        console.warn('無法保存購物車數據:', error);
    }
}

// 從本地存儲載入購物車
function loadCart() {
    try {
        const saved = localStorage.getItem('whiteJellyCart');
        if (saved) {
            const data = JSON.parse(saved);
            cart = data.cart || [];
            cartIdCounter = data.cartIdCounter || 0;
            
            if (cart.length > 0) {
                showToast('已還原上次的購物車內容', 'info');
            }
        }
    } catch (error) {
        console.warn('無法載入購物車數據:', error);
        cart = [];
        cartIdCounter = 0;
    }
}

// 鍵盤快捷鍵支援
document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape') {
        closeModal();
    } else if (e.ctrlKey && e.key === 'Enter') {
        if (cart.length > 0) generateOrder();
    } else if (e.ctrlKey && e.key === 'Delete') {
        clearCart();
    }
});

// 點擊模態框外部關閉
document.addEventListener('click', function(e) {
    const orderModal = document.getElementById('order-modal');
    const customerInfoModal = document.getElementById('customer-info-modal');
    
    if (e.target === orderModal) {
        closeModal();
    }
    
    if (e.target === customerInfoModal) {
        closeCustomerInfoModal();
    }
});

// 頁面載入完成
window.addEventListener('DOMContentLoaded', () => {
    // 添加載入動畫
    document.body.style.opacity = '0';
    document.body.style.transition = 'opacity 0.5s ease';
    
    // 載入購物車數據
    loadCart();
    updateCartDisplay();
    
    // 添加運費選擇事件監聽器
    const shippingOptions = document.querySelectorAll('input[name="shipping"]');
    shippingOptions.forEach(option => {
        option.addEventListener('change', updateCartDisplay);
    });
    
    // 添加客戶資訊表單事件監聽器
    const customerInfoForm = document.getElementById('customer-info-form');
    if (customerInfoForm) {
        customerInfoForm.addEventListener('submit', handleCustomerInfoSubmit);
    }
    
    // 顯示頁面
    setTimeout(() => {
        document.body.style.opacity = '1';
    }, 100);
    
    // 添加歡迎提示
    setTimeout(() => {
        showToast('歡迎使用白玉銀耳購物車！', 'success');
    }, 1000);
});

// 頁面卸載時保存數據
window.addEventListener('beforeunload', () => {
    saveCart();
});