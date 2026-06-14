import './style.css';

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

  // Helper to add row
  const addRow = (container, template, type) => {
    const clone = template.content.cloneNode(true);
    const row = clone.querySelector('.item-row');
    
    // Add remove listener
    row.querySelector('.remove-btn').addEventListener('click', () => {
      row.remove();
    });
    
    container.appendChild(clone);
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
});
