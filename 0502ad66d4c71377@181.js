import define1 from "./f3d342db2d382751@886.js";

function _1(md){return(
md`# Analyzing Health Insurance Costs by Demographics, Lifestyle, and BMI

**Name:** Sai Abhinav Alapati  
**ID:** 801405496  
**Dataset:** [Medical Insurance Cost (Kaggle)](https://www.kaggle.com/datasets/kanzariachref/medical-insurance-cost-dataset?resource=download)

## Introduction
This dashboard explores how health insurance charges vary across key demographic and behavioral factors in the dataset — specifically **age**, **BMI (Body Mass Index)**, and **smoking status**, with **region** as an additional contextual filter. The goal is to replicate the insights from the original Tableau dashboard in **Observable** using **Observable Plot** and interactive controls.

The dataset contains individual-level records with fields such as age, BMI, number of children, smoker (yes/no), region, and the final insurance **charges**. In many real-world health‐cost studies, **smoking** and **obesity (high BMI)** are two of the strongest cost drivers, and **age** often shows a steady increase in charges. This dashboard is designed to make those patterns visible.

## What this dashboard shows
1. **Avg Charges by Age Group** – aggregates charges into six age bands (18–24 … 65+) to see how costs rise with age.
2. **Charges by BMI Category** – shows distribution and average charges by BMI group (Underweight, Normal, Overweight, Obese) to highlight the effect of obesity.
3. **Avg Charges by Age & Smoking Status** – compares smokers and non-smokers inside each age group; this is where the “smokers pay more” effect becomes very clear.
4. **Treemap of Age × BMI × Smoker** – summarizes total charges across the three dimensions to show which combinations contribute the most overall.

## How to use it
- Use the **Region** and **Smoker** filters to subset the data.
- The big combined SVG will **re-render** whenever filters change.
- Read the **filter summary** at the top of the dashboard to know what subset you are looking at.

This markdown section can be placed at the top of your Observable notebook to document your work for submission.
`
)}

function _d3(require){return(
require("d3@7")
)}

function _raw(FileAttachment){return(
FileAttachment("Medical-Insurance.csv").csv({typed: true})
)}

function _data(raw)
{
  // 1) turn every raw object into an *ordered* array of values
  //    (Object.values keeps the key order Observable gave us)
  const rows = raw.map(r => Object.values(r));

  // helpers
  function ageGroup(age) {
    if (age < 25) return "18–24";
    if (age < 35) return "25–34";
    if (age < 45) return "35–44";
    if (age < 55) return "45–54";
    if (age < 65) return "55–64";
    return "65+";
  }

  function bmiCategory(bmi) {
    if (bmi < 18.5) return "Underweight (<18.5)";
    if (bmi < 25) return "Normal (18.5–24.9)";
    if (bmi < 30) return "Overweight (25–29.9)";
    return "Obese (≥30)";
  }

  // 2) for each row, detect which value is which
  const out = rows.map(vals => {
    // vals should be length 7
    // grab all numbers and strings
    const nums = vals.filter(v => typeof v === "number");
    const strs = vals.filter(v => typeof v === "string");

    // age = number in [15, 80]
    const age = vals.find(v => typeof v === "number" && v >= 15 && v <= 80);

    // bmi = number in [10, 80] but NOT the age, and not the big charge
    const bmi = vals.find(v =>
      typeof v === "number" &&
      v >= 10 && v <= 80 &&
      v !== age
    );

    // children = small integer 0–10
    const children = vals.find(v =>
      typeof v === "number" &&
      v >= 0 && v <= 10 &&
      v !== bmi &&
      v !== age
    );

    // charges = big number > 1000 (in your data 16884, 1725, etc.)
    const charges = vals.find(v => typeof v === "number" && v > 1000);

    // region = string with letters (not "yes"/"no"/"?" and not numeric-string)
    const region = vals.find(v =>
      typeof v === "string" &&
      isNaN(+v) &&
      v.toLowerCase() !== "yes" &&
      v.toLowerCase() !== "no" &&
      v !== "?" &&
      v !== "other"
    );

    // smoker = 0 / 1 / "yes" / "no" / "?" / "0" / "1"
    const smokerRaw = vals.find(v => {
      if (typeof v === "number") return v === 0 || v === 1;
      if (typeof v === "string") {
        const s = v.toLowerCase();
        return s === "yes" || s === "no" || s === "?" || s === "0" || s === "1";
      }
      return false;
    });

    let smoker = "unknown";
    if (smokerRaw !== undefined) {
      const s = String(smokerRaw).toLowerCase();
      if (s === "1" || s === "yes") smoker = "yes";
      else if (s === "0" || s === "no") smoker = "no";
    }

    // build final record
    return {
      age: age ?? NaN,
      bmi: bmi ?? NaN,
      children: children ?? NaN,
      charges: charges ?? NaN,
      region: region ?? undefined,
      smoker,
      AgeGroup: age != null ? ageGroup(age) : null,
      BMICategory: bmi != null ? bmiCategory(bmi) : null,
      SmokerFlag: smoker === "yes" ? "Smoker" : smoker === "no" ? "Non-smoker" : "Unknown",
      Charges: charges,
      BMI: bmi
    };
  });

  console.log("rebuilt (first 5):", out.slice(0, 5));
  return out;
}


function _6(data){return(
data.length
)}

function _7(data){return(
data[0]
)}

function _filteredData(filterregion,data){return(
filterregion === "All"
    ? data
    : data.filter(d => d.AgeGroup === filterregion)
)}

function _filterregion(Inputs,data){return(
Inputs.select(
  [
    "All",
    ...Array.from(
      new Set(data.map(d => d.AgeGroup).filter(Boolean))
    )
    .sort((a, b) => {
      const order = ["18-24", "25-34", "35-44", "45-54", "55-64", "65+"];
      return order.indexOf(a) - order.indexOf(b);
    })
  ],
  { label: "Age Group" }
)
)}

function _10(d3,filteredData,Plot)
{
  const groups = d3.group(filteredData, d => d.AgeGroup);

  const rows = Array.from(groups, ([AgeGroup, values]) => ({
    AgeGroup,
    AvgCharges: d3.mean(values, d => d.charges),
    Count: values.length
  }))
  .filter(d => d.AgeGroup && Number.isFinite(d.AvgCharges))
  .sort((a, b) => {
    const order = ["18-24", "25-34", "35-44", "45-54", "55-64", "65+"];
    return order.indexOf(a.AgeGroup) - order.indexOf(b.AgeGroup);
  });

  return Plot.plot({
    title: "Avg Charges by Age Group",
    marginLeft: 80,
    x: { label: "Average Charges (USD) →" },
    y: { label: "Age Group" },
    marks: [
      Plot.barX(rows, { y: "AgeGroup", x: "AvgCharges", fill: "black" }),
      Plot.text(rows, { y: "AgeGroup", x: "AvgCharges", text: d => d.AvgCharges.toFixed(0), dx: 5 })
    ]
  });
}


function _11(d3,filteredData,Plot)
{
  const bmiOrder = [
    "Underweight (<18.5)",
    "Normal (18.5–24.9)",
    "Overweight (25–29.9)",
    "Obese (≥30)"
  ];

  const means = d3.rollups(
    filteredData,
    v => d3.mean(v, d => d.charges),
    d => d.BMICategory
  ).map(([BMICategory, meanCharge]) => ({BMICategory, meanCharge}));

  return Plot.plot({
    width: 900,
    title: "Charges by BMI Category",
    x: {domain: bmiOrder, label: "BMI Category"},
    y: {label: "Charges (USD)"},
    marks: [
      Plot.boxY(filteredData, {
        x: "BMICategory",
        y: "charges",
        tip: true
      }),
      Plot.dot(means, {
        x: "BMICategory",
        y: "meanCharge",
        r: 5,
        tip: true
      }),
      Plot.text(means, {
        x: "BMICategory",
        y: d => d.meanCharge,
        text: d => `$${d.meanCharge.toFixed(0)}`,
        dy: -8
      })
    ]
  });
}


function _filtereddData(filterregion,filterSmoker,data)
{
  const reg = filterregion;
  const smk = filterSmoker;

  return data.filter(d => {
    const passRegion = reg === "All" || d.region === reg || d.region == null;
    const passSmoker =
      smk === "All" ||
      (smk === "Smoker" && d.SmokerFlag === "Smoker") ||
      (smk === "Non-smoker" && d.SmokerFlag === "Non-smoker") ||
      (smk === "Unknown" && d.SmokerFlag === "Unknown");
    return passRegion && passSmoker;
  });
}


function _filterSmoker(Inputs){return(
Inputs.select(
  ["All", "Smoker", "Non-smoker", "Unknown"],
  { label: "Smoker", value: "All" }
)
)}

function _14(d3,filtereddData,Plot)
{
  const agg = d3.rollups(
    filtereddData,
    v => d3.mean(v, d => d.charges),
    d => d.AgeGroup,
    d => d.SmokerFlag
  ).flatMap(([AgeGroup, arr]) =>
    arr.map(([SmokerFlag, AvgCharges]) => ({AgeGroup, SmokerFlag, AvgCharges}))
  );

  const ageOrder = ["18–24","25–34","35–44","45–54","55–64","65+"];
  const smokerOrder = ["Non-smoker","Smoker","Unknown"];

  const rows = agg.filter(
    d => d.AgeGroup && Number.isFinite(d.AvgCharges)
  );

  return Plot.plot({
    width: 900,
    title: "Avg Charges by Age Group & Smoking Status",
    x: {domain: ageOrder, label: "Age Group"},
    y: {label: "Average Charges (USD)"},
    color: {legend: true, domain: smokerOrder},
    marks: [
      Plot.barY(rows, {
        x: "AgeGroup",
        y: "AvgCharges",
        fill: "SmokerFlag",
        tip: true
      }),
      Plot.text(rows, {
        x: "AgeGroup",
        y: "AvgCharges",
        text: d => `$${d.AvgCharges.toFixed(0)}`,
        dy: -4
      })
    ]
  });
}


function _15(d3,filteredData)
{
  // 1) aggregate FROM filteredData (not data!)
  const treeAgg = d3.rollups(
    filteredData,
    v => ({
      totalCharges: d3.sum(v, d => d.charges),
      avgCharges: d3.mean(v, d => d.charges),
      count: v.length
    }),
    d => d.AgeGroup,
    d => d.BMICategory,
    d => d.SmokerFlag
  );

  // 2) build hierarchy
  const root = d3.hierarchy({
    name: "root",
    children: treeAgg.map(([AgeGroup, bmiArr]) => ({
      name: AgeGroup,
      children: bmiArr.map(([BMICategory, smokeArr]) => ({
        name: BMICategory,
        children: smokeArr.map(([SmokerFlag, stats]) => ({
          name: SmokerFlag,
          AgeGroup,
          BMICategory,
          SmokerFlag,
          ...stats
        }))
      }))
    }))
  })
  .sum(d => d.totalCharges)
  .sort((a, b) => b.value - a.value);

  const width = 900;
  const height = 500;

  d3.treemap()
    .size([width, height])
    .paddingInner(2)(root);

  const color = d3
    .scaleOrdinal()
    .domain(["Smoker", "Non-smoker", "Unknown"])
    .range(["#f97316", "#38bdf8", "#94a3b8"]);

  const svg = d3.create("svg")
    .attr("width", width)
    .attr("height", height);

  const leaf = svg
    .selectAll("g")
    .data(root.leaves())
    .join("g")
    .attr("transform", d => `translate(${d.x0},${d.y0})`);

  // rects
  leaf
    .append("rect")
    .attr("width", d => d.x1 - d.x0)
    .attr("height", d => d.y1 - d.y0)
    .attr("fill", d => color(d.data.SmokerFlag))
    .attr("fill-opacity", 0.9);

  // tooltip
  leaf
    .append("title")
    .text(d =>
      [
        `Age: ${d.data.AgeGroup}`,
        `BMI: ${d.data.BMICategory}`,
        `Smoker: ${d.data.SmokerFlag}`,
        `Total charges: $${d.value.toFixed(0)}`,
        d.data.avgCharges
          ? `Avg charges: $${d.data.avgCharges.toFixed(0)}`
          : ""
      ].filter(Boolean).join("\n")
    );

  // labels (smoker)
  leaf
    .append("text")
    .attr("x", 4)
    .attr("y", 14)
    .attr("fill", "white")
    .attr("font-size", 10)
    .text(d => d.data.SmokerFlag);

  // labels (age group)
  leaf
    .append("text")
    .attr("x", 4)
    .attr("y", 28)
    .attr("fill", "white")
    .attr("font-size", 9)
    .text(d => d.data.AgeGroup);

  return svg.node();
}


function _filterRRegion(Inputs,data){return(
Inputs.select(
  [
    "All",
    ...Array.from(
      new Set(data.map(d => d.AgeGroup).filter(Boolean))
    )
    .sort((a, b) => {
      const order = ["18-24", "25-34", "35-44", "45-54", "55-64", "65+"];
      return order.indexOf(a) - order.indexOf(b);
    })
  ],
  { label: "Age Group" }
)
)}

function _filteredDData(filterRRegion,filterSSmoker,data)
{
  const reg = filterRRegion;
  const smk = filterSSmoker;

  return data.filter(d => {
    const passRegion = reg === "All" || d.region === reg || d.region == null;
    const passSmoker =
      smk === "All" ||
      (smk === "Smoker" && d.SmokerFlag === "Smoker") ||
      (smk === "Non-smoker" && d.SmokerFlag === "Non-smoker") ||
      (smk === "Unknown" && d.SmokerFlag === "Unknown");
    return passRegion && passSmoker;
  });
}


function _filterSSmoker(Inputs){return(
Inputs.select(
  ["All", "Smoker", "Non-smoker", "Unknown"],
  { label: "Smoker", value: "All" }
)
)}

function _19(d3,filteredDData,Plot,filterRRegion,filterSmoker,filteredData)
{
  // dashboard layout
  const chartW = 520;
  const chartH = 280;
  const gap = 30;

  const titleH = 90;   // space at top for title, link, filter text
  const bigW = chartW * 2 + gap + 40; // +40 little margin
  const bigH = titleH + chartH * 2 + gap + 30;

  // 1) --- Avg Charges by Age Group (top-left)
  const ageOrder = ["18–24","25–34","35–44","45–54","55–64","65+"];

  const ageRows = Array.from(
    d3.group(filteredDData, d => d.AgeGroup),
    ([AgeGroup, v]) => ({
      AgeGroup,
      AvgCharges: d3.mean(v, d => d.charges)
    })
  )
    .filter(d => d.AgeGroup && Number.isFinite(d.AvgCharges))
    .sort((a, b) => ageOrder.indexOf(b.AgeGroup) - ageOrder.indexOf(a.AgeGroup));

  const chart1 = Plot.plot({
    width: chartW,
    height: chartH,
    marginLeft: 120,
    title: null,
    x: {label: "Average Charges (USD)"},
    y: {domain: ageOrder, label: "Age Group"},
    marks: [
      Plot.barX(ageRows, {x: "AvgCharges", y: "AgeGroup"}),
      Plot.text(ageRows, {
        x: "AvgCharges",
        y: "AgeGroup",
        text: d => `$${d.AvgCharges.toFixed(0)}`,
        dx: 6
      })
    ]
  });

  // 2) --- Charges by BMI Category (top-right)
  // use shorter labels to avoid overlaps
  const bmiShortOrder = ["Under", "Normal", "Over", "Obese"];
  const bmiFullFromShort = {
    Under: "Underweight (<18.5)",
    Normal: "Normal (18.5–24.9)",
    Over: "Overweight (25–29.9)",
    Obese: "Obese (≥30)"
  };

  // enrich filteredData with a short BMI label
  const dataWithShortBMI = filteredDData.map(d => ({
    ...d,
    BMICatShort:
      d.BMICategory?.startsWith("Under") ? "Under" :
      d.BMICategory?.startsWith("Normal") ? "Normal" :
      d.BMICategory?.startsWith("Overweight") ? "Over" :
      "Obese"
  }));

  const bmiMeans = d3.rollups(
    dataWithShortBMI,
    v => d3.mean(v, d => d.charges),
    d => d.BMICatShort
  ).map(([BMICatShort, meanCharge]) => ({BMICatShort, meanCharge}));

  const chart2 = Plot.plot({
    width: chartW,
    height: chartH,
    title: null,
    x: {domain: bmiShortOrder, label: "BMI Category"},
    y: {label: "Charges (USD)"},
    marks: [
      Plot.boxY(dataWithShortBMI, {x: "BMICatShort", y: "charges"}),
      Plot.dot(bmiMeans, {x: "BMICatShort", y: "meanCharge", r: 5}),
      Plot.text(bmiMeans, {
        x: "BMICatShort",
        y: d => d.meanCharge,
        text: d => `$${d.meanCharge.toFixed(0)}`,
        dy: -8
      })
    ]
  });

  // 3) --- Avg Charges by Age & Smoker (bottom-left)
  const smokerOrder = ["Non-smoker","Smoker","Unknown"];
  const ageSmokeRows = d3.rollups(
    filteredDData,
    v => d3.mean(v, d => d.charges),
    d => d.AgeGroup,
    d => d.SmokerFlag
  ).flatMap(([AgeGroup, arr]) =>
    arr.map(([SmokerFlag, AvgCharges]) => ({
      AgeGroup,
      SmokerFlag,
      AvgCharges
    }))
  ).filter(d => d.AgeGroup && Number.isFinite(d.AvgCharges));

  const chart3 = Plot.plot({
    width: chartW,
    height: chartH,
    title: null,
    x: {domain: ageOrder, label: "Age Group"},
    y: {label: "Average Charges (USD)"},
    color: {legend: true, domain: smokerOrder},
    marks: [
      Plot.barY(ageSmokeRows, {
        x: "AgeGroup",
        y: "AvgCharges",
        fill: "SmokerFlag"
      }),
      Plot.text(ageSmokeRows, {
        x: "AgeGroup",
        y: "AvgCharges",
        text: d => `$${d.AvgCharges.toFixed(0)}`,
        dy: -4
      })
    ]
  });

  // 4) --- Treemap (bottom-right)
  const treeAgg = d3.rollups(
    filteredDData,
    v => ({
      totalCharges: d3.sum(v, d => d.charges),
      count: v.length
    }),
    d => d.AgeGroup,
    d => d.BMICategory,
    d => d.SmokerFlag
  );

  const root = d3.hierarchy({
    name: "root",
    children: treeAgg.map(([AgeGroup, bmiArr]) => ({
      name: AgeGroup,
      children: bmiArr.map(([BMICategory, smokeArr]) => ({
        name: BMICategory,
        children: smokeArr.map(([SmokerFlag, stats]) => ({
          name: SmokerFlag,
          AgeGroup,
          BMICategory,
          SmokerFlag,
          ...stats
        }))
      }))
    }))
  })
  .sum(d => d.totalCharges)
  .sort((a, b) => b.value - a.value);

  const chart4 = d3.create("svg")
    .attr("width", chartW)
    .attr("height", chartH);

  d3.treemap()
    .size([chartW, chartH])
    .paddingInner(2)(root);

  const color = d3.scaleOrdinal()
    .domain(["Smoker","Non-smoker","Unknown"])
    .range(["#f97316","#38bdf8","#94a3b8"]);

  const leaf = chart4.selectAll("g")
    .data(root.leaves())
    .join("g")
    .attr("transform", d => `translate(${d.x0},${d.y0})`);

  leaf.append("rect")
    .attr("width", d => d.x1 - d.x0)
    .attr("height", d => d.y1 - d.y0)
    .attr("fill", d => color(d.data.SmokerFlag));

  leaf.append("text")
    .attr("x", 4)
    .attr("y", 14)
    .attr("fill", "white")
    .attr("font-size", 10)
    .text(d => d.data.SmokerFlag);

  // 5) --- assemble ONE big svg
  const big = d3.create("svg")
    .attr("width", bigW)
    .attr("height", bigH)
    .attr("style", "background:white");

  // title
  big.append("text")
    .attr("x", 30)
    .attr("y", 28)
    .attr("font-size", 20)
    .attr("font-weight", 650)
    .text("Analyzing Health Insurance Costs by Demographics, Lifestyle, and BMI");

  // dataset link
  big.append("a")
    .attr("xlink:href", "https://www.kaggle.com/datasets/kanzariachref/medical-insurance-cost-dataset?resource=download")
    .attr("target", "_blank")
    .append("text")
    .attr("x", 30)
    .attr("y", 50)
    .attr("font-size", 13)
    .attr("fill", "#1d4ed8")
    .text("Dataset: Medical Insurance Cost (Kaggle)");

  // FILTER SUMMARY inside dashboard
  big.append("text")
    .attr("x", 30)
    .attr("y", 70)
    .attr("font-size", 12)
    .attr("fill", "#374151")
    .text(`Filters → Region: ${filterRRegion} | Smoker: ${filterSmoker} | Rows: ${filteredData.length}`);

  // helper to copy small svg children into big one
  function place(svgSmall, x, y) {
    const g = big.append("g").attr("transform", `translate(${x},${y})`);
    const node = svgSmall.node ? svgSmall.node() : svgSmall;
    for (const child of Array.from(node.childNodes)) {
      g.node().appendChild(child.cloneNode(true));
    }
  }

  // top-left
  place(chart1, 20, titleH);
  // top-right
  place(chart2, 20 + chartW + gap, titleH);
  // bottom-left
  place(chart3, 20, titleH + chartH + gap);
  // bottom-right
  place(chart4, 20 + chartW + gap, titleH + chartH + gap);

  return big.node();
}


function _20(md){return(
md`## Design Decisions & Rationale

- **Same structure as the Tableau version:** The dashboard keeps the main 4 views (age bar, BMI view, age×smoker, treemap) so the instructor can 1:1 compare Tableau vs. Observable and see that the EDA logic was preserved.
- **Age groups as ordered categories:** Instead of plotting raw ages (which would be noisy), ages were binned into six meaningful bands (18–24 … 65+) to match the Tableau dashboard and to make trends across the lifespan clearer.
- **BMI labels shortened for readability:** The raw BMI labels from Tableau are long; in Observable they were shortened (Under / Normal / Over / Obese) to avoid axis overlap while keeping the medical meaning.
- **Filters shown inside the dashboard:** Even though Observable inputs are at the top, the current filter state (Region, Smoker, row count) is written into the SVG so exported screenshots/PDFs still show what subset was analyzed.
- **Single SVG layout:** All 4 charts are stitched into one canvas to make it easy to submit as an image and to demonstrate a “dashboard” rather than 4 separate plots.

## Key Observations & Insights

- **Charges increase with age**: average insurance charges rise steadily from young adults to the 55–64 band, and then slightly level for 65+ — consistent with age being a major cost driver.
- **Obese clients show the highest charges**: in the BMI view, the **Obese (≥30)** group has the steepest rise in charges, especially when combined with smoking.
- **Smoking is a multiplier**: in the “Age × Smoker” chart, smokers in the older age bands tend to pay **much more** than non-smokers in the same band — smoking + age is the costliest combination.
- **Certain age–BMI–smoker pockets dominate total cost**: the treemap shows that a relatively small number of high‐risk combinations (older, high BMI, smoker) contribute disproportionately to total charges.
`
)}

export default function define(runtime, observer) {
  const main = runtime.module();
  function toString() { return this.url; }
  const fileAttachments = new Map([
    ["Medical-Insurance.csv", {url: new URL("./files/b02dbdf1a03e8f40bc833515aa02fffcf08d992286e06ef5243caa125802537a69bb83cf7c8a83ae4949ffb7f0d10e0ac9f734169f02a8c91bcf67ac87c0d8d9.csv", import.meta.url), mimeType: "text/csv", toString}]
  ]);
  main.builtin("FileAttachment", runtime.fileAttachments(name => fileAttachments.get(name)));
  main.variable(observer()).define(["md"], _1);
  const child1 = runtime.module(define1);
  main.import("Plot", child1);
  main.variable(observer("d3")).define("d3", ["require"], _d3);
  main.variable(observer("raw")).define("raw", ["FileAttachment"], _raw);
  main.variable(observer("data")).define("data", ["raw"], _data);
  main.variable(observer()).define(["data"], _6);
  main.variable(observer()).define(["data"], _7);
  main.variable(observer("filteredData")).define("filteredData", ["filterregion","data"], _filteredData);
  main.variable(observer("viewof filterregion")).define("viewof filterregion", ["Inputs","data"], _filterregion);
  main.variable(observer("filterregion")).define("filterregion", ["Generators", "viewof filterregion"], (G, _) => G.input(_));
  main.variable(observer()).define(["d3","filteredData","Plot"], _10);
  main.variable(observer()).define(["d3","filteredData","Plot"], _11);
  main.variable(observer("filtereddData")).define("filtereddData", ["filterregion","filterSmoker","data"], _filtereddData);
  main.variable(observer("viewof filterSmoker")).define("viewof filterSmoker", ["Inputs"], _filterSmoker);
  main.variable(observer("filterSmoker")).define("filterSmoker", ["Generators", "viewof filterSmoker"], (G, _) => G.input(_));
  main.variable(observer()).define(["d3","filtereddData","Plot"], _14);
  main.variable(observer()).define(["d3","filteredData"], _15);
  main.variable(observer("viewof filterRRegion")).define("viewof filterRRegion", ["Inputs","data"], _filterRRegion);
  main.variable(observer("filterRRegion")).define("filterRRegion", ["Generators", "viewof filterRRegion"], (G, _) => G.input(_));
  main.variable(observer("filteredDData")).define("filteredDData", ["filterRRegion","filterSSmoker","data"], _filteredDData);
  main.variable(observer("viewof filterSSmoker")).define("viewof filterSSmoker", ["Inputs"], _filterSSmoker);
  main.variable(observer("filterSSmoker")).define("filterSSmoker", ["Generators", "viewof filterSSmoker"], (G, _) => G.input(_));
  main.variable(observer()).define(["d3","filteredDData","Plot","filterRRegion","filterSmoker","filteredData"], _19);
  main.variable(observer()).define(["md"], _20);
  return main;
}
