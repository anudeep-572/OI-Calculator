class OIAnalyzer {
    constructor() {
        this.selectedFiles = [];
        this.currentData = null;
        this.initializeEventListeners();
    }

    initializeEventListeners() {
        // File input elements
        const fileInput = document.getElementById('fileInput');
        const browseBtn = document.getElementById('browseBtn');
        const uploadArea = document.getElementById('uploadArea');
        const processBtn = document.getElementById('processBtn');

        // File input change
        fileInput.addEventListener('change', (e) => {
            this.handleFileSelect(e.target.files);
        });

        // Browse button click
        browseBtn.addEventListener('click', () => {
            fileInput.click();
        });

        // Upload area click
        uploadArea.addEventListener('click', () => {
            fileInput.click();
        });

        // Drag and drop events
        uploadArea.addEventListener('dragover', (e) => {
            e.preventDefault();
            uploadArea.classList.add('dragover');
        });

        uploadArea.addEventListener('dragleave', (e) => {
            e.preventDefault();
            uploadArea.classList.remove('dragover');
        });

        uploadArea.addEventListener('drop', (e) => {
            e.preventDefault();
            uploadArea.classList.remove('dragover');
            this.handleFileSelect(e.dataTransfer.files);
        });

        // Process button click
        processBtn.addEventListener('click', () => {
            this.uploadFiles();
        });
    }

    handleFileSelect(files) {
        const fileArray = Array.from(files);
        
        // Filter Excel files
        const excelFiles = fileArray.filter(file => 
            file.name.endsWith('.xlsx') || file.name.endsWith('.xls')
        );

        if (excelFiles.length === 0) {
            this.showNotification('Please select Excel files (.xlsx or .xls)', 'error');
            return;
        }

        // Limit to 10 files
        const filesToAdd = excelFiles.slice(0, 10 - this.selectedFiles.length);
        
        if (filesToAdd.length < excelFiles.length) {
            this.showNotification('Maximum 10 files allowed. Some files were not added.', 'warning');
        }

        // Add files to selection
        this.selectedFiles.push(...filesToAdd);
        this.updateFileList();
        this.updateProcessButton();
    }

    updateFileList() {
        const fileListContainer = document.getElementById('fileListContainer');
        const fileList = document.getElementById('fileList');

        if (this.selectedFiles.length === 0) {
            fileListContainer.style.display = 'none';
            return;
        }

        fileListContainer.style.display = 'block';
        fileList.innerHTML = '';

        this.selectedFiles.forEach((file, index) => {
            const fileItem = document.createElement('div');
            fileItem.className = 'file-item';
            fileItem.innerHTML = `
                <div class="file-info">
                    <i class="fas fa-file-excel"></i>
                    <div class="file-details">
                        <h5>${file.name}</h5>
                        <p>${this.formatFileSize(file.size)}</p>
                    </div>
                </div>
                <button class="remove-file" onclick="oiAnalyzer.removeFile(${index})">
                    <i class="fas fa-times"></i>
                </button>
            `;
            fileList.appendChild(fileItem);
        });
    }

    removeFile(index) {
        this.selectedFiles.splice(index, 1);
        this.updateFileList();
        this.updateProcessButton();
    }

    updateProcessButton() {
        const processBtn = document.getElementById('processBtn');
        processBtn.disabled = this.selectedFiles.length === 0;
    }

    formatFileSize(bytes) {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    }

    async uploadFiles() {
        if (this.selectedFiles.length === 0) {
            this.showNotification('Please select files first', 'error');
            return;
        }

        this.showLoading(true);

        try {
            const formData = new FormData();
            this.selectedFiles.forEach(file => {
                formData.append('files', file);
            });

            const response = await fetch('/api/excel/upload', {
                method: 'POST',
                body: formData
            });

            const data = await response.json();

            if (data.success) {
                this.currentData = data;
                this.displayResults(data);
                this.showNotification('Files processed successfully!', 'success');
            } else {
                throw new Error(data.error || 'Processing failed');
            }
        } catch (error) {
            console.error('Error processing files:', error);
            this.showNotification(`Error processing files: ${error.message}`, 'error');
        } finally {
            this.showLoading(false);
        }
    }

    displayResults(data) {
        const resultsSection = document.getElementById('resultsSection');
        resultsSection.style.display = 'block';

        // Scroll to results
        resultsSection.scrollIntoView({ behavior: 'smooth' });

        // Populate CE table
        this.populateTable('ceTableBody', data.ce_data, 'ce');
        
        // Populate PE table
        this.populateTable('peTableBody', data.pe_data, 'pe');
    }

    populateTable(tableBodyId, data, type) {
        const tableBody = document.getElementById(tableBodyId);
        tableBody.innerHTML = '';

        data.forEach((row, index) => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td class="font-semibold">${this.formatNumber(row.strike_price)}</td>
                <td class="money-value">${this.formatMoney(row.money)}</td>
                <td>
                    <input 
                        type="number" 
                        class="vwap-input" 
                        placeholder="0.00" 
                        value="${row.vwap_aa || 0}"
                        onchange="oiAnalyzer.updateVwapAA('${type}', ${index}, this.value)"
                    >
                </td>
                <td class="bep-value" id="${type}_bep_${index}">${this.formatNumber(row.bep)}</td>
            `;
            tableBody.appendChild(tr);
        });
    }

    updateVwapAA(type, index, value) {
        if (!this.currentData) return;

        const vwapValue = parseFloat(value) || 0;
        const dataArray = type === 'ce' ? this.currentData.ce_data : this.currentData.pe_data;
        
        if (dataArray[index]) {
            dataArray[index].vwap_aa = vwapValue;
            
            // Calculate BEP
            const strikePrice = dataArray[index].strike_price;
            let bep;
            
            if (type === 'ce') {
                bep = strikePrice + vwapValue;
            } else {
                bep = strikePrice - vwapValue;
            }
            
            dataArray[index].bep = bep;
            
            // Update BEP display
            const bepElement = document.getElementById(`${type}_bep_${index}`);
            if (bepElement) {
                bepElement.textContent = this.formatNumber(bep);
            }
        }
    }

    formatNumber(num) {
        if (typeof num !== 'number') return num;
        return num.toLocaleString('en-IN', { maximumFractionDigits: 2 });
    }

    formatMoney(num) {
        if (typeof num !== 'number') return num;
        return '₹' + num.toLocaleString('en-IN', { maximumFractionDigits: 0 });
    }

    showLoading(show) {
        const loadingOverlay = document.getElementById('loadingOverlay');
        loadingOverlay.style.display = show ? 'flex' : 'none';
    }

    showNotification(message, type = 'info') {
        // Create notification element
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 16px 24px;
            border-radius: 8px;
            color: white;
            font-weight: 500;
            z-index: 1001;
            max-width: 400px;
            box-shadow: 0 10px 25px rgba(0, 0, 0, 0.2);
            transform: translateX(100%);
            transition: transform 0.3s ease-in-out;
        `;

        // Set background color based on type
        const colors = {
            success: '#10b981',
            error: '#ef4444',
            warning: '#f59e0b',
            info: '#2563eb'
        };
        notification.style.backgroundColor = colors[type] || colors.info;

        // Add icon and message
        const icons = {
            success: 'fas fa-check-circle',
            error: 'fas fa-exclamation-circle',
            warning: 'fas fa-exclamation-triangle',
            info: 'fas fa-info-circle'
        };

        notification.innerHTML = `
            <div style="display: flex; align-items: center; gap: 12px;">
                <i class="${icons[type] || icons.info}"></i>
                <span>${message}</span>
                <button onclick="this.parentElement.parentElement.remove()" style="background: none; border: none; color: white; cursor: pointer; margin-left: auto; font-size: 18px;">
                    <i class="fas fa-times"></i>
                </button>
            </div>
        `;

        document.body.appendChild(notification);

        // Animate in
        setTimeout(() => {
            notification.style.transform = 'translateX(0)';
        }, 100);

        // Auto remove after 5 seconds
        setTimeout(() => {
            if (notification.parentElement) {
                notification.style.transform = 'translateX(100%)';
                setTimeout(() => {
                    if (notification.parentElement) {
                        notification.remove();
                    }
                }, 300);
            }
        }, 5000);
    }
}

// Initialize the application
let oiAnalyzer;

document.addEventListener('DOMContentLoaded', () => {
    oiAnalyzer = new OIAnalyzer();
    
    // Add smooth scrolling for navigation links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });

    // Add intersection observer for animations
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, observerOptions);

    // Observe elements for animation
    document.querySelectorAll('.upload-card, .table-container').forEach(el => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(20px)';
        el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        observer.observe(el);
    });
});

