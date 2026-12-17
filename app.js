(function () {
  const DATA = window.DEMO_DATA;
  if (!DATA) {
    console.error("DEMO_DATA missing.");
    return;
  }

  /* =========================================================
     1. METHOD PIPELINE (Hover preview + Click to open detail)
     ========================================================= */
  const METHOD_STEPS = [
    {
      step: "STAGE 01",
      title: "Weibo Crawling & Event-Relevance Screening",
      preview:
        "Collected 125,913 unique Weibo posts (Feb 25 – Mar 25, 2024) using six entity keywords. Two coders achieved Krippendorff's α = 0.920 on a 300-post blind test; fine-tuned Qwen3.5-9B (LoRA) reached 94.04% accuracy (Macro-F1 = 0.937) on 1,041 held-out posts.",
      renderDetail(container) {
        container.innerHTML = `
          <span class="kicker">STAGE 01 · Data Collection &amp; Event-Relevance Screening</span>
          <h2>Weibo Corpus Collection &amp; Supervised Relevance Filtering</h2>
          <p class="lead" style="font-size:15px;">Keyword-based retrieval ("Wahaha", "Nongfu Spring", "Zong Qinghou", "Zhong Shanshan", "Zhong Shuzi", "Oriental Leaf") captures substantial off-topic noise. Following Törnberg (2024), we audited 6,195 posts, augmented training with 48 contrastive boundary pairs, and fine-tuned Qwen3.5-9B (LoRA, BF16) to screen the remaining 119,718 posts.</p>
          <h3>Corpus Filtering Funnel</h3>
          <div id="modal-funnel-chart" style="width:100%; height:200px;"></div>
          <h3>Event-Relevance Test Performance (Qwen3.5-9B LoRA, n = 1,041)</h3>
          <table class="data-table">
            <thead>
              <tr><th>Class</th><th>Precision</th><th>Recall</th><th>F1</th><th>Accuracy</th><th>ROC-AUC</th><th>Support</th></tr>
            </thead>
            <tbody>
              <tr><td>Class 0 (Irrelevant)</td><td>0.939</td><td>0.966</td><td>0.952</td><td>—</td><td>—</td><td>640</td></tr>
              <tr><td>Class 1 (Event-Relevant)</td><td>0.943</td><td>0.900</td><td>0.921</td><td>—</td><td>—</td><td>401</td></tr>
              <tr class="highlight-row"><td>Overall / Macro Avg.</td><td>0.941</td><td>0.933</td><td>0.937</td><td>94.04%</td><td>0.9870</td><td>1,041</td></tr>
            </tbody>
          </table>
          <p style="font-size:13px; color:var(--ink-muted);">Note: Inter-coder reliability reached Krippendorff's α = 0.920 (n = 300). During batch inference, 91.84% of predicted relevant posts had confidence p ≥ 0.90.</p>
        `;
        const funnelData = [
          { label: "1. Raw deduplicated corpus (6 keywords)", n: 125913, pct: "100%", color: "#9ca3af" },
          { label: "2. Event-relevant posts (Qwen3.5-9B)", n: 50367, pct: "40.0%", color: "#4b5563" },
          { label: "3. Multi-level retweet chains removed (//@)", n: 41867, pct: "33.3%", color: "#111111" }
        ];
        const svg = d3.select("#modal-funnel-chart").append("svg").attr("viewBox", "0 0 760 185").style("width", "100%").style("height", "185px");
        const x = d3.scaleLinear().domain([0, 130000]).range([0, 410]);
        const g = svg.selectAll("g").data(funnelData).enter().append("g").attr("transform", (d, i) => `translate(0, ${i * 56 + 14})`);
        g.append("text").attr("x", 0).attr("y", 21).attr("font-size", 12.5).attr("font-weight", 600).attr("fill", "#111111").text(d => d.label);
        g.append("rect").attr("x", 285).attr("y", 4).attr("height", 26).attr("rx", 4).attr("fill", d => d.color).attr("width", 0)
          .transition().duration(550).attr("width", d => x(d.n));
        g.append("text").attr("x", d => 295 + x(d.n)).attr("y", 21).attr("font-size", 12.5).attr("font-weight", 700).attr("fill", "#111111")
          .text(d => `${d.n.toLocaleString()} (${d.pct})`);
      }
    },
    {
      step: "STAGE 02",
      title: "Four-Class Stance Classification & Benchmarks",
      preview:
        "Removed nested retweet chains (//@) to eliminate stance ambiguity, retaining 41,867 posts. Human coders achieved α = 0.83 on the 300-post pilot and annotated 4,000 stratified posts. DeepSeek-V4.1-Flash (39-shot) achieved 83.07% accuracy across all 4 stances.",
      renderDetail(container) {
        container.innerHTML = `
          <span class="kicker">STAGE 02 · Four-Class Stance Classification</span>
          <h2>Stance Classification Benchmarks &amp; Corpus Distribution</h2>
          <p class="lead" style="font-size:15px;">To separate tributes to Zong Qinghou and positive mentions of Wahaha (Class 2) from overt attacks on Nongfu Spring (Class 1), we implemented a four-class stance schema and evaluated three modeling paradigms on the 685-post held-out test set.</p>
          <h3>Final Corpus Stance Distribution (N = 41,867)</h3>
          <div id="modal-stance-chart" style="width:100%; height:185px;"></div>
          <h3>Model Comparison on Held-Out Test Set (n = 685, No Retweet Chains)</h3>
          <table class="data-table">
            <thead>
              <tr><th>Model</th><th>Accuracy</th><th>Macro-F1</th><th>Class 0 F1</th><th>Class 1 F1</th><th>Class 2 F1</th><th>Class 3 F1</th></tr>
            </thead>
            <tbody>
              <tr><td>Chinese RoBERTa (Baseline)</td><td>68.47%</td><td>0.69</td><td>0.66</td><td>0.63</td><td>0.82</td><td>0.65</td></tr>
              <tr><td>Qwen3.5-9B (LoRA + Calibration)</td><td>80.00%</td><td>0.80</td><td>0.74</td><td>0.81</td><td>0.87</td><td>0.80</td></tr>
              <tr class="highlight-row"><td>DeepSeek-V4.1-Flash (39-Shot, Full Corpus)</td><td>83.07%</td><td>0.83</td><td>0.77</td><td>0.82</td><td>0.90</td><td>0.84</td></tr>
              <tr><td>Latest Extension: Qwen3.5-27B Multi-Task LoRA</td><td><strong>84.53%</strong></td><td><strong>0.85</strong></td><td colspan="4" style="color:var(--ink-muted);">Decomposed into object, mobilization, and mourning sub-tasks</td></tr>
            </tbody>
          </table>
          <p style="font-size:13px; color:var(--ink-secondary);"><strong>Key pragmatic gains over RoBERTa:</strong> LLMs reliably resolved sarcasm/irony (e.g., "At this rate Eason Chan's <em>Under Mount Fuji</em> will be banned too"), hashtag interference (posts using #NongfuSpring# while only paying tribute to Wahaha), and neutral market jokes.</p>
        `;
        const svg = d3.select("#modal-stance-chart").append("svg").attr("viewBox", "0 0 760 175").style("width", "100%").style("height", "175px");
        const x = d3.scaleLinear().domain([0, 12500]).range([0, 410]);
        const g = svg.selectAll("g").data(DATA.meta.stances).enter().append("g").attr("transform", (d, i) => `translate(0, ${i * 40 + 10})`);
        g.append("text").attr("x", 0).attr("y", 19).attr("font-size", 12.5).attr("font-weight", 600).attr("fill", "#111111").text(d => `Class ${d.id} · ${d.name}`);
        g.append("rect").attr("x", 240).attr("y", 4).attr("height", 22).attr("rx", 4).attr("fill", d => d.color).attr("width", 0)
          .transition().duration(550).attr("width", d => x(d.n));
        g.append("text").attr("x", d => 250 + x(d.n)).attr("y", 19).attr("font-size", 12.5).attr("font-weight", 700).attr("fill", "#111111")
          .text(d => `${d.n.toLocaleString()} (${d.pct}%)`);
      }
    },
    {
      step: "STAGE 03",
      title: "LLooM × ANTMN Inductive Frame Reconstruction",
      preview:
        "Instead of lexical topic models (LDA/BERTopic) that miss Chinese irony, puns, and idioms, we paired LLooM concept induction (Lam et al., 2024) with ANTMN network clustering (Walter & Ophir, 2019) to operationalize Van Gorp's (2010) three-step inductive framing at scale.",
      renderDetail(container) {
        container.innerHTML = `
          <span class="kicker">STAGE 03 · Van Gorp (2010) × LLooM × ANTMN</span>
          <h2>Meaning-Centered Inductive Framing Pipeline</h2>
          <p class="lead" style="font-size:15px;">We executed the pipeline <strong>independently within each stance</strong> (Stances 1, 2, and 3; N = 30,579) so emergent concepts capture each camp's internal logic rather than conflating opposing stances.</p>
          <table class="data-table">
            <thead>
              <tr><th>Van Gorp (2010) Step</th><th>Computational Operation</th><th>Implementation &amp; Validation</th></tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>1. Open Coding</strong></td>
                <td>LLooM Four-Operator Pipeline:<br />Distill → Cluster → Synthesize → Score</td>
                <td>DeepSeek-Flash bullet distillation → BGE-base-zh + HDBSCAN clustering → DeepSeek-V4-Pro synthesized 59 candidate concepts → human curation pruned redundancies and refined 8 complex prompts with contrastive examples → <strong>38 finalized concepts</strong> (25 core across Stances 1–3) → Qwen3-14B (vLLM) zero-shot scoring, binarized at <strong>score ≥ 0.75</strong>.</td>
              </tr>
              <tr>
                <td><strong>2. Axial Coding</strong></td>
                <td>Qualitative grouping into Meaning Axes</td>
                <td>Organized open concepts by substantive target and analytical level into overarching axes of meaning (4 axes in Stance 1, 4 axes in Stance 3, 3 axes in Stance 2).</td>
              </tr>
              <tr>
                <td><strong>3. Selective Coding</strong></td>
                <td>ANTMN Positive-Phi Network + Louvain</td>
                <td>Constructed within-stance concept co-occurrence networks weighted by positive Phi (Φ+) and applied Louvain community detection (cross-checked with Walktrap, multi-tag posts, long posts ≥ 100 chars, and author-pooled texts, r = 0.999).</td>
              </tr>
            </tbody>
          </table>
        `;
      }
    },
    {
      step: "STAGE 04",
      title: "Discursive Polarization & Temporal Escalation",
      preview:
        "Synthesized static frame packages across Brüggemann & Meyer's (2023) three ideological dimensions, then disaggregated daily post counts and within-stance concept shares (Feb 25 – Mar 18) to test sequential emergence and radicalization.",
      renderDetail(container) {
        container.innerHTML = `
          <span class="kicker">STAGE 04 · Analytical Framework &amp; Temporal Testing</span>
          <h2>From Static Framing Asymmetry to Temporal Escalation</h2>
          <p class="lead" style="font-size:15px;">Our final stage integrates structural comparison (RQ1) with longitudinal tracking (RQ2):</p>
          <ul style="font-size:14px; color:var(--ink-secondary); padding-left:20px;">
            <li><strong>RQ1 (Static Ideological Polarization):</strong> Compares Anti-Nongfu and Pro-Nongfu frame packages across <em>Problem Definitions</em>, <em>Epistemic Assumptions</em>, and <em>Evaluative Statements</em> (Brüggemann &amp; Meyer, 2023).</li>
            <li><strong>RQ2 (Temporal Dynamics &amp; Radicalization):</strong> Tracks four empirical signals—(1) mourning-to-attack crossover and 4-day lag, (2) polarized camps overtaking mourning, (3) shifting shares of corporate vs. US/Japan nationalist attacks inside Stance 1, and (4) rising anti-populism and cyberbullying warnings inside Stance 3.</li>
          </ul>
          <div style="margin-top:20px;">
            <button class="btn-primary" id="jump-to-results">Explore Key Findings Below ↓</button>
          </div>
        `;
        const btn = container.querySelector("#jump-to-results");
        if (btn) {
          btn.addEventListener("click", () => {
            closeModal();
            document.getElementById("frames").scrollIntoView({ behavior: "smooth" });
          });
        }
      }
    }
  ];

  let activeStep = 0;
  const pipeNodes = document.querySelectorAll(".pipe-node");
  const previewTitle = document.getElementById("preview-title");
  const previewDesc = document.getElementById("preview-desc");
  const openStepBtn = document.getElementById("open-step-modal");
  const modalBackdrop = document.getElementById("modal-backdrop");
  const modalContent = document.getElementById("modal-content");
  const modalClose = document.getElementById("modal-close");

  function setPreview(idx) {
    activeStep = idx;
    pipeNodes.forEach((el, i) => el.classList.toggle("active", i === idx));
    const item = METHOD_STEPS[idx];
    previewTitle.textContent = `${item.step} · ${item.title}`;
    previewDesc.textContent = item.preview;
  }

  function openModal(idx) {
    METHOD_STEPS[idx].renderDetail(modalContent);
    modalBackdrop.classList.add("open");
    modalBackdrop.setAttribute("aria-hidden", "false");
  }

  function closeModal() {
    modalBackdrop.classList.remove("open");
    modalBackdrop.setAttribute("aria-hidden", "true");
  }

  pipeNodes.forEach((node, idx) => {
    node.addEventListener("mouseenter", () => setPreview(idx));
    node.addEventListener("click", () => {
      if (activeStep === idx) openModal(idx);
      else setPreview(idx);
    });
  });
  openStepBtn.addEventListener("click", () => openModal(activeStep));
  modalClose.addEventListener("click", closeModal);
  modalBackdrop.addEventListener("click", (e) => {
    if (e.target === modalBackdrop) closeModal();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeModal();
  });

  /* =========================================================
     2. STANCE FRAMING & ANTMN NETWORK EXPLORER
     ========================================================= */
  const CONCEPT_CATALOG = {
    s1: {
      title: "Anti-Nongfu Camp · ANTMN Co-Occurrence Network",
      frameColors: {
        F1: { name: "Boycott & Brand Switching (33.9%)", color: "#e05a47" },
        F2: { name: "Consumer Nationalism (31.6%)", color: "#b91c1c" },
        F3: { name: "Media Shielding a Betrayer (34.5%)", color: "#111827" },
        ISO: { name: "Standalone: Japan Ties Accusation", color: "#7c3aed" }
      },
      axes: [
        {
          badge: "MEANING AXIS 1",
          title: "Four Attacks on Founder Zhong Shanshan & Business Elites",
          desc: "Ranging from personal business ethics and billionaire social responsibility to US citizenship and alleged pro-Japan imagery:",
          concepts: [
            "Unethical Business Practices",
            "Wealth Responsibility Backlash",
            "US citizenship backlash",
            "Japan ties accusation"
          ]
        },
        {
          badge: "MEANING AXIS 2",
          title: "Critique of Product Quality & Water Sourcing",
          desc: "Questioning water source authenticity, mineral vs. purified water claims, and taste:",
          concepts: ["Product Quality Criticism"]
        },
        {
          badge: "MEANING AXIS 3",
          title: "Critique of Media Bias & Double Standards",
          desc: "Attacking mainstream outlets, KOLs (e.g., Phoenix News, Hu Xijin), and platform takedowns for shielding Nongfu Spring and labeling ordinary consumers as an irrational mob:",
          concepts: ["Media Bias Criticism"]
        },
        {
          badge: "MEANING AXIS 4",
          title: "Consumer Response & Market Access",
          desc: "Translating moral and nationalist grievances into concrete market actions—boycotting, switching to Wahaha, and calling out retail exclusion:",
          concepts: [
            "Nongfu Spring boycott",
            "Pro-Wahaha Preference",
            "Patriotic Consumerism",
            "Retail Suppression"
          ]
        }
      ],
      frames: [
        {
          id: "F3",
          name: "Frame 1: Media Shielding a Betrayer (S1-F3)",
          weightNum: 34.5,
          weight: "34.5%",
          coverage: "42.1%",
          color: "#111827",
          members: ["Unethical Business", "Product Quality", "Media Bias"],
          desc: "Depicts Zhong Shanshan as an ungrateful betrayer with questionable water claims, protected by biased mainstream media silencing public criticism."
        },
        {
          id: "F1",
          name: "Frame 2: Boycott & Brand Switching (S1-F1)",
          weightNum: 33.9,
          weight: "33.9%",
          coverage: "40.6%",
          color: "#e05a47",
          members: ["Nongfu Boycott", "Pro-Wahaha Switch", "Retail Suppression"],
          desc: "Translates anger into everyday market action—refusing Nongfu Spring, switching to Wahaha (Φ = +0.224), and calling out supermarkets squeezing Wahaha off shelves."
        },
        {
          id: "F2",
          name: "Frame 3: Consumer Nationalism (S1-F2)",
          weightNum: 31.6,
          weight: "31.6%",
          coverage: "34.0%",
          color: "#b91c1c",
          members: ["US Citizenship", "Wealth Responsibility", "Patriotic Buying"],
          desc: "Casts Nongfu Spring as a foreign-linked, unpatriotic enterprise whose profits enrich the US (Φ = +0.357), framing buying Wahaha as a patriotic duty."
        },
        {
          id: "ISO",
          name: "Standalone Track: Japan Ties Accusation",
          weightNum: 0,
          weight: "Isolated",
          coverage: "11.6%",
          color: "#7c3aed",
          members: ["Japan Ties (36.9% solo-post rate)"],
          desc: "Operates independently rather than merging with US-citizenship nationalism—actually negatively correlated with US Citizenship Backlash (Φ = −0.062)."
        }
      ],
      details: {
        "Unethical Business Practices": {
          name: "Unethical Business Practices (\"Farmer & the Snake\")",
          explain: "Accuses Zhong Shanshan of betraying his former mentor Zong Qinghou after serving as a Wahaha distributor (cross-territory dumping / \"farmer and the snake\"), unfair competition, or astroturfing.",
          quote: "\"He learned the trade from Zong Qinghou, then turned around and bit the hand that fed him—treating cross-territory dumping as a joke at company meetings.\""
        },
        "Wealth Responsibility Backlash": {
          name: "Wealth & Social Responsibility Backlash",
          explain: "Contrasts Zong Qinghou as a conscientious national entrepreneur against Zhong Shanshan—attacking China's richest billionaire for profiting massively off public water resources while giving back little in charity.",
          quote: "\"Comparing Wahaha and Nongfu Spring shows who is a conscientious national entrepreneur and who is a greedy capitalist. Making billions selling water while past donations look so meager!\""
        },
        "US citizenship backlash": {
          name: "US Citizenship & Profit Outflow Backlash",
          explain: "Focuses on the founder's son (Zhong Shuzi) holding US citizenship, alleging that a Chinese billionaire's fortune and future corporate profits will flow out to the United States.",
          quote: "\"Everyone knows his son is a US citizen. People worry that the revenues and profits Nongfu Spring makes from Chinese consumers will ultimately be transferred to America.\""
        },
        "Japan ties accusation": {
          name: "Japan Ties & \"Pro-Japan\" Packaging Accusation",
          explain: "Alleges Japanese cultural motifs (shrines, Mount Fuji, geisha) on Oriental Leaf and beverage bottles, or cites past Fukushima white-peach marketing, labeling the brand \"pro-Japan.\"",
          quote: "\"So many Japanese cultural elements on Nongfu Spring bottles—and they even promoted Fukushima peaches! This is cultural infiltration; never buying their products again.\""
        },
        "Product Quality Criticism": {
          name: "Product Quality & Water Sourcing Criticism",
          explain: "Questions the authenticity of Nongfu Spring's natural water sources, disputes its mineral vs. purified water marketing, or criticizes product taste.",
          quote: "\"Still claiming mineral water is healthier than purified water—they haven't realized why consumers are put off by both their claims and their water.\""
        },
        "Media Bias Criticism": {
          name: "Media Bias & \"Silencing\" Criticism",
          explain: "Specifically targets mainstream outlets and KOLs (e.g., Phoenix News, Hu Xijin) who defended Nongfu Spring around Mar 8–11, accusing them of double standards, lecturing consumers as a \"mob,\" and taking down critical videos.",
          quote: "\"#WhoIsBesiegingNongfuSpring# Phoenix News is lecturing citizens again—can't ordinary people decide how to spend their own money? Why report and silence critical video creators?\""
        },
        "Nongfu Spring boycott": {
          name: "Nongfu Spring Boycott",
          explain: "Explicitly declares refusal to purchase Nongfu Spring products or urges other consumers to join the boycott.",
          quote: "\"From now on I will never buy any Nongfu Spring product again—not their water, Oriental Leaf, Scream, or C100.\""
        },
        "Pro-Wahaha Preference": {
          name: "Pro-Wahaha Brand Switching",
          explain: "Expresses explicit intent to switch everyday beverage purchases from Nongfu Spring to Wahaha.",
          quote: "\"Our office stocks Nongfu Spring—I'm already suggesting to our boss that we switch everything to Wahaha.\""
        },
        "Patriotic Consumerism": {
          name: "Patriotic Consumerism",
          explain: "Frames buying Wahaha over Nongfu Spring as a patriotic duty contrasting domestic ownership against foreign-linked capital.",
          quote: "\"Support a genuinely Chinese national brand like Wahaha; don't let our everyday spending enrich foreign-linked capital.\""
        },
        "Retail Suppression": {
          name: "Retail Channel Suppression",
          explain: "Reports scarcity of Wahaha in convenience stores and supermarkets, alleging Nongfu Spring used exclusive cooler agreements to squeeze Wahaha off shelves.",
          quote: "\"Ask any small shop owner in your city—Nongfu Spring pressures retailers not to stock Wahaha so you can barely find it on shelves.\""
        }
      },
      positions: {
        "Unethical Business Practices": [165, 115],
        "Product Quality Criticism": [75, 185],
        "Media Bias Criticism": [160, 255],
        "Japan ties accusation": [90, 55],
        "US citizenship backlash": [325, 72],
        "Wealth Responsibility Backlash": [265, 145],
        "Patriotic Consumerism": [370, 155],
        "Nongfu Spring boycott": [355, 255],
        "Pro-Wahaha Preference": [445, 225],
        "Retail Suppression": [435, 315]
      }
    },
    s3: {
      title: "Pro-Nongfu / Counter-Discourse · ANTMN Co-Occurrence Network",
      frameColors: {
        F1: { name: "Consumer Choice (15.8% weight)", color: "#0f766e" },
        F2: { name: "Irrational Mob & Populist Cyberbullying (84.2% weight)", color: "#1d4ed8" }
      },
      axes: [
        {
          badge: "MEANING AXIS 1",
          title: "Direct Brand Defense & Consumer Freedom",
          desc: "Directly counters the boycott by asserting personal freedom of choice without moral coercion and expressing support for Nongfu Spring:",
          concepts: ["Personal Choice", "Pro-Nongfu Sentiment"]
        },
        {
          badge: "MEANING AXIS 2",
          title: "Critique of Boycotters' Irrationality (Actor-Level)",
          desc: "Targets the opposing camp directly—criticizing black-and-white thinking, blind herd conformity, and mocking the boycott through satire:",
          concepts: ["Binary Thinking Critique", "Mob Mentality Critique", "Satirical Mockery"]
        },
        {
          badge: "MEANING AXIS 3",
          title: "Pervasiveness & Macro Consequences (Phenomenon-Level)",
          desc: "Frames the wave as cyberbullying and warns that populism and witch-hunt labeling harm private enterprises and China's business environment (84.7% co-occurs with Axis 2; combined posts average 938.5 likes):",
          concepts: ["Populist Threat Warning", "Anti-Backlash Criticism"]
        },
        {
          badge: "MEANING AXIS 4",
          title: "Attribution to Media Hype & Backstage Manipulation",
          desc: "Explains why the backlash escalated by blaming traffic-seeking self-media and suspecting paid trolls, black PR, or commercial rivals:",
          concepts: ["Media Manipulation Critique", "Conspiracy Suspicion"]
        }
      ],
      frames: [
        {
          id: "F2",
          name: "Frame 1: Irrational Mob & Populist Cyberbullying (S3-F2)",
          weightNum: 84.2,
          weight: "84.2%",
          coverage: "75.9%",
          color: "#1d4ed8",
          members: ["Binary Thinking", "Mob Mentality", "Satirical Mockery", "Populist Threat", "Anti-Cyberbullying", "Media Hype", "Paid Trolls / Black PR"],
          desc: "Dominates counter-discourse across all 7 concepts in Axes 2–4 (every internal edge strictly positive). Rather than defending corporate facts, it turns the debate onto boycotters' irrationality, self-media hype, and populist harm to private enterprise."
        },
        {
          id: "F1",
          name: "Frame 2: Consumer Choice Frame (S3-F1)",
          weightNum: 15.8,
          weight: "15.8%",
          coverage: "30.5%",
          color: "#0f766e",
          members: ["Personal Choice", "Pro-Nongfu Defense"],
          desc: "A much smaller depoliticized frame (Φ = +0.427) treating bottled water as an ordinary private preference. All 14 cross-frame edges with S3-F2 are strictly negative (Φ ∈ [−0.024, −0.187])."
        }
      ],
      details: {
        "Personal Choice": {
          name: "Personal Choice & Consumer Freedom",
          explain: "Asserts that buying bottled water is a private, apolitical preference free from nationalist or moral coercion.",
          quote: "\"Spending my own money on whichever water tastes good is personal freedom—why should buying a bottle of tea come with political labels?\""
        },
        "Pro-Nongfu Sentiment": {
          name: "Pro-Nongfu Support & Brand Defense",
          explain: "Expresses loyalty, product appreciation (e.g., Oriental Leaf design and quality), or explicit intent to keep buying Nongfu Spring.",
          quote: "\"Oriental Leaf's packaging is thoughtful and culturally refined. Nongfu Spring is a solid enterprise—I'll keep buying it.\""
        },
        "Binary Thinking Critique": {
          name: "Binary Thinking Critique (Top Concept: 45.9%)",
          explain: "Criticizes polarized, black-and-white public opinion that pits one domestic brand against another and leaves no room for nuance.",
          quote: "\"Both Wahaha and Nongfu Spring are normal businesses, yet people insist on pitting them against each other and hunting for 'traitors' in black-and-white terms.\""
        },
        "Mob Mentality Critique": {
          name: "Mob Mentality & Herd Conformity Critique",
          explain: "Criticizes netizens for blindly following online crowds without independent judgment.",
          quote: "\"Don't rush to take sides or follow the herd blindly—just maintain independent thinking instead of over-interpreting everything.\""
        },
        "Satirical Mockery": {
          name: "Satirical Mockery",
          explain: "Uses sarcasm, humor, or reductio ad absurdum to ridicule 'pro-Japan' bottle hunting and the boycott (often posted as standalone quips).",
          quote: "\"Maybe people should care more about labor non-compete clauses than hunting for Japanese motifs on tea bottles. At this rate, Eason Chan's 'Under Mount Fuji' will be banned too.\""
        },
        "Populist Threat Warning": {
          name: "Populist Threat Warning (Central Network Hub)",
          explain: "Warns that populism, extreme nationalism, and historical mob-like labeling ('Boxers', 'witch-hunts') damage private enterprises, investor confidence, and China's business environment.",
          quote: "\"The online hostility besieging Nongfu Spring is undoing efforts to improve the business environment—once populist witch-hunting takes over, crowds will invent enemies even when none exist.\""
        },
        "Anti-Backlash Criticism": {
          name: "Anti-Backlash & Cyberbullying Criticism",
          explain: "Explicitly labels and condemns the coordinated online attacks and harassment targeting Nongfu Spring and Zhong Shanshan's family as cyberbullying.",
          quote: "\"A private enterprise didn't fail on product quality, yet it faces relentless cyberbullying and coordinated online harassment far beyond normal commercial competition.\""
        },
        "Media Manipulation Critique": {
          name: "Media & Self-Media Manipulation Critique",
          explain: "Blames short-video influencers, marketing accounts, and platform algorithms for manufacturing outrage to harvest patriotic traffic.",
          quote: "\"Marketing accounts have mastered the 'patriotic traffic code'—platforms need stricter regulation on MCNs profiting from manufactured outrage.\""
        },
        "Conspiracy Suspicion": {
          name: "Conspiracy Suspicion (Paid Trolls / Black PR)",
          explain: "Suspects that the synchronized cross-platform attacks are orchestrated by paid trolls, black PR, or commercial rivals rather than organic public sentiment.",
          quote: "\"Such uniform, synchronized attacks across every platform overnight clearly point to paid trolls and black PR—who is pulling the strings behind the scenes?\""
        }
      },
      positions: {
        "Personal Choice": [95, 115],
        "Pro-Nongfu Sentiment": [95, 255],
        "Binary Thinking Critique": [270, 75],
        "Mob Mentality Critique": [395, 80],
        "Satirical Mockery": [245, 175],
        "Populist Threat Warning": [365, 185],
        "Anti-Backlash Criticism": [465, 180],
        "Media Manipulation Critique": [295, 290],
        "Conspiracy Suspicion": [430, 290]
      }
    }
  };

  let currentStance = "s1";
  let selectedConcept = null;
  let selectedFrame = null;
  const axesCol = document.getElementById("axes-column");
  const frameStrip = document.getElementById("frame-strip");
  const weightBarWrap = document.getElementById("weight-bar-wrap");
  const framesHeading = document.getElementById("frames-heading");
  const netTitle = document.getElementById("net-title");
  const netLegend = document.getElementById("net-legend");
  const detailBox = document.getElementById("concept-detail-box");
  const frameNetNote = document.getElementById("frame-net-note");
  const toggleNegEdges = document.getElementById("toggle-neg-edges");

  function renderStanceView(stanceKey) {
    currentStance = stanceKey;
    const cfg = CONCEPT_CATALOG[stanceKey];
    const netData = DATA.networks[stanceKey];
    selectedConcept = netData.nodes[0].id;
    selectedFrame = null;

    // Step A: Meaning Axes (2x2 clean grid with prevalence bars)
    axesCol.innerHTML = cfg.axes.map(ax => {
      const rowsHtml = ax.concepts.map(cid => {
        const node = netData.nodes.find(n => n.id === cid);
        const barW = Math.min(100, (node.pct / 50) * 100);
        return `<button class="concept-row" data-cid="${cid}">
          <div class="concept-row-top">
            <span>${node.short}</span>
            <span class="pct">${node.pct}% (${node.n.toLocaleString()})</span>
          </div>
          <div class="concept-bar-bg"><div class="concept-bar-fill" style="width:${barW}%;"></div></div>
        </button>`;
      }).join("");
      return `<div class="axis-card">
        <div class="axis-header">
          <h4 class="axis-title">${ax.title}</h4>
          <span class="axis-badge">${ax.badge}</span>
        </div>
        <p class="axis-desc">${ax.desc}</p>
        <div class="concept-list">${rowsHtml}</div>
      </div>`;
    }).join("");

    axesCol.querySelectorAll(".concept-row").forEach(btn => {
      btn.addEventListener("click", () => selectConcept(btn.dataset.cid));
    });

    // Step B: Frame Packages Heading & 100% Semantic Weight Bar
    framesHeading.textContent = stanceKey === "s1"
      ? "Step B · Frames Discovered in Anti-Nongfu Stance (3 Balanced Frames + 1 Standalone Track)"
      : "Step B · Frames Discovered in Pro-Nongfu Stance (Sharp 84.2% vs. 15.8% Asymmetry)";

    const weightedFrames = cfg.frames.filter(f => f.weightNum > 0);
    weightBarWrap.innerHTML = `
      <div class="weight-bar-label">
        <span>Semantic Weight Breakdown (Share of Total Positive Concept Activations)</span>
        <span>Click any segment or card below to focus its network cluster</span>
      </div>
      <div class="weight-bar">
        ${weightedFrames.map(f => `
          <div class="weight-seg" data-fid="${f.id}" style="width:${f.weightNum}%; background:${f.color};" title="${f.name}: ${f.weight}">
            ${f.name.replace(/^Frame \d+:\s*/, "").split(" (")[0]} · ${f.weight}
          </div>
        `).join("")}
      </div>
    `;
    weightBarWrap.querySelectorAll(".weight-seg").forEach(seg => {
      seg.addEventListener("click", () => selectFrame(seg.dataset.fid));
    });

    // Frame Cards
    frameStrip.innerHTML = cfg.frames.map(f => `
      <div class="frame-card" data-fid="${f.id}" style="border-left-color:${f.color};">
        <div class="frame-card-top">
          <span class="frame-card-title">${f.name}</span>
          <span class="frame-card-metrics" style="color:${f.color};">${f.weight} weight · ${f.coverage} coverage</span>
        </div>
        <p>${f.desc}</p>
        <div class="frame-members">
          ${f.members.map(m => `<span class="member-chip">${m}</span>`).join("")}
        </div>
      </div>
    `).join("");

    frameStrip.querySelectorAll(".frame-card").forEach(card => {
      card.addEventListener("click", () => selectFrame(card.dataset.fid));
    });

    // Network Legend & Title
    netTitle.textContent = cfg.title;
    netLegend.innerHTML = Object.values(cfg.frameColors)
      .map(fc => `<span><span class="legend-dot" style="background:${fc.color};"></span>${fc.name}</span>`)
      .join("");

    drawNetwork();
    selectConcept(selectedConcept);
    highlightFrameInNetwork(null);
  }

  function selectFrame(fid) {
    selectedFrame = (selectedFrame === fid) ? null : fid;
    frameStrip.querySelectorAll(".frame-card").forEach(card => {
      card.classList.toggle("active", card.dataset.fid === selectedFrame);
    });
    highlightFrameInNetwork(selectedFrame);
  }

  function highlightFrameInNetwork(fid) {
    const cfg = CONCEPT_CATALOG[currentStance];
    const netData = DATA.networks[currentStance];
    const nodeFrameMap = new Map(netData.nodes.map(n => [n.id, n.frame]));

    if (!fid) {
      d3.selectAll(".net-node").transition().duration(180).style("opacity", 1);
      d3.selectAll(".net-node circle").transition().duration(180).attr("stroke", "#ffffff").attr("stroke-width", 2.4);
      d3.selectAll(".net-link").transition().duration(180)
        .attr("stroke-opacity", d => d.phi < 0 ? 0.5 : 0.45)
        .attr("stroke", d => d.phi < 0 ? "#9ca3af" : "#6b7280");
      frameNetNote.textContent = "Showing all discovered frame packages. Click any frame card on the left (or any node above) to inspect its cluster.";
      return;
    }

    const frameObj = cfg.frames.find(f => f.id === fid);
    d3.selectAll(".net-node").transition().duration(180)
      .style("opacity", d => d.frame === fid ? 1 : 0.18);
    d3.selectAll(".net-node circle").transition().duration(180)
      .attr("stroke", d => d.frame === fid ? "#111111" : "#ffffff")
      .attr("stroke-width", d => d.frame === fid ? 3 : 2);
    d3.selectAll(".net-link").transition().duration(180)
      .attr("stroke-opacity", d => {
        const sIn = nodeFrameMap.get(d.source) === fid;
        const tIn = nodeFrameMap.get(d.target) === fid;
        return (sIn && tIn) ? 0.95 : 0.08;
      })
      .attr("stroke", d => {
        const sIn = nodeFrameMap.get(d.source) === fid;
        const tIn = nodeFrameMap.get(d.target) === fid;
        return (sIn && tIn && d.phi > 0) ? frameObj.color : "#9ca3af";
      });
    frameNetNote.innerHTML = `<strong>Focused:</strong> ${frameObj.name} — click the card again to show all frames.`;
  }

  function drawNetwork() {
    const cfg = CONCEPT_CATALOG[currentStance];
    const netData = DATA.networks[currentStance];
    const showNeg = toggleNegEdges.checked;
    const svg = d3.select("#network-svg");
    svg.selectAll("*").remove();

    const pos = cfg.positions;
    const nodes = netData.nodes.map(n => ({ ...n, x: pos[n.id][0], y: pos[n.id][1] }));
    const nodeMap = new Map(nodes.map(n => [n.id, n]));
    const visibleLinks = netData.links.filter(l => (l.phi >= 0.08) || (showNeg && l.phi <= -0.04));

    const rScale = d3.scaleSqrt().domain([5, 48]).range([13, 30]);
    const wScale = d3.scaleLinear().domain([0.08, 0.46]).range([1.2, 5.2]).clamp(true);

    if (currentStance === "s3") {
      svg.append("line")
        .attr("x1", 172).attr("y1", 28).attr("x2", 172).attr("y2", 332)
        .attr("stroke", "#d1d5db").attr("stroke-dasharray", "5,5").attr("stroke-width", 1.5);
      svg.append("text").attr("x", 95).attr("y", 22).attr("text-anchor", "middle").attr("font-size", 10.5).attr("font-weight", 700).attr("fill", "#0f766e").text("Consumer Choice (15.8%)");
      svg.append("text").attr("x", 350).attr("y", 22).attr("text-anchor", "middle").attr("font-size", 10.5).attr("font-weight", 700).attr("fill", "#1d4ed8").text("Irrational Mob & Populist Cyberbullying (84.2%)");
    }

    svg.append("g").selectAll("line")
      .data(visibleLinks)
      .enter()
      .append("line")
      .attr("class", "net-link")
      .attr("x1", d => nodeMap.get(d.source).x)
      .attr("y1", d => nodeMap.get(d.source).y)
      .attr("x2", d => nodeMap.get(d.target).x)
      .attr("y2", d => nodeMap.get(d.target).y)
      .attr("stroke", d => d.phi < 0 ? "#9ca3af" : "#6b7280")
      .attr("stroke-dasharray", d => d.phi < 0 ? "4,4" : null)
      .attr("stroke-width", d => d.phi < 0 ? 1.4 : wScale(d.phi))
      .attr("stroke-opacity", d => d.phi < 0 ? 0.5 : 0.4);

    const items = svg.append("g").selectAll("g")
      .data(nodes)
      .enter()
      .append("g")
      .attr("class", "net-node")
      .attr("transform", d => `translate(${d.x},${d.y})`)
      .style("cursor", "pointer")
      .on("click", (e, d) => {
        selectConcept(d.id);
        selectFrame(d.frame);
      });

    items.append("circle")
      .attr("r", d => rScale(d.pct))
      .attr("fill", d => cfg.frameColors[d.frame].color)
      .attr("stroke", "#ffffff")
      .attr("stroke-width", 2.5);

    items.append("text")
      .attr("y", d => rScale(d.pct) + 14)
      .attr("text-anchor", "middle")
      .attr("font-size", 10.5)
      .attr("font-weight", 600)
      .attr("fill", "#111111")
      .text(d => d.short);

    items.append("text")
      .attr("y", 4)
      .attr("text-anchor", "middle")
      .attr("font-size", 10)
      .attr("font-weight", 700)
      .attr("fill", "#ffffff")
      .text(d => `${d.pct}%`);
  }

  function selectConcept(cid) {
    selectedConcept = cid;
    const cfg = CONCEPT_CATALOG[currentStance];
    const netData = DATA.networks[currentStance];
    const node = netData.nodes.find(n => n.id === cid);
    const det = cfg.details[cid];

    axesCol.querySelectorAll(".concept-row").forEach(btn => {
      btn.classList.toggle("active", btn.dataset.cid === cid);
    });

    const connectedLinks = netData.links
      .filter(l => (l.source === cid || l.target === cid) && l.phi > 0.08)
      .sort((a, b) => b.phi - a.phi);

    const topPairs = connectedLinks.slice(0, 3).map(l => {
      const otherId = l.source === cid ? l.target : l.source;
      const other = netData.nodes.find(n => n.id === otherId);
      return `${other.short} (Φ = +${l.phi.toFixed(3)})`;
    }).join(" · ") || "No strong positive ties (standalone track)";

    const parentFrame = cfg.frames.find(f => f.id === node.frame);
    detailBox.innerHTML = `
      <h4>
        <span>${det.name}</span>
        <span style="font-family:var(--mono); font-size:12px; color:var(--ink);">${node.pct}% (${node.n.toLocaleString()} posts) · Belongs to: <span style="color:${parentFrame.color};">${parentFrame.name.replace(/^Frame \d+:\s*/, "")}</span></span>
      </h4>
      <div style="color:var(--ink-secondary);">${det.explain}</div>
      <div style="margin-top:6px; font-size:12px; color:var(--ink-muted);"><strong>Strongest positive co-occurrence:</strong> ${topPairs}</div>
      <div class="quote-box ${currentStance}"><strong>Illustrative Weibo Post (translated):</strong> ${det.quote}</div>
    `;
  }

  document.querySelectorAll("#stance-switcher .seg-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      const st = btn.dataset.stance;
      document.querySelectorAll("#stance-switcher .seg-btn").forEach(b => {
        b.classList.remove("active-s1", "active-s3");
      });
      btn.classList.add(st === "s1" ? "active-s1" : "active-s3");
      renderStanceView(st);
    });
  });
  toggleNegEdges.addEventListener("change", () => {
    drawNetwork();
    highlightFrameInNetwork(selectedFrame);
  });

  /* =========================================================
     3. INTERACTIVE CLICK-TO-HIGHLIGHT D3 TIME SERIES (4 VIEWS)
     ========================================================= */
  const CHARTS = {
    c1: {
      title: "1. From Mourning Zong Qinghou to Attacking Nongfu Spring",
      subtitle: "Daily Weibo post volume (Feb 25 – Mar 18, 2024) · Two-line comparison",
      yLabel: "Daily Post Count",
      unit: " posts",
      series: [
        { key: "s2_mourning_frame", name: "Mourning Zong Qinghou (Stance 2, S2-F2)", color: "#4b5563" },
        { key: "s1_founder_attack", name: "Attacks on Nongfu Spring & Founder (Stance 1, Axis 1)", color: "#c81e1e" }
      ],
      annotations: [
        { date: "2024-03-03", key: "s1_founder_attack", label: "Mar 3 Crossover (446 vs. 172)", dy: -22, dx: 0, color: "#c81e1e" }
      ],
      insight:
        "<strong>Step 1 — Mourning Evolved into Attack:</strong> From Feb 25 to Feb 29, discourse was overwhelmingly commemorative (123–165 posts/day vs. 1–8 attack posts/day). After Wahaha's sales surged on Mar 1, attacks on Nongfu Spring overtook mourning on <strong>Mar 3 (446 vs. 172)</strong>, peaking at a <strong>4-day lag (r = 0.568)</strong> with 52.2% of dual-stance authors migrating from Stance 2 to Stance 1."
    },
    c2: {
      title: "2. Attacks Provoked Counter-Discourse: Polarized Camps Overtook Mourning",
      subtitle: "Share of all daily Weibo posts (%) · Mourning (Stance 2) vs. Polarized Camps Combined (Stance 1 + Stance 3)",
      yLabel: "Share of Daily Posts (%)",
      unit: "%",
      series: [
        { key: "s2_pct", name: "Normal Mourning & Pro-Wahaha (Stance 2 %)", color: "#6b7280" },
        { key: "partisan_pct", name: "Polarized Camps Combined (Stance 1 + Stance 3 %)", color: "#111111" }
      ],
      annotations: [
        { date: "2024-03-10", key: "partisan_pct", label: "Polarized Peak: 65.5% vs. 12.4%", dy: -18, dx: -10, color: "#111111" }
      ],
      extraTooltip(row) {
        return `<div style="margin-top:6px; padding-top:6px; border-top:1px solid rgba(255,255,255,0.16); font-size:11.5px; color:#d1d5db;">
          Breakdown of Polarized Camps: Anti-Nongfu <strong>${row.s1_pct}%</strong> + Counter-Discourse <strong>${row.s3_pct}%</strong>
        </div>`;
      },
      insight:
        "<strong>Step 2 — Backlash Triggered Polarization:</strong> As attacks escalated, they provoked a sustained counter-mobilization (Stance 3). Consequently, the combined share of the two polarized camps (<strong>Stance 1 + Stance 3</strong>) surged from just <strong>3.0%</strong> on Feb 25 to <strong>65.5%</strong> on Mar 10, decisively overtaking normal mourning (which shrank from <strong>84.1%</strong> down to <strong>12.4%</strong>)."
    },
    c3: {
      title: "3. Inside Anti-Nongfu Attacks: Business Ethics vs. US & Japan Accusations",
      subtitle: "Daily post count within Anti-Nongfu stance (Feb 25 – Mar 18, 2024) · Hover any day to inspect the US vs. Japan split",
      yLabel: "Daily Post Count",
      unit: " posts",
      baseField: "s1",
      baseLabel: "Stance 1",
      series: [
        { key: "s1_us_jp_n", name: "US Citizenship + Japan Ties Accusations", color: "#c81e1e" },
        { key: "s1_unethical_n", name: "Unethical Business Practices (\"Farmer & Snake\")", color: "#111111" },
        { key: "s1_wealth_n", name: "Wealth & Social Responsibility Backlash", color: "#6b7280" }
      ],
      annotations: [
        { date: "2024-03-07", key: "s1_us_jp_n", label: "Mar 7 Peak: 421 posts (Japan Ties: 307!)", dy: -20, dx: 0, color: "#c81e1e" }
      ],
      extraTooltip(row) {
        return `<div style="margin-top:6px; padding-top:6px; border-top:1px solid rgba(255,255,255,0.16); font-size:11.5px; color:#fca5a5;">
          <strong>US / Japan Split:</strong> US Citizenship <strong>${row.s1_us_n}</strong> (${row.s1_us_pct}%) · Japan Ties <strong>${row.s1_jp_n}</strong> (${row.s1_jp_pct}%)
        </div>`;
      },
      insight:
        "<strong>Step 3 — Nationalist Escalation Inside Stance 1:</strong> Early attacks were led by business-ethics grievances (\"farmer and the snake\", 249 posts on Mar 3). On <strong>Mar 7</strong>, combined US/Japan nationalist accusations surged to <strong>421 posts</strong>—driven abruptly by speculative <strong>Japan Ties accusations peaking at 307 posts (26.6% of Stance 1)</strong> and overtaking all other attacks."
    },
    c4: {
      title: "4. Inside Counter-Discourse: Consumer Choice vs. Irrationality & Anti-Populism",
      subtitle: "Daily post count within Pro-Nongfu / Counter-Discourse stance (Feb 25 – Mar 18, 2024)",
      yLabel: "Daily Post Count",
      unit: " posts",
      baseField: "s3",
      baseLabel: "Stance 3",
      series: [
        { key: "s3_ax1_n", name: "Consumer Choice & Brand Defense (Axis 1)", color: "#0f766e" },
        { key: "s3_ax2_n", name: "Critique of Boycotters' Irrationality (Axis 2)", color: "#4b5563" },
        { key: "s3_ax4_n", name: "Populist Threat & Cyberbullying Consequences (Axis 3)", color: "#1d4ed8" }
      ],
      annotations: [
        { date: "2024-03-10", key: "s3_ax2_n", label: "Irrationality Peak: 933", dy: -16, dx: 8, color: "#4b5563" },
        { date: "2024-03-10", key: "s3_ax4_n", label: "Populism & Consequences: 711", dy: -14, dx: 64, color: "#1d4ed8" }
      ],
      extraTooltip(row) {
        return `<div style="margin-top:6px; padding-top:6px; border-top:1px solid rgba(255,255,255,0.16); font-size:11.5px; color:#bfdbfe;">
          <strong>Axis 3 Split:</strong> Populist Threat Warning <strong>${row.s3_pop_only_n}</strong> (${row.s3_pop_only_pct}%) · Anti-Cyberbullying <strong>${row.s3_antibacklash_only_n}</strong> (${row.s3_antibacklash_only_pct}%)
        </div>`;
      },
      insight:
        "<strong>Step 4 — Meta-Debate Surge Inside Stance 3:</strong> Once Japan Ties accusations peaked on Mar 7, counter-discourse erupted—critiques of boycotters' irrationality jumped to <strong>792 posts</strong> (peaking at <strong>933</strong> on Mar 10) and warnings against populism &amp; cyberbullying surged to <strong>483 → 711 posts</strong>, far outpacing ordinary Consumer Choice defense (peaking at only <strong>393 posts</strong>)."
    }
  };

  let currentChartKey = "c1";
  let activeSeries = new Set();

  const tsTitle = document.getElementById("ts-title");
  const tsSubtitle = document.getElementById("ts-subtitle");
  const tsControls = document.getElementById("series-controls");
  const tsInsight = document.getElementById("ts-insight");
  const tsTooltip = document.getElementById("ts-tooltip");

  function renderTimeSeries(chartKey) {
    currentChartKey = chartKey;
    activeSeries.clear();
    const cfg = CHARTS[chartKey];
    tsTitle.textContent = cfg.title;
    tsSubtitle.textContent = cfg.subtitle;
    tsInsight.innerHTML = cfg.insight;

    renderSeriesChips();
    drawTimeSeriesSVG();
  }

  function toggleSeries(key) {
    if (activeSeries.has(key)) activeSeries.delete(key);
    else activeSeries.add(key);
    renderSeriesChips();
    updateLineEmphasis();
  }

  function renderSeriesChips() {
    const cfg = CHARTS[currentChartKey];
    tsControls.innerHTML = cfg.series.map(s => {
      const isOn = activeSeries.has(s.key);
      const style = isOn ? `background:${s.color}; color:#fff; border-color:${s.color};` : "";
      return `<button class="series-chip ${isOn ? "active" : ""}" data-key="${s.key}" style="${style}">
        <span class="swatch" style="background:${isOn ? "#fff" : s.color};"></span>
        <span>${s.name}</span>
      </button>`;
    }).join("") + (activeSeries.size > 0 ? `<button class="series-chip reset-chip" id="reset-series-btn">↺ Reset</button>` : "");

    tsControls.querySelectorAll(".series-chip[data-key]").forEach(btn => {
      btn.addEventListener("click", () => toggleSeries(btn.dataset.key));
    });
    const resetBtn = document.getElementById("reset-series-btn");
    if (resetBtn) {
      resetBtn.addEventListener("click", () => {
        activeSeries.clear();
        renderSeriesChips();
        updateLineEmphasis();
      });
    }
  }

  function updateLineEmphasis() {
    const cfg = CHARTS[currentChartKey];
    const hasSelection = activeSeries.size > 0;
    cfg.series.forEach(s => {
      const isHi = activeSeries.has(s.key);
      const g = d3.select(`.ts-series-group[data-key="${s.key}"]`);
      if (hasSelection) {
        g.select(".ts-path")
          .transition().duration(200)
          .attr("stroke", isHi ? s.color : "#d1d5db")
          .attr("stroke-width", isHi ? 3.8 : 1.7)
          .attr("stroke-opacity", isHi ? 1 : 0.55);
        g.selectAll(".ts-dot")
          .transition().duration(200)
          .attr("fill", isHi ? s.color : "#d1d5db")
          .attr("r", isHi ? 4.2 : 2)
          .attr("opacity", isHi ? 1 : 0.3);
        if (isHi) g.raise();
      } else {
        // Unselected default: clean neutral charcoal/grey until clicked, or subtle tint
        g.select(".ts-path")
          .transition().duration(200)
          .attr("stroke", "#9ca3af")
          .attr("stroke-width", 2.2)
          .attr("stroke-opacity", 0.85);
        g.selectAll(".ts-dot")
          .transition().duration(200)
          .attr("fill", "#9ca3af")
          .attr("r", 2.8)
          .attr("opacity", 0.75);
      }
    });
  }

  function drawTimeSeriesSVG() {
    const cfg = CHARTS[currentChartKey];
    const rows = cfg.startDate ? DATA.daily.filter(d => d.date >= cfg.startDate) : DATA.daily;
    const svg = d3.select("#ts-svg");
    svg.selectAll("*").remove();

    const width = 1080;
    const height = 410;
    const margin = { top: 46, right: 32, bottom: 44, left: 62 };
    const innerW = width - margin.left - margin.right;
    const innerH = height - margin.top - margin.bottom;

    svg.attr("viewBox", `0 0 ${width} ${height}`);
    const g = svg.append("g").attr("transform", `translate(${margin.left},${margin.top})`);

    const x = d3.scalePoint()
      .domain(rows.map(d => d.date))
      .range([0, innerW])
      .padding(0.2);

    const maxVal = d3.max(rows, d => d3.max(cfg.series, s => d[s.key])) || 100;
    const y = d3.scaleLinear()
      .domain([0, cfg.unit === "%" ? Math.min(100, Math.ceil(maxVal / 10) * 10 + 10) : Math.ceil(maxVal * 1.15)])
      .range([innerH, 0]);

    // Gridlines
    g.append("g")
      .call(d3.axisLeft(y).ticks(5).tickSize(-innerW).tickFormat(""))
      .call(sel => sel.select(".domain").remove())
      .call(sel => sel.selectAll("line").attr("stroke", "#f3f4f6"));

    // Event reference lines
    const eventMap = new Map(DATA.events.map(e => [e.date, e]));
    DATA.events.forEach(ev => {
      const ex = x(ev.date);
      if (ex === undefined) return;
      g.append("line")
        .attr("x1", ex).attr("x2", ex).attr("y1", 0).attr("y2", innerH)
        .attr("stroke", "#e5e7eb").attr("stroke-dasharray", "3,4").attr("stroke-width", 1.1);
      g.append("text")
        .attr("x", ex).attr("y", -12)
        .attr("text-anchor", "middle")
        .attr("font-size", 10.5)
        .attr("font-weight", 600)
        .attr("fill", "#6b7280")
        .text(ev.title);
    });

    // Axes
    g.append("g")
      .attr("transform", `translate(0,${innerH})`)
      .call(d3.axisBottom(x).tickValues(rows.filter((d, i) => i % 2 === 0).map(d => d.date)).tickFormat(d => d.slice(5)))
      .call(sel => sel.select(".domain").attr("stroke", "#d1d5db"))
      .call(sel => sel.selectAll("text").attr("font-size", 11.5).attr("fill", "#374151"));

    g.append("g")
      .call(d3.axisLeft(y).ticks(5).tickFormat(d => cfg.unit === "%" ? `${d}%` : d))
      .call(sel => sel.select(".domain").remove())
      .call(sel => sel.selectAll("text").attr("font-size", 11.5).attr("fill", "#374151"));

    g.append("text")
      .attr("transform", "rotate(-90)")
      .attr("x", -innerH / 2)
      .attr("y", -46)
      .attr("text-anchor", "middle")
      .attr("font-size", 12)
      .attr("font-weight", 600)
      .attr("fill", "#374151")
      .text(cfg.yLabel);

    const lineGen = (key) => d3.line()
      .x(d => x(d.date))
      .y(d => y(d[key]))
      .curve(d3.curveMonotoneX);

    // Draw lines (initially neutral grey; clicking lights up the series in vivid color!)
    cfg.series.forEach(s => {
      const sg = g.append("g")
        .attr("class", "ts-series-group")
        .attr("data-key", s.key)
        .style("cursor", "pointer")
        .on("click", (e) => {
          e.stopPropagation();
          toggleSeries(s.key);
        });

      sg.append("path")
        .datum(rows)
        .attr("fill", "none")
        .attr("stroke", "transparent")
        .attr("stroke-width", 18)
        .attr("d", lineGen(s.key));

      sg.append("path")
        .datum(rows)
        .attr("class", "ts-path")
        .attr("fill", "none")
        .attr("stroke", "#9ca3af")
        .attr("stroke-width", 2.2)
        .attr("stroke-opacity", 0.85)
        .attr("d", lineGen(s.key));

      sg.selectAll("circle")
        .data(rows)
        .enter()
        .append("circle")
        .attr("class", "ts-dot")
        .attr("cx", d => x(d.date))
        .attr("cy", d => y(d[s.key]))
        .attr("r", 2.8)
        .attr("fill", "#9ca3af")
        .attr("opacity", 0.75);
    });

    // Key point annotations
    if (cfg.annotations) {
      cfg.annotations.forEach(ann => {
        const row = rows.find(r => r.date === ann.date);
        if (!row) return;
        const ax = x(row.date);
        const ay = y(row[ann.key]);
        g.append("circle")
          .attr("cx", ax).attr("cy", ay).attr("r", 5.5)
          .attr("fill", "none").attr("stroke", ann.color).attr("stroke-width", 2)
          .style("pointer-events", "none");
        g.append("text")
          .attr("x", ax + (ann.dx || 0))
          .attr("y", ay + (ann.dy || -16))
          .attr("text-anchor", "middle")
          .attr("font-size", 11.5)
          .attr("font-weight", 700)
          .attr("fill", ann.color)
          .style("pointer-events", "none")
          .text(ann.label);
      });
    }

    // Hover crosshair & tooltip
    const hoverLine = g.append("line")
      .attr("y1", 0).attr("y2", innerH)
      .attr("stroke", "#111111").attr("stroke-width", 1).attr("stroke-dasharray", "2,2")
      .style("opacity", 0)
      .style("pointer-events", "none");

    svg.on("mousemove", function (event) {
      const [mx] = d3.pointer(event, g.node());
      if (mx < 0 || mx > innerW) {
        hoverLine.style("opacity", 0);
        tsTooltip.style.opacity = 0;
        return;
      }
      let nearest = rows[0];
      let minDist = Infinity;
      rows.forEach(r => {
        const dist = Math.abs(x(r.date) - mx);
        if (dist < minDist) {
          minDist = dist;
          nearest = r;
        }
      });

      hoverLine.attr("x1", x(nearest.date)).attr("x2", x(nearest.date)).style("opacity", 0.55);

      const ev = eventMap.get(nearest.date);
      const evHtml = ev ? `<div style="margin:4px 0 6px; padding:4px 7px; background:rgba(255,255,255,0.12); border-radius:4px; font-size:11.5px;"><strong>${ev.title}:</strong> ${ev.desc}</div>` : "";
      const linesHtml = cfg.series.map(s => {
        const hi = activeSeries.size === 0 || activeSeries.has(s.key);
        return `<div style="display:flex; justify-content:space-between; gap:12px; opacity:${hi ? 1 : 0.45};">
          <span><span style="display:inline-block;width:8px;height:8px;border-radius:50%;background:${s.color};margin-right:6px;"></span>${s.name.split(" (")[0]}</span>
          <strong>${nearest[s.key]}${cfg.unit}</strong>
        </div>`;
      }).join("");
      const extraHtml = cfg.extraTooltip ? cfg.extraTooltip(nearest) : "";

      const baseInfo = cfg.baseField
        ? `${cfg.baseLabel}: ${nearest[cfg.baseField].toLocaleString()} posts`
        : `Total: ${nearest.total.toLocaleString()} posts`;
      tsTooltip.innerHTML = `<div style="font-weight:700; margin-bottom:4px;">${nearest.date} (${baseInfo})</div>${evHtml}${linesHtml}${extraHtml}`;
      tsTooltip.style.opacity = 1;

      const containerRect = document.getElementById("ts-chart-container").getBoundingClientRect();
      const [px, py] = d3.pointer(event, document.getElementById("ts-chart-container"));
      const leftPos = px + 18 + 295 > containerRect.width ? px - 310 : px + 18;
      tsTooltip.style.left = `${Math.max(8, leftPos)}px`;
      tsTooltip.style.top = `${Math.max(8, py - 24)}px`;
    });

    svg.on("mouseleave", () => {
      hoverLine.style("opacity", 0);
      tsTooltip.style.opacity = 0;
    });
  }

  document.querySelectorAll("#ts-tabs .seg-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("#ts-tabs .seg-btn").forEach(b => b.classList.remove("active-default"));
      btn.classList.add("active-default");
      renderTimeSeries(btn.dataset.chart);
    });
  });

  // Initial render
  setPreview(0);
  renderStanceView("s1");
  renderTimeSeries("c1");
})();
