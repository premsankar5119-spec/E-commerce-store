/**
 * Admin Panel Sales & Inventory Chart Renderers (Chart.js wrapper)
 */

let revenueChartInstance = null;
let categoryChartInstance = null;

function initAdminCharts(stats) {
    if (typeof Chart === 'undefined') {
        console.error('Chart.js library is not loaded from CDN.');
        return;
    }

    const isDarkMode = document.documentElement.getAttribute('data-theme') === 'dark';
    const textColor = isDarkMode ? '#cbd5e1' : '#475569';
    const gridColor = isDarkMode ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.06)';

    // --- 1. Monthly Revenue Line Chart ---
    const revenueCanvas = document.getElementById('revenue-chart-canvas');
    if (revenueCanvas) {
        if (revenueChartInstance) {
            revenueChartInstance.destroy();
        }

        const months = stats.salesTrends.map(item => item.month);
        const sales = stats.salesTrends.map(item => item.sales);

        revenueChartInstance = new Chart(revenueCanvas, {
            type: 'line',
            data: {
                labels: months,
                datasets: [{
                    label: 'Monthly Revenue ($)',
                    data: sales,
                    borderColor: '#6366f1', // Indigo
                    backgroundColor: 'rgba(99, 102, 241, 0.08)',
                    borderWidth: 3,
                    fill: true,
                    tension: 0.4,
                    pointBackgroundColor: '#ec4899', // Pink accents
                    pointHoverRadius: 6
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        labels: { color: textColor, font: { family: 'Poppins', size: 12 } }
                    }
                },
                scales: {
                    x: {
                        grid: { color: gridColor },
                        ticks: { color: textColor, font: { family: 'Poppins' } }
                    },
                    y: {
                        grid: { color: gridColor },
                        ticks: { color: textColor, font: { family: 'Poppins' } }
                    }
                }
            }
        });
    }

    // --- 2. Category Distribution Doughnut Chart ---
    const categoryCanvas = document.getElementById('category-chart-canvas');
    if (categoryCanvas) {
        if (categoryChartInstance) {
            categoryChartInstance.destroy();
        }

        const categories = stats.categorySales.map(item => item.category);
        // Fallback seed values if category sales has no orders placed yet
        const salesCount = stats.categorySales.map(item => item.salesCount);

        const displayLabels = categories.length > 0 ? categories : ['Electronics', 'Accessories', 'Footwear'];
        const displayData = salesCount.length > 0 ? salesCount : [3, 2, 1];

        categoryChartInstance = new Chart(categoryCanvas, {
            type: 'doughnut',
            data: {
                labels: displayLabels,
                datasets: [{
                    data: displayData,
                    backgroundColor: [
                        '#6366f1', // Indigo
                        '#ec4899', // Pink
                        '#14b8a6', // Teal
                        '#fbbf24', // Amber
                        '#a855f7'  // Purple
                    ],
                    borderWidth: isDarkMode ? 3 : 1,
                    borderColor: isDarkMode ? '#131a26' : '#ffffff'
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'right',
                        labels: { color: textColor, font: { family: 'Poppins', size: 12 } }
                    }
                }
            }
        });
    }
}

// Bind to window for dynamic trigger
window.initAdminCharts = initAdminCharts;
