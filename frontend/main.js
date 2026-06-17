import './style.css';

let currentCostingMode = 'easy';

document.addEventListener('DOMContentLoaded', () => {
  const warpContainer = document.getElementById('warp-container');
  const weftContainer = document.getElementById('weft-container');
  const addWarpBtn = document.getElementById('add-warp-btn');
  const addWeftBtn = document.getElementById('add-weft-btn');
  const calculateBtn = document.getElementById('calculate-btn');
  const clearBtn = document.getElementById('clear-btn');
  const resultsSection = document.getElementById('results-section');

  const warpTemplate = document.getElementById('warp-template');
  const weftTemplate = document.getElementById('weft-template');

  // Costing Mode Handler
  const modeBtns = document.querySelectorAll('.mode-btn');
  const easyPanel = document.getElementById('easy-mode-panel');
  const fullPanel = document.getElementById('full-mode-panel');
  const calcTitle = document.getElementById('calc-title');
  const calcSubtitle = document.getElementById('calc-subtitle');
  const filterSearchInput = document.querySelector('.filter-search input');
  const loomTypeSelect = document.getElementById('loom-type-select');

  const getWarpLabelText = () => {
    return loomTypeSelect?.value === 'water-jet' ? 'Taar' : 'Reed';
  };

  const updateWarpLabels = () => {
    const labelText = getWarpLabelText();
    document.querySelectorAll('.warp-item .input-group:first-child label').forEach(label => {
      label.textContent = labelText;
    });
  };

  const kgGroup = document.getElementById('kg-group');
  const jetParamsSection = document.getElementById('jet-parameters-section');

  const isJetLoom = () => {
    return loomTypeSelect && ['water-jet', 'air-jet'].includes(loomTypeSelect.value);
  };

  const updateModePanels = () => {
    if (currentCostingMode === 'full') {
      easyPanel.classList.add('hidden');
      fullPanel.classList.remove('hidden');
      calcTitle.textContent = 'Full Costing Dashboard';
      calcSubtitle.textContent = 'Detailed expense and cost tracking view';
    } else {
      easyPanel.classList.remove('hidden');
      fullPanel.classList.add('hidden');
      calcTitle.textContent = 'Jacquard Fabric Costing Calculator';
      calcSubtitle.textContent = 'Premium accuracy for your Jacquard fabric costing';
    }
  };

  const updateJetFields = () => {
    if (kgGroup) {
      kgGroup.classList.toggle('hidden', !isJetLoom());
    }
    if (jetParamsSection) {
      jetParamsSection.classList.toggle('hidden', !(currentCostingMode === 'full' && isJetLoom()));
    }
  };

  const updateModeAndLabels = () => {
    updateModePanels();
    updateWarpLabels();
    updateJetFields();
  };

  modeBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      modeBtns.forEach(b => b.classList.remove('mode-btn-active'));
      btn.classList.add('mode-btn-active');
      currentCostingMode = btn.dataset.mode;
      updateModeAndLabels();
    });
  });

  updateModeAndLabels();

  // Helper to add row
  const addRow = (container, template, type) => {
    const clone = template.content.cloneNode(true);
    const row = clone.querySelector('.item-row');
    
    // Add remove listener
    row.querySelector('.remove-btn').addEventListener('click', () => {
      row.remove();
    });
    
    container.appendChild(clone);
    if (type === 'warp') updateWarpLabels();
  };

  // Add initial rows (2 warp, 4 weft as per original app defaults approx)
  addRow(warpContainer, warpTemplate, 'warp');
  addRow(weftContainer, weftTemplate, 'weft');

  addWarpBtn.addEventListener('click', () => addRow(warpContainer, warpTemplate, 'warp'));
  addWeftBtn.addEventListener('click', () => addRow(weftContainer, weftTemplate, 'weft'));

  // Calculate
  calculateBtn.addEventListener('click', async () => {
    // Gather Warps
    const warps = [];
    document.querySelectorAll('.warp-item').forEach(el => {
      warps.push({
        read: el.querySelector('.w-read').value,
        denier: el.querySelector('.w-denier').value,
        rate: el.querySelector('.w-rate').value
      });
    });

    // Gather Wefts
    const wefts = [];
    document.querySelectorAll('.weft-item').forEach(el => {
      wefts.push({
        pick: el.querySelector('.we-pick').value,
        denier: el.querySelector('.we-denier').value,
        rate: el.querySelector('.we-rate').value
      });
    });

    const pano = document.getElementById('pano').value;
    const wastage = document.getElementById('wastage').value;
    const jobCharge = document.getElementById('jobCharge').value;

    const payload = {
      warps,
      wefts,
      pano,
      wastage,
      jobCharge
    };

    try {
      const response = await fetch('https://textile-sahil-backend.onrender.com/api/calculate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        throw new Error('Network response was not ok');
      }

      const data = await response.json();
      
      const meterMultiplier = Number(document.getElementById('meter').value) || 1;
      
      // Update UI for 1 Meter
      document.getElementById('res-yarn-cost-1').innerText = Number(data.yarnCost).toFixed(2);
      document.getElementById('res-job-cost-1').innerText = Number(data.jobCost).toFixed(2);
      document.getElementById('res-total-1').innerText = Number(data.yarnJob).toFixed(2);

      // Update UI for N Meters
      document.getElementById('res-yarn-cost-n').innerText = (Number(data.yarnCost) * meterMultiplier).toFixed(2);
      document.getElementById('res-job-cost-n').innerText = (Number(data.jobCost) * meterMultiplier).toFixed(2);
      document.getElementById('res-total-n').innerText = (Number(data.yarnJob) * meterMultiplier).toFixed(2);
      
      document.getElementById('results-n-title').innerText = `For ${meterMultiplier} Meter${meterMultiplier !== 1 ? 's' : ''}`;
      
      resultsSection.classList.remove('hidden');
      
      // Small animation
      resultsSection.style.transform = 'scale(0.95)';
      setTimeout(() => {
        resultsSection.style.transform = 'scale(1)';
        resultsSection.style.transition = 'transform 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275)';
      }, 50);

    } catch (err) {
      console.error(err);
      alert('Error connecting to calculation server. Make sure the backend is running.');
    }
  });

  // Clear
  clearBtn.addEventListener('click', () => {
    document.querySelectorAll('input').forEach(input => input.value = '');
    resultsSection.classList.add('hidden');
  });

  // Handle Loom Type Selection
  const loomTypes = {
    'jacquard': {
      title: 'Jacquard Fabric Costing Calculator',
      subtitle: 'Premium accuracy for your Jacquard fabric costing'
    },
    'air-jet': {
      title: 'Air Jet Fabric Costing Calculator',
      subtitle: 'Premium accuracy for your Air Jet fabric costing'
    },
    'water-jet': {
      title: 'Water Jet Fabric Costing Calculator',
      subtitle: 'Premium accuracy for your Water Jet fabric costing'
    }
  };

  if (loomTypeSelect) {
    loomTypeSelect.addEventListener('change', (e) => {
      const selectedType = e.target.value;
      if (loomTypes[selectedType]) {
        const currentMode = document.querySelector('.mode-btn-active').dataset.mode;
        if (currentMode === 'full') {
          calcTitle.textContent = 'Full Costing Dashboard';
          calcSubtitle.textContent = 'Detailed expense and cost tracking view';
        } else {
          calcTitle.textContent = loomTypes[selectedType].title;
          calcSubtitle.textContent = loomTypes[selectedType].subtitle;
        }
        updateWarpLabels();
        updateJetFields();
      }
    });
  }
});
