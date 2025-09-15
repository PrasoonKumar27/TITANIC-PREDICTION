// Application state
let appData = {
    modelPerformance: [],
    featureAnalysis: [],
    survivalSummary: [],
    confusionMatrix: [],
    dashboardData: []
};

// Model coefficients for predictions
const modelCoefficients = {
    sex_encoded: -1.2541,
    pclass: -0.8491,
    age: -0.4791,
    is_alone: -0.2941,
    sibsp: -0.2818,
    family_size: -0.2262,
    embarked_encoded: -0.1613,
    fare: 0.0840,
    parch: -0.0723
};

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    initializeTabs();
    loadData();
    setupSliders();
    setupPredictionForm();
    animateProgressBars();
});

// Tab switching functionality
function initializeTabs() {
    const tabButtons = document.querySelectorAll('.tab-btn');
    const tabPanels = document.querySelectorAll('.tab-panel');

    tabButtons.forEach(button => {
        button.addEventListener('click', function() {
            const targetTab = this.getAttribute('data-tab');
            
            // Remove active class from all buttons and panels
            tabButtons.forEach(btn => btn.classList.remove('active'));
            tabPanels.forEach(panel => panel.classList.remove('active'));
            
            // Add active class to clicked button and corresponding panel
            this.classList.add('active');
            document.getElementById(targetTab).classList.add('active');
            
            // Initialize charts when switching to analysis or models tab
            if (targetTab === 'analysis') {
                setTimeout(initializeAnalysisCharts, 100);
            } else if (targetTab === 'models') {
                setTimeout(initializeModelCharts, 100);
            }
        });
    });
}

// Load CSV data
async function loadData() {
    try {
        // Load model performance data
        const modelResponse = await fetch('https://ppl-ai-code-interpreter-files.s3.amazonaws.com/web/direct-files/c14ffcd6eb06bc61de2adbd06fb774e2/390492e3-2729-4b0d-92bf-c2bc381f3ac4/d2e1c137.csv');
        const modelCsv = await modelResponse.text();
        appData.modelPerformance = Papa.parse(modelCsv, { header: true }).data;

        // Load feature analysis data
        const featureResponse = await fetch('https://ppl-ai-code-interpreter-files.s3.amazonaws.com/web/direct-files/c14ffcd6eb06bc61de2adbd06fb774e2/390492e3-2729-4b0d-92bf-c2bc381f3ac4/3306dbc5.csv');
        const featureCsv = await featureResponse.text();
        appData.featureAnalysis = Papa.parse(featureCsv, { header: true }).data;

        // Load survival summary data
        const survivalResponse = await fetch('https://ppl-ai-code-interpreter-files.s3.amazonaws.com/web/direct-files/c14ffcd6eb06bc61de2adbd06fb774e2/390492e3-2729-4b0d-92bf-c2bc381f3ac4/130cc387.csv');
        const survivalCsv = await survivalResponse.text();
        appData.survivalSummary = Papa.parse(survivalCsv, { header: true }).data;

        // Load confusion matrix data
        const confusionResponse = await fetch('https://ppl-ai-code-interpreter-files.s3.amazonaws.com/web/direct-files/c14ffcd6eb06bc61de2adbd06fb774e2/390492e3-2729-4b0d-92bf-c2bc381f3ac4/99ffb3ea.csv');
        const confusionCsv = await confusionResponse.text();
        appData.confusionMatrix = Papa.parse(confusionCsv, { header: true }).data;

        // Load dashboard data
        const dashboardResponse = await fetch('https://ppl-ai-code-interpreter-files.s3.amazonaws.com/web/direct-files/c14ffcd6eb06bc61de2adbd06fb774e2/390492e3-2729-4b0d-92bf-c2bc381f3ac4/514d9a5e.csv');
        const dashboardCsv = await dashboardResponse.text();
        appData.dashboardData = Papa.parse(dashboardCsv, { header: true }).data;

        // Populate overview data
        populateOverviewData();
        populateDemographicsTable();
        populateModelPerformanceTable();
        
    } catch (error) {
        console.error('Error loading data:', error);
    }
}

// Populate overview data
function populateOverviewData() {
    // The stats are already hardcoded in HTML, but we could update them here if needed
    // This function can be expanded to update stats dynamically from loaded data
}

// Populate demographics table
function populateDemographicsTable() {
    const tableBody = document.getElementById('demographics-table');
    const relevantCategories = ['Female', 'Male', '1st Class', '2nd Class', '3rd Class', 'Children (<16)', 'Adults (16-60)', 'Seniors (>60)'];
    
    appData.survivalSummary
        .filter(item => relevantCategories.includes(item.Category))
        .forEach(item => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${item.Category}</td>
                <td>${item.Total_Passengers}</td>
                <td>${item.Survivors}</td>
                <td>${(parseFloat(item.Survival_Rate) * 100).toFixed(1)}%</td>
            `;
            tableBody.appendChild(row);
        });
}

// Populate model performance table
function populateModelPerformanceTable() {
    const tableBody = document.getElementById('model-performance-table');
    
    appData.modelPerformance.forEach((model, index) => {
        const row = document.createElement('tr');
        if (index === 1) { // SVM is the best model (index 1)
            row.classList.add('best-model');
        }
        
        row.innerHTML = `
            <td>${model.Model}</td>
            <td>${(parseFloat(model.Test_Accuracy) * 100).toFixed(1)}%</td>
            <td>${(parseFloat(model.CV_Mean) * 100).toFixed(1)}%</td>
            <td>${(parseFloat(model.CV_Std) * 100).toFixed(1)}%</td>
            <td>${parseFloat(model.ROC_AUC).toFixed(3)}</td>
        `;
        tableBody.appendChild(row);
    });
}

// Initialize analysis charts
function initializeAnalysisCharts() {
    // Gender chart
    const genderCtx = document.getElementById('genderChart');
    if (genderCtx && !genderCtx.chartInstance) {
        genderCtx.chartInstance = new Chart(genderCtx, {
            type: 'bar',
            data: {
                labels: ['Female', 'Male'],
                datasets: [{
                    label: 'Survival Rate',
                    data: [74.2, 18.9],
                    backgroundColor: ['#1FB8CD', '#FFC185'],
                    borderColor: ['#1FB8CD', '#FFC185'],
                    borderWidth: 1
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: false
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        max: 100,
                        ticks: {
                            callback: function(value) {
                                return value + '%';
                            }
                        }
                    }
                }
            }
        });
    }

    // Class chart
    const classCtx = document.getElementById('classChart');
    if (classCtx && !classCtx.chartInstance) {
        classCtx.chartInstance = new Chart(classCtx, {
            type: 'bar',
            data: {
                labels: ['1st Class', '2nd Class', '3rd Class'],
                datasets: [{
                    label: 'Survival Rate',
                    data: [63.0, 47.3, 24.2],
                    backgroundColor: ['#1FB8CD', '#FFC185', '#B4413C'],
                    borderColor: ['#1FB8CD', '#FFC185', '#B4413C'],
                    borderWidth: 1
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: false
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        max: 100,
                        ticks: {
                            callback: function(value) {
                                return value + '%';
                            }
                        }
                    }
                }
            }
        });
    }

    // Age distribution chart
    const ageCtx = document.getElementById('ageChart');
    if (ageCtx && !ageCtx.chartInstance) {
        ageCtx.chartInstance = new Chart(ageCtx, {
            type: 'bar',
            data: {
                labels: ['0-10', '11-20', '21-30', '31-40', '41-50', '51-60', '60+'],
                datasets: [{
                    label: 'Total Passengers',
                    data: [62, 102, 234, 180, 162, 88, 63],
                    backgroundColor: '#ECEBD5',
                    borderColor: '#5D878F',
                    borderWidth: 1
                }, {
                    label: 'Survivors',
                    data: [35, 41, 77, 60, 58, 28, 16],
                    backgroundColor: '#1FB8CD',
                    borderColor: '#1FB8CD',
                    borderWidth: 1
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    y: {
                        beginAtZero: true
                    }
                }
            }
        });
    }

    // Family size chart
    const familyCtx = document.getElementById('familyChart');
    if (familyCtx && !familyCtx.chartInstance) {
        familyCtx.chartInstance = new Chart(familyCtx, {
            type: 'line',
            data: {
                labels: ['0', '1', '2', '3', '4', '5', '6+'],
                datasets: [{
                    label: 'Survival Rate (%)',
                    data: [30.4, 55.3, 57.8, 72.4, 20.0, 13.6, 0.0],
                    borderColor: '#1FB8CD',
                    backgroundColor: 'rgba(31, 184, 205, 0.1)',
                    borderWidth: 3,
                    fill: true,
                    tension: 0.4
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: false
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        max: 100,
                        ticks: {
                            callback: function(value) {
                                return value + '%';
                            }
                        }
                    }
                }
            }
        });
    }
}

// Initialize model charts
function initializeModelCharts() {
    const featureCtx = document.getElementById('featureChart');
    if (featureCtx && !featureCtx.chartInstance && appData.featureAnalysis.length > 0) {
        const features = appData.featureAnalysis.map(item => item.Feature_Name);
        const coefficients = appData.featureAnalysis.map(item => Math.abs(parseFloat(item.Coefficient)));
        
        featureCtx.chartInstance = new Chart(featureCtx, {
            type: 'horizontalBar',
            data: {
                labels: features,
                datasets: [{
                    label: 'Feature Importance',
                    data: coefficients,
                    backgroundColor: ['#1FB8CD', '#FFC185', '#B4413C', '#ECEBD5', '#5D878F', '#DB4545', '#D2BA4C', '#964325', '#944454'],
                    borderColor: ['#1FB8CD', '#FFC185', '#B4413C', '#ECEBD5', '#5D878F', '#DB4545', '#D2BA4C', '#964325', '#944454'],
                    borderWidth: 1
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: false
                    }
                },
                scales: {
                    x: {
                        beginAtZero: true
                    }
                }
            }
        });
    }
}

// Setup sliders
function setupSliders() {
    const sliders = ['age', 'siblings', 'parents', 'fare'];
    
    sliders.forEach(sliderId => {
        const slider = document.getElementById(sliderId);
        const valueDisplay = document.getElementById(sliderId + '-value');
        
        slider.addEventListener('input', function() {
            valueDisplay.textContent = this.value;
            updatePrediction();
        });
    });
}

// Setup prediction form
function setupPredictionForm() {
    const formElements = ['passenger-class', 'gender', 'embarked'];
    
    formElements.forEach(elementId => {
        const element = document.getElementById(elementId);
        element.addEventListener('change', updatePrediction);
    });
    
    // Initial prediction
    updatePrediction();
}

// Update prediction
function updatePrediction() {
    const pclass = parseInt(document.getElementById('passenger-class').value);
    const sex = parseInt(document.getElementById('gender').value);
    const age = parseFloat(document.getElementById('age').value);
    const sibsp = parseInt(document.getElementById('siblings').value);
    const parch = parseInt(document.getElementById('parents').value);
    const fare = parseFloat(document.getElementById('fare').value);
    const embarked = parseInt(document.getElementById('embarked').value);
    
    // Calculate family size and is_alone
    const familySize = sibsp + parch + 1;
    const isAlone = familySize === 1 ? 1 : 0;
    
    // Calculate prediction using logistic regression
    const logit = 
        modelCoefficients.pclass * pclass +
        modelCoefficients.sex_encoded * sex +
        modelCoefficients.age * (age / 100) + // Normalize age
        modelCoefficients.sibsp * sibsp +
        modelCoefficients.parch * parch +
        modelCoefficients.fare * (fare / 100) + // Normalize fare
        modelCoefficients.embarked_encoded * embarked +
        modelCoefficients.family_size * familySize +
        modelCoefficients.is_alone * isAlone;
    
    // Convert to probability
    const probability = 1 / (1 + Math.exp(-logit));
    const probabilityPercent = Math.round(probability * 100);
    
    // Update UI
    document.getElementById('probability-text').textContent = probabilityPercent + '%';
    
    const label = document.getElementById('prediction-label');
    if (probability > 0.5) {
        label.textContent = 'Likely to Survive';
        label.className = 'probability-label likely';
    } else {
        label.textContent = 'Unlikely to Survive';
        label.className = 'probability-label unlikely';
    }
    
    // Update probability circle
    updateProbabilityCircle(probability);
    
    // Update contributing factors
    updateContributingFactors(pclass, sex, age, sibsp, parch, fare, embarked, familySize, isAlone);
}

// Update probability circle
function updateProbabilityCircle(probability) {
    const circle = document.querySelector('.probability-circle');
    const degrees = probability * 360;
    circle.style.background = `conic-gradient(var(--color-primary) ${degrees}deg, var(--color-secondary) ${degrees}deg)`;
}

// Update contributing factors
function updateContributingFactors(pclass, sex, age, sibsp, parch, fare, embarked, familySize, isAlone) {
    const factorsList = document.getElementById('factors-list');
    factorsList.innerHTML = '';
    
    const factors = [
        { name: 'Gender', impact: sex === 0 ? 'Positive' : 'Negative', value: sex === 0 ? 'Female' : 'Male' },
        { name: 'Passenger Class', impact: pclass === 1 ? 'Positive' : 'Negative', value: `${pclass}${pclass === 1 ? 'st' : pclass === 2 ? 'nd' : 'rd'} Class` },
        { name: 'Age', impact: age < 16 ? 'Positive' : 'Negative', value: `${age} years` },
        { name: 'Family Size', impact: familySize >= 2 && familySize <= 4 ? 'Positive' : 'Negative', value: `${familySize} member${familySize !== 1 ? 's' : ''}` },
        { name: 'Fare', impact: fare > 50 ? 'Positive' : 'Negative', value: `$${fare}` }
    ];
    
    factors.forEach(factor => {
        const factorDiv = document.createElement('div');
        factorDiv.className = `factor-item factor-${factor.impact.toLowerCase()}`;
        factorDiv.innerHTML = `
            <span>${factor.name}: ${factor.value}</span>
            <span class="factor-impact">${factor.impact}</span>
        `;
        factorsList.appendChild(factorDiv);
    });
}

// Animate progress bars
function animateProgressBars() {
    const progressBars = document.querySelectorAll('.progress-fill');
    
    progressBars.forEach(bar => {
        const rate = parseFloat(bar.getAttribute('data-rate'));
        bar.style.setProperty('--target-width', rate + '%');
        
        // Trigger animation after a small delay
        setTimeout(() => {
            bar.style.width = rate + '%';
        }, 500);
    });
}