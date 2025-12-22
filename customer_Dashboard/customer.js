/* ===========================
   Bar chart logic (Chart.js)
   Save as script.js
   =========================== */

/*
  Public API:
    - window.updateBarData(newArray)
      -> newArray format: [{ label: "Jan", value: 1200 }, ...]
      -> call this from your backend websocket/fetch/Firebase handler
*/

/* Demo initial data (you can replace before init) */
let barSeries = [
  { label: "Jan", value: 1200 },
  { label: "Feb", value: 850 },
  { label: "Mar", value: 1600 },
  { label: "Apr", value: 520 },
  { label: "May", value: 1800 },
  { label: "Jun", value: 1450 }
];

/* Utility: build label & value arrays from data */
function buildBar(arr){
  return {
    labels: arr.map(d => String(d.label)),
    values: arr.map(d => Number(d.value) || 0)
  };
}

/* Initialize chart after DOM ready */
document.addEventListener('DOMContentLoaded', () => {
  // get canvas context
  const ctx = document.getElementById("barChart").getContext("2d");

  // Chart.js configuration
  const config = {
    type: "bar",
    data: {
      labels: [],
      datasets: [{
        label: "Spending",
        data: [],
        backgroundColor: "rgba(107,59,232,0.65)",
        borderRadius: 8,
        hoverBackgroundColor: "rgba(107,59,232,0.85)",
        borderSkipped: false
      }]
    },
    options: {
      maintainAspectRatio: false,
      responsive: true,
      animation: { duration: 650, easing: "easeOutQuart" },
      scales: {
        x: {
          ticks: { color: "#6b6b73" },
          grid: { display:false }
        },
        y: {
          beginAtZero: true,
          ticks: {
            color: "#6b6b73",
            callback: v => "₹" + v
          },
          grid: { color: "rgba(0,0,0,0.08)" }
        }
      },
      plugins: {
        legend: { display:false },
        tooltip: {
          callbacks: {
            label: ctx => "₹" + ctx.parsed.y
          }
        }
      }
    }
  };

  // create Chart instance
  const barChart = new Chart(ctx, config);

  // Initial render with demo data
  (function initRender(){
    const built = buildBar(barSeries);
    barChart.data.labels = built.labels;
    barChart.data.datasets[0].data = built.values;
    // optional: set suggested max slightly above largest value
    const maxVal = Math.max(...built.values, 1);
    barChart.options.scales.y.suggestedMax = Math.ceil(maxVal * 1.12);
    barChart.update();
  })();

  /* Public update function:
     Call this when your backend sends new data (via socket/fetch).
     Example incoming: [{label:"Jan",value:1200}, ...]
  */
  function updateBarData(newArray){
    if(!Array.isArray(newArray)) {
      console.warn("updateBarData expects an array");
      return;
    }

    // Normalize and map to expected shape
    const normalized = newArray.map(d => ({ label: String(d.label), value: Number(d.value) || 0 }));

    const built = buildBar(normalized);
    barChart.data.labels = built.labels;
    barChart.data.datasets[0].data = built.values;

    // Update Y suggested max for nicer spacing
    const maxVal = Math.max(...built.values, 1);
    barChart.options.scales.y.suggestedMax = Math.ceil(maxVal * 1.12);

    // animate
    barChart.update();
  }

  // expose globally so other scripts can call it
  window.updateBarData = updateBarData;

  /* ===== DEMO: automatic updates every 2.5s =====
     Remove this block in production. It only shows how updates animate.
  */
  setInterval(()=>{
    // tweak a random month value
    const i = Math.floor(Math.random() * barSeries.length);
    barSeries[i].value = Math.max(0, barSeries[i].value + Math.round((Math.random()-0.45)*500));
    updateBarData(barSeries);
  }, 2500);

});
