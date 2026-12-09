// Builds Smart_Agriculture_Project_Presentation.pptx from deck_data.json (measured results) and the
// notebook's PNG figures. Run from the project root:  node presentation/build_deck.js
const pptxgen = require("pptxgenjs");
const fs = require("fs");
const path = require("path");
const React = require("react");
const ReactDOMServer = require("react-dom/server");
const sharp = require("sharp");
const fa = require("react-icons/fa");
let applyTheme = async () => {}; // optional helper that writes theme colours into the deck
try { ({ applyTheme } = require(process.env.PPTX_APPLY_THEME || "/mnt/skills/public/pptx/scripts/apply_theme.js")); } catch (e) { console.log("apply_theme helper not found - deck keeps default theme colours"); }

const ROOT = path.resolve(__dirname, "..");
const IMG = (f) => path.join(ROOT, "outputs", "images", f);
const D = JSON.parse(fs.readFileSync(path.join(__dirname, "deck_data.json"), "utf8"));
const OUT = path.join(__dirname, "Smart_Agriculture_Project_Presentation.pptx");

const THEME = {
  name: "Smart Agriculture",
  headFontFace: "Cambria",
  bodyFontFace: "Calibri",
  colors: {
    dk1: "1B1F1A", lt1: "FFFFFF", dk2: "1F4D2B", lt2: "EEF3E8",
    accent1: "2C6E3A", accent2: "8DB360", accent3: "D9A21B", accent4: "8A5A2B",
    accent5: "2A78D6", accent6: "C4471A", hlink: "2A78D6", folHlink: "6B4F2A",
  },
};
const H = THEME.colors; // hex (for hex-only options)
const pct = (x, d = 1) => (100 * x).toFixed(d) + "%";
const f3 = (x) => Number(x).toFixed(3);

async function icon(Comp, color, size = 256) {
  const svg = ReactDOMServer.renderToStaticMarkup(React.createElement(Comp, { color: "#" + color, size: String(size) }));
  const buf = await sharp(Buffer.from(svg)).png().toBuffer();
  return "image/png;base64," + buf.toString("base64");
}
function imgSize(file) { // returns aspect ratio w/h from PNG header
  const b = fs.readFileSync(file);
  return b.readUInt32BE(16) / b.readUInt32BE(20);
}
function fitImage(slide, file, box, opts = {}) { // contain inside box, aligned top-left unless centered
  const ar = imgSize(file);
  let w = box.w, h = box.w / ar;
  if (h > box.h) { h = box.h; w = h * ar; }
  const x = opts.center === false ? box.x : box.x + (box.w - w) / 2;
  const y = opts.top ? box.y : box.y + (box.h - h) / 2;
  slide.addImage({ path: file, x, y, w, h, objectName: opts.name || path.basename(file) });
  return { x, y, w, h };
}

(async () => {
  const pres = new pptxgen();
  pres.layout = "LAYOUT_WIDE"; // 13.33 x 7.5
  pres.title = "Smart Agriculture Crop Classification - Project No. 42";
  pres.author = "[Author name]";
  pres.theme = { headFontFace: THEME.headFontFace, bodyFontFace: THEME.bodyFontFace };
  const C = pres.SchemeColor;

  // ---------- layouts ----------
  pres.defineSlideMaster({
    title: "TITLE_DARK", background: { color: C.text2 },
    objects: [
      { placeholder: { options: { name: "title", type: "title", x: 0.8, y: 2.0, w: 11.7, h: 1.9, fontFace: "Cambria", fontSize: 40, bold: true, color: C.background1, valign: "bottom", align: "left" }, text: "" } },
      { placeholder: { options: { name: "body", type: "body", x: 0.8, y: 4.05, w: 11.7, h: 1.2, fontFace: "Calibri", fontSize: 20, color: C.background2, valign: "top" }, text: "" } },
    ],
  });
  pres.defineSlideMaster({ title: "DARK_PLAIN", background: { color: C.text2 }, objects: [] });
  pres.defineSlideMaster({
    title: "CONTENT", background: { color: C.background1 },
    margin: [0.5, 0.6, 0.6, 0.6],
    objects: [
      { placeholder: { options: { name: "title", type: "title", x: 0.6, y: 0.35, w: 12.1, h: 0.85, fontFace: "Cambria", fontSize: 32, bold: true, color: C.text2, valign: "middle", margin: 0 }, text: "" } },
      { text: { text: "Project 42 · Smart Agriculture Crop Classification", options: { x: 0.6, y: 7.05, w: 8, h: 0.3, fontFace: "Calibri", fontSize: 10, color: "6B6F68", margin: 0 } } },
    ],
    slideNumber: { x: 12.2, y: 7.05, w: 0.5, h: 0.3, fontFace: "Calibri", fontSize: 10, color: "6B6F68", align: "right" },
  });

  const ic = {
    seed: await icon(fa.FaSeedling, H.accent1), seedW: await icon(fa.FaSeedling, "FFFFFF"),
    chart: await icon(fa.FaChartLine, "FFFFFF"), layer: await icon(fa.FaLayerGroup, "FFFFFF"),
    search: await icon(fa.FaSearch, "FFFFFF"), shield: await icon(fa.FaShieldAlt, "FFFFFF"),
    db: await icon(fa.FaDatabase, "FFFFFF"), cogs: await icon(fa.FaCogs, "FFFFFF"),
    gauge: await icon(fa.FaTachometerAlt, "FFFFFF"), warn: await icon(fa.FaExclamationTriangle, "FFFFFF"),
    book: await icon(fa.FaBookOpen, "FFFFFF"), flask: await icon(fa.FaFlask, "FFFFFF"),
    leaf: await icon(fa.FaLeaf, "FFFFFF"), tractor: await icon(fa.FaTractor, "FFFFFF"),
  };
  const circleIcon = (s, data, x, y, d, fill, name) => {
    s.addShape(pres.shapes.OVAL, { x, y, w: d, h: d, fill: { color: fill }, line: { color: fill }, objectName: name + " circle" });
    s.addImage({ data, x: x + d * 0.24, y: y + d * 0.24, w: d * 0.52, h: d * 0.52, objectName: name + " icon" });
  };
  const card = (s, x, y, w, h, name, fill = C.background2) =>
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w, h, rectRadius: 0.08, fill: { color: fill }, line: { color: fill }, objectName: name });
  const T = (s, text, o) => s.addText(text, Object.assign({ isTextBox: true, fontFace: "Calibri", fontSize: 15, color: C.text1, margin: 0, valign: "top" }, o));
  const content = (title, section) => { const s = pres.addSlide({ masterName: "CONTENT", sectionTitle: section }); s.addText(title, { placeholder: "title" }); return s; };
  const chartText = { catAxisLabelFontFace: "+mn-lt", valAxisLabelFontFace: "+mn-lt", dataLabelFontFace: "+mn-lt", titleFontFace: "+mn-lt", legendFontFace: "+mn-lt",
    catAxisLabelColor: "4A4F47", valAxisLabelColor: "4A4F47", dataLabelColor: "1B1F1A", catAxisLabelFontSize: 11, valAxisLabelFontSize: 10, dataLabelFontSize: 10, legendFontSize: 11 };

  const clf = D.clf, reg = D.reg, NB = clf["Gaussian NB"], KNN = clf["KNN"];

  // ---------- 1. Title ----------
  pres.addSection({ title: "Introduction" });
  let s = pres.addSlide({ masterName: "TITLE_DARK", sectionTitle: "Introduction" });
  circleIcon(s, ic.seedW, 0.8, 0.9, 0.9, C.accent1, "title");
  s.addText("Smart Agriculture: Explainable Crop Classification, Yield Prediction and Farm-Profile Clustering", { placeholder: "title" });
  s.addText("Project No. 42  ·  [Author name]  ·  [Roll number / Course]  ·  [Institution]", { placeholder: "body" });
  T(s, "All results in this deck are measured outputs of the executed project notebook.", { x: 0.8, y: 6.5, w: 11.7, h: 0.4, fontSize: 12, color: C.accent2 });
  s.addNotes("Title slide. Replace the bracketed placeholders with the presenter's details.");

  // ---------- 2. Introduction ----------
  s = content("Three questions a farmer or planner asks", "Introduction");
  const intro = [
    [ic.seedW, "Which crop suits this field?", "Soil nutrients (N, P, K, pH) and climate (temperature, humidity, rainfall) → one of 22 crops", C.accent1],
    [ic.chart, "What yield can I expect?", "Historical district-level yield (t/ha) from Government of India production statistics, 1997–2014", C.accent4],
    [ic.layer, "Which fields or districts are alike?", "Unsupervised grouping of agro-climatic records and district cropping patterns", C.accent3],
  ];
  intro.forEach(([icn, head, body, col], i) => {
    const x = 0.6 + i * 4.1;
    card(s, x, 1.6, 3.8, 3.4, "intro card " + i);
    circleIcon(s, icn, x + 0.35, 1.9, 0.9, col, "intro " + i);
    T(s, head, { x: x + 0.35, y: 3.0, w: 3.1, h: 0.8, fontFace: "Cambria", fontSize: 20, bold: true, color: C.text2 });
    T(s, body, { x: x + 0.35, y: 3.85, w: 3.1, h: 1.5, fontSize: 15 });
  });
  T(s, "This project answers all three with separate, honestly evaluated models, then combines them in one explainable decision-support dashboard.", { x: 0.6, y: 5.4, w: 12.1, h: 0.8, fontSize: 18, italic: true, color: C.accent1 });

  // ---------- 3. Problem statement ----------
  s = content("Problem statement", "Introduction");
  card(s, 0.6, 1.5, 6.3, 5.2, "problem card");
  T(s, [
    { text: "Crop choice is often made without systematic use of soil-test and climate information, and expected yields are rarely benchmarked against historical records.", options: { breakLine: true } },
    { text: " ", options: { breakLine: true, fontSize: 8 } },
    { text: "Project question (No. 42): ", options: { bold: true } },
    { text: "“Preprocess soil/crop datasets, apply regression for yield prediction, compare Naive Bayes vs. KNN, ensemble boosting for accuracy and cluster farms by crop type. Demo: crop classification dashboard.”", options: { italic: true } },
  ], { x: 0.95, y: 1.85, w: 5.6, h: 4.6, fontSize: 20, paraSpaceAfter: 6 });
  const probs = [
    [ic.warn, "Two unrelated datasets", "The soil/crop data has no location or year, so it cannot be merged with production records by row."],
    [ic.db, "Messy official statistics", "Mixed units (tonnes, bales, nuts), aggregate rows, missing and zero production."],
    [ic.search, "Accuracy alone is not trust", "A tool must show confidence, reasons and the limits of its data."],
  ];
  probs.forEach(([icn, head, body], i) => {
    const y = 1.55 + i * 1.75;
    circleIcon(s, icn, 7.3, y, 0.75, i === 0 ? C.accent6 : C.accent1, "problem " + i);
    T(s, head, { x: 8.25, y: y - 0.02, w: 4.4, h: 0.45, fontSize: 18, bold: true, color: C.text2 });
    T(s, body, { x: 8.25, y: y + 0.45, w: 4.4, h: 1.1, fontSize: 15 });
  });

  // ---------- 4. Objectives ----------
  s = content("Objectives", "Introduction");
  const objs = [
    ["Preprocess", "Leakage-safe, reproducible pipelines for both datasets"],
    ["Classify", "Naive Bayes vs. KNN, plus Decision Tree, Random Forest, Gradient Boosting, XGBoost"],
    ["Regress", "Historical yield (t/ha) with chronological train / validation / test years"],
    ["Cluster", "K-Means on agro-climatic records and district crop portfolios"],
    ["Explain & stress-test", "SHAP, permutation importance, noise / missing-value robustness, confidence flag, dashboard"],
  ];
  objs.forEach(([head, body], i) => {
    const y = 1.5 + i * 1.06;
    s.addShape(pres.shapes.OVAL, { x: 0.6, y, w: 0.75, h: 0.75, fill: { color: i % 2 ? C.accent2 : C.accent1 }, line: { color: i % 2 ? C.accent2 : C.accent1 }, objectName: "objective number " + (i + 1) });
    T(s, String(i + 1), { x: 0.6, y, w: 0.75, h: 0.75, fontSize: 22, bold: true, color: C.background1, align: "center", valign: "middle" });
    T(s, head, { x: 1.65, y: y + 0.02, w: 3.0, h: 0.7, fontFace: "Cambria", fontSize: 20, bold: true, color: C.text2, valign: "middle" });
    T(s, body, { x: 4.7, y: y + 0.02, w: 8.0, h: 0.7, fontSize: 16, valign: "middle" });
  });

  // ---------- 5. Existing approach & gap ----------
  pres.addSection({ title: "Approach" });
  s = content("Existing approaches and the gap this project addresses", "Approach");
  card(s, 0.6, 1.5, 5.9, 5.2, "existing card");
  T(s, "What the literature establishes", { x: 0.95, y: 1.75, w: 5.3, h: 0.5, fontFace: "Cambria", fontSize: 20, bold: true, color: C.text2 });
  T(s, [
    { text: "ML is widely applied to crop management, yield prediction and soil analysis (Liakos et al., 2018).", options: { bullet: true, breakLine: true } },
    { text: "Tree ensembles and neural networks are the most-used yield models; temperature, rainfall and soil type the most-used features (van Klompenburg et al., 2020).", options: { bullet: true, breakLine: true } },
    { text: "The Crop Recommendation benchmark is a popular public dataset for crop-suitability classifiers.", options: { bullet: true } },
  ], { x: 0.95, y: 2.35, w: 5.3, h: 4.2, fontSize: 16, paraSpaceAfter: 10 });
  T(s, "What this project adds (its own integration)", { x: 6.95, y: 1.6, w: 5.8, h: 0.5, fontFace: "Cambria", fontSize: 20, bold: true, color: C.accent1 });
  const gaps = [
    ["Strong baselines", "historical-median yield baseline, not only model vs. model"],
    ["Temporal validation", "test on later years (2013–14) never seen in training"],
    ["Robustness", "accuracy under noisy and missing soil inputs"],
    ["Honest coverage", "yield shown only when the model has the inputs it needs"],
  ];
  gaps.forEach(([h, b], i) => {
    const y = 2.25 + i * 1.1;
    s.addShape(pres.shapes.OVAL, { x: 6.95, y: y + 0.12, w: 0.3, h: 0.3, fill: { color: C.accent3 }, line: { color: C.accent3 }, objectName: "gap dot " + i });
    T(s, [{ text: h + ": ", options: { bold: true, color: C.text2 } }, { text: b }], { x: 7.45, y, w: 5.3, h: 0.95, fontSize: 16 });
  });
  s.addNotes("No systematic literature review was carried out; the contribution is framed as this project's integration and experiments, not as global novelty.");

  // ---------- 6. Methodology & architecture ----------
  s = content("Methodology and system architecture", "Approach");
  const box = (x, y, w, h, title, sub, fill, txt, name) => {
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w, h, rectRadius: 0.08, fill: { color: fill }, line: { color: fill }, objectName: name });
    T(s, [{ text: title, options: { bold: true, breakLine: true, fontSize: 15 } }, { text: sub, options: { fontSize: 12 } }],
      { x: x + 0.15, y: y + 0.1, w: w - 0.3, h: h - 0.2, color: txt, align: "center", valign: "middle" });
  };
  const arrow = (x1, y1, x2, y2, name) => s.addShape(pres.shapes.LINE, { x: x1, y: Math.min(y1, y2), w: x2 - x1, h: Math.max(Math.abs(y2 - y1), 0.001), flipV: y2 < y1, line: { color: "6B6F68", width: 1.5, endArrowType: "triangle" }, objectName: name });
  box(0.6, 1.75, 2.5, 1.3, "Crop Recommendation", "2,200 records · 7 features · 22 crops", C.background2, C.text1, "data crop");
  box(0.6, 3.55, 2.5, 1.3, "District production", "data.gov.in · 246,091 records", C.background2, C.text1, "data prod");
  box(0.6, 5.35, 2.5, 1.05, "State rainfall", "supplementary · ablation only", C.background2, C.text1, "data rain");
  box(3.7, 1.75, 2.4, 1.3, "Pipelines", "impute · scale · stratified split · 5-fold CV", C.accent2, C.text1, "prep clf");
  box(3.7, 3.55, 2.4, 1.3, "Cleaning audit", "units · aggregates · MAD outliers · year split", C.accent2, C.text1, "prep reg");
  box(6.7, 1.3, 2.6, 1.15, "Module 1 · Classify", "NB · KNN · DT · RF · GB · XGBoost", C.accent1, C.background1, "m1");
  box(6.7, 2.7, 2.6, 1.15, "Module 3 · Cluster", "K-Means · silhouette · elbow", C.accent3, C.text1, "m3");
  box(6.7, 4.1, 2.6, 1.15, "Module 2 · Yield", "baseline · LR · RF · HGB · XGBoost", C.accent4, C.background1, "m2");
  box(9.9, 2.0, 2.8, 2.6, "Decision-support layer", "top-3 crops + confidence flag · SHAP drivers · nearest cluster · gated yield estimate · coverage note", C.text2, C.background1, "decision");
  box(9.9, 5.0, 2.8, 1.2, "Streamlit dashboard", "app/dashboard.py", C.background2, C.text1, "dashboard");
  arrow(3.1, 2.4, 3.7, 2.4, "a1"); arrow(3.1, 4.2, 3.7, 4.2, "a2"); arrow(3.1, 5.85, 3.7, 4.6, "a3");
  arrow(6.1, 2.2, 6.7, 1.9, "a4"); arrow(6.1, 2.6, 6.7, 3.25, "a5"); arrow(6.1, 4.2, 6.7, 4.65, "a6");
  arrow(9.3, 1.9, 9.9, 2.6, "a7"); arrow(9.3, 3.25, 9.9, 3.3, "a8"); arrow(9.3, 4.65, 9.9, 4.0, "a9"); arrow(11.3, 4.6, 11.3, 5.0, "a10");
  T(s, "Datasets are never merged by row position: modules are linked only by an explicit crop-name map and user-supplied district context.", { x: 0.6, y: 6.55, w: 12.1, h: 0.4, fontSize: 13, italic: true, color: C.accent1 });

  // ---------- 7. Datasets ----------
  s = content("Datasets, sources and provenance", "Approach");
  const hdr = (t) => ({ text: t, options: { bold: true, color: H.lt1, fill: { color: H.dk2 }, fontSize: 13 } });
  const rows = [
    [hdr("Dataset"), hdr("Content"), hdr("Source / copy used"), hdr("Licence")],
    ["Crop Recommendation", "2,200 rows; N, P, K, temperature, humidity, pH, rainfall; 22 crops × 100", "Kaggle (A. Ingle); identical file from the author's GitHub (Harvestify)", "GPL-3.0 repo; redistributed"],
    ["District-wise, season-wise crop production", "246,091 rows; 33 states, 646 districts, 124 crops, 1997–2015; Area (ha), Production", "data.gov.in (DES, MoA&FW); unmodified mirror", "GODL-India; redistributed"],
    ["Crop yield in Indian states (supplementary)", "19,689 state-level rows, 1997–2020; only Annual_Rainfall used", "github.com/jainvandan7/crop-yield-ml", "No licence: not redistributed, downloaded at run time"],
  ];
  s.addTable(rows, { x: 0.6, y: 1.5, w: 12.1, colW: [2.6, 4.0, 3.3, 2.2], fontFace: "Calibri", fontSize: 13, color: H.dk1, valign: "middle",
    border: { type: "solid", pt: 0.75, color: "C9D3C2" }, fill: { color: "FFFFFF" }, rowH: [0.5, 1.0, 1.0, 1.0], margin: 0.08 });
  card(s, 0.6, 5.35, 12.1, 1.35, "provenance card");
  circleIcon(s, ic.shield, 0.85, 5.55, 0.9, C.accent1, "provenance");
  T(s, "Kaggle and data.gov.in were blocked from the build environment. SHA-256 hashes of every file are pinned in experiment_config.json and checked on each run. Audit finding: in the supplementary file, Fertilizer and Pesticide are just Area × one national constant per year, so they were not used.", { x: 2.0, y: 5.5, w: 10.5, h: 1.1, fontSize: 14, valign: "middle" });

  // ---------- 8. Preprocessing ----------
  s = content("Preprocessing: leakage-safe pipelines and a cleaning audit", "Approach");
  const au = D.audit.slice(1);
  const lab = { "Drop missing Production": "Missing production", "Drop Production == 0": "Zero production", "Drop crops not measured in tonnes": "Non-tonne units", "Drop aggregate rows": "Aggregate rows",
    "Drop Area < 1 ha": "Area < 1 ha", "Drop partial year 2015": "Partial year 2015" };
  const auLab = au.map((r) => lab[r.step] || (r.step.startsWith("Keep") ? "Rare crops" : "MAD outliers"));
  s.addChart(pres.charts.BAR, [{ name: "Records removed", labels: auLab, values: au.map((r) => r.removed) }], Object.assign({
    x: 0.6, y: 1.45, w: 6.6, h: 4.9, barDir: "bar", catAxisOrientation: "maxMin", chartColors: [H.accent4], showValue: true, dataLabelPosition: "outEnd",
    dataLabelFormatCode: "#,##0", valAxisLabelFormatCode: "#,##0", showLegend: false, showTitle: true,
    title: `Yield records removed per cleaning step (${D.audit[0].rows.toLocaleString("en-US")} → ${D.audit[D.audit.length - 1].rows.toLocaleString("en-US")})`, titleFontSize: 13, titleColor: H.dk2,
    valGridLine: { color: "E2E6DE", size: 0.5 }, catGridLine: { style: "none" }, barGapWidthPct: 45 }, chartText));
  const pp = [
    ["Classification", "Stratified 70/15/15 split (1,540 / 330 / 330). Median imputer + scaler inside Pipeline/ColumnTransformer; tuned by 5-fold CV on train only."],
    ["Regression", "Yield = Production / Area (t/ha), trained on log(1+yield). Chronological split: train 1997–2010, validation 2011–12, test 2013–14. Production never an input."],
    ["Encoding", "One-hot for linear model; cross-fitted TargetEncoder for 646 districts and crop×district keys."],
    ["Outliers", "Soil/climate outliers kept (crop-specific regimes). Yield MAD rule fitted on training years; results also reported without it."],
  ];
  pp.forEach(([h, b], i) => {
    const y = 1.45 + i * 1.3;
    T(s, h, { x: 7.6, y, w: 5.1, h: 0.4, fontSize: 17, bold: true, color: C.accent1 });
    T(s, b, { x: 7.6, y: y + 0.4, w: 5.1, h: 0.85, fontSize: 14 });
  });

  // ---------- 9. Classification ----------
  pres.addSection({ title: "Results" });
  s = content("Crop classification: Naive Bayes vs. KNN and boosting", "Results");
  const order = ["Gaussian NB", "KNN", "Decision Tree", "Random Forest", "Gradient Boosting", "XGBoost"];
  s.addChart(pres.charts.BAR, [
    { name: "Test accuracy", labels: order, values: order.map((n) => clf[n].acc) },
    { name: "CV macro-F1 (train)", labels: order, values: order.map((n) => clf[n].cv) },
  ], Object.assign({ x: 0.6, y: 1.45, w: 7.4, h: 4.6, barDir: "col", barGrouping: "clustered", chartColors: [H.accent1, H.accent2],
    valAxisMinVal: 0.94, valAxisMaxVal: 1.0, valAxisMajorUnit: 0.01, valAxisLabelFormatCode: "0.00", showValue: true, dataLabelFormatCode: "0.000", dataLabelPosition: "outEnd", dataLabelFontSize: 9,
    showLegend: true, legendPos: "t", valGridLine: { color: "E2E6DE", size: 0.5 }, catGridLine: { style: "none" }, barGapWidthPct: 40 }, chartText));
  T(s, `Test set n = 330. Axis starts at 0.94 to show differences; all models are ≥ ${pct(Math.min(...order.map((n) => clf[n].acc)))}.`, { x: 0.6, y: 6.1, w: 7.4, h: 0.5, fontSize: 12, color: "4A4F47" });
  card(s, 8.4, 1.45, 4.3, 2.65, "nb vs knn card");
  T(s, "Naive Bayes vs. KNN", { x: 8.7, y: 1.6, w: 3.8, h: 0.45, fontFace: "Cambria", fontSize: 19, bold: true, color: C.text2 });
  T(s, [{ text: `${pct(NB.acc)} vs ${pct(KNN.acc)}`, options: { fontSize: 30, bold: true, color: C.accent1, breakLine: true } },
        { text: `test accuracy (${NB.n_correct} vs ${KNN.n_correct} of 330). Exact McNemar p = ${D.mcnemar_p.toFixed(3)}: NB is better but not significantly at 5 %.`, options: { fontSize: 14 } }],
    { x: 8.7, y: 2.1, w: 3.8, h: 1.9 });
  card(s, 8.4, 4.3, 4.3, 2.3, "boosting card");
  T(s, "Ensemble boosting", { x: 8.7, y: 4.45, w: 3.8, h: 0.45, fontFace: "Cambria", fontSize: 19, bold: true, color: C.text2 });
  T(s, `Gradient Boosting ${pct(clf["Gradient Boosting"].acc)}, XGBoost ${pct(clf["XGBoost"].acc)} on test. Deployed: ${D.deployed} (pre-declared rule: TreeSHAP-compatible, within 0.005 of best validation F1).`,
    { x: 8.7, y: 4.95, w: 3.8, h: 1.6, fontSize: 14 });

  // ---------- 10. Yield regression ----------
  s = content("Yield regression on unseen years (2013–2014)", "Results");
  const ro = ["Historical median baseline", "Linear Regression", "HistGradientBoosting", "XGBoost", "Random Forest"];
  const rl = ["Baseline (hist. median)", "Linear Regression", "HistGradientBoosting", "XGBoost", "Random Forest"];
  s.addChart(pres.charts.BAR, [{ name: "Test MAE (t/ha)", labels: rl, values: ro.map((n) => reg[n].MAE) }], Object.assign({
    x: 0.6, y: 1.45, w: 5.6, h: 3.6, barDir: "bar", catAxisOrientation: "maxMin", chartColors: [H.accent4], showValue: true, dataLabelPosition: "outEnd",
    dataLabelFormatCode: "0.000", valAxisLabelFormatCode: "0.0", showLegend: false, showTitle: true, title: "Mean absolute error, t/ha (lower is better)", titleFontSize: 13, titleColor: H.dk2,
    valGridLine: { color: "E2E6DE", size: 0.5 }, catGridLine: { style: "none" }, barGapWidthPct: 45 }, chartText));
  const rf = reg[D.selected_reg], bl = reg["Historical median baseline"];
  const stat = (x, big, small, col) => { T(s, big, { x, y: 5.2, w: 1.8, h: 0.65, fontSize: 30, bold: true, color: col }); T(s, small, { x, y: 5.85, w: 1.8, h: 0.75, fontSize: 12, color: "4A4F47" }); };
  stat(0.6, f3(rf.MAE), `MAE t/ha, ${D.selected_reg} (selected)`, C.accent1);
  stat(2.5, rf.R2.toFixed(2), "R² on t/ha scale", C.accent1);
  stat(4.4, f3(bl.MAE), "MAE of historical-median baseline", C.accent4);
  fitImage(s, IMG("13_regression_actual_vs_predicted.png"), { x: 6.6, y: 1.45, w: 6.1, h: 3.1 }, { top: true });
  T(s, [
    { text: `Improves on the baseline by ${pct(1 - rf.MAE / bl.MAE, 0)} pooled, more within major crops (rice ${pct(1 - D.per_crop.Rice.model / D.per_crop.Rice.base, 0)}, maize ${pct(1 - D.per_crop.Maize.model / D.per_crop.Maize.base, 0)} lower MAE).`, options: { bullet: true, breakLine: true } },
    { text: `State-year rainfall did not help (MAE ${f3(D.abl.without)} → ${f3(D.abl.with_)}).`, options: { bullet: true, breakLine: true } },
    { text: "Inputs are district, crop, season, year and area only: estimates are historical district averages, not field-level forecasts.", options: { bullet: true } },
  ], { x: 6.6, y: 4.7, w: 6.1, h: 2.0, fontSize: 14, paraSpaceAfter: 4 });

  // ---------- 11. Clustering & explainability ----------
  s = content("Clustering by crop type and model explainability", "Results");
  fitImage(s, IMG("18_kmeans_clusters_pca_and_silhouette.png"), { x: 0.6, y: 1.4, w: 6.2, h: 2.75 }, { top: true });
  T(s, [
    { text: `Silhouette optimum k = ${D.km.k_opt} (${f3(D.km.sil_opt)}) only isolates apple + grapes (ARI ${D.km.ari_opt.toFixed(2)}).`, options: { bullet: true, breakLine: true } },
    { text: `Fine-grained k = ${D.km.k_fine} (best k ≥ 3, post hoc): silhouette ${f3(D.km.sil_fine)}, NMI with crop type ${D.km.nmi_fine.toFixed(2)} — e.g. a pulses cluster, a rice/jute high-rainfall cluster, a chickpea-only cool/dry cluster.`, options: { bullet: true, breakLine: true } },
    { text: `${D.district.n} districts form ${D.district.k} broad cropping zones (silhouette ${D.district.sil.toFixed(2)}): rice–wheat, wheat/gram/diversified, rice–groundnut.`, options: { bullet: true } },
  ], { x: 0.6, y: 4.3, w: 6.2, h: 2.5, fontSize: 14, paraSpaceAfter: 4 });
  fitImage(s, IMG("21_shap_global_and_per_crop_importance.png"), { x: 7.1, y: 1.4, w: 5.6, h: 2.75 }, { top: true });
  T(s, [
    { text: "TreeSHAP (Random Forest): rainfall or humidity is the main driver for 13 of 22 crops; N for maize, cotton, coffee, jute; K for apple, grapes, orange.", options: { bullet: true, breakLine: true } },
    { text: "Permutation importance confirms humidity and rainfall matter for NB, KNN and RF alike.", options: { bullet: true } },
  ], { x: 7.1, y: 4.3, w: 5.6, h: 2.5, fontSize: 14, paraSpaceAfter: 4 });

  // ---------- 12. Actual experimental results (robustness + confidence) ----------
  s = content("Results under stress: noise, missing data and confidence", "Results");
  const lv = ["0.0", "0.05", "0.1", "0.2", "0.3"];
  const pal = [H.accent1, H.accent6, H.accent3, H.accent5, H.accent4, "6B6F68"];
  s.addChart(pres.charts.LINE, order.map((n) => ({ name: n, labels: ["0 %", "5 %", "10 %", "20 %", "30 %"], values: lv.map((l) => D.rob.noise[n][l]) })), Object.assign({
    x: 0.6, y: 1.45, w: 7.3, h: 4.7, chartColors: pal, lineSize: 2, lineDataSymbol: "circle", lineDataSymbolSize: 7,
    valAxisMinVal: 0.6, valAxisMaxVal: 1.0, valAxisMajorUnit: 0.1, valAxisLabelFormatCode: "0%", showLegend: true, legendPos: "b",
    showTitle: true, title: "Test accuracy vs. Gaussian noise (% of training std, mean of 10 repeats)", titleFontSize: 13, titleColor: H.dk2,
    valGridLine: { color: "E2E6DE", size: 0.5 }, catGridLine: { style: "none" } }, chartText));
  const drop = (n, k) => (100 * (D.rob[k][n]["0.0"] - D.rob[k][n]["0.3"])).toFixed(0);
  const big = (y, v, t, col) => { T(s, v, { x: 8.4, y, w: 4.3, h: 0.65, fontSize: 30, bold: true, color: col }); T(s, t, { x: 8.4, y: y + 0.65, w: 4.3, h: 0.6, fontSize: 13, color: "4A4F47" }); };
  big(1.45, `−${drop("KNN", "noise")} pts`, "KNN accuracy at 30 % noise: the most robust model", C.accent1);
  big(2.85, `−${drop("Random Forest", "noise")} to −${drop("Gradient Boosting", "noise")} pts`, "Tree ensembles at 30 % noise (Random Forest to Gradient Boosting): sharp splits are fragile", C.accent6);
  big(4.25, pct(D.coverage), `of test records above the ${D.threshold} confidence threshold — all correct; true crop always in the top 3 (top-3 accuracy ${pct(D.top3, 0)})`, C.accent4);
  T(s, `With 30 % of values missing, all models lose ${Math.min(...order.map((n) => +drop(n, "missing")))}–${Math.max(...order.map((n) => +drop(n, "missing")))} points.`, { x: 8.4, y: 5.75, w: 4.3, h: 0.8, fontSize: 13, italic: true, color: C.text2 });

  // ---------- 13. Novelty & contribution ----------
  pres.addSection({ title: "Contribution" });
  s = content("Contribution: an explainable decision-support layer", "Contribution");
  fitImage(s, IMG("26_decision_support_examples.png"), { x: 0.6, y: 1.35, w: 12.1, h: 3.4 }, { top: true });
  const contrib = [
    [ic.layer, "Three complementary modules", "Classification, yield regression and clustering — never merged by row."],
    [ic.search, "Explanations per decision", "Top-3 crops, local SHAP drivers and nearest agro-climatic cluster."],
    [ic.gauge, "Confidence & coverage", "Validation-chosen low-confidence flag; yield shown only with district context."],
    [ic.flask, "Measured robustness", "Noise and missing-value experiments for every classifier."],
  ];
  contrib.forEach(([icn, h, b], i) => {
    const x = 0.6 + i * 3.08;
    circleIcon(s, icn, x, 5.0, 0.7, [C.accent1, C.accent4, C.accent3, C.text2][i], "contrib " + i);
    T(s, h, { x: x + 0.85, y: 4.95, w: 2.1, h: 0.85, fontSize: 15, bold: true, color: C.text2, valign: "middle" });
    T(s, b, { x, y: 5.9, w: 2.9, h: 1.0, fontSize: 14 });
  });
  s.addNotes("Framed as this project's integration and experimental contribution, not as a claim of novelty in the global literature.");

  // ---------- 14. Limitations & conclusion ----------
  s = pres.addSlide({ masterName: "DARK_PLAIN", sectionTitle: "Contribution" });
  T(s, "Limitations and conclusion", { x: 0.6, y: 0.45, w: 12.1, h: 0.8, fontFace: "Cambria", fontSize: 32, bold: true, color: C.background1 });
  T(s, "Limitations", { x: 0.6, y: 1.45, w: 5.8, h: 0.5, fontFace: "Cambria", fontSize: 20, bold: true, color: C.accent3 });
  T(s, [
    { text: "Crop data is a curated benchmark (100 rows/crop, no location or date): near-perfect scores do not prove field accuracy.", options: { bullet: true, breakLine: true } },
    { text: "Yield model uses district aggregates 1997–2014 with no soil or district weather data.", options: { bullet: true, breakLine: true } },
    { text: "Bale/nut-measured crops excluded; fine-grained cluster count chosen post hoc.", options: { bullet: true, breakLine: true } },
    { text: "Decision support only — recommendations should be checked by agronomists.", options: { bullet: true } },
  ], { x: 0.6, y: 2.1, w: 5.8, h: 4.8, fontSize: 18, color: C.background2, paraSpaceAfter: 14 });
  T(s, "Conclusion", { x: 6.9, y: 1.45, w: 5.8, h: 0.5, fontFace: "Cambria", fontSize: 20, bold: true, color: C.accent3 });
  T(s, [
    { text: `All classifiers ≥ ${pct(Math.min(...order.map((n) => clf[n].acc)))}; NB beat KNN (${pct(NB.acc)} vs ${pct(KNN.acc)}); boosting reached ${pct(clf["Gradient Boosting"].acc)}.`, options: { bullet: true, breakLine: true } },
    { text: `Under noise, the ranking flips: KNN stays robust while tree models drop 25–39 points.`, options: { bullet: true, breakLine: true } },
    { text: `Yield on unseen years: MAE ${f3(rf.MAE)} t/ha, R² ${rf.R2.toFixed(2)}, ahead of a strong historical baseline.`, options: { bullet: true, breakLine: true } },
    { text: "Future: geo-tagged soil-health-card validation, district weather data, probability calibration.", options: { bullet: true } },
  ], { x: 6.9, y: 2.1, w: 5.8, h: 4.8, fontSize: 18, color: C.background1, paraSpaceAfter: 14 });

  // ---------- 15. References ----------
  s = content("References", "Contribution");
  const refs = [
    "Ingle, A. (2020). Crop Recommendation Dataset. Kaggle. kaggle.com/datasets/atharvaingle/crop-recommendation-dataset",
    "Directorate of Economics & Statistics, MoA&FW, Govt. of India. District-wise, season-wise crop production statistics. data.gov.in",
    "Jain, V. crop-yield-ml (IEEE Xplore doc. 11254098). github.com/jainvandan7/crop-yield-ml",
    "Pedregosa, F., et al. (2011). Scikit-learn: Machine learning in Python. JMLR, 12, 2825–2830.",
    "Chen, T., & Guestrin, C. (2016). XGBoost: A scalable tree boosting system. KDD '16, 785–794.",
    "Breiman, L. (2001). Random forests. Machine Learning, 45(1), 5–32.",
    "Friedman, J. H. (2001). Greedy function approximation: A gradient boosting machine. Annals of Statistics, 29(5), 1189–1232.",
    "Lundberg, S. M., & Lee, S.-I. (2017). A unified approach to interpreting model predictions. NeurIPS 30.",
    "Lundberg, S. M., et al. (2020). From local explanations to global understanding with explainable AI for trees. Nature Machine Intelligence, 2, 56–67.",
    "Rousseeuw, P. J. (1987). Silhouettes. Journal of Computational and Applied Mathematics, 20, 53–65.",
    "Dietterich, T. G. (1998). Approximate statistical tests for comparing supervised classification learning algorithms. Neural Computation, 10(7), 1895–1923.",
    "Liakos, K. G., et al. (2018). Machine learning in agriculture: A review. Sensors, 18(8), 2674.",
    "van Klompenburg, T., Kassahun, A., & Catal, C. (2020). Crop yield prediction using machine learning: A systematic literature review. Computers and Electronics in Agriculture, 177, 105709.",
  ];
  T(s, refs.map((r, i) => ({ text: r, options: { bullet: { type: "number" }, breakLine: i < refs.length - 1 } })),
    { x: 0.6, y: 1.4, w: 12.1, h: 5.5, fontSize: 14, paraSpaceAfter: 4 });

  await pres.writeFile({ fileName: OUT });
  await applyTheme(OUT, THEME);
  console.log("wrote", OUT);
})();
