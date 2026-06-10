/* ============================================
   情侣点菜助手 - 主逻辑
   ============================================ */

// 全局变量
let dishes = [];
let currentEditId = null;
let currentImageData = null; // 当前表单中的图片 base64 数据
let currentDayIndex = null;
let schedule = {};
let shoppingList = { vegetables: [], seasonings: [] };

// 初始化函数
document.addEventListener('DOMContentLoaded', function() {
    // 加载数据
    loadData();
    
    // 初始化UI
    initUI();
    
    // 绑定事件
    bindEvents();
    
    // 渲染初始数据
    renderDishes();
    renderWeekGrid();
    updateEmptyStates();
});

// 数据管理 ============================================

// 从localStorage加载数据
function loadData() {
    // 加载菜品数据
    const savedDishes = localStorage.getItem('coupleCookingDishes');
    if (savedDishes) {
        dishes = JSON.parse(savedDishes);
        // 兼容旧数据：确保每条记录都有 image 字段
        dishes.forEach(dish => {
            if (dish.image === undefined) {
                dish.image = null;
            }
        });
    } else {
        // 预置示例菜品
        dishes = getDefaultDishes();
        saveDishes();
    }
    
    // 加载排期数据
    const savedSchedule = localStorage.getItem('coupleCookingSchedule');
    if (savedSchedule) {
        schedule = JSON.parse(savedSchedule);
    }
    
    // 加载采购清单数据
    const savedShoppingList = localStorage.getItem('coupleCookingShoppingList');
    if (savedShoppingList) {
        shoppingList = JSON.parse(savedShoppingList);
    }
}

// 保存菜品数据
function saveDishes() {
    localStorage.setItem('coupleCookingDishes', JSON.stringify(dishes));
}

// 保存排期数据
function saveSchedule() {
    localStorage.setItem('coupleCookingSchedule', JSON.stringify(schedule));
}

// 保存采购清单数据
function saveShoppingList() {
    localStorage.setItem('coupleCookingShoppingList', JSON.stringify(shoppingList));
}

// 获取默认菜品（预置示例）
function getDefaultDishes() {
    return [
        {
            id: 1,
            name: "番茄炒蛋",
            category: "快手菜",
            vegetables: ["番茄", "鸡蛋"],
            seasonings: ["盐", "糖", "油"],
            pairing: "搭配米饭，简单又美味",
            difficulty: "简单",
            time: 15
        },
        {
            id: 2,
            name: "酸辣土豆丝",
            category: "快手菜",
            vegetables: ["土豆", "青椒", "红椒"],
            seasonings: ["醋", "辣椒", "盐", "蒜"],
            pairing: "酸辣开胃，适合下饭",
            difficulty: "简单",
            time: 20
        },
        {
            id: 3,
            name: "红烧肉",
            category: "大菜",
            vegetables: ["五花肉", "姜", "葱"],
            seasonings: ["老抽", "生抽", "料酒", "冰糖", "八角"],
            pairing: "搭配米饭或馒头，肉香四溢",
            difficulty: "中等",
            time: 60
        },
        {
            id: 4,
            name: "清炒时蔬",
            category: "减脂",
            vegetables: ["西兰花", "胡萝卜", "蘑菇"],
            seasonings: ["盐", "蒜", "橄榄油"],
            pairing: "清淡健康，适合减肥期间",
            difficulty: "简单",
            time: 15
        },
        {
            id: 5,
            name: "麻婆豆腐",
            category: "大菜",
            vegetables: ["豆腐", "肉末", "葱"],
            seasonings: ["豆瓣酱", "花椒", "辣椒粉", "酱油"],
            pairing: "麻辣鲜香，超级下饭",
            difficulty: "中等",
            time: 25
        },
        {
            id: 6,
            name: "可乐鸡翅",
            category: "大菜",
            vegetables: ["鸡翅", "姜"],
            seasonings: ["可乐", "生抽", "老抽", "料酒"],
            pairing: "甜咸适中，孩子最爱",
            difficulty: "简单",
            time: 30
        },
        {
            id: 7,
            name: "紫菜蛋花汤",
            category: "汤品",
            vegetables: ["紫菜", "鸡蛋", "葱花"],
            seasonings: ["盐", "香油", "鸡精"],
            pairing: "简单快手汤，餐后暖胃",
            difficulty: "简单",
            time: 10
        },
        {
            id: 8,
            name: "凉拌黄瓜",
            category: "凉菜",
            vegetables: ["黄瓜", "蒜"],
            seasonings: ["醋", "生抽", "香油", "糖"],
            pairing: "开胃小菜，清爽解腻",
            difficulty: "简单",
            time: 10
        },
        {
            id: 9,
            name: "糖醋排骨",
            category: "大菜",
            vegetables: ["排骨", "姜", "葱"],
            seasonings: ["醋", "糖", "生抽", "料酒"],
            pairing: "酸甜可口，宴客佳品",
            difficulty: "中等",
            time: 45
        },
        {
            id: 10,
            name: "蒜蓉西兰花",
            category: "减脂",
            vegetables: ["西兰花", "蒜"],
            seasonings: ["盐", "蚝油", "油"],
            pairing: "健康低脂，营养丰富",
            difficulty: "简单",
            time: 15
        }
    ];
}

// 获取下一个菜品ID
function getNextDishId() {
    return dishes.length > 0 ? Math.max(...dishes.map(d => d.id)) + 1 : 1;
}

// 根据ID获取菜品
function getDishById(id) {
    return dishes.find(dish => dish.id === id);
}

// 根据分类获取菜品
function getDishesByCategory(category) {
    if (!category) return dishes;
    return dishes.filter(dish => dish.category === category);
}

// 根据关键词搜索菜品
function searchDishes(keyword) {
    if (!keyword) return dishes;
    const lowerKeyword = keyword.toLowerCase();
    return dishes.filter(dish => 
        dish.name.toLowerCase().includes(lowerKeyword) ||
        dish.vegetables.some(v => v.toLowerCase().includes(lowerKeyword)) ||
        dish.seasonings.some(s => s.toLowerCase().includes(lowerKeyword))
    );
}

// 获取随机菜品（支持分类筛选）
function getRandomDish(categories = []) {
    let filteredDishes = dishes;
    if (categories.length > 0) {
        filteredDishes = dishes.filter(dish => categories.includes(dish.category));
    }
    if (filteredDishes.length === 0) return null;
    const randomIndex = Math.floor(Math.random() * filteredDishes.length);
    return filteredDishes[randomIndex];
}

// 生成采购清单
function generateShoppingList() {
    const vegetablesSet = new Set();
    const seasoningsSet = new Set();
    
    // 遍历排期中的菜品
    Object.values(schedule).forEach(dishId => {
        const dish = getDishById(dishId);
        if (dish) {
            dish.vegetables.forEach(v => vegetablesSet.add(v));
            dish.seasonings.forEach(s => seasoningsSet.add(s));
        }
    });
    
    // 转换为数组并添加来源信息
    shoppingList.vegetables = Array.from(vegetablesSet).map(v => ({
        name: v,
        checked: false,
        sources: getVegetableSources(v)
    }));
    
    shoppingList.seasonings = Array.from(seasoningsSet).map(s => ({
        name: s,
        checked: false,
        sources: getSeasoningSources(s)
    }));
    
    saveShoppingList();
}

// 获取蔬菜来源（哪些菜品需要）
function getVegetableSources(vegetable) {
    const sources = [];
    Object.entries(schedule).forEach(([day, dishId]) => {
        const dish = getDishById(dishId);
        if (dish && dish.vegetables.includes(vegetable)) {
            sources.push(dish.name);
        }
    });
    return [...new Set(sources)];
}

// 获取调料来源（哪些菜品需要）
function getSeasoningSources(seasoning) {
    const sources = [];
    Object.entries(schedule).forEach(([day, dishId]) => {
        const dish = getDishById(dishId);
        if (dish && dish.seasonings.includes(seasoning)) {
            sources.push(dish.name);
        }
    });
    return [...new Set(sources)];
}

// UI渲染 ============================================

// 初始化UI
function initUI() {
    // 设置当前日期
    const today = new Date();
    const dayOfWeek = today.getDay(); // 0=周日, 1=周一, ...
    const weekGrid = document.getElementById('week-grid');
    if (weekGrid) {
        const dayCards = weekGrid.querySelectorAll('.day-card');
        if (dayCards.length > 0) {
            dayCards.forEach(card => card.classList.remove('today'));
            if (dayCards[dayOfWeek === 0 ? 6 : dayOfWeek - 1]) {
                dayCards[dayOfWeek === 0 ? 6 : dayOfWeek - 1].classList.add('today');
            }
        }
    }
}

// 渲染菜品列表
function renderDishes() {
    const dishesList = document.getElementById('dishes-list');
    const searchInput = document.getElementById('search-input');
    const categoryFilter = document.getElementById('category-filter');
    
    if (!dishesList) return;
    
    // 获取筛选条件
    const searchKeyword = searchInput ? searchInput.value : '';
    const selectedCategory = categoryFilter ? categoryFilter.value : '';
    
    // 筛选菜品
    let filteredDishes = searchDishes(searchKeyword);
    if (selectedCategory) {
        filteredDishes = filteredDishes.filter(dish => dish.category === selectedCategory);
    }
    
    // 清空列表
    dishesList.innerHTML = '';
    
    // 渲染菜品卡片
    filteredDishes.forEach(dish => {
        const dishCard = createDishCard(dish);
        dishesList.appendChild(dishCard);
    });
    
    // 更新空状态
    updateEmptyState('empty-state', filteredDishes.length === 0);
}

// 创建菜品卡片
function createDishCard(dish) {
    const card = document.createElement('div');
    card.className = 'dish-card';
    card.dataset.id = dish.id;

    const categoryColors = {
        '快手菜': 'linear-gradient(135deg, #FFE0B2, #FFCC80)',
        '大菜': 'linear-gradient(135deg, #FFCCBC, #FFAB91)',
        '减脂': 'linear-gradient(135deg, #C8E6C9, #A5D6A7)',
        '汤品': 'linear-gradient(135deg, #BBDEFB, #90CAF9)',
        '凉菜': 'linear-gradient(135deg, #E1BEE7, #CE93D8)',
        '主食': 'linear-gradient(135deg, #FFF9C4, #FFF176)'
    };

    const iconMap = {
        '快手菜': 'fas fa-bolt',
        '大菜': 'fas fa-crown',
        '减脂': 'fas fa-apple-alt',
        '汤品': 'fas fa-mug-hot',
        '凉菜': 'fas fa-snowflake',
        '主食': 'fas fa-bread-slice'
    };

    card.innerHTML = `
        <div class="card-thumbnail">
            ${dish.image
                ? `<img src="${dish.image}" alt="${dish.name}">`
                : `<div class="card-placeholder" style="background: ${categoryColors[dish.category] || 'linear-gradient(135deg, #FFE0E8, #FFCCD5)'};">
                    <i class="${iconMap[dish.category] || 'fas fa-utensils'}"></i>
                   </div>`
            }
        </div>
        <div class="card-info">
            <div class="card-name">${dish.name}</div>
            <div class="card-category">${dish.category}</div>
            <div class="card-meta">
                <span><i class="fas fa-signal"></i> ${dish.difficulty}</span>
                <span><i class="fas fa-clock"></i> ${dish.time}分钟</span>
            </div>
        </div>
        <div class="card-actions">
            <button class="edit-dish-btn" data-id="${dish.id}">
                <i class="fas fa-edit"></i>
            </button>
            <button class="delete-dish-btn" data-id="${dish.id}">
                <i class="fas fa-trash-alt"></i>
            </button>
        </div>
    `;

    return card;
}

// 渲染周排期网格
function renderWeekGrid() {
    const weekGrid = document.getElementById('week-grid');
    if (!weekGrid) return;
    
    weekGrid.innerHTML = '';
    
    const days = ['周一', '周二', '周三', '周四', '周五', '周六', '周日'];
    const today = new Date();
    const currentDay = today.getDay(); // 0=周日, 1=周一, ...
    
    // 获取本周的日期
    for (let i = 0; i < 7; i++) {
        const dayDate = new Date(today);
        dayDate.setDate(today.getDate() - (currentDay === 0 ? 6 : currentDay - 1) + i);
        const dateStr = `${dayDate.getMonth() + 1}/${dayDate.getDate()}`;
        
        const dayCard = document.createElement('div');
        dayCard.className = 'day-card';
        if (i === (currentDay === 0 ? 6 : currentDay - 1)) {
            dayCard.classList.add('today');
        }
        
        const dishId = schedule[i];
        const dish = dishId ? getDishById(dishId) : null;
        
        dayCard.innerHTML = `
            <div class="day-label">${days[i]}</div>
            <div class="day-date">${dateStr}</div>
            <div class="day-dish ${dish ? 'filled' : ''}">
                ${dish ? dish.name : '点击添加菜品'}
            </div>
            ${dish ? '<button class="day-clear" data-day="' + i + '"><i class="fas fa-times"></i></button>' : ''}
        `;
        
        dayCard.dataset.day = i;
        weekGrid.appendChild(dayCard);
        
        // 添加点击事件
        dayCard.addEventListener('click', function(e) {
            if (!e.target.closest('.day-clear')) {
                currentDayIndex = i;
                showSelectDishModal();
            }
        });
    }
    
    // 绑定清除按钮事件
    weekGrid.querySelectorAll('.day-clear').forEach(btn => {
        btn.addEventListener('click', function(e) {
            e.stopPropagation();
            const day = parseInt(this.dataset.day);
            delete schedule[day];
            saveSchedule();
            renderWeekGrid();
        });
    });
}

// 渲染采购清单
function renderShoppingList() {
    const vegetablesList = document.getElementById('vegetables-list');
    const seasoningsList = document.getElementById('seasonings-list');
    const shoppingSections = document.querySelector('.shopping-sections');
    const shoppingEmpty = document.getElementById('shopping-empty');
    
    if (!vegetablesList || !seasoningsList) return;
    
    // 清空列表
    vegetablesList.innerHTML = '';
    seasoningsList.innerHTML = '';
    
    // 渲染蔬菜清单
    shoppingList.vegetables.forEach((item, index) => {
        const listItem = createShoppingListItem(item, 'vegetables', index);
        vegetablesList.appendChild(listItem);
    });
    
    // 渲染调料清单
    shoppingList.seasonings.forEach((item, index) => {
        const listItem = createShoppingListItem(item, 'seasonings', index);
        seasoningsList.appendChild(listItem);
    });
    
    // 显示/隐藏清单区域
    const hasItems = shoppingList.vegetables.length > 0 || shoppingList.seasonings.length > 0;
    if (shoppingSections) {
        shoppingSections.classList.toggle('visible', hasItems);
    }
    if (shoppingEmpty) {
        shoppingEmpty.classList.toggle('visible', !hasItems);
    }
}

// 创建采购清单项目
function createShoppingListItem(item, type, index) {
    const listItem = document.createElement('div');
    listItem.className = `shopping-item ${item.checked ? 'checked' : ''}`;
    listItem.dataset.type = type;
    listItem.dataset.index = index;
    
    const sourcesText = item.sources && item.sources.length > 0 
        ? `(${item.sources.join(', ')})`
        : '';
    
    listItem.innerHTML = `
        <div class="check-circle">
            <i class="fas fa-check"></i>
        </div>
        <div class="item-name">${item.name}</div>
        <div class="item-sources">${sourcesText}</div>
    `;
    
    return listItem;
}

// 渲染菜品选择列表（用于排期）
function renderSelectDishList() {
    const dishesSelectList = document.getElementById('dishes-select-list');
    if (!dishesSelectList) return;
    
    dishesSelectList.innerHTML = '';
    
    dishes.forEach(dish => {
        const item = document.createElement('div');
        item.className = 'select-dish-item';
        item.dataset.id = dish.id;
        
        item.innerHTML = `
            <div class="select-dish-name">${dish.name}</div>
            <div class="select-dish-category">${dish.category}</div>
        `;
        
        dishesSelectList.appendChild(item);
    });
}

// 显示菜品详情
function showDishDetail(dishId) {
    const dish = getDishById(dishId);
    if (!dish) return;
    
    const detailContent = document.getElementById('detail-content');
    if (!detailContent) return;
    
    const categoryColors = {
        '快手菜': 'linear-gradient(135deg, #FFE0B2, #FFCC80)',
        '大菜': 'linear-gradient(135deg, #FFCCBC, #FFAB91)',
        '减脂': 'linear-gradient(135deg, #C8E6C9, #A5D6A7)',
        '汤品': 'linear-gradient(135deg, #BBDEFB, #90CAF9)',
        '凉菜': 'linear-gradient(135deg, #E1BEE7, #CE93D8)',
        '主食': 'linear-gradient(135deg, #FFF9C4, #FFF176)'
    };
    
    const iconMap = {
        '快手菜': 'fas fa-bolt',
        '大菜': 'fas fa-crown',
        '减脂': 'fas fa-apple-alt',
        '汤品': 'fas fa-mug-hot',
        '凉菜': 'fas fa-snowflake',
        '主食': 'fas fa-bread-slice'
    };
    
    detailContent.innerHTML = `
        <div class="detail-image">
            ${dish.image
                ? `<img src="${dish.image}" alt="${dish.name}">`
                : `<div class="detail-placeholder" style="background: ${categoryColors[dish.category] || 'linear-gradient(135deg, #FFE0E8, #FFCCD5)'};">
                    <i class="${iconMap[dish.category] || 'fas fa-utensils'}"></i>
                    <span>${dish.name}</span>
                   </div>`
            }
        </div>

        <div class="detail-header">
            <div class="detail-name">${dish.name}</div>
            <div class="detail-category">${dish.category}</div>
        </div>
        
        <div class="detail-section">
            <h4><i class="fas fa-carrot"></i> 所需蔬菜</h4>
            <div class="detail-tags">
                ${dish.vegetables.map(v => `<span class="detail-tag">${v}</span>`).join('')}
            </div>
        </div>
        
        <div class="detail-section">
            <h4><i class="fas fa-mortar-pestle"></i> 所需调料</h4>
            <div class="detail-tags">
                ${dish.seasonings.map(s => `<span class="detail-tag">${s}</span>`).join('')}
            </div>
        </div>
        
        <div class="detail-section">
            <h4><i class="fas fa-handshake"></i> 搭配建议</h4>
            <div class="detail-pairing">${dish.pairing}</div>
        </div>
        
        <div class="detail-footer">
            <div class="detail-stat">
                <i class="fas fa-signal"></i>
                <span>${dish.difficulty}</span>
            </div>
            <div class="detail-stat">
                <i class="fas fa-clock"></i>
                <span>${dish.time}分钟</span>
            </div>
        </div>
    `;
    
    showModal('detail-modal');
}

// 显示添加/编辑菜品表单
function showDishForm(dishId = null) {
    const formTitle = document.getElementById('form-title');
    const dishNameInput = document.getElementById('dish-name');
    const dishCategorySelect = document.getElementById('dish-category');
    const vegetablesTags = document.getElementById('vegetables-tags');
    const vegetableInput = document.getElementById('vegetable-input');
    const seasoningsTags = document.getElementById('seasonings-tags');
    const seasoningInput = document.getElementById('seasoning-input');
    const dishPairingTextarea = document.getElementById('dish-pairing');
    const dishDifficultySelect = document.getElementById('dish-difficulty');
    const dishTimeInput = document.getElementById('dish-time');
    
    if (!formTitle) return;
    
    // 重置表单
    resetDishForm();
    
    if (dishId) {
        // 编辑模式
        currentEditId = dishId;
        const dish = getDishById(dishId);
        if (!dish) return;
        
        formTitle.textContent = '编辑菜品';
        dishNameInput.value = dish.name;
        dishCategorySelect.value = dish.category;
        dishPairingTextarea.value = dish.pairing;
        dishDifficultySelect.value = dish.difficulty;
        dishTimeInput.value = dish.time;
        
        // 恢复图片
        currentImageData = dish.image || null;
        updateImagePreview();
        
        // 添加蔬菜标签
        dish.vegetables.forEach(veg => {
            addTag(veg, 'vegetables-tags');
        });
        
        // 添加调料标签
        dish.seasonings.forEach(sea => {
            addTag(sea, 'seasonings-tags');
        });
    } else {
        // 添加模式
        currentEditId = null;
        currentImageData = null;
        updateImagePreview();
        formTitle.textContent = '添加新菜品';
    }
    
    showModal('dish-form-modal');
}

// 重置菜品表单
function resetDishForm() {
    const dishForm = document.getElementById('dish-form');
    if (dishForm) {
        dishForm.reset();
    }
    
    const vegetablesTags = document.getElementById('vegetables-tags');
    const seasoningsTags = document.getElementById('seasonings-tags');
    
    if (vegetablesTags) vegetablesTags.innerHTML = '';
    if (seasoningsTags) seasoningsTags.innerHTML = '';
    
    // 重置图片
    currentImageData = null;
    const fileInput = document.getElementById('dish-image-input');
    if (fileInput) fileInput.value = '';
    updateImagePreview();
}

// 添加标签到标签容器
function addTag(text, containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;
    
    const tag = document.createElement('span');
    tag.className = 'tag';
    tag.innerHTML = `
        ${text}
        <span class="remove-tag">
            <i class="fas fa-times"></i>
        </span>
    `;
    
    container.appendChild(tag);
    
    // 绑定移除事件
    const removeBtn = tag.querySelector('.remove-tag');
    removeBtn.addEventListener('click', function() {
        tag.remove();
    });
}

// 获取标签容器中的标签文本
function getTagsFromContainer(containerId) {
    const container = document.getElementById(containerId);
    if (!container) return [];
    
    const tags = container.querySelectorAll('.tag');
    return Array.from(tags).map(tag => {
        const text = tag.textContent.trim();
        return text.replace('×', '').trim(); // 移除关闭按钮的文本
    });
}

// 显示选择菜品模态框（用于排期）
function showSelectDishModal() {
    renderSelectDishList();
    showModal('select-dish-modal');
}

// 显示模态框
function showModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.classList.add('active');
        document.body.style.overflow = 'hidden';
    }
}

// 隐藏模态框
function hideModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.classList.remove('active');
        document.body.style.overflow = '';
    }
}

// 更新图片预览
function updateImagePreview() {
    const placeholder = document.getElementById('image-upload-placeholder');
    const preview = document.getElementById('image-preview');
    const previewImg = document.getElementById('image-preview-img');
    
    if (!placeholder || !preview || !previewImg) return;
    
    if (currentImageData) {
        placeholder.style.display = 'none';
        preview.style.display = 'block';
        previewImg.src = currentImageData;
    } else {
        placeholder.style.display = 'flex';
        preview.style.display = 'none';
        previewImg.src = '';
    }
}

// 处理图片文件
function handleImageFile(file) {
    if (!file) return;
    
    // 验证文件类型
    if (!file.type.startsWith('image/')) {
        alert('请选择图片文件');
        return;
    }
    
    // 验证文件大小（最大5MB）
    if (file.size > 5 * 1024 * 1024) {
        alert('图片大小不能超过5MB');
        return;
    }
    
    const reader = new FileReader();
    reader.onload = function(e) {
        currentImageData = e.target.result;
        updateImagePreview();
    };
    reader.readAsDataURL(file);
}

// 更新空状态显示
function updateEmptyState(elementId, isEmpty) {
    const element = document.getElementById(elementId);
    if (element) {
        element.classList.toggle('visible', isEmpty);
    }
}

// 更新所有空状态
function updateEmptyStates() {
    // 菜单库空状态
    updateEmptyState('empty-state', dishes.length === 0);
    
    // 采购清单空状态
    const hasShoppingItems = shoppingList.vegetables.length > 0 || shoppingList.seasonings.length > 0;
    updateEmptyState('shopping-empty', !hasShoppingItems);
}

// 事件绑定 ============================================

// 绑定所有事件
function bindEvents() {
    // 底部导航切换
    document.querySelectorAll('.nav-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            const pageId = this.dataset.page;
            switchPage(pageId);
        });
    });
    
    // 添加菜品按钮
    const addDishBtn = document.getElementById('add-dish-btn');
    if (addDishBtn) {
        addDishBtn.addEventListener('click', function() {
            showDishForm();
        });
    }
    
    // 搜索输入
    const searchInput = document.getElementById('search-input');
    if (searchInput) {
        searchInput.addEventListener('input', debounce(renderDishes, 300));
    }
    
    // 分类筛选
    const categoryFilter = document.getElementById('category-filter');
    if (categoryFilter) {
        categoryFilter.addEventListener('change', renderDishes);
    }
    
    // 菜品卡片点击（查看详情）
    document.addEventListener('click', function(e) {
        // 菜品卡片点击
        const dishCard = e.target.closest('.dish-card');
        if (dishCard && !e.target.closest('.card-actions')) {
            const dishId = parseInt(dishCard.dataset.id);
            showDishDetail(dishId);
        }
        
        // 编辑菜品按钮
        const editBtn = e.target.closest('.edit-dish-btn');
        if (editBtn) {
            e.stopPropagation();
            const dishId = parseInt(editBtn.dataset.id);
            showDishForm(dishId);
        }
        
        // 删除菜品按钮
        const deleteBtn = e.target.closest('.delete-dish-btn');
        if (deleteBtn) {
            e.stopPropagation();
            const dishId = parseInt(deleteBtn.dataset.id);
            deleteDish(dishId);
        }
    });
    
    // 菜品表单提交
    const dishForm = document.getElementById('dish-form');
    if (dishForm) {
        dishForm.addEventListener('submit', function(e) {
            e.preventDefault();
            saveDish();
        });
    }
    
    // 菜品表单取消
    const cancelDishFormBtn = document.getElementById('cancel-dish-form');
    if (cancelDishFormBtn) {
        cancelDishFormBtn.addEventListener('click', function() {
            hideModal('dish-form-modal');
        });
    }
    
    // 图片上传：点击上传区域触发文件选择
    const imageUploadArea = document.getElementById('image-upload-area');
    const imageInput = document.getElementById('dish-image-input');
    if (imageUploadArea && imageInput) {
        imageUploadArea.addEventListener('click', function(e) {
            // 如果点击的是按钮，不触发文件选择
            if (e.target.closest('.image-replace-btn') || e.target.closest('.image-remove-btn')) {
                return;
            }
            imageInput.click();
        });
        
        // 文件选择change事件
        imageInput.addEventListener('change', function(e) {
            if (e.target.files && e.target.files[0]) {
                handleImageFile(e.target.files[0]);
            }
        });
        
        // 拖拽上传
        imageUploadArea.addEventListener('dragover', function(e) {
            e.preventDefault();
            this.classList.add('drag-over');
        });
        imageUploadArea.addEventListener('dragleave', function() {
            this.classList.remove('drag-over');
        });
        imageUploadArea.addEventListener('drop', function(e) {
            e.preventDefault();
            this.classList.remove('drag-over');
            if (e.dataTransfer.files && e.dataTransfer.files[0]) {
                handleImageFile(e.dataTransfer.files[0]);
            }
        });
    }
    
    // 更换图片按钮
    const imageReplaceBtn = document.getElementById('image-replace-btn');
    if (imageReplaceBtn && imageInput) {
        imageReplaceBtn.addEventListener('click', function(e) {
            e.stopPropagation();
            imageInput.click();
        });
    }
    
    // 删除图片按钮
    const imageRemoveBtn = document.getElementById('image-remove-btn');
    if (imageRemoveBtn) {
        imageRemoveBtn.addEventListener('click', function(e) {
            e.stopPropagation();
            currentImageData = null;
            if (imageInput) imageInput.value = '';
            updateImagePreview();
        });
    }

    // 蔬菜标签输入
    const vegetableInput = document.getElementById('vegetable-input');
    if (vegetableInput) {
        vegetableInput.addEventListener('keydown', function(e) {
            if (e.key === 'Enter') {
                e.preventDefault();
                const value = this.value.trim();
                if (value) {
                    addTag(value, 'vegetables-tags');
                    this.value = '';
                }
            }
        });
    }
    
    // 调料标签输入
    const seasoningInput = document.getElementById('seasoning-input');
    if (seasoningInput) {
        seasoningInput.addEventListener('keydown', function(e) {
            if (e.key === 'Enter') {
                e.preventDefault();
                const value = this.value.trim();
                if (value) {
                    addTag(value, 'seasonings-tags');
                    this.value = '';
                }
            }
        });
    }
    
    // 详情模态框关闭
    const closeDetailModalBtn = document.getElementById('close-detail-modal');
    if (closeDetailModalBtn) {
        closeDetailModalBtn.addEventListener('click', function() {
            hideModal('detail-modal');
        });
    }
    
    // 菜品表单模态框关闭
    const closeDishFormModalBtn = document.getElementById('close-dish-form-modal');
    if (closeDishFormModalBtn) {
        closeDishFormModalBtn.addEventListener('click', function() {
            hideModal('dish-form-modal');
        });
    }
    
    // 选择菜品模态框关闭
    const closeSelectDishModalBtn = document.getElementById('close-select-dish-modal');
    if (closeSelectDishModalBtn) {
        closeSelectDishModalBtn.addEventListener('click', function() {
            hideModal('select-dish-modal');
        });
    }
    
    // 选择菜品列表点击
    document.addEventListener('click', function(e) {
        const selectItem = e.target.closest('.select-dish-item');
        if (selectItem) {
            const dishId = parseInt(selectItem.dataset.id);
            if (currentDayIndex !== null) {
                schedule[currentDayIndex] = dishId;
                saveSchedule();
                renderWeekGrid();
                hideModal('select-dish-modal');
                currentDayIndex = null;
            }
        }
    });
    
    // 清空排期按钮
    const clearScheduleBtn = document.getElementById('clear-schedule-btn');
    if (clearScheduleBtn) {
        clearScheduleBtn.addEventListener('click', function() {
            if (confirm('确定要清空本周的排期吗？')) {
                schedule = {};
                saveSchedule();
                renderWeekGrid();
            }
        });
    }
    
    // 生成采购清单按钮
    const generateListBtn = document.getElementById('generate-list-btn');
    if (generateListBtn) {
        generateListBtn.addEventListener('click', function() {
            generateShoppingList();
            renderShoppingList();
        });
    }
    
    // 清空采购清单按钮
    const clearListBtn = document.getElementById('clear-list-btn');
    if (clearListBtn) {
        clearListBtn.addEventListener('click', function() {
            if (confirm('确定要清空采购清单吗？')) {
                shoppingList = { vegetables: [], seasonings: [] };
                saveShoppingList();
                renderShoppingList();
            }
        });
    }
    
    // 采购清单项目点击
    document.addEventListener('click', function(e) {
        const shoppingItem = e.target.closest('.shopping-item');
        if (shoppingItem) {
            const type = shoppingItem.dataset.type;
            const index = parseInt(shoppingItem.dataset.index);
            
            if (type && index !== undefined) {
                shoppingList[type][index].checked = !shoppingList[type][index].checked;
                saveShoppingList();
                renderShoppingList();
            }
        }
    });
    
    // 随机抽取按钮
    const spinBtn = document.getElementById('spin-btn');
    if (spinBtn) {
        spinBtn.addEventListener('click', startRandomPick);
    }
    
    // 模态框外部点击关闭
    document.querySelectorAll('.modal-overlay').forEach(modal => {
        modal.addEventListener('click', function(e) {
            if (e.target === this) {
                hideModal(this.id);
            }
        });
    });
}

// 页面切换
function switchPage(pageId) {
    // 更新导航按钮状态
    document.querySelectorAll('.nav-btn').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.page === pageId);
    });
    
    // 切换页面显示
    document.querySelectorAll('.page').forEach(page => {
        page.classList.toggle('active', page.id === pageId);
    });
    
    // 如果是采购清单页面，渲染清单
    if (pageId === 'shopping-list') {
        renderShoppingList();
    }
}

// 保存菜品
function saveDish() {
    const dishName = document.getElementById('dish-name').value.trim();
    const dishCategory = document.getElementById('dish-category').value;
    const vegetables = getTagsFromContainer('vegetables-tags');
    const seasonings = getTagsFromContainer('seasonings-tags');
    const dishPairing = document.getElementById('dish-pairing').value.trim();
    const dishDifficulty = document.getElementById('dish-difficulty').value;
    const dishTime = parseInt(document.getElementById('dish-time').value);
    
    // 验证
    if (!dishName) {
        alert('请输入菜名');
        return;
    }
    if (vegetables.length === 0) {
        alert('请至少添加一种蔬菜');
        return;
    }
    if (seasonings.length === 0) {
        alert('请至少添加一种调料');
        return;
    }
    if (!dishTime || dishTime < 5 || dishTime > 180) {
        alert('请填写有效的耗时（5-180分钟）');
        return;
    }
    
    const dishData = {
        id: currentEditId || getNextDishId(),
        name: dishName,
        category: dishCategory,
        vegetables: vegetables,
        seasonings: seasonings,
        pairing: dishPairing || '无特殊搭配建议',
        difficulty: dishDifficulty,
        time: dishTime,
        image: currentImageData || null
    };
    
    if (currentEditId) {
        // 更新现有菜品
        const index = dishes.findIndex(d => d.id === currentEditId);
        if (index !== -1) {
            dishes[index] = dishData;
        }
    } else {
        // 添加新菜品
        dishes.push(dishData);
    }
    
    saveDishes();
    renderDishes();
    hideModal('dish-form-modal');
    updateEmptyStates();
    
    // 重置表单
    resetDishForm();
    currentEditId = null;
}

// 删除菜品
function deleteDish(dishId) {
    if (!confirm('确定要删除这个菜品吗？')) return;
    
    const index = dishes.findIndex(d => d.id === dishId);
    if (index !== -1) {
        dishes.splice(index, 1);
        saveDishes();
        renderDishes();
        updateEmptyStates();
    }
}

// 随机抽取功能
function startRandomPick() {
    const spinBtn = document.getElementById('spin-btn');
    const wheelInner = document.querySelector('.wheel-inner');
    const resultContainer = document.getElementById('result-container');
    
    if (!spinBtn || !wheelInner || !resultContainer) return;
    
    // 禁用按钮
    spinBtn.disabled = true;
    spinBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> 抽取中...';
    
    // 获取选中的分类
    const selectedCategories = [];
    document.querySelectorAll('#random-categories input[type="checkbox"]:checked').forEach(cb => {
        selectedCategories.push(cb.value);
    });
    
    // 开始转盘动画
    wheelInner.classList.add('spinning');
    
    // 3秒后显示结果
    setTimeout(() => {
        // 停止转盘
        wheelInner.classList.remove('spinning');
        
        // 获取随机菜品
        const randomDish = getRandomDish(selectedCategories);
        
        if (randomDish) {
            // 显示结果
            resultContainer.innerHTML = `
                <div class="result-card">
                    <h3><i class="fas fa-trophy"></i> 今日推荐</h3>
                    <div class="result-content">
                        <div class="result-dish">
                            <div class="result-icon">
                                <i class="fas fa-utensils"></i>
                            </div>
                            <div class="result-name">${randomDish.name}</div>
                            <div class="result-category">${randomDish.category}</div>
                            <div class="result-details">
                                <span><i class="fas fa-signal"></i> ${randomDish.difficulty}</span>
                                <span><i class="fas fa-clock"></i> ${randomDish.time}分钟</span>
                            </div>
                            <p>${randomDish.pairing}</p>
                        </div>
                    </div>
                </div>
            `;
            
            // 创建彩色纸屑效果
            createConfetti();
        } else {
            resultContainer.innerHTML = `
                <div class="result-card">
                    <h3><i class="fas fa-exclamation-circle"></i> 没有找到菜品</h3>
                    <div class="result-content">
                        <p>请确保在菜单库中有菜品，并且选择了至少一个分类。</p>
                    </div>
                </div>
            `;
        }
        
        // 恢复按钮
        spinBtn.disabled = false;
        spinBtn.innerHTML = '<i class="fas fa-play"></i> 开始抽取';
    }, 3000);
}

// 创建彩色纸屑效果
function createConfetti() {
    const colors = ['#FF6B8A', '#FF9A76', '#FFD93D', '#6BCB77', '#4D96FF', '#C9B1FF'];
    const confettiContainer = document.createElement('div');
    confettiContainer.className = 'confetti-container';
    
    for (let i = 0; i < 50; i++) {
        const confetti = document.createElement('div');
        confetti.className = 'confetti-piece';
        confetti.style.left = `${Math.random() * 100}%`;
        confetti.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
        confetti.style.animationDelay = `${Math.random() * 0.5}s`;
        confettiContainer.appendChild(confetti);
    }
    
    document.body.appendChild(confettiContainer);
    
    // 3秒后移除纸屑
    setTimeout(() => {
        confettiContainer.remove();
    }, 3000);
}

// 防抖函数
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// 导出全局函数（用于调试）
window.app = {
    dishes,
    schedule,
    shoppingList,
    renderDishes,
    renderWeekGrid,
    renderShoppingList,
    generateShoppingList
};