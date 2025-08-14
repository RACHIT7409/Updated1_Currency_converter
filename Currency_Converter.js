const base_url = "https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies";
const dropdowns = document.querySelectorAll(".dropdown select");
const btn = document.querySelector("form button");
const fromCurr = document.querySelector(".from select");
const toCurr = document.querySelector(".to select");
const msg = document.querySelector(".msg");
const loader = document.querySelector(".loader");
const swapBtn = document.getElementById("swapBtn");
const chartCanvas = document.getElementById("rateChart");

let chartInstance;

// Populate dropdowns
for (let select of dropdowns) {
    for (let currCode in countryList) {
        let newOption = document.createElement("option");
        newOption.innerText = currCode;
        newOption.value = currCode;
        if (select.name === "from" && currCode === "USD") newOption.selected = "selected";
        else if (select.name === "to" && currCode === "INR") newOption.selected = "selected";
        select.append(newOption);
    }
    select.addEventListener("change", (evt) => updateFlag(evt.target));
}

const updateExchangeRate = async () => {
    loader.classList.remove("hidden");
    let amount = document.querySelector(".amount input").value;
    if (!amount || amount <= 0) {
        amount = 1;
        document.querySelector(".amount input").value = 1;
    }

    const URL = `${base_url}/${fromCurr.value.toLowerCase()}.json`;
    let response = await fetch(URL);
    let data = await response.json();
    let rate = data[fromCurr.value.toLowerCase()][toCurr.value.toLowerCase()];
    let finalAmount = amount * rate;

    msg.innerText = `${amount} ${fromCurr.value} = ${finalAmount.toFixed(2)} ${toCurr.value}`;
    loader.classList.add("hidden");

    updateChart(fromCurr.value, toCurr.value);
};

const updateFlag = (element) => {
    let currCode = element.value;
    let countryCode = countryList[currCode];
    element.parentElement.querySelector("img").src = `https://flagsapi.com/${countryCode}/flat/64.png`;
};

const updateChart = async (from, to) => {
    const today = new Date();
    const pastDate = new Date();
    pastDate.setDate(today.getDate() - 30);
    const start = pastDate.toISOString().split('T')[0];
    const end = today.toISOString().split('T')[0];

    const url = `https://api.frankfurter.app/${start}..?from=${from}&to=${to}`;
    const res = await fetch(url);
    const data = await res.json();

    const labels = Object.keys(data.rates);
    const values = Object.values(data.rates).map(rate => rate[to]);

    if (chartInstance) chartInstance.destroy();

    chartInstance = new Chart(chartCanvas, {
        type: "line",
        data: {
            labels,
            datasets: [{
                label: `Exchange Rate: ${from} to ${to}`,
                data: values,
                borderColor: "#af4d98",
                fill: false
            }]
        }
    });
};

// Swap button event
swapBtn.addEventListener("click", () => {
    let temp = fromCurr.value;
    fromCurr.value = toCurr.value;
    toCurr.value = temp;
    updateFlag(fromCurr);
    updateFlag(toCurr);
    updateExchangeRate();
});

btn.addEventListener("click", (evt) => {
    evt.preventDefault();
    updateExchangeRate();
});

window.addEventListener("load", updateExchangeRate);
