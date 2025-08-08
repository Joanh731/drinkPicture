// 全局变量
let currentView = 'grid';
let currentCategory = 'all';
let images = [];

// 初始化
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
});

function initializeApp() {
    setupEventListeners();
    loadImages();
}

// 设置事件监听器
function setupEventListeners() {
    // 搜索功能
    const searchInput = document.getElementById('search-input');
    searchInput.addEventListener('input', debounce(handleSearch, 300));

    // 分类筛选
    const categoryBtns = document.querySelectorAll('.category-btn');
    categoryBtns.forEach(btn => {
        btn.addEventListener('click', handleCategoryFilter);
    });

    // 上传区域拖拽功能
    const uploadArea = document.getElementById('upload-area');
    const fileInput = document.getElementById('file-input');

    uploadArea.addEventListener('click', () => fileInput.click());
    uploadArea.addEventListener('dragover', handleDragOver);
    uploadArea.addEventListener('dragleave', handleDragLeave);
    uploadArea.addEventListener('drop', handleDrop);

    fileInput.addEventListener('change', handleFileSelect);

    // 模态框点击外部关闭
    const modals = document.querySelectorAll('.modal');
    modals.forEach(modal => {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.classList.remove('show');
            }
        });
    });

    // 图片点击预览
    setupImagePreview();

    // 键盘快捷键
    document.addEventListener('keydown', handleKeyboard);
}

// 加载图片（从localStorage或示例数据）
function loadImages() {
    const savedImages = localStorage.getItem('gallery-images');
    if (savedImages) {
        images = JSON.parse(savedImages);
    } else {
        // 初始示例数据
        images = [
            {
                id: 1,
                src: 'https://via.placeholder.com/300x200?text=示例图片1',
                title: '示例图片1',
                category: 'nature',
                date: '2025-08-08',
                alt: '示例图片1'
            },
            {
                id: 2,
                src: 'https://via.placeholder.com/300x200?text=示例图片2',
                title: '示例图片2',
                category: 'city',
                date: '2025-08-08',
                alt: '示例图片2'
            }
        ];
    }
    renderImages();
}

// 渲染图片
function renderImages(imagesToRender = images) {
    const gallery = document.getElementById('gallery');
    
    if (imagesToRender.length === 0) {
        gallery.innerHTML = `
            <div class="no-images">
                <i class="fas fa-images"></i>
                <h3>暂无图片</h3>
                <p>点击上传按钮添加您的第一张图片</p>
            </div>
        `;
        return;
    }

    gallery.innerHTML = imagesToRender.map(image => `
        <div class="image-item" data-category="${image.category}" data-id="${image.id}">
            <img src="${image.src}" alt="${image.alt}" loading="lazy">
            <div class="image-overlay">
                <div class="image-info">
                    <h3>${image.title}</h3>
                    <p>上传时间: ${image.date}</p>
                </div>
                <div class="image-actions">
                    <button onclick="downloadImage(${image.id})" title="下载">
                        <i class="fas fa-download"></i>
                    </button>
                    <button onclick="shareImage(${image.id})" title="分享">
                        <i class="fas fa-share"></i>
                    </button>
                    <button onclick="deleteImage(${image.id})" title="删除" class="delete-btn">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
        </div>
    `).join('');

    setupImagePreview();
}

// 设置图片预览功能
function setupImagePreview() {
    const imageItems = document.querySelectorAll('.image-item img');
    imageItems.forEach(img => {
        img.addEventListener('click', (e) => {
            e.stopPropagation();
            showImagePreview(e.target);
        });
    });
}

// 显示图片预览
function showImagePreview(imgElement) {
    const modal = document.getElementById('preview-modal');
    const previewImg = document.getElementById('preview-image');
    const previewTitle = document.getElementById('preview-title');
    const previewDate = document.getElementById('preview-date');
    
    const imageItem = imgElement.closest('.image-item');
    const imageId = parseInt(imageItem.dataset.id);
    const image = images.find(img => img.id === imageId);
    
    if (image) {
        previewImg.src = image.src;
        previewImg.alt = image.alt;
        previewTitle.textContent = image.title;
        previewDate.textContent = `上传时间: ${image.date}`;
        
        modal.classList.add('show');
    }
}

// 搜索功能
function handleSearch(e) {
    const query = e.target.value.toLowerCase();
    const filteredImages = images.filter(image => {
        const matchesSearch = image.title.toLowerCase().includes(query) || 
                            image.category.toLowerCase().includes(query);
        const matchesCategory = currentCategory === 'all' || image.category === currentCategory;
        return matchesSearch && matchesCategory;
    });
    renderImages(filteredImages);
}

// 分类筛选
function handleCategoryFilter(e) {
    // 移除所有激活状态
    document.querySelectorAll('.category-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    
    // 激活当前按钮
    e.target.classList.add('active');
    currentCategory = e.target.dataset.category;
    
    // 筛选图片
    const filteredImages = currentCategory === 'all' 
        ? images 
        : images.filter(image => image.category === currentCategory);
    
    renderImages(filteredImages);
}

// 切换视图模式
function toggleView() {
    const gallery = document.getElementById('gallery');
    const viewIcon = document.getElementById('view-icon');
    const viewText = document.getElementById('view-text');
    
    if (currentView === 'grid') {
        gallery.classList.add('list-view');
        viewIcon.className = 'fas fa-th-large';
        viewText.textContent = '列表视图';
        currentView = 'list';
    } else {
        gallery.classList.remove('list-view');
        viewIcon.className = 'fas fa-th';
        viewText.textContent = '网格视图';
        currentView = 'grid';
    }
}

// 显示上传模态框
function showUploadModal() {
    const modal = document.getElementById('upload-modal');
    modal.classList.add('show');
    
    // 重置表单
    document.getElementById('image-title').value = '';
    document.getElementById('image-category').value = 'other';
    document.getElementById('file-input').value = '';
}

// 隐藏上传模态框
function hideUploadModal() {
    const modal = document.getElementById('upload-modal');
    modal.classList.remove('show');
}

// 隐藏预览模态框
function hidePreviewModal() {
    const modal = document.getElementById('preview-modal');
    modal.classList.remove('show');
}

// 拖拽处理
function handleDragOver(e) {
    e.preventDefault();
    e.currentTarget.classList.add('dragover');
}

function handleDragLeave(e) {
    e.preventDefault();
    e.currentTarget.classList.remove('dragover');
}

function handleDrop(e) {
    e.preventDefault();
    e.currentTarget.classList.remove('dragover');
    
    const files = Array.from(e.dataTransfer.files);
    const imageFiles = files.filter(file => file.type.startsWith('image/'));
    
    if (imageFiles.length > 0) {
        processFiles(imageFiles);
    }
}

// 文件选择处理
function handleFileSelect(e) {
    const files = Array.from(e.target.files);
    processFiles(files);
}

// 处理选中的文件
function processFiles(files) {
    files.forEach(file => {
        if (file.type.startsWith('image/')) {
            const reader = new FileReader();
            reader.onload = function(e) {
                previewSelectedImage(e.target.result, file.name);
            };
            reader.readAsDataURL(file);
        }
    });
}

// 预览选中的图片
function previewSelectedImage(src, filename) {
    const uploadArea = document.getElementById('upload-area');
    uploadArea.innerHTML = `
        <div class="preview-selected">
            <img src="${src}" alt="${filename}" style="max-width: 100%; max-height: 200px; object-fit: contain;">
            <p>${filename}</p>
            <button type="button" onclick="resetUploadArea()" class="btn btn-secondary">
                <i class="fas fa-times"></i> 重新选择
            </button>
        </div>
    `;
    
    // 自动填充标题
    const titleInput = document.getElementById('image-title');
    if (!titleInput.value) {
        titleInput.value = filename.replace(/\.[^/.]+$/, ''); // 移除扩展名
    }
}

// 重置上传区域
function resetUploadArea() {
    const uploadArea = document.getElementById('upload-area');
    uploadArea.innerHTML = `
        <i class="fas fa-cloud-upload-alt"></i>
        <p>拖拽图片到这里或点击选择文件</p>
        <input type="file" id="file-input" accept="image/*" multiple>
    `;
    
    // 重新绑定事件
    const fileInput = document.getElementById('file-input');
    fileInput.addEventListener('change', handleFileSelect);
    uploadArea.addEventListener('click', () => fileInput.click());
}

// 上传图片
function uploadImages() {
    const fileInput = document.getElementById('file-input');
    const title = document.getElementById('image-title').value.trim();
    const category = document.getElementById('image-category').value;
    
    if (fileInput.files.length === 0) {
        showNotification('请选择要上传的图片', 'error');
        return;
    }
    
    if (!title) {
        showNotification('请输入图片标题', 'error');
        return;
    }
    
    // 显示上传按钮的加载状态
    const uploadBtn = document.querySelector('.btn-primary');
    const originalText = uploadBtn.innerHTML;
    uploadBtn.innerHTML = '<span class="loading"></span> 上传中...';
    uploadBtn.disabled = true;
    
    // 模拟上传过程（在实际应用中，这里应该是发送到服务器的代码）
    setTimeout(() => {
        Array.from(fileInput.files).forEach((file, index) => {
            const reader = new FileReader();
            reader.onload = function(e) {
                const newImage = {
                    id: Date.now() + index,
                    src: e.target.result,
                    title: title + (index > 0 ? ` (${index + 1})` : ''),
                    category: category,
                    date: new Date().toISOString().split('T')[0],
                    alt: title
                };
                
                images.unshift(newImage);
                saveImages();
                renderImages();
            };
            reader.readAsDataURL(file);
        });
        
        // 重置按钮状态
        uploadBtn.innerHTML = originalText;
        uploadBtn.disabled = false;
        
        hideUploadModal();
        showNotification('图片上传成功！', 'success');
    }, 1500);
}

// 下载图片
function downloadImage(imageId) {
    const image = images.find(img => img.id === imageId);
    if (image) {
        const link = document.createElement('a');
        link.href = image.src;
        link.download = `${image.title}.jpg`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        showNotification('图片下载中...', 'success');
    }
}

// 分享图片
function shareImage(imageId) {
    const image = images.find(img => img.id === imageId);
    if (image) {
        if (navigator.share) {
            navigator.share({
                title: image.title,
                text: `查看这张图片: ${image.title}`,
                url: image.src
            }).catch(console.error);
        } else {
            // 复制链接到剪贴板
            navigator.clipboard.writeText(image.src).then(() => {
                showNotification('图片链接已复制到剪贴板', 'success');
            }).catch(() => {
                showNotification('分享失败，请手动复制链接', 'error');
            });
        }
    }
}

// 删除图片
function deleteImage(imageId) {
    if (confirm('确定要删除这张图片吗？此操作不可撤销。')) {
        images = images.filter(img => img.id !== imageId);
        saveImages();
        renderImages();
        showNotification('图片已删除', 'success');
    }
}

// 加载更多图片（示例功能）
function loadMoreImages() {
    const btn = document.querySelector('.load-more-btn');
    const originalText = btn.innerHTML;
    
    btn.innerHTML = '<span class="loading"></span> 加载中...';
    btn.disabled = true;
    
    // 模拟加载更多图片
    setTimeout(() => {
        // 这里可以添加实际的加载更多逻辑
        showNotification('暂无更多图片', 'info');
        
        btn.innerHTML = originalText;
        btn.disabled = false;
    }, 1000);
}

// 保存图片到localStorage
function saveImages() {
    localStorage.setItem('gallery-images', JSON.stringify(images));
}

// 显示通知
function showNotification(message, type = 'info') {
    // 创建通知元素
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.innerHTML = `
        <div class="notification-content">
            <i class="fas ${getNotificationIcon(type)}"></i>
            <span>${message}</span>
        </div>
    `;
    
    // 添加样式（如果不存在）
    if (!document.getElementById('notification-styles')) {
        const styles = document.createElement('style');
        styles.id = 'notification-styles';
        styles.textContent = `
            .notification {
                position: fixed;
                top: 20px;
                right: 20px;
                background: white;
                border-radius: 8px;
                box-shadow: 0 5px 20px rgba(0,0,0,0.2);
                z-index: 3000;
                transform: translateX(400px);
                transition: all 0.3s ease;
                min-width: 300px;
            }
            .notification.show {
                transform: translateX(0);
            }
            .notification-content {
                padding: 15px 20px;
                display: flex;
                align-items: center;
                gap: 10px;
            }
            .notification-success { border-left: 4px solid #27ae60; }
            .notification-error { border-left: 4px solid #e74c3c; }
            .notification-info { border-left: 4px solid #3498db; }
            .notification-warning { border-left: 4px solid #f39c12; }
        `;
        document.head.appendChild(styles);
    }
    
    document.body.appendChild(notification);
    
    // 显示动画
    setTimeout(() => notification.classList.add('show'), 100);
    
    // 自动隐藏
    setTimeout(() => {
        notification.classList.remove('show');
        setTimeout(() => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        }, 300);
    }, 3000);
}

// 获取通知图标
function getNotificationIcon(type) {
    switch (type) {
        case 'success': return 'fa-check-circle';
        case 'error': return 'fa-exclamation-circle';
        case 'warning': return 'fa-exclamation-triangle';
        case 'info':
        default: return 'fa-info-circle';
    }
}

// 键盘快捷键
function handleKeyboard(e) {
    // ESC键关闭模态框
    if (e.key === 'Escape') {
        const openModal = document.querySelector('.modal.show');
        if (openModal) {
            openModal.classList.remove('show');
        }
    }
    
    // Ctrl+U 打开上传框
    if (e.ctrlKey && e.key === 'u') {
        e.preventDefault();
        showUploadModal();
    }
    
    // Ctrl+F 聚焦搜索框
    if (e.ctrlKey && e.key === 'f') {
        e.preventDefault();
        document.getElementById('search-input').focus();
    }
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

// 节流函数
function throttle(func, limit) {
    let inThrottle;
    return function() {
        const args = arguments;
        const context = this;
        if (!inThrottle) {
            func.apply(context, args);
            inThrottle = true;
            setTimeout(() => inThrottle = false, limit);
        }
    };
}

// PWA支持（渐进式Web应用）
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('/sw.js')
            .then(() => console.log('Service Worker注册成功'))
            .catch(() => console.log('Service Worker注册失败'));
    });
}
