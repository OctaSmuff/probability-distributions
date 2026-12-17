/* Guide runtime (charts, quizzes, scoring, repair panels), merged from the
   original page's scripts in their original order. The engagement layer
   (lessons, home, reviews, streaks) lives in engage.js. */

/* ---- part 01 ---- */
;(function(){
  const FONT_CSS='https://fonts.googleapis.com/css2?family=Newsreader:ital,opsz,wght@0,6..72,400;0,6..72,500;0,6..72,600;0,6..72,700;1,6..72,400;1,6..72,500&family=Fraunces:ital,opsz,wght@0,9..144,400;0,9..144,500;0,9..144,600;0,9..144,700;1,9..144,400&family=Karla:ital,wght@0,400;0,500;0,600;0,700;1,400&family=IBM+Plex+Mono:wght@400;500;600&display=swap';
  const KATEX_CSS='https://cdnjs.cloudflare.com/ajax/libs/KaTeX/0.16.9/katex.min.css';
  const CORE='https://cdnjs.cloudflare.com/ajax/libs/KaTeX/0.16.9/katex.min.js';
  const AUTO='https://cdnjs.cloudflare.com/ajax/libs/KaTeX/0.16.9/contrib/auto-render.min.js';
  function addStylesheet(href){
    const el=document.createElement('link'); el.rel='stylesheet'; el.href=href;
    el.onerror=()=>{}; document.head.appendChild(el); return el;
  }
  function addScript(src){
    return new Promise((resolve,reject)=>{
      const el=document.createElement('script');
      el.src=src; el.async=true; el.onload=resolve; el.onerror=reject;
      document.head.appendChild(el);
    });
  }
  function renderVisibleMath(){
    window.__katexReady=true;
    const mod=document.querySelector('.module.active');
    const targets=!mod?[]:(mod.querySelector(':scope > .lesson')?Array.from(mod.querySelectorAll(':scope > .lesson:not([hidden])')):[mod]);
    targets.forEach(active=>{ if(typeof window.renderDynamicMath==='function'){ window.renderDynamicMath(active); active.dataset.mathRenderedV33='true'; } });
  }
  function start(){
    addStylesheet(FONT_CSS);
    addStylesheet(KATEX_CSS);
    addScript(CORE).then(()=>addScript(AUTO)).then(renderVisibleMath).catch(()=>{
      window.__katexReady=false;
      const active=document.querySelector('.module.active');
      if(active && typeof window.renderDynamicMath==='function') window.renderDynamicMath(active);
      /* The course remains usable offline with system fonts and readable math fallbacks. */
    });
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',()=>setTimeout(start,0),{once:true});
  else setTimeout(start,0);
})();

/* ---- part 02 ---- */
;const workedExamples = [
{id:1, tag:"Foundations", title:"The missing slice of probability",
problem:`A loaded 4-sided die has $P(1)=0.1$, $P(2)=0.2$, $P(3)=0.3$. What must $P(4)$ be for this to be a valid distribution?`,
solution:`
<div class="step"><b>Step 1.</b> Every valid probability distribution over a complete set of outcomes must sum to exactly 1 (Rule 2 from Foundations).</div>
<div class="step"><b>Step 2.</b> Add the known probabilities: $0.1+0.2+0.3=0.6$.</div>
<div class="step"><b>Step 3.</b> Whatever's left must belong to outcome 4: $P(4)=1- 0.6$ = <b>0.4</b>.</div>
<div class="step"><b>Step 4.</b> Sanity check: 0.4 is between 0 and 1 (Rule 1), and all four values now sum to exactly 1. Valid.</div>`,
concept:`Probabilities across a complete set of outcomes must add to 1. If every probability except one is known, the missing value is whatever amount is needed to make the total equal 1.`},

{id:2, tag:"Foundations", title:"Two independent spinners", 
problem:`Spinner A lands on Red with probability 0.3. Spinner B (spun separately) lands on Blue with probability 0.4. What's the probability that one spin of each gives Red on $A$ <i>and</i> Blue on $B$?`,
solution:`
<div class="step"><b>Step 1.</b> The product rule says $p(X,Y)=p(Y\\mid X)\\cdot p(X)$.</div>
<div class="step"><b>Step 2.</b> Because the spinners are independent, what $B$ does doesn't depend on what $A$ did: $p(\\text{Blue}\\mid\\text{Red on }A)$ is just $p(\\text{Blue})=0.4$.</div>
<div class="step"><b>Step 3.</b> So $p(\\text{Red on }A,\\text{Blue on }B)=p(\\text{Red})\\cdot p(\\text{Blue})=0.3 \\times 0.4$ = <b>0.12</b>.</div>`,
concept:`For independent events, the conditional probability in the product rule equals the ordinary probability. The rule therefore becomes simple multiplication. The Binomial factor $\\mu$<sup>$m$</sup>$(1-\\mu)$<sup>$N-m$</sup> comes from multiplying the independent trial probabilities.`},

{id:3, tag:"Foundations", title:"The diagnostic test paradox", 
problem:`A disease affects 1% of a population. A test correctly flags 90% of true cases, but also gives a false positive 5% of the time on healthy people. Someone tests positive. What's the probability they actually have the disease?`,
solution:`
<div class="step"><b>Step 1.</b> Name the prior: $p(\\text{Disease})=0.01$, $p(\\text{No disease})=0.99$.</div>
<div class="step"><b>Step 2.</b> Name the likelihoods: $p(\\text{Positive}\\mid\\text{Disease})=0.90$, $p(\\text{Positive}\\mid\\text{No disease})=0.05$.</div>
<div class="step"><b>Step 3.</b> Sum rule for the evidence: $p(\\text{Positive})=(0.90\\times 0.01)+(0.05\\times 0.99)=0.009+0.0495=0.0585$.</div>
<div class="step"><b>Step 4.</b> Bayes' theorem: $p(\\text{Disease}\\mid\\text{Positive})=0.009/0.0585 \\approx$ <b>0.154</b>, about 15.4%.</div>`,
concept:`This has the same structure as the boxes-of-fruit example. The disease is rare, so the prior probability is only 1%. As a result, false positives can still make up most positive tests even when the test is fairly accurate.`},

{id:4, tag:"Foundations", title:"Is this dice game worth playing?", 
problem:`A game costs 2 to play. Roll a fair 6-sided die: land on 6 and win 10; otherwise win nothing. What's the expected net profit or loss per play?`,
solution:`
<div class="step"><b>Step 1.</b> Expected payout: $\\mathbb E[\\text{payout}]=(1/6)(10)+(5/6)(0)=10/6 \\approx 1.667$.</div>
<div class="step"><b>Step 2.</b> Net expectation = expected payout − cost = $1.667- 2$ = <b>$-0.333$</b>.</div>
<div class="step"><b>Step 3.</b> The expected net result is a loss of about one third of a unit per play. A single play can still produce a large win, but repeated play favours a loss on average.</div>`,
concept:`Expectation is a weighted average over all outcomes, not a guess about any one play. A "fair" game would have expected payout exactly equal to its cost; computing the actual weighted average is the only reliable way to check.`},

{id:5, tag:"Foundations", title:"Variance of a two-outcome variable", 
problem:`$X$ takes value 2 with probability 0.5, and value 8 with probability 0.5. Find $\\mathbb E[X]$ and $\\operatorname{Var}(X)$.`,
solution:`
<div class="step"><b>Step 1.</b> $\\mathbb E[X]=0.5(2)+0.5(8)=1+4$ = <b>5</b>.</div>
<div class="step"><b>Step 2.</b> Distances from the mean: $(2-5)=-3$, $(8-5)=3$. Squared: 9 and 9.</div>
<div class="step"><b>Step 3.</b> $\\operatorname{Var}(X)=0.5(9)+0.5(9)=4.5+4.5$ = <b>9</b>. So $\\sigma=3$.</div>`,
concept:`Direct application of the variance definition. Both outcomes sit symmetrically around the mean here, so they contribute equally to the spread.`},

{id:6, tag:"Bernoulli", title:"Reading the branch straight from the formula", 
problem:`A biased coin has $\\mu=0.35$. Using the Bernoulli PMF formula directly (not "1 minus 0.35"), compute $P(X=0)$.`,
solution:`
<div class="step"><b>Step 1.</b> $\\operatorname{Bern}(x\\mid \\mu)=\\mu$<sup>$x$</sup>$(1-\\mu)$<sup>$1-x$</sup>.</div>
<div class="step"><b>Step 2.</b> At $x=0$: $\\mu$<sup>0</sup>$(1-\\mu)$<sup>1</sup> = $1 \\times 0.65$ = <b>0.65</b>.</div>`,
concept:`This example shows exactly how the Bernoulli formula handles $x=0$. Substituting $x=0$ makes the success factor equal 1 and leaves the failure probability $1-\\mu$.`},

{id:7, tag:"Bernoulli/Binomial", title:"Exactly 2 defective items in a batch", 
problem:`A machine produces defective items independently with probability $\\mu=0.1$ each. Out of a batch of $N=8$, what's the probability exactly 2 are defective?`,
solution:`
<div class="step"><b>Step 1.</b> $\\operatorname{Bin}(m=2\\mid N=8,\\mu=0.1)=C(8,2) \\cdot 0.1^2 \\cdot 0.9^6$.</div>
<div class="step"><b>Step 2.</b> $C(8,2)=8!/(2!6!)=28$.</div>
<div class="step"><b>Step 3.</b> $0.1^2=0.01$. $0.9^6 \\approx 0.531441$.</div>
<div class="step"><b>Step 4.</b> Multiply: $28 \\times 0.01 \\times 0.531441 \\approx$ <b>0.1488</b>, about 14.9%.</div>`,
concept:`Direct plug-in of the Binomial PMF. The coefficient 28 is exactly the number of ways to choose which 2 of the 8 items are the defective ones.`},

{id:8, tag:"Bernoulli/Binomial", title:"Expected supporters in a poll sample", 
problem:`A pollster samples $N=200$ voters from a population where true support is $\\mu=0.55$. What's the expected number of supporters in the sample, and the standard deviation of that count?`,
solution:`
<div class="step"><b>Step 1.</b> Mean = $N\\mu=200 \\times 0.55$ = <b>110</b>.</div>
<div class="step"><b>Step 2.</b> Variance = $N\\mu (1-\\mu)=200 \\times 0.55 \\times 0.45=49.5$.</div>
<div class="step"><b>Step 3.</b> Std. dev = $\\sqrt{49.5} \\approx$ <b>7.04</b>.</div>`,
concept:`This uses the Binomial mean and variance directly. Even when the true population probability stays fixed, different samples will produce different counts. Here a change of roughly 7 from the mean is ordinary sampling variation.`},

{id:9, tag:"Bernoulli/Binomial", title:"At least 4 heads out of 5 flips", 
problem:`Flip a fair coin 5 times $(N=5, \\mu=0.5)$. What's the probability of getting <i>at least</i> 4 heads?`,
solution:`
<div class="step"><b>Step 1.</b> "At least 4" means exactly 4 OR exactly 5 &mdash; two mutually exclusive outcomes, so use the sum rule and add their PMF values.</div>
<div class="step"><b>Step 2.</b> $P(4)=C(5,4)(0.5)^4(0.5)^1=5 \\times 0.0625 \\times 0.5=0.15625$.</div>
<div class="step"><b>Step 3.</b> $P(5)=C(5,5)(0.5)^5(0.5)^0=1 \\times 0.03125 \\times 1=0.03125$.</div>
<div class="step"><b>Step 4.</b> $P(\\text{at least 4})=0.15625+0.03125$ = <b>0.1875</b>, i.e. 18.75%.</div>`,
concept:`"At least" or "at most" questions always decompose into summing several exact-value PMF terms &mdash; the sum rule applied within a single Binomial distribution.`},

{id:10, tag:"Beta", title:"Turning a hunch into a weak Beta prior", 
problem:`Before seeing any data, you think a new button's click rate is probably near 20%, but you are not very confident. Choose a weak Beta prior centred at 20% using shape parameters $a=2$ and $b=8$. What is its mean, and what does the total $a+b$ tell you?`,
solution:`
<div class="step"><b>Step 1.</b> Choose $a=2$ and $b=8$. The ratio 2:8 places the mean at 20%; these are prior shape parameters, not a claim that 2 literal clicks and 8 literal non-clicks were observed.</div>
<div class="step"><b>Step 2.</b> Mean = $a/(a+b)=2/10$ = <b>0.20</b>, matching the stated 20% belief.</div>
<div class="step"><b>Step 3.</b> Total concentration $a+b=10$. This is a fairly weak prior compared with one having $a+b=200$. Relative to a flat $\\operatorname{Beta}(1,1)$ baseline, the kernel exponents are $a-1$ and $b-1$; that is why literal “past count” language must be used carefully.</div>`,
concept:`The ratio of a to $b$ sets the prior mean; their total sets how strongly that belief is held. The total $a+b$ gives a convenient numerical measure of how concentrated the prior is.`},

{id:11, tag:"Beta", title:"Updating the button prior with a real test", 
problem:`Starting from $\\operatorname{Beta}(2,8)$ (Example 10), a real test brings in 45 clicks out of 300 visitors (45 clicks, 255 non-clicks). What's the posterior, and its new mean?`,
solution:`
<div class="step"><b>Step 1.</b> Posterior = $\\operatorname{Beta}(a+m, b+l)=\\operatorname{Beta}(2+45, 8+255)$ = <b>$\\operatorname{Beta}(47, 263)$</b>.</div>
<div class="step"><b>Step 2.</b> Posterior mean = $47/(47+263)=47/310 \\approx$ <b>0.1516</b>, about 15.2%.</div>
<div class="step"><b>Step 3.</b> Compare: prior mean was 20%, raw observed rate was $45/300=15\\%$. The posterior (15.2%) sits almost on top of the raw data, because 300 real observations carry much more information than a prior with concentration 10.</div>`,
concept:`The conjugate update is simple count addition &mdash; and its result shows exactly how quickly real data can dominate a soft prior.`},

{id:12, tag:"Beta", title:"Your best single-number prediction", 
problem:`Using the posterior $\\operatorname{Beta}(47,263)$ from Example 11, what's your single best-number prediction for whether the <i>next</i> visitor clicks?`,
solution:`
<div class="step"><b>Step 1.</b> The predictive probability formula: $p(\\text{click}\\mid\\text{data})=(m+a)/(m+a+l+b)$.</div>
<div class="step"><b>Step 2.</b> = $47/310 \\approx$ <b>0.1516</b> &mdash; identical to the posterior mean itself.</div>`,
concept:`If you need one number from the posterior, the mean is a common summary. In the Beta-Bernoulli model, that same mean is the posterior predictive probability of success on the next trial.`},

{id:13, tag:"Beta", title:"Auditing a polling unit for turnout anomalies", 
problem:`Based on similar polling units, your prior anomaly probability is $\\operatorname{Beta}(6,14)$. Its mean is 30%, and its prior concentration $a+b$ is 20. A spot-check of 25 fresh result sheets from this unit's area finds 3 flagged as anomalous. What's your updated belief?`,
solution:`
<div class="step"><b>Step 1.</b> Prior mean = $6/20=0.30 (30\\%)$.</div>
<div class="step"><b>Step 2.</b> Posterior = $\\operatorname{Beta}(6+3, 14+22)$ = <b>$\\operatorname{Beta}(9, 36)$</b> (3 anomalous, 22 non-anomalous out of the 25 checked).</div>
<div class="step"><b>Step 3.</b> Posterior mean = 9/45 = <b>0.20</b> (20%).</div>
<div class="step"><b>Step 4.</b> The estimate moves from 30% to 20%. The new batch has a raw rate of $3/25=12\\%$, so the posterior moves downward. It does not move all the way to 12% because the prior still contributes substantial concentration. This is count-like prior weight, not necessarily 20 literal earlier observations.</div>`,
concept:`The exact same Beta-Binomial arithmetic as a coin flip, applied directly to a real auditing/forensic-analysis proportion-estimation task.`},

{id:14, tag:"Beta", title:"Same mean, very different confidence", 
problem:`Candidate A's support is $\\operatorname{Beta}(55,45)$ from one survey. Candidate B's support is $\\operatorname{Beta}(550,450)$ from a ten-times-larger survey. Both have the same mean. For a close call, which would you trust more, and why?`,
solution:`
<div class="step"><b>Step 1.</b> Both means: $55/100=550/1000=0.55$. Identical.</div>
<div class="step"><b>Step 2.</b> Variance formula: $ab/[(a+b)^2(a+b+1)]$.</div>
<div class="step"><b>Step 3.</b> For $A$: $(55\\times 45)/(100^2\\times 101) \\approx 0.00245 \\to \\sigma \\approx 0.0495$.</div>
<div class="step"><b>Step 4.</b> For $B$: $(550\\times 450)/(1000^2\\times 1001) \\approx 0.000247 \\to \\sigma \\approx 0.0157$.</div>
<div class="step"><b>Step 5.</b> $B$'s estimate is roughly three times narrower despite an identical mean — trust $B$'s far more for anything requiring precision.</div>`,
concept:`A headline percentage alone is an incomplete report. Always check $a+b$ (or the variance) before trusting an estimate for a genuinely close decision.`},

{id:15, tag:"Multinomial", title:"Reading off one treasure type's share", 
problem:`A wreck's true mix of coins, jewels and relics is $\\mu=(0.45, 0.35, 0.20)$. What is the probability that a single object hauled up at random is a jewel?`,
solution:`
<div class="step"><b>Step 1.</b> One-hot encode a jewel as $x=(0,1,0)$.</div>
<div class="step"><b>Step 2.</b> $p(x\\mid \\mu)=\\mu_1^0 \\cdot \\mu_2^1 \\cdot \\mu_3^0=1 \\times 0.35 \\times 1$ = <b>0.35</b>.</div>`,
concept:`Confirms directly, with real numbers, that the Multinomial single-trial formula always collapses to simply reading off the relevant $\\mu_{k}$.`},

{id:16, tag:"Multinomial", title:"One exact 3-way split out of ten objects", 
problem:`Use the same wreck, with $\\mu=(0.45,0.35,0.20)$. A haul contains $N=10$ objects. What is the probability of the count vector (5,3,2)? That means 5 coins, 3 jewels and 2 relics.`,
solution:`
<div class="step"><b>Step 1.</b> $\\operatorname{Mult}(5,3,2\\mid \\mu,10)=[10!/(5!3!2!)] \\cdot 0.45^5 \\cdot 0.35^3 \\cdot 0.20^2$.</div>
<div class="step"><b>Step 2.</b> $10!/(5!3!2!)=3{,}628{,}800/(120\\times 6\\times 2)$ = <b>2520</b>.</div>
<div class="step"><b>Step 3.</b> $0.45^5 \\approx 0.018453$, $0.35^3=0.042875$, $0.20^2=0.04$.</div>
<div class="step"><b>Step 4.</b> $2520 \\times 0.018453 \\times 0.042875 \\times 0.04 \\approx$ <b>0.0797</b>, about 8.0%.</div>`,
concept:`The full Multinomial PMF. Even the most representative-looking exact outcome has only about an 8% probability. There are many different ways for 10 objects to split across 3 categories, so probability is spread across many count vectors.`},

{id:17, tag:"Multinomial", title:"Expected counts vs. one observed outcome", 
problem:`With $\\mu=(0.45,0.35,0.20)$ and $N=10$, what are the expected counts per treasure type? Compare to the specific outcome (5,3,2) from Example 16.`,
solution:`
<div class="step"><b>Step 1.</b> $\\mathbb E[m_{k}]=N\\mu_{k}$: $(10\\times 0.45, 10\\times 0.35, 10\\times 0.20)$ = <b>(4.5, 3.5, 2.0)</b>.</div>
<div class="step"><b>Step 2.</b> (5,3,2) is close to the expected count vector. It is therefore a fairly typical outcome. That is why its probability is relatively large compared with many other exact splits.</div>`,
concept:`Expected counts describe the centre of the distribution and can be fractional. They are not a prediction that one exact count vector must occur. When $N$ can be split across $K$ categories in many different ways, even the most likely exact count vector may have only modest probability.`},

{id:18, tag:"Dirichlet", title:"Encoding 'fire and frost about equal, storm weaker'", 
problem:`Before tasting any sips, the master's note says fire and frost are about equally strong and storm is weaker. Represent that prior with Dirichlet concentration weights $\\alpha=(6,6,2)$. These weights update algebraically like count mass, but they need not be literal earlier observations. Write the Dirichlet prior and its mean vector.`,
solution:`
<div class="step"><b>Step 1.</b> $\\operatorname{Dir}(\\alpha)$ = <b>$\\operatorname{Dir}(6, 6, 2)$</b>. $\\alpha_0=6+6+2=14$.</div>
<div class="step"><b>Step 2.</b> Mean = (6/14, 6/14, 2/14) $\\approx$ <b>(0.429, 0.429, 0.143)</b>, roughly (42.9%, 42.9%, 14.3%).</div>`,
concept:`The interpretation matches Beta but extends across three categories. The relative sizes of the $\\alpha$ values set the mean proportions. Their total controls how concentrated the prior is around those proportions.`},

{id:19, tag:"Dirichlet", title:"Updating the master's note with 100 sips", 
problem:`Start with the $\\operatorname{Dir}(6,6,2)$ prior from Example 18. A tasting of 100 sips then gives counts (38,44,18) for fire, frost and storm. Find the posterior and its mean.`,
solution:`
<div class="step"><b>Step 1.</b> Posterior = $\\operatorname{Dir}(6+38, 6+44, 2+18)$ = <b>$\\operatorname{Dir}(44, 50, 20)$</b>. $\\alpha_0=114$.</div>
<div class="step"><b>Step 2.</b> Mean = (44/114, 50/114, 20/114) $\\approx$ <b>(0.386, 0.439, 0.175)</b>.</div>
<div class="step"><b>Step 3.</b> The raw sample proportions are 38%, 44%, and 18%. The posterior is close to those values because 100 observed sips contribute much more information than the 14 units of prior concentration.</div>`,
concept:`Every category updates independently and simultaneously &mdash; the same conjugate mechanics as Beta, just running three additions instead of two.`},

{id:20, tag:"Dirichlet", title:"Is it really a toss-up between fire and frost?", 
problem:`Example 19 produced $\\operatorname{Dir}(44,50,20)$, with posterior means of about 38.6% for fire, 43.9% for frost and 17.5% for storm. The means put frost ahead of fire. Is that enough to conclude that frost really dominates?`,
solution:`
<div class="step"><b>Step 1.</b> Frost leads fire by about $43.9\\%- 38.6\\%=5.3$ percentage points, by the posterior means.</div>
<div class="step"><b>Step 2.</b> The posterior mean alone does not tell us how decisive the lead is. Here $\\alpha_0=114$, so the posterior is based on a substantial amount of evidence. A careful analyst would still report uncertainty, such as the posterior spread or a credible interval, alongside the mean.</div>`,
concept:`Directly extends the "same mean, different confidence" lesson from the Beta specimen (Example 14) into the multi-category Dirichlet setting.`},

{id:21, tag:"Dirichlet", title:"A biased prior leaves a fingerprint", 
problem:`Apprentice $X$ starts from a flat $\\operatorname{Dir}(1,1,1,1)$ note over four essences. Apprentice $Y$ starts from $\\operatorname{Dir}(1,1,1,10)$, favouring the fourth essence from the start. Both then see identical real data: 20 sips each of essences 1–3, and 40 of essence 4. How different are their posteriors for essence 4?`,
solution:`
<div class="step"><b>Step 1.</b> $X$'s posterior: $\\operatorname{Dir}(21,21,21,41)$. $\\alpha_0=104$. Mean for essence $4=41/104 \\approx$ <b>0.394</b>.</div>
<div class="step"><b>Step 2.</b> $Y$'s posterior: $\\operatorname{Dir}(21,21,21,50)$. $\\alpha_0=113$. Mean for essence $4=50/113 \\approx$ <b>0.442</b>.</div>
<div class="step"><b>Step 3.</b> Both posteriors are influenced strongly by the data, which give essence 4 a share of 40/100. The second prior favours essence 4, so its posterior mean remains about five percentage points higher after the same observations.</div>`,
concept:`A strong prior can continue to influence the posterior after substantial data arrive. Priors should therefore be stated clearly and justified. When there is no defensible reason to favour one direction, a weak or symmetric prior is often easier to defend.`},

{id:22, tag:"Gaussian", title:"A range that's exactly $\\pm 1\\sigma$", 
problem:`Laser readings on a test course are Gaussian with $\\mu=70 m$, $\\sigma=10 m$. Roughly what fraction of readings fall between 60 and 80 m?`,
solution:`
<div class="step"><b>Step 1.</b> $60=\\mu-\\sigma$, and $80=\\mu+\\sigma$ — this range is exactly $\\pm 1\\sigma$.</div>
<div class="step"><b>Step 2.</b> By the 68&ndash;95&ndash;99.7 rule, that's about <b>68%</b> of readings.</div>`,
concept:`Recognising a requested range as a clean multiple of $\\sigma$ turns the question into a one-line lookup, with no calculus required.`},

{id:23, tag:"Gaussian", title:"How unusual is a reading of 88 m?", 
problem:`Same test course, $\\mu=70 m$, $\\sigma=10 m$. A reading comes in at 88 m. Find their z-score and describe how unusual it is.`,
solution:`
<div class="step"><b>Step 1.</b> $z=(88-70)/10$ = <b>1.8</b>.</div>
<div class="step"><b>Step 2.</b> A z-score of 1.8 means the value is 1.8 standard deviations above the mean. It is higher than a typical observation, but it is still within two standard deviations of the centre.</div>`,
concept:`A z-score measures distance from the mean in standard-deviation units. Because the original units disappear, the same scale can be used to compare observations from different Gaussian variables.`},

{id:24, tag:"Gaussian", title:"Why a sum of 50 rover checks looks Gaussian", 
problem:`A rover sums 50 independent yes/no system checks, each with its own small (and possibly different) probability of raising a fault. No single check is remotely Gaussian-shaped. Why is the <i>total</i> number of faults across all 50 well-approximated by a Gaussian?`,
solution:`
<div class="step"><b>Step 1.</b> The total is a sum of many small, independent 0/1 contributions.</div>
<div class="step"><b>Step 2.</b> Under suitable Central Limit Theorem conditions—such as many independent contributions with finite variance and no single contribution dominating—the properly centred and scaled sum approaches a Gaussian shape. The individual contributions need not themselves be Gaussian.</div>
<div class="step"><b>Step 3.</b> This uses the same idea as the Galton board. The total is a sum of many small independent 0/1 contributions. Sums of this kind often become approximately Gaussian as the number of contributions grows, even when the individual contributions are not Gaussian.</div>`,
concept:`A Gaussian approximation often becomes useful when a total is formed by adding many small, roughly independent contributions. The individual contributions do not need to be Gaussian.`},

{id:25, tag:"Gaussian", title:"Estimating $\\mu$ and $\\sigma^2$ from five measurements", 
problem:`Five laser readings of a test rod (cm): 10.1, 9.8, 10.3, 10.0, 9.9. Find $\\mu_{ML}$ and $\\sigma^{2}_{ML}$.`,
solution:`
<div class="step"><b>Step 1.</b> Sum = 50.1. $\\mu_{ML}$ = 50.1/5 = <b>10.02</b>.</div>
<div class="step"><b>Step 2.</b> Deviations from the mean: 0.08, $-0.22$, 0.28, $-0.02$, $-0.12$. Squared: 0.0064, 0.0484, 0.0784, 0.0004, 0.0144.</div>
<div class="step"><b>Step 3.</b> Sum of squares = 0.148. $\\sigma^{2}_{ML}$ = 0.148/5 = <b>0.0296</b> $(\\sigma_{ML}\\approx0.172)$.</div>
<div class="step"><b>Step 4.</b> This divides by $N=5$ (the slightly-biased ML formula). The corrected version divides by $N-1=4$ instead: $0.148/4=0.037$, a touch larger — exactly the correction flagged in the Gaussian module.</div>`,
concept:`Direct computation of the plain-average ML formulas, plus a concrete look at the small systematic bias that motivates the $N-1$ correction.`},

{id:26, tag:"Gaussian", title:"Updating a running average with one new point", 
problem:`A running average of 4 earlier laser readings is 10.05. A 5th reading comes in at 9.70. Find the new running average using the sequential formula, and check it against a full recomputation.`,
solution:`
<div class="step"><b>Step 1.</b> $\\mu_{N}=\\mu_{N-1}+(1/N)(x_{N}-\\mu_{N-1})=10.05+(1/5)(9.70-10.05)=10.05- 0.07$ = <b>9.98</b>.</div>
<div class="step"><b>Step 2.</b> Full recompute: the 4 old values summed to $4\\times 10.05=40.2$; add 9.70 → 49.9; divide by 5 → <b>9.98</b>. Matches exactly.</div>`,
concept:`The sequential update gives the same mean as recomputing from all observations. It only needs the previous mean, the previous sample size, and the newest observation.`},

{id:27, tag:"Gaussian", title:"Predicting a laser reading from a temperature sensor (conditional Gaussian)", 
problem:`A laser reading $(x_1: \\mu=70 m, \\sigma=10 m)$ and the rover's temperature sensor $(x_2: \\mu=5 °C, \\sigma=2 °C)$ are jointly Gaussian with correlation $\\rho=0.6$. The sensor reads 8 °C. What's the laser's conditional expected reading and uncertainty?`,
solution:`
<div class="step"><b>Step 1.</b> Conditional mean = $\\mu_1+\\rho (\\sigma_1/\\sigma_2)(v-\\mu_2)=70+0.6\\times (10/2)\\times (8-5)=70+0.6\\times 5\\times 3=70+9$ = <b>79</b>.</div>
<div class="step"><b>Step 2.</b> Conditional variance = $\\sigma_1^2(1-\\rho^2)=100\\times (1-0.36)=100\\times 0.64$ = <b>64</b>, so conditional $\\sigma=8$.</div>
<div class="step"><b>Step 3.</b> Given 8 sensor readings, expect a score around 79, $\\pm 8$ — narrower than the unconditional $\\sigma=10$, since knowing sensor readings removed some (not all) uncertainty.</div>`,
concept:`Direct plug-in of the two-variable conditional Gaussian formula, showing both the mean shift toward correlated evidence and the variance shrinkage by $(1-\\rho^2)$.`},

{id:28, tag:"Gaussian", title:"Bayesian sensor calibration", 
problem:`Prior belief about the rover's sensor bias: $\\operatorname{Gaussian}(\\mu_0=0, \\sigma_0=2)$. Nine independent readings give sample mean $\\bar{x}=1.2$, with known per-reading $\\sigma=3$. Find the posterior.`,
solution:`
<div class="step"><b>Step 1.</b> Precisions add: $1/\\sigma_{N}^{2}=1/\\sigma_0^2+N/\\sigma^2=1/4+9/9=0.25+1=1.25$. So $\\sigma_{N}^{2}=0.8$, $\\sigma_{N}\\approx0.894$.</div>
<div class="step"><b>Step 2.</b> $\\mu_{N}=\\sigma_{N}^{2}(\\mu_0/\\sigma_0^2+\\bar{\\text{Nx}}/\\sigma^2)=0.8\\times (0/4+9\\times 1.2/9$) = $0.8\\times 1.2$ = <b>0.96</b>.</div>
<div class="step"><b>Step 3.</b> The posterior mean is 0.96 and the posterior variance is 0.8, so the posterior standard deviation is $\\sqrt{0.8}\\approx 0.894$. In the guide’s $\\mathcal N(\\mu,\\sigma^2)$ convention, the posterior is $N(0.96,0.8)$. Its mean lies much closer to the sample mean 1.2 than to the prior mean 0 because the nine observations contribute more precision than the prior.</div>`,
concept:`Direct plug-in of the precision-weighted Bayesian Gaussian update &mdash; precisions add, and the posterior mean is a precision-weighted blend of prior belief and observed data.`},

{id:29, tag:"Applied", title:"Capstone &mdash; has a production line really drifted?", 
problem:`A line's historical defect rate prior is $\\operatorname{Beta}(2,38)$ ($\\approx 5\\%$, prior concentration 40). Today's inspection of 60 units finds 6 defective. Should you be concerned?`,
solution:`
<div class="step"><b>Step 1.</b> Prior mean = $2/40=0.05 (5\\%)$, matching the historical baseline.</div>
<div class="step"><b>Step 2.</b> Raw rate today: $6/60=0.10 (10\\%)$ — double the baseline.</div>
<div class="step"><b>Step 3.</b> Posterior = $\\operatorname{Beta}(2+6, 38+54)=\\operatorname{Beta}(8,92)$. Posterior mean = 8/100 = <b>0.08</b> (8%).</div>
<div class="step"><b>Step 4.</b> The posterior estimate lies between the historical rate of 5% and today's raw rate of 10%. It remains above the 5% target after the historical prior is included. That is a reason to investigate further, while still reporting the posterior uncertainty.</div>`,
concept:`A complete applied Binomial-observation &rarr; Beta-update workflow supporting a genuine "should I be worried?" quality-control decision.`},

{id:30, tag:"Applied", title:"Capstone &mdash; pooling four polling batches into one posterior", 
problem:`A 3-party race starts from a flat $\\operatorname{Dir}(1,1,1)$ prior. Four polling batches report the following counts. $B1=(30,25,15)$, $B2=(28,27,20)$, $B3=(33,22,18)$, and $B4=(29,24,17)$. Combine everything into one posterior and interpret it.`,
solution:`
<div class="step"><b>Step 1.</b> Pool the counts: $A=30+28+33+29=120$, $B=25+27+22+24=98$, $C=15+20+18+17=70$. (Grand total $=288$ across all batches.)</div>
<div class="step"><b>Step 2.</b> Posterior = $\\operatorname{Dir}(1+120, 1+98, 1+70)$ = <b>$\\operatorname{Dir}(121, 99, 71)$</b>. $\\alpha_0=291$.</div>
<div class="step"><b>Step 3.</b> Posterior means: $A\\approx 41.6\\%$, $B\\approx 34.0\\%$, $C\\approx 24.4\\%$.</div>
<div class="step"><b>Step 4.</b> The prior contributes only one unit of prior concentration per party, while the data contain hundreds of observations. The posterior means are therefore almost the same as the pooled sample proportions. For example, Party A has $120/288\\approx 41.7\\%$. A weak prior has little influence once the dataset becomes large.</div>`,
concept:`This capstone combines several batches with a Dirichlet prior. It shows how Dirichlet-Multinomial updating pools evidence into one posterior. It also demonstrates that a weak prior has less influence as real data accumulate.`},

{id:35, tag:"Multinomial", title:"Using the induction step concretely",
problem:`With $K=3$ treasure types and counts $(m_1,m_2,m_3)=(2,5,3)$ out of $N=10$, use the induction identity to write the $3$-category Multinomial as a Binomial (for category 3) times a smaller Multinomial.`,
solution:`
<div class="step"><b>Step 1.</b> Category 3 occurs $m_3=3$ times out of $N=10$: this is $\\text{Bin}(3\\mid\\mu_3, 10)$.</div>
<div class="step"><b>Step 2.</b> The remaining $10-3=7$ trials split between categories 1 and 2, with counts $(2,5)$, and rescaled probabilities $\\mu_1/(1-\\mu_3)$ and $\\mu_2/(1-\\mu_3)$: this is a 2-category Multinomial &mdash; i.e. a Binomial itself.</div>
<div class="step"><b>Step 3.</b> So $\\text{Multi}(2,5,3\\mid\\boldsymbol\\mu,10) = \\text{Bin}\\big(3\\mid\\mu_3,10\\big)\\times\\text{Bin}\\Big(2\\,\\Big|\\,\\tfrac{\\mu_1}{1-\\mu_3},7\\Big)$, exactly the identity used to prove normalisation by induction.</div>`,
concept:`Every step of the induction argument is just this identity applied once &mdash; peel off the last category as a Binomial, and what's left is a smaller Multinomial over the rest.`},

{id:36, tag:"Beta", title:"Checking the law of total variance with two possible data sets",
problem:`Suppose (to keep the arithmetic small) only two data outcomes are possible, each with probability 0.5: outcome $A$ gives posterior variance 0.02 and posterior mean 0.3; outcome $B$ gives posterior variance 0.04 and posterior mean 0.5. Verify that the prior variance implied by the law of total variance is at least as large as the average posterior variance.`,
solution:`
<div class="step"><b>Step 1.</b> Average posterior variance: $E_D[\\text{var}[\\theta\\mid D]] = 0.5(0.02)+0.5(0.04)=0.03$.</div>
<div class="step"><b>Step 2.</b> Variance of the posterior mean: the two posterior means are 0.3 and 0.5, each with probability 0.5, so their own mean is 0.4, and $\\text{var}_D[E[\\theta\\mid D]]=0.5(0.3-0.4)^2+0.5(0.5-0.4)^2=0.01$.</div>
<div class="step"><b>Step 3.</b> Prior variance $=0.03+0.01=\\mathbf{0.04}$ &mdash; larger than the average posterior variance (0.03), exactly as the law of total variance guarantees.</div>`,
concept:`The gap between prior variance (0.04) and average posterior variance (0.03) is entirely accounted for by how much the posterior mean moved depending on which data showed up &mdash; the second term is never negative, so the average posterior variance can never exceed the prior's.`},

{id:31, tag:"Beta", title:"Proving $B(2,4)$ two ways",
problem:`Using $\\Gamma (1)=1$ and the recurrence $\\Gamma (z+1)=z\\Gamma (z)$, build up $\\Gamma (2)$ through $\\Gamma (6)$, then use them to compute $B(2,4)=\\Gamma (2)\\Gamma (4)/\\Gamma (6)$.`,
solution:`
<div class="step"><b>Step 1.</b> $\\Gamma (2)=1\\times \\Gamma (1)=1$.</div>
<div class="step"><b>Step 2.</b> $\\Gamma (3)=2\\times \\Gamma (2)=2$, $\\Gamma (4)=3\\times \\Gamma (3)=6$.</div>
<div class="step"><b>Step 3.</b> $\\Gamma (5)=4\\times \\Gamma (4)=24$, $\\Gamma (6)=5\\times \\Gamma (5)=120$.</div>
<div class="step"><b>Step 4.</b> $B(2,4)=\\Gamma (2)\\Gamma (4)/\\Gamma (6)=(1\\times 6)/120$ = <b>0.05</b>.</div>
<div class="step"><b>Step 5 (sanity check).</b> Direct integration: $\\int_0^1\\mu (1-\\mu)^3\\,d\\mu=1/2-1+3/4-1/5=0.05$. Matches exactly.</div>`,
concept:`The Gamma recurrence turns Beta normalisation into simple integer arithmetic whenever $a$ and $b$ are whole numbers — no integral needs to be evaluated directly.`},

{id:32, tag:"Multinomial", title:"Lagrange-derived MLE with six categories",
problem:`A die ($K=6$ faces) is rolled $N=60$ times, giving counts (8,12,9,11,10,10). Using the Lagrange-multiplier result estimated $\\mu_{k}=m_{k}/N$, find the estimated $\\mu$ for face 2 and confirm all six estimates sum to 1.`,
solution:`
<div class="step"><b>Step 1.</b> The constrained MLE derived via Lagrange multipliers gives $\\lambda=N=60$.</div>
<div class="step"><b>Step 2.</b> estimated $\\mu_{2}=m_{2}/\\lambda$ = 12/60 = <b>0.2</b>.</div>
<div class="step"><b>Step 3.</b> Full set: (8,12,9,11,10,10)/60 = (0.133, 0.2, 0.15, 0.183, 0.167, 0.167).</div>
<div class="step"><b>Step 4.</b> Sum check: these six values add to exactly 1.000 — guaranteed by the very constraint that pinned down $\\lambda$ in the derivation.</div>`,
concept:`$\\lambda=N$ always falls out of the constraint $\\sum\\mu_{k}=1$, regardless of the specific counts — that is what guarantees the proportions always sum to exactly 1.`},

{id:33, tag:"Gaussian", title:"Reading an ellipse from a covariance matrix",
problem:`A covariance matrix $\\sum=[[10,6],[6,10]]$ describes laser and radar readings that rise and fall together. Find its eigenvalues and describe the shape of its density contours.`,
solution:`
<div class="step"><b>Step 1.</b> Solve $\\det (\\sum-\\lambda I)=0$: $(10-\\lambda)^2-36=0$, so $10-\\lambda=\\pm 6$, giving $\\lambda=16$ or $\\lambda=4$.</div>
<div class="step"><b>Step 2.</b> For $\\lambda=16$: solving $(\\sum-16I)u=0$ gives $u_1=u_2$, so the eigenvector points along $(1,1)/\\sqrt{2}$.</div>
<div class="step"><b>Step 3.</b> For $\\lambda=4$: the eigenvector points along $(1,-1)/\\sqrt{2}$.</div>
<div class="step"><b>Step 4.</b> Semi-axis lengths scale with $\\sqrt{\\lambda}$: $\\sqrt{16}=4$ along $(1,1)/\\sqrt{2}$, and $\\sqrt{4}=2$ along $(1,-1)/\\sqrt{2}$ — an ellipse twice as long as it is wide, tilted 45° to the axes.</div>`,
concept:`The eigenvalues alone give the ellipse's aspect ratio (4:2, i.e. 2:1 here); the eigenvectors tell you which way it's tilted.`},

{id:34, tag:"Gaussian", title:"Comparing the entropy of a die and a coin",
problem:`Compare the entropy of a fair 8-sided die to a fair 2-sided coin (natural log / nats). Which is higher, and by what factor?`,
solution:`
<div class="step"><b>Step 1.</b> $H(\\text{die})=-\\sum (1/8)\\log (1/8)=\\log (8)$.</div>
<div class="step"><b>Step 2.</b> $H(\\text{coin})=\\log (2)$.</div>
<div class="step"><b>Step 3.</b> Since $8=2^3$, $\\log (8)=3\\times \\log (2)$, so $H(\\text{die})=3\\times H(\\text{coin})$.</div>
<div class="step"><b>Step 4.</b> Numerically: $\\log (2)\\approx 0.693$, so $H(\\text{coin})\\approx 0.693$ nats and $H(\\text{die})\\approx 2.079$ nats — almost exactly $3\\times$ higher.</div>`,
concept:`Entropy grows with the number of equally likely outcomes: going from 2 outcomes to 8 (a factor of $4=2^2$) doesn't just double the entropy, it multiplies it by 3, because entropy scales with the <i>logarithm</i> of the outcome count.`}
];
workedExamples.sort(function(a,b){return a.id-b.id;});

/* ---- part 03 ---- */
;const practiceProblems = [
{id:1, tag:"Foundations", type:"mc",
question:"A weighted spinner has $P(\\text{Red})=0.30$, $P(\\text{Blue})=0.45$, and $P(\\text{Green})=$?. What must $P(\\text{Green})$ be?",
options:["0.15","0.25","0.35","0.75"], correct:1,
explanation:"All exhaustive outcomes must sum to 1: $1- 0.30- 0.45=0.25$. Think of normalisation as conserving one whole unit of probability across all mutually exclusive possibilities."},

{id:2, tag:"Foundations", type:"mc",
question:"Using Bayes' theorem: prior $P(H)=0.2$, likelihood $P(E\\mid H)=0.8$, evidence $P(E)=0.4$. What is the posterior $P(H\\mid E)$?",
options:["0.10","0.16","0.40","0.64"], correct:2,
explanation:"$P(H\\mid E)=P(E\\mid H)P(H)/P(E)=(0.8\\times 0.2)/0.4=0.40$. Bayes reverses the conditioning direction: the likelihood scores how compatible $E$ is with H, while the evidence rescales all competing routes back to a valid probability."},

{id:3, tag:"Bernoulli", type:"numeric", tolerance:0.005,
question:"A Bernoulli variable has $\\mu=0.3$. What is its variance? (enter as a decimal)",
answer:0.21,
explanation:"$\\operatorname{Var}(X)=\\mu (1-\\mu)=0.3\\times 0.7=0.21$. Bernoulli variance is largest near $\\mu=0.5$ and shrinks toward 0 as one outcome becomes nearly certain."},

{id:4, tag:"Binomial", type:"mc",
question:"You flip a fair coin $N=6$ times. What's the expected number of heads?",
options:["2","3","4","6"], correct:1,
explanation:"$\\mathbb E[M]=N\\mu=6\\times 0.5=3$. This is the long-run centre of repeated six-flip experiments; it does not mean every six-flip sample will contain exactly three heads."},

{id:5, tag:"Binomial", type:"numeric", tolerance:0.01,
question:"$N=4$ trials, $\\mu=0.5$. Compute $P(\\text{exactly 2 successes})$ using the Binomial PMF. (3 decimal places)",
answer:0.375,
explanation:"$P(M=2)=C(4,2)0.5^20.5^2=6\\times 0.25\\times 0.25=0.375$. The coefficient 6 counts the different positions in which the two successes can occur; the remaining factors give the probability of each one ordering."},

{id:6, tag:"Beta", type:"mc",
question:"$A \\operatorname{Beta}(3,7)$ prior observes 5 more successes and 5 more failures. What's the new posterior?",
options:["$\\operatorname{Beta}(8,12)$","$\\operatorname{Beta}(3,7)$","$\\operatorname{Beta}(5,5)$","$\\operatorname{Beta}(15,7)$"], correct:0,
explanation:"The posterior is $\\operatorname{Beta}(3+5,7+5)=\\operatorname{Beta}(8,12)$. The update adds observed success/failure evidence to the two Beta parameters, changing both the centre and the total concentration."},

{id:7, tag:"Beta", type:"numeric", tolerance:0.005,
question:"What is the mean of a $\\operatorname{Beta}(4,16)$ distribution? (decimal)",
answer:0.2,
explanation:"$\\mathbb E[\\mu]=a/(a+b)=4/20=0.20$. This ratio gives the Beta mean; it should not automatically be confused with the mode, especially when shape parameters are near or below 1."},

{id:8, tag:"Dirichlet", type:"mc",
question:"The master's note is $\\operatorname{Dir}(2,2,2)$ and 50 sips give counts (10,15,25) of fire, frost and storm. What is the posterior?",
options:["$\\operatorname{Dir}(12,17,27)$","$\\operatorname{Dir}(10,15,25)$","$\\operatorname{Dir}(5,7.5,12.5)$","$\\operatorname{Dir}(2,2,2)$"], correct:0,
explanation:"The posterior is $\\operatorname{Dir}(2+10,2+15,2+25)=\\operatorname{Dir}(12,17,27)$. Dirichlet updating is componentwise: each observed category count adds evidence to the corresponding concentration parameter, while the total concentration increases by the sample size."},

{id:9, tag:"Gaussian", type:"mc",
question:"Rover readings are Gaussian with $\\mu=50$ km and $\\sigma=5$ km. Approximately what fraction of readings fall between 45 and 55 km?",
options:["50%","68%","95%","99.7%"], correct:1,
explanation:"45 and 55 are exactly one standard deviation below and above the mean, so a Gaussian places about 68% of its probability there. The 68&ndash;95&ndash;99.7 rule is specifically a Gaussian approximation, not a universal rule for every distribution."},

{id:10, tag:"Gaussian", type:"numeric", tolerance:0.02,
question:"A rover reading of 64 km comes from a Gaussian with $\\mu=50$ km and $\\sigma=7$ km. What is its z-score? (decimal)",
answer:2.00,
explanation:"$z=(x-\\mu)/\\sigma=(64-50)/7=2$. A z-score of 2 says the observation is two standard deviations above the mean, putting raw distance onto a common spread-adjusted scale."},

{id:11, tag:"Multivariable", type:"mc",
question:"Which change of variables is used to connect the Beta integral to a product of Gamma integrals?",
options:["Directly antidifferentiate the Beta kernel for arbitrary positive $a$ and $b$","Use the binomial theorem to replace the integral by a finite sum","Change to total-and-share coordinates: total $r=x+y$ and share $u=x/(x+y)$"], correct:2,
explanation:"The proof starts from a product of Gamma integrals and changes from separate amounts x,y to total $r=x+y$ and share $u=x/(x+y)$. The Jacobian supplies the area-scale factor, and those coordinates separate the double integral into a $\\operatorname{Gamma}(a+b)$ factor times the $\\operatorname{Beta}(a,b)$ integral."},

{id:12, tag:"Linear algebra", type:"numeric", tolerance:0.05,
question:"A covariance matrix has eigenvalues 9 and 1. What is the ratio of the long axis to the short axis of its density-contour ellipse $(\\sqrt{9}/\\sqrt{1})$?",
answer:3.0,
explanation:"Contour semi-axis lengths scale with $\\sqrt{\\lambda}$, because covariance eigenvalues are variances along the eigenvector directions. Therefore the axis ratio is $\\sqrt{9}/\\sqrt{1}=3$, not 9."},
{id:13, tag:"Combinatorics", type:"numeric", tolerance:0.001,
question:"How many unordered pairs can be chosen from 6 distinct items, $\\binom{6}{2}$?",
answer:15,
explanation:"$C(6,2)=6!/(2!4!)=15$. We divide by $2!$ because selecting $A$ then $B$ is the same unordered pair as selecting $B$ then $A$; combinations remove those duplicate orderings."},
{id:14, tag:"Algebra & logs", type:"mc",
question:"Two positive candidate likelihoods are 0.12 and 0.04. After taking natural logs, which candidate is still larger?",
options:["The 0.12 candidate","The 0.04 candidate","They become equal"], correct:0,
explanation:"The 0.12 candidate remains larger because log is strictly increasing on positive numbers. Logs preserve the winner while turning likelihood products into sums, which is why log-likelihoods are easier to differentiate and compute."},
{id:15, tag:"Derivatives", type:"numeric", tolerance:0.001,
question:"For $f(x)=x^2$, what is the derivative $f'(x)$ evaluated at $x=4$?",
answer:8,
explanation:"$f'(x)=2x$, so $f'(4)=8$. The derivative is a local slope: near $x=4$, a small increase $\\Delta x$ changes $f$ by approximately $8\\Delta x$ before curvature becomes important."},
{id:16, tag:"Integration", type:"numeric", tolerance:0.001,
question:"Evaluate $\\int_0^3 t\\,dt$.",
answer:4.5,
explanation:"An antiderivative of $t$ is $t^2/2$, so the accumulated area is $[t^{2}/2]_{0}^{3}=9/2=4.5$. The Fundamental Theorem turns accumulation into endpoint subtraction because the antiderivative records the running total."},
{id:17, tag:"Optimisation", type:"numeric", tolerance:0.001,
question:"Subject to $x+y=10$, what value of $x$ maximises $xy$?",
answer:5,
explanation:"With $y=10-x$, the objective becomes $10x-x^2$, a downward-opening parabola maximised at $x=5$. The constraint removes one degree of freedom; Lagrange multipliers encode the same idea geometrically when substitution is inconvenient."},
{id:18, tag:"Information theory", type:"mc",
question:"Which Bernoulli model has greater entropy: $\\mu=0.5$ or $\\mu=0.95$?",
options:["$\\mu=0.5$","$\\mu=0.95$","They are equal"], correct:0,
explanation:"The $\\mu=0.5$ Bernoulli has greater entropy because neither outcome is predictable in advance. As $p$ approaches 0 or 1, one outcome dominates and the expected surprise falls toward zero."},
{id:19, tag:"Variable types", type:"mc",
question:"A sensor records temperature on a continuous scale. Which probability object models intervals of possible temperatures?",
options:["A probability density whose interval probabilities are obtained by integration","A PMF that assigns positive probability to every exact real-number temperature","A factorial coefficient that counts the possible temperatures in each interval"], correct:0,
explanation:"A continuous temperature is represented by a density, and interval probabilities are obtained by integration. Under an ordinary continuous model, a single exact point has probability zero even though the density near that point can be positive."},
{id:20, tag:"Variance", type:"numeric", tolerance:0.001,
question:"A variable takes values 1 and 5 with equal probability. Its mean is 3. What is its variance?",
answer:4,
explanation:"The mean is 3, so the deviations are $-2$ and +2; squaring gives 4 and 4, and their probability-weighted average is 4. Variance measures average squared distance from the mean, which prevents opposite-signed deviations from cancelling."},
{id:21, tag:"Standard deviation", type:"numeric", tolerance:0.001,
question:"A distribution has variance 16. What is its standard deviation?",
answer:4,
explanation:"Standard deviation is the square root of variance, so $\\sqrt{16}=4$. Taking the square root returns spread to the original measurement units instead of squared units."},
{id:22, tag:"Joint & Bayes", type:"mc",
question:"A joint table has $P(X=0,Y=0)=0.10$ and $P(X=0,Y=1)=0.25$. What is the marginal $P(X=0)$?",
options:["0.35","0.15","0.025"], correct:0,
explanation:"$P(X=0)=0.10+0.25=0.35$. Marginalisation keeps the variable of interest and sums over the mutually exclusive values of the variable being ignored."},
{id:23, tag:"Multinomial", type:"numeric", tolerance:0.001,
question:"A haul has $N=20$ objects, and the wreck's mix is (0.2,0.5,0.3) for coins, jewels and relics. What is the expected number of jewels?",
answer:10,
explanation:"$\\mathbb E[M_{2}]=N\\mu_{2}=20\\times0.5=10$. Each Multinomial component has an expected count equal to the number of trials times that category's probability, even though the category counts are dependent because they must sum to $N$."},
{id:24, tag:"1-of-K", type:"mc",
question:"Four categories are ordered A,B,C,D and the observed category is B. Which is the valid one-hot vector?",
options:["(0,1,0,0)","(0,1,1,0)","(2,0,0,0)"], correct:0,
explanation:"The valid vector is (0,1,0,0): exactly one slot is 1, identifying the observed category, and every other slot is 0. One-hot coding turns a category label into a vector without inventing an artificial numerical distance between category names."},
{id:25, tag:"Conjugacy", type:"mc",
question:"Why is a Beta prior conjugate to a Bernoulli/Binomial likelihood?",
options:["Because the posterior stays in the Beta family after the update","Because the likelihood itself is a Beta distribution over the data","Because conjugacy requires the prior to be a uniform distribution"], correct:0,
explanation:"A Beta prior is conjugate to a Bernoulli/Binomial likelihood because multiplying their kernels simply adds success and failure exponents, leaving another Beta-shaped posterior. Conjugacy is computational convenience, not proof that the prior is scientifically correct."}
];

/* ---- part 04 ---- */
;/* ================= Utilities ================= */
const redrawFns = [];
function registerRedraw(fn){ redrawFns.push(fn); }

function setupCanvas(canvas){
  const dpr = window.devicePixelRatio || 1;
  const cssWidth = canvas.clientWidth || 300;
  const cssHeight = canvas.clientHeight || 200;
  canvas.width = Math.max(Math.round(cssWidth*dpr),1);
  canvas.height = Math.max(Math.round(cssHeight*dpr),1);
  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr,0,0,dpr,0,0);
  return {ctx, w:cssWidth, h:cssHeight};
}

function drawYGrid(ctx,padL,padT,pw,ph,maxVal,ticks){
  ctx.strokeStyle='rgba(234,227,211,0.08)'; ctx.lineWidth=1;
  ctx.fillStyle='rgba(159,180,199,0.7)'; ctx.font='11px JetBrains Mono, monospace'; ctx.textAlign='right';
  for(let g=0; g<=ticks; g++){
    const gv = maxVal*g/ticks;
    const gy = padT+ph-(gv/Math.max(maxVal,1e-9))*ph;
    ctx.beginPath(); ctx.moveTo(padL,gy); ctx.lineTo(padL+pw,gy); ctx.stroke();
    ctx.fillText(gv.toFixed(2), padL-8, gy+4);
  }
}

function heatColor(t){
  t = Math.max(0,Math.min(1,t));
  const r0=14,g0=34,b0=51, r1=239,g1=195,b1=114;
  const r=Math.round(r0+(r1-r0)*t), g=Math.round(g0+(g1-g0)*t), b=Math.round(b0+(b1-b0)*t);
  return 'rgb('+r+','+g+','+b+')';
}

function roundRectPath(ctx,x,y,w,h,r){
  ctx.beginPath();
  ctx.moveTo(x+r,y);
  ctx.arcTo(x+w,y,x+w,y+h,r);
  ctx.arcTo(x+w,y+h,x,y+h,r);
  ctx.arcTo(x,y+h,x,y,r);
  ctx.arcTo(x,y,x+w,y,r);
  ctx.closePath();
}

/* ---- Gamma / Beta / Dirichlet / Gaussian / Binomial math ---- */
const LANCZOS_G = 7;
const LANCZOS_COEF = [0.99999999999980993,676.5203681218851,-1259.1392167224028,771.32342877765313,-176.61502916214059,12.507343278686905,-0.13857109526572012,9.9843695780195716e-6,1.5056327351493116e-7];
function logGamma(x){
  if(x<0.5){ return Math.log(Math.PI/Math.sin(Math.PI*x)) - logGamma(1-x); }
  x -= 1;
  let a = LANCZOS_COEF[0];
  const t = x+LANCZOS_G+0.5;
  for(let i=1;i<LANCZOS_COEF.length;i++){ a += LANCZOS_COEF[i]/(x+i); }
  return 0.5*Math.log(2*Math.PI) + (x+0.5)*Math.log(t) - t + Math.log(a);
}
function betaPDF(mu,a,b){
  const m = Math.min(Math.max(mu,1e-6),1-1e-6);
  const logPdf = (a-1)*Math.log(m) + (b-1)*Math.log(1-m) + logGamma(a+b) - logGamma(a) - logGamma(b);
  return Math.exp(logPdf);
}
function dirichletPDFuvw(u,v,w,a1,a2,a3){
  const eps=1e-6;
  u=Math.max(u,eps); v=Math.max(v,eps); w=Math.max(w,eps);
  const logPdf = (a1-1)*Math.log(u)+(a2-1)*Math.log(v)+(a3-1)*Math.log(w) + logGamma(a1+a2+a3) - logGamma(a1) - logGamma(a2) - logGamma(a3);
  return Math.exp(logPdf);
}
function gaussianPDF(x,mu,sigma){
  const s = Math.max(sigma,1e-6);
  return (1/(s*Math.sqrt(2*Math.PI))) * Math.exp(-((x-mu)*(x-mu))/(2*s*s));
}
function bivariateGaussianPDF(x1,x2,mu1,mu2,sigma1,sigma2,rho){
  const z1=(x1-mu1)/sigma1, z2=(x2-mu2)/sigma2;
  const denom = Math.max(1-rho*rho,1e-4);
  const norm = 1/(2*Math.PI*sigma1*sigma2*Math.sqrt(denom));
  const expo = -1/(2*denom)*(z1*z1 - 2*rho*z1*z2 + z2*z2);
  return norm*Math.exp(expo);
}
function logFactorial(n){ return logGamma(n+1); }
function logBinomCoeff(N,m){ return logFactorial(N)-logFactorial(m)-logFactorial(N-m); }
function binomialPMF(m,N,mu){
  if(mu<=0) return m===0?1:0;
  if(mu>=1) return m===N?1:0;
  const logP = logBinomCoeff(N,m) + m*Math.log(mu) + (N-m)*Math.log(1-mu);
  return Math.exp(logP);
}

/* ---- barycentric coords for the Dirichlet simplex ---- */
function barycentric(px,py,Ax,Ay,Bx,By,Cx,Cy){
  const v0x=Bx-Ax, v0y=By-Ay, v1x=Cx-Ax, v1y=Cy-Ay, v2x=px-Ax, v2y=py-Ay;
  const d00=v0x*v0x+v0y*v0y, d01=v0x*v1x+v0y*v1y, d11=v1x*v1x+v1y*v1y;
  const d20=v2x*v0x+v2y*v0y, d21=v2x*v1x+v2y*v1y;
  const denom = d00*d11-d01*d01;
  const v=(d11*d20-d01*d21)/denom, w=(d00*d21-d01*d20)/denom, u=1-v-w;
  return [u,v,w];
}


/* ================= First-principles interactive scaffolds ================= */
function wireFoundationScaffolds(){
  // Sample-space event highlighter.
  const eventSets={even:[2,4,6],high:[5,6],one:[1],not6:[1,2,3,4,5]};
  function setEvent(key){
    const set=eventSets[key]||eventSets.even;
    document.querySelectorAll('#sampleOutcomeGrid .outcome-chip').forEach(chip=>{
      chip.classList.toggle('in-event', set.includes(Number(chip.dataset.face)));
    });
    const c=document.getElementById('sampleEventCount'), p=document.getElementById('sampleEventProb');
    if(c) c.textContent=set.length+' of 6';
    if(p) p.textContent=set.length+'/6 = '+(set.length/6).toFixed(2);
    document.querySelectorAll('.event-preset').forEach(b=>b.classList.toggle('btn-gold', b.dataset.event===key));
  }
  document.querySelectorAll('.event-preset').forEach(b=>b.addEventListener('click',()=>setEvent(b.dataset.event)));
  setEvent('even');

  // Probability decimal / percentage / long-run translation.
  const pt=document.getElementById('probTranslator');
  function updateTranslator(){
    if(!pt) return;
    const v=Number(pt.value);
    const dec=document.getElementById('probDecimal'), pc=document.getElementById('probPercent'), h=document.getElementById('probHundred'), val=document.getElementById('probSliderVal');
    if(dec) dec.textContent=v.toFixed(2);
    if(pc) pc.textContent=Math.round(v*100)+'%';
    if(h) h.textContent='about '+Math.round(v*100);
    if(val) val.textContent=v.toFixed(2);
  }
  if(pt){ pt.addEventListener('input',updateTranslator); updateTranslator(); }

  // Two-flip route highlighter.
  const comboSets={bothH:['HH'],atLeastOneH:['HH','HT','TH'],exactlyOneH:['HT','TH']};
  function setCombo(key){
    const set=comboSets[key]||comboSets.bothH;
    document.querySelectorAll('#comboGrid .outcome-chip').forEach(chip=>chip.classList.toggle('in-event',set.includes(chip.dataset.comboOutcome)));
    const c=document.getElementById('comboCount'), p=document.getElementById('comboProb');
    if(c) c.textContent=set.length+' of 4';
    if(p) p.textContent=set.length+'/4 = '+(set.length/4).toFixed(2);
    document.querySelectorAll('.combo-preset').forEach(b=>b.classList.toggle('btn-gold',b.dataset.combo===key));
  }
  document.querySelectorAll('.combo-preset').forEach(b=>b.addEventListener('click',()=>setCombo(b.dataset.combo)));
  setCombo('bothH');

  // Random-variable mapping machine.
  document.querySelectorAll('.rv-choice').forEach(b=>b.addEventListener('click',()=>{
    const result=document.getElementById('rvResult');
    if(result) result.textContent='X = '+(b.dataset.rv==='H'?'1':'0');
    document.querySelectorAll('.rv-choice').forEach(x=>x.classList.toggle('btn-gold',x===b));
  }));

  // Discrete CDF demo.
  const bars=document.getElementById('cdfBars'), slider=document.getElementById('cdfThreshold');
  if(bars && !bars.children.length){
    for(let i=1;i<=6;i++){
      const wrap=document.createElement('div'); wrap.className='cdf-bar-wrap';
      const bar=document.createElement('div'); bar.className='cdf-bar'; bar.style.height='74px'; bar.dataset.face=String(i);
      const lab=document.createElement('div'); lab.className='cdf-x'; lab.textContent=String(i);
      wrap.appendChild(bar); wrap.appendChild(lab); bars.appendChild(wrap);
    }
  }
  function updateCDF(){
    if(!slider) return;
    const k=Number(slider.value);
    document.querySelectorAll('#cdfBars .cdf-bar').forEach(bar=>bar.classList.toggle('included',Number(bar.dataset.face)<=k));
    const tv=document.getElementById('cdfThresholdVal'), inc=document.getElementById('cdfIncluded'), val=document.getElementById('cdfValue');
    if(tv) tv.textContent=String(k);
    if(inc) inc.textContent=Array.from({length:k},(_,i)=>i+1).join(', ');
    if(val) val.textContent=k+'/6 = '+(k/6).toFixed(2);
  }
  if(slider){ slider.addEventListener('input',updateCDF); updateCDF(); }
}

/* ================= Navigation & progress ================= */
const moduleOrder=['mod-welcome','mod-f0','mod-f1','mod-f1b','mod-f2','mod-f2b','mod-f3','mod-f4','mod-math-tools','mod-bernoulli','mod-binomial','mod-beta','mod-multinomial','mod-dirichlet','mod-gaussian','mod-together','mod-examples','mod-practice','mod-glossary'];
let visitedSet = new Set();
let quizAnsweredState = {};
let gameState = {xp:0, streak:0, bestStreak:0, completedChecks:{}, completedMissions:{}, awarded:{}};

function totalLearningTasks(){
  return document.querySelectorAll('.intuition-check').length + document.querySelectorAll('.mission-card').length + practiceProblems.length;
}
function completedLearningTasks(){
  const checks=Object.keys(gameState.completedChecks||{}).length;
  const missions=Object.keys(gameState.completedMissions||{}).length;
  const practice=Object.keys(quizAnsweredState).filter(k=>quizAnsweredState[k]&&quizAnsweredState[k].answered).length;
  return checks+missions+practice;
}
function updateGameHUD(){
  const xp=document.getElementById('xpValue'), currentStreak=document.getElementById('currentStreakValue'), streak=document.getElementById('streakValue'), mastery=document.getElementById('masteryValue'), fill=document.getElementById('masteryFill');
  const total=Math.max(totalLearningTasks(),1), done=completedLearningTasks(), pct=Math.round(done/total*100);
  if(xp) xp.textContent=gameState.xp+' XP';
  if(currentStreak) currentStreak.textContent=String(gameState.streak);
  if(streak) streak.textContent=String(gameState.bestStreak);
  if(mastery) mastery.textContent=pct+'%';
  if(fill) fill.style.width=pct+'%';
}
let toastTimer=null;
function showRewardToast(message){
  const el=document.getElementById('levelUpToast'); if(!el) return;
  el.innerHTML=message; el.classList.add('shown'); clearTimeout(toastTimer);
  toastTimer=setTimeout(()=>el.classList.remove('shown'),1900);
}
function awardXP(key, amount, firstTry=true){
  if(gameState.awarded[key]) return;
  gameState.awarded[key]=true;
  const earned=firstTry?amount:Math.max(5,Math.round(amount/2));
  gameState.xp += earned;
  if(firstTry){ gameState.streak += 1; gameState.bestStreak=Math.max(gameState.bestStreak,gameState.streak); }
  else gameState.streak=0;
  updateGameHUD(); saveProgress();
  showRewardToast('<b>+'+earned+' XP</b> &middot; concept secured'+(firstTry?' &middot; streak '+gameState.streak:' after retry'));
}

function showModule(id){
  document.querySelectorAll('.module').forEach(m=>m.classList.remove('active'));
  const target=document.getElementById(id);
  if(target) target.classList.add('active');
  document.querySelectorAll('.nav-item').forEach(n=>{ n.classList.toggle('active', n.dataset.target===id); });
  markVisited(id);
  window.scrollTo(0,0);
  const sb=document.getElementById('sidebar'); if(sb) sb.classList.remove('open');
  redrawFns.forEach(fn=>{ try{ fn(); }catch(e){ console.error(e); } });
}
function markVisited(id){
  const navBtn = document.querySelector('.nav-item[data-target="'+id+'"]');
  if(navBtn) navBtn.classList.add('visited');
  if(!moduleOrder.includes(id)) return;
  if(!visitedSet.has(id)){
    visitedSet.add(id);
    updateProgressUI();
    saveProgress();
  }
}
function updateProgressUI(){
  const total=moduleOrder.length, done=visitedSet.size;
  const pct=Math.round((done/total)*100);
  const fill=document.getElementById('progressFill'), label=document.getElementById('progressLabel');
  if(fill) fill.style.width=pct+'%';
  if(label) label.textContent=done+' of '+total+' stops explored';
}
function wireNav(){
  document.querySelectorAll('.nav-item').forEach(btn=>{
    btn.addEventListener('click', ()=>showModule(btn.dataset.target));
  });
  document.querySelectorAll('[data-jump]').forEach(btn=>{
    btn.addEventListener('click', ()=>showModule(btn.dataset.jump));
  });
  const navToggle=document.getElementById('navToggle');
  if(navToggle) navToggle.addEventListener('click', ()=>{ document.getElementById('sidebar').classList.toggle('open'); });
  let resizeTimer;
  window.addEventListener('resize', ()=>{
    clearTimeout(resizeTimer);
    resizeTimer=setTimeout(()=>{ redrawFns.forEach(fn=>{try{fn();}catch(e){}}); },150);
  });
}

let saveTimer=null;
function saveProgress(){
  clearTimeout(saveTimer);
  saveTimer=setTimeout(async ()=>{
    try{
      const payload={visited:Array.from(visitedSet), quizAnswered:quizAnsweredState, gameState};
      const raw=JSON.stringify(payload);
      if(window.storage && typeof window.storage.set==='function') await window.storage.set('course-progress', raw, false);
      else if(window.localStorage) localStorage.setItem('probability-course-progress-targeted-v2', raw);
    }catch(e){ /* persistence unavailable — course still works in-memory */ }
  },350);
}
async function loadProgress(){
  try{
    let raw=null;
    if(window.storage && typeof window.storage.get==='function'){
      const res=await window.storage.get('course-progress', false); raw=res&&res.value?res.value:null;
    } else if(window.localStorage) raw=localStorage.getItem('probability-course-progress-targeted-v2');
    if(raw){
      const payload=JSON.parse(raw);
      if(Array.isArray(payload.visited)) visitedSet=new Set(payload.visited);
      if(payload.quizAnswered) quizAnsweredState=payload.quizAnswered;
      if(payload.gameState) gameState=Object.assign(gameState,payload.gameState);
    }
  }catch(e){ /* nothing saved yet, or storage unavailable — start fresh */ }
  updateProgressUI();
  updateGameHUD();
  visitedSet.forEach(id=>{
    const navBtn=document.querySelector('.nav-item[data-target="'+id+'"]');
    if(navBtn) navBtn.classList.add('visited');
  });
}

/* ================= Intuition-check widgets (generic) ================= */
function wireIntuitionChecks(){
  document.querySelectorAll('.intuition-check').forEach((box,boxIndex)=>{
    const id=box.dataset.checkId || ('check-'+boxIndex);
    const options=box.querySelectorAll('.check-option');
    const explanation=box.querySelector('.check-explanation');
    let status=box.querySelector('.check-status');
    if(!status){ status=document.createElement('div'); status.className='check-status'; status.setAttribute('aria-live','polite'); box.insertBefore(status, explanation||null); }
    let attempts=0;
    options.forEach(btn=>{
      btn.addEventListener('click', ()=>{
        if(gameState.completedChecks[id]) return;
        attempts++;
        const correct=btn.dataset.correct==='true';
        if(!correct){
          btn.classList.add('marked-incorrect'); btn.disabled=true; gameState.streak=0; updateGameHUD();
          status.textContent='That answer points to a gap. The guide will make the idea smaller before asking you to try the original question again.'; status.classList.add('shown');
          saveProgress(); return;
        }
        btn.classList.add('marked-correct');
        options.forEach(o=>o.disabled=true);
        status.textContent='Correct. Read the explanation, then say the rule back in your own words before moving on.'; status.style.color='var(--sage-bright)'; status.classList.add('shown');
        if(explanation) explanation.classList.add('shown');
        gameState.completedChecks[id]=true;
        awardXP('check:'+id,15,attempts===1);
      });
    });
    if(gameState.completedChecks[id]){
      options.forEach(o=>{o.disabled=true;if(o.dataset.correct==='true')o.classList.add('marked-correct');});
      if(explanation) explanation.classList.add('shown');
      status.textContent='Completed'; status.style.color='var(--sage-bright)'; status.classList.add('shown');
    }
  });
}

function wireMissions(){
  document.querySelectorAll('.mission-card').forEach((card,index)=>{
    const id=card.dataset.missionId||('mission-'+index), correctIndex=Number(card.dataset.correct), xp=Number(card.dataset.xp||20);
    const opts=card.querySelectorAll('.mission-option'), fb=card.querySelector('.mission-feedback');
    let attempts=0;
    opts.forEach(btn=>btn.addEventListener('click',()=>{
      if(gameState.completedMissions[id]) return;
      attempts++;
      const chosen=Number(btn.dataset.index);
      if(chosen!==correctIndex){
        btn.classList.add('wrong'); btn.disabled=true; gameState.streak=0; updateGameHUD();
        if(fb){ fb.innerHTML='<b>This needs one smaller step first.</b> Re-read the constraint immediately above, solve the reduced version, and then return to the original choice.'; fb.classList.add('shown'); }
        saveProgress(); return;
      }
      btn.classList.add('correct'); opts.forEach(o=>o.disabled=true);
      // Restore the authored full explanation if a retry temporarily replaced it.
      if(fb && fb.dataset.fullFeedback) fb.innerHTML=fb.dataset.fullFeedback;
      if(fb) fb.classList.add('shown');
      gameState.completedMissions[id]=true;
      awardXP('mission:'+id,xp,attempts===1);
    }));
    if(fb && !fb.dataset.fullFeedback) fb.dataset.fullFeedback=fb.innerHTML;
    if(gameState.completedMissions[id]){
      opts.forEach(o=>{o.disabled=true;if(Number(o.dataset.index)===correctIndex)o.classList.add('correct');});
      if(fb){ if(fb.dataset.fullFeedback)fb.innerHTML=fb.dataset.fullFeedback; fb.classList.add('shown'); }
    }
  });
}

/* ================= Specimen silhouettes ================= */
function drawSilhouette(canvasId, kind){
  const canvas=document.getElementById(canvasId);
  if(!canvas) return;
  const {ctx,w,h}=setupCanvas(canvas);
  ctx.clearRect(0,0,w,h);
  const padL=10,padR=10,padT=10,padB=10;
  const pw=w-padL-padR, ph=h-padT-padB;
  ctx.strokeStyle='#D6A93B'; ctx.lineWidth=2; ctx.lineJoin='round'; ctx.lineCap='round';
  if(kind==='bernoulli'){
    ctx.beginPath();
    const bw=pw*0.22;
    [[0.24,0.32],[0.68,0.86]].forEach(([cx,hh])=>{
      ctx.rect(padL+pw*cx-bw/2, padT+ph-ph*hh, bw, ph*hh);
    });
    ctx.fillStyle='#D6A93B'; ctx.fill(); return;
  }
  if(kind==='binomial'){
    ctx.beginPath();
    const vals=[0.06,0.18,0.42,0.75,1.0,0.75,0.42,0.18,0.06];
    const bw=(pw/vals.length)*0.62;
    vals.forEach((v,i)=>{ ctx.rect(padL+(pw/vals.length)*(i+0.5)-bw/2, padT+ph-ph*v*0.95, bw, ph*v*0.95); });
    ctx.fillStyle='#D6A93B'; ctx.fill(); return;
  }
  if(kind==='multinomial'){
    ctx.beginPath();
    const vals=[0.85,0.5,0.68];
    const bw=(pw/vals.length)*0.42;
    vals.forEach((v,i)=>{ ctx.rect(padL+(pw/vals.length)*(i+0.5)-bw/2, padT+ph-ph*v, bw, ph*v); });
    ctx.fillStyle='#D6A93B'; ctx.fill(); return;
  }
  if(kind==='beta'){
    ctx.beginPath();
    const N=70;
    for(let i=0;i<=N;i++){
      const x=0.02+0.96*i/N;
      const y=Math.min(Math.pow(x,2.2)*Math.pow(1-x,0.8)*5.2,1);
      const px=padL+x*pw, py=padT+ph-y*ph*0.92;
      if(i===0) ctx.moveTo(px,py); else ctx.lineTo(px,py);
    }
    ctx.stroke(); return;
  }
  if(kind==='dirichlet'){
    ctx.beginPath();
    ctx.moveTo(padL+pw*0.5,padT); ctx.lineTo(padL,padT+ph); ctx.lineTo(padL+pw,padT+ph); ctx.closePath(); ctx.stroke();
    const grad=ctx.createRadialGradient(padL+pw*0.5,padT+ph*0.62,2,padL+pw*0.5,padT+ph*0.62,ph*0.5);
    grad.addColorStop(0,'rgba(211,162,76,0.9)'); grad.addColorStop(1,'rgba(211,162,76,0)');
    ctx.fillStyle=grad; ctx.beginPath(); ctx.arc(padL+pw*0.5,padT+ph*0.62,ph*0.45,0,Math.PI*2); ctx.fill(); return;
  }
  if(kind==='gaussian'){
    ctx.beginPath();
    const N=70;
    for(let i=0;i<=N;i++){
      const x=-1+2*i/N;
      const y=Math.exp(-(x*x)/(2*0.18));
      const px=padL+((x+1)/2)*pw, py=padT+ph-y*ph*0.92;
      if(i===0) ctx.moveTo(px,py); else ctx.lineTo(px,py);
    }
    ctx.stroke(); return;
  }
}
function drawAllSilhouettes(){
  [['silhouette-bernoulli','bernoulli'],['preview-bernoulli','bernoulli'],
   ['silhouette-binomial','binomial'],['preview-binomial','binomial'],
   ['silhouette-beta','beta'],['preview-beta','beta'],
   ['silhouette-multinomial','multinomial'],['preview-multinomial','multinomial'],
   ['silhouette-dirichlet','dirichlet'],['preview-dirichlet','dirichlet'],
   ['silhouette-gaussian','gaussian'],['preview-gaussian','gaussian']
  ].forEach(([id,kind])=>drawSilhouette(id,kind));
}
registerRedraw(drawAllSilhouettes);

/* ================= Foundations widgets ================= */
/* -- LLN coin simulator (mod-f1) -- */
let llnHeads=0, llnTotal=0, llnHistory=[];
function llnFlip(count){
  const mu=parseFloat(document.getElementById('lln-mu').value);
  for(let i=0;i<count;i++){
    llnTotal++;
    if(Math.random()<mu) llnHeads++;
    llnHistory.push(llnHeads/llnTotal);
  }
  updateLLN();
}
function llnReset(){ llnHeads=0; llnTotal=0; llnHistory=[]; updateLLN(); }
function updateLLN(){
  const nEl=document.getElementById('lln-n'), hEl=document.getElementById('lln-heads'), fEl=document.getElementById('lln-freq');
  if(nEl) nEl.textContent=llnTotal;
  if(hEl) hEl.textContent=llnHeads;
  if(fEl) fEl.textContent= llnTotal>0 ? (llnHeads/llnTotal).toFixed(3) : '—';
  drawLLNChart();
}
function drawLLNChart(){
  const canvas=document.getElementById('chart-lln'); if(!canvas) return;
  const muSlider=document.getElementById('lln-mu');
  const muVal=document.getElementById('lln-mu-val');
  if(muVal) muVal.textContent=parseFloat(muSlider.value).toFixed(2);
  const mu=parseFloat(muSlider.value);
  const {ctx,w,h}=setupCanvas(canvas);
  ctx.clearRect(0,0,w,h);
  const padL=42,padR=16,padT=16,padB=34;
  const pw=w-padL-padR, ph=h-padT-padB;
  drawYGrid(ctx,padL,padT,pw,ph,1,4);
  ctx.strokeStyle='rgba(221,135,145,0.6)'; ctx.setLineDash([5,4]); ctx.lineWidth=1.5;
  const muY=padT+ph-mu*ph;
  ctx.beginPath(); ctx.moveTo(padL,muY); ctx.lineTo(padL+pw,muY); ctx.stroke(); ctx.setLineDash([]);
  ctx.fillStyle='rgba(221,135,145,0.9)'; ctx.textAlign='left'; ctx.font='11px JetBrains Mono, monospace';
  ctx.fillText('true μ', padL+pw-46, muY-6);
  if(llnHistory.length>0){
    ctx.strokeStyle='#D6A93B'; ctx.lineWidth=2; ctx.beginPath();
    llnHistory.forEach((f,i)=>{
      const x=padL+(i/Math.max(llnHistory.length-1,1))*pw;
      const y=padT+ph-f*ph;
      if(i===0) ctx.moveTo(x,y); else ctx.lineTo(x,y);
    });
    ctx.stroke();
  } else {
    ctx.fillStyle='rgba(159,180,199,0.55)'; ctx.textAlign='center'; ctx.font='13px Karla, sans-serif';
    ctx.fillText('Flip the coin to begin…', padL+pw/2, padT+ph/2);
  }
  ctx.fillStyle='rgba(159,180,199,0.7)'; ctx.textAlign='center'; ctx.font='11px Karla, sans-serif';
  ctx.fillText('flip number →', padL+pw/2, padT+ph+24);
}
function wireLLN(){
  document.getElementById('lln-mu').addEventListener('input', drawLLNChart);
  document.getElementById('lln-flip1').addEventListener('click', ()=>llnFlip(1));
  document.getElementById('lln-flip25').addEventListener('click', ()=>llnFlip(25));
  document.getElementById('lln-flip200').addEventListener('click', ()=>llnFlip(200));
  document.getElementById('lln-reset').addEventListener('click', llnReset);
  registerRedraw(drawLLNChart);
}

/* -- discretization demo (mod-f2) -- */
function discretizeF(x){
  const g1=Math.exp(-Math.pow((x-0.35)/0.15,2));
  const g2=Math.exp(-Math.pow((x-0.68)/0.10,2))*0.65;
  return g1+g2;
}
function drawDiscretizeChart(){
  const canvas=document.getElementById('chart-discretize'); if(!canvas) return;
  const binsEl=document.getElementById('disc-bins');
  const bins=parseInt(binsEl.value,10);
  document.getElementById('disc-bins-val').textContent=bins;
  const {ctx,w,h}=setupCanvas(canvas);
  ctx.clearRect(0,0,w,h);
  const padL=16,padR=16,padT=16,padB=16;
  const pw=w-padL-padR, ph=h-padT-padB;
  const heights=[];
  for(let i=0;i<bins;i++){
    const x0=i/bins, x1=(i+1)/bins;
    let sum=0; const steps=8;
    for(let s=0;s<steps;s++) sum+=discretizeF(x0+(x1-x0)*(s+0.5)/steps);
    heights.push(sum/steps);
  }
  const maxH=Math.max(...heights)*1.1;
  const bw=pw/bins;
  for(let i=0;i<bins;i++){
    const bx=padL+i*bw;
    const bh=(heights[i]/maxH)*ph;
    ctx.fillStyle= bins<=12 ? '#D6A93B' : 'rgba(211,162,76,0.85)';
    const gap = bins<=20 ? 1.5 : 0.4;
    ctx.fillRect(bx+gap/2, padT+ph-bh, Math.max(bw-gap,0.3), bh);
  }
}
function wireDiscretize(){
  document.getElementById('disc-bins').addEventListener('input', drawDiscretizeChart);
  registerRedraw(drawDiscretizeChart);
}

/* -- balance point demo (mod-f3) -- */
function drawBalanceChart(){
  const canvas=document.getElementById('chart-balance'); if(!canvas) return;
  const w4=parseFloat(document.getElementById('balance-w4').value);
  document.getElementById('balance-w4-val').textContent=w4.toFixed(2);
  const others=(1-w4)/3;
  const weights=[others,others,others,w4];
  const positions=[1,2,3,4];
  const mean=positions.reduce((s,p,i)=>s+p*weights[i],0);
  const variance=positions.reduce((s,p,i)=>s+weights[i]*Math.pow(p-mean,2),0);
  document.getElementById('balance-mean').textContent=mean.toFixed(2);
  document.getElementById('balance-std').textContent=Math.sqrt(variance).toFixed(2);
  const {ctx,w,h}=setupCanvas(canvas);
  ctx.clearRect(0,0,w,h);
  const padL=30,padR=30,padT=16,padB=54;
  const pw=w-padL-padR, ph=h-padT-padB;
  const maxW=Math.max(...weights)*1.15;
  const slot=pw/4;
  function posToX(p){ return padL+slot*(p-0.5); }
  for(let i=0;i<4;i++){
    const bx=posToX(positions[i]);
    const bh=(weights[i]/maxW)*ph;
    const bw=Math.min(slot*0.45,60);
    ctx.fillStyle='#D6A93B';
    ctx.fillRect(bx-bw/2, padT+ph-bh, bw, bh);
    ctx.fillStyle='rgba(236,229,211,0.8)'; ctx.textAlign='center'; ctx.font='12px Karla, sans-serif';
    ctx.fillText('outcome '+positions[i], bx, padT+ph+16);
  }
  const meanX=posToX(mean);
  ctx.fillStyle='#F1C968';
  ctx.beginPath(); ctx.moveTo(meanX,padT+ph+24); ctx.lineTo(meanX-8,padT+ph+38); ctx.lineTo(meanX+8,padT+ph+38); ctx.closePath(); ctx.fill();
  ctx.fillStyle='rgba(239,195,114,0.95)'; ctx.font='11px JetBrains Mono, monospace'; ctx.textAlign='center';
  ctx.fillText('E[X] = '+mean.toFixed(2), meanX, padT+ph+50);
}
function wireBalance(){
  document.getElementById('balance-w4').addEventListener('input', drawBalanceChart);
  registerRedraw(drawBalanceChart);
}

/* -- boxes of fruit (mod-f4) -- */
function drawFruitPanel(ctx,x0,y0,pw,ph,nApples,nOranges,label){
  ctx.strokeStyle='rgba(234,227,211,0.3)'; ctx.lineWidth=1.5;
  roundRectPath(ctx,x0,y0,pw,ph,10); ctx.stroke();
  ctx.fillStyle='rgba(159,180,199,0.85)'; ctx.font='11px JetBrains Mono, monospace'; ctx.textAlign='center';
  ctx.fillText(label, x0+pw/2, y0-8);
  const total=nApples+nOranges;
  if(total<=0) return;
  const cols=Math.max(Math.ceil(Math.sqrt(total*pw/ph)),1);
  const rows=Math.ceil(total/cols);
  const cellW=pw/cols, cellH=ph/rows;
  const r=Math.max(Math.min(cellW,cellH)*0.32,2);
  for(let i=0;i<total;i++){
    const col=i%cols, row=Math.floor(i/cols);
    const cx=x0+cellW*(col+0.5), cy=y0+cellH*(row+0.5);
    ctx.beginPath(); ctx.arc(cx,cy,r,0,Math.PI*2);
    ctx.fillStyle = i<nApples ? '#E28B78' : '#F1C968';
    ctx.fill();
  }
}
function drawStaticBoxes(){
  const canvas=document.getElementById('chart-boxes'); if(!canvas) return;
  const {ctx,w,h}=setupCanvas(canvas);
  ctx.clearRect(0,0,w,h);
  const panelW=w*0.4, panelH=h*0.66, gap=w*0.06, y0=h*0.26;
  drawFruitPanel(ctx, w*0.5-panelW-gap/2, y0, panelW, panelH, 2,6, 'RED BOX · p(red)=0.4');
  drawFruitPanel(ctx, w*0.5+gap/2, y0, panelW, panelH, 3,1, 'BLUE BOX · p(blue)=0.6');
  ctx.textAlign='left'; ctx.font='11px Karla, sans-serif';
  ctx.fillStyle='#E28B78'; ctx.beginPath(); ctx.arc(w*0.5-72,h*0.1,5,0,Math.PI*2); ctx.fill();
  ctx.fillStyle='rgba(236,229,211,0.8)'; ctx.fillText('apple', w*0.5-62,h*0.1+4);
  ctx.fillStyle='#F1C968'; ctx.beginPath(); ctx.arc(w*0.5+18,h*0.1,5,0,Math.PI*2); ctx.fill();
  ctx.fillStyle='rgba(236,229,211,0.8)'; ctx.fillText('orange', w*0.5+28,h*0.1+4);
}

function bcReadState(){
  const prior=parseFloat(document.getElementById('bc-prior').value);
  const likH=parseFloat(document.getElementById('bc-likH').value);
  const likN=parseFloat(document.getElementById('bc-likN').value);
  const evidence=likH*prior + likN*(1-prior);
  const posterior=evidence>0 ? (likH*prior)/evidence : 0;
  document.getElementById('bc-prior-val').textContent=prior.toFixed(2);
  document.getElementById('bc-likH-val').textContent=likH.toFixed(2);
  document.getElementById('bc-likN-val').textContent=likN.toFixed(2);
  document.getElementById('bc-evidence').textContent=evidence.toFixed(3);
  document.getElementById('bc-post').textContent=posterior.toFixed(3);
  return {prior,likH,likN,evidence,posterior};
}
function drawBayesCalc(){
  const canvas=document.getElementById('chart-bayescalc'); if(!canvas) return;
  const {prior,posterior}=bcReadState();
  const {ctx,w,h}=setupCanvas(canvas);
  ctx.clearRect(0,0,w,h);
  const padL=52,padR=22,padT=18,padB=38,pw=w-padL-padR,ph=h-padT-padB;
  drawYGrid(ctx,padL,padT,pw,ph,1,4);
  const vals=[prior,posterior], labels=['prior P(H)','posterior P(H | E)'];
  const slot=pw/2, bw=Math.min(110,slot*.48);
  vals.forEach((v,i)=>{
    const cx=padL+slot*(i+.5), bh=v*ph;
    ctx.fillStyle=i===0?'rgba(159,180,199,.65)':'#D6A93B';
    ctx.fillRect(cx-bw/2,padT+ph-bh,bw,bh);
    ctx.fillStyle='rgba(236,229,211,.92)'; ctx.textAlign='center'; ctx.font='bold 13px JetBrains Mono, monospace';
    ctx.fillText(v.toFixed(3),cx,padT+ph-bh-7);
    ctx.fillStyle='rgba(159,180,199,.9)'; ctx.font='12px Karla, sans-serif';
    ctx.fillText(labels[i],cx,padT+ph+21);
  });
}
function wireBayesCalc(){
  ['bc-prior','bc-likH','bc-likN'].forEach(id=>{
    const el=document.getElementById(id); if(el) el.addEventListener('input', drawBayesCalc);
  });
  registerRedraw(drawStaticBoxes);
  registerRedraw(drawBayesCalc);
}
/* ================= Bernoulli & Binomial ================= */
function drawBernoulliChart(){
  const canvas=document.getElementById('chart-bernoulli'); if(!canvas) return;
  const mu=parseFloat(document.getElementById('bern-mu').value);
  document.getElementById('bern-mu-val').textContent=mu.toFixed(2);
  document.getElementById('bern-mean').textContent=mu.toFixed(2);
  document.getElementById('bern-var').textContent=(mu*(1-mu)).toFixed(3);
  const {ctx,w,h}=setupCanvas(canvas);
  ctx.clearRect(0,0,w,h);
  const padL=44,padR=20,padT=16,padB=34;
  const pw=w-padL-padR, ph=h-padT-padB;
  drawYGrid(ctx,padL,padT,pw,ph,1,4);
  const vals=[1-mu,mu], labels=['0 (tails)','1 (heads)'];
  const slot=pw/2, bw=Math.min(slot*0.4,90);
  vals.forEach((v,i)=>{
    const bx=padL+slot*i+slot/2, bh=v*ph;
    ctx.fillStyle='#D6A93B'; ctx.fillRect(bx-bw/2, padT+ph-bh, bw, bh);
    ctx.fillStyle='rgba(236,229,211,0.9)'; ctx.textAlign='center'; ctx.font='bold 13px JetBrains Mono, monospace';
    ctx.fillText(v.toFixed(2), bx, padT+ph-bh-8);
    ctx.fillStyle='rgba(159,180,199,0.85)'; ctx.font='12px Karla, sans-serif';
    ctx.fillText(labels[i], bx, padT+ph+20);
  });
}
function wireBernoulli(){
  document.getElementById('bern-mu').addEventListener('input', drawBernoulliChart);
  registerRedraw(drawBernoulliChart);
}

function drawBinomialChart(){
  const canvas=document.getElementById('chart-binomial'); if(!canvas) return;
  const N=parseInt(document.getElementById('binom-n').value,10);
  const mu=parseFloat(document.getElementById('binom-mu').value);
  document.getElementById('binom-n-val').textContent=N;
  document.getElementById('binom-mu-val').textContent=mu.toFixed(2);
  const mean=N*mu, variance=N*mu*(1-mu);
  document.getElementById('binom-mean').textContent=mean.toFixed(2);
  document.getElementById('binom-std').textContent=Math.sqrt(variance).toFixed(2);
  const vals=[]; for(let m=0;m<=N;m++) vals.push(binomialPMF(m,N,mu));
  const {ctx,w,h}=setupCanvas(canvas);
  ctx.clearRect(0,0,w,h);
  const padL=44,padR=16,padT=16,padB=34;
  const pw=w-padL-padR, ph=h-padT-padB;
  const maxV=Math.max(...vals)*1.15;
  drawYGrid(ctx,padL,padT,pw,ph,maxV,4);
  const slot=pw/(N+1);
  const bw=Math.max(Math.min(slot*0.72,40),1);
  for(let m=0;m<=N;m++){
    const bx=padL+slot*m+slot/2, bh=(vals[m]/maxV)*ph;
    ctx.fillStyle='#D6A93B'; ctx.fillRect(bx-bw/2, padT+ph-bh, bw, bh);
  }
  ctx.fillStyle='rgba(159,180,199,0.8)'; ctx.font='10px JetBrains Mono, monospace'; ctx.textAlign='center';
  const labelStep = N<=15?1:Math.ceil((N+1)/12);
  for(let m=0;m<=N;m+=labelStep){ ctx.fillText(m, padL+slot*m+slot/2, padT+ph+16); }
  ctx.fillStyle='rgba(159,180,199,0.7)'; ctx.font='11px Karla, sans-serif';
  ctx.fillText('number of successes (m)', padL+pw/2, padT+ph+31);
}
function wireBinomial(){
  document.getElementById('binom-n').addEventListener('input', drawBinomialChart);
  document.getElementById('binom-mu').addEventListener('input', drawBinomialChart);
  registerRedraw(drawBinomialChart);
}

function drawBinomialCompareChart(canvasId, seriesList, legendId){
  const canvas=document.getElementById(canvasId); if(!canvas) return;
  const colors=['#D6A93B','#E28B78','#63B99A'];
  const maxN=Math.max(...seriesList.map(s=>s.N));
  const allVals=seriesList.map(s=>{
    const v=[]; for(let m=0;m<=s.N;m++) v.push(binomialPMF(m,s.N,s.mu));
    return v;
  });
  const maxV=Math.max(...allVals.map(v=>Math.max(...v)))*1.15;
  const {ctx,w,h}=setupCanvas(canvas);
  ctx.clearRect(0,0,w,h);
  const padL=44,padR=16,padT=16,padB=34;
  const pw=w-padL-padR, ph=h-padT-padB;
  drawYGrid(ctx,padL,padT,pw,ph,maxV,4);
  const slot=pw/(maxN+1);
  seriesList.forEach((s,si)=>{
    const vals=allVals[si];
    ctx.strokeStyle=colors[si]; ctx.fillStyle=colors[si]; ctx.lineWidth=1.5;
    for(let m=0;m<=s.N;m++){
      const bx=padL+slot*m+slot/2, by=padT+ph-(vals[m]/maxV)*ph;
      ctx.beginPath(); ctx.moveTo(bx,padT+ph); ctx.lineTo(bx,by); ctx.stroke();
      ctx.beginPath(); ctx.arc(bx,by,2.5,0,2*Math.PI); ctx.fill();
    }
  });
  ctx.fillStyle='rgba(159,180,199,0.8)'; ctx.font='10px JetBrains Mono, monospace'; ctx.textAlign='center';
  const labelStep = maxN<=20?2:Math.ceil((maxN+1)/12);
  for(let m=0;m<=maxN;m+=labelStep){ ctx.fillText(m, padL+slot*m+slot/2, padT+ph+16); }
  ctx.fillStyle='rgba(159,180,199,0.7)'; ctx.font='11px Karla, sans-serif';
  ctx.fillText('number of successes (m)', padL+pw/2, padT+ph+31);
  if(legendId){
    const legend=document.getElementById(legendId);
    if(legend){
      legend.innerHTML=seriesList.map((s,si)=>
        '<span style="color:'+colors[si]+'">&#9679;</span> '+s.label
      ).join('&nbsp;&nbsp;&nbsp;');
      if(typeof renderDynamicMath==='function')renderDynamicMath(legend);
    }
  }
}
function drawBinomCompareSameN(){
  drawBinomialCompareChart('chart-binom-cmp-samen', [
    {N:40, mu:0.15, label:'$\\mu=0.15$'},
    {N:40, mu:0.40, label:'$\\mu=0.40$'},
    {N:40, mu:0.65, label:'$\\mu=0.65$'}
  ], 'legend-binom-cmp-samen');
}
function drawBinomCompareSameMu(){
  drawBinomialCompareChart('chart-binom-cmp-samemu', [
    {N:15, mu:0.30, label:'$N=15$'},
    {N:40, mu:0.30, label:'$N=40$'},
    {N:80, mu:0.30, label:'$N=80$'}
  ], 'legend-binom-cmp-samemu');
}
function wireBinomialCompare(){
  registerRedraw(drawBinomCompareSameN);
  registerRedraw(drawBinomCompareSameMu);
}


/* ================= Beta ================= */
function drawBetaCurveToCanvas(canvas,a,b,faintAB){
  const {ctx,w,h}=setupCanvas(canvas);
  ctx.clearRect(0,0,w,h);
  const padL=44,padR=16,padT=16,padB=34;
  const pw=w-padL-padR, ph=h-padT-padB;
  const N=200;
  const xs=[]; for(let i=0;i<=N;i++) xs.push(0.002+0.996*i/N);
  const ysMain=xs.map(x=>betaPDF(x,a,b));
  let ysFaint=null;
  if(faintAB) ysFaint=xs.map(x=>betaPDF(x,faintAB[0],faintAB[1]));
  const maxV=Math.max(...ysMain, ysFaint?Math.max(...ysFaint):0)*1.1;
  drawYGrid(ctx,padL,padT,pw,ph,maxV,4);
  function strokeCurve(ys,color,width,alpha){
    ctx.strokeStyle=color; ctx.lineWidth=width; ctx.globalAlpha=alpha;
    ctx.beginPath();
    xs.forEach((x,i)=>{
      const px=padL+x*pw, py=padT+ph-Math.min(ys[i]/maxV,1)*ph;
      if(i===0) ctx.moveTo(px,py); else ctx.lineTo(px,py);
    });
    ctx.stroke(); ctx.globalAlpha=1;
  }
  if(ysFaint) strokeCurve(ysFaint,'#9FB4C7',1.6,0.55);
  strokeCurve(ysMain,'#D6A93B',2.5,1);
  ctx.fillStyle='rgba(159,180,199,0.8)'; ctx.font='11px JetBrains Mono, monospace'; ctx.textAlign='center';
  [0,0.25,0.5,0.75,1].forEach(t=>ctx.fillText(t.toFixed(2), padL+t*pw, padT+ph+18));
  ctx.fillStyle='rgba(159,180,199,0.7)'; ctx.font='11px Karla, sans-serif';
  ctx.fillText('μ (candidate probability values)', padL+pw/2, padT+ph+32);
}
function drawBetaStatic(){
  const canvas=document.getElementById('chart-beta-static'); if(!canvas) return;
  const a=parseFloat(document.getElementById('betas-a').value), b=parseFloat(document.getElementById('betas-b').value);
  document.getElementById('betas-a-val').textContent=a.toFixed(1);
  document.getElementById('betas-b-val').textContent=b.toFixed(1);
  document.getElementById('betas-mean').textContent=(a/(a+b)).toFixed(3);
  document.getElementById('betas-var').textContent=((a*b)/(Math.pow(a+b,2)*(a+b+1))).toFixed(4);
  drawBetaCurveToCanvas(canvas,a,b,null);
}
function wireBetaStatic(){
  document.getElementById('betas-a').addEventListener('input', drawBetaStatic);
  document.getElementById('betas-b').addEventListener('input', drawBetaStatic);
  registerRedraw(drawBetaStatic);
}

let betaUA=2, betaUB=2, betaUN=0;
function betauSyncFromSliders(){
  betaUA=parseFloat(document.getElementById('betau-a0').value);
  betaUB=parseFloat(document.getElementById('betau-b0').value);
  betaUN=0;
  updateBetaUpdater();
}
function betauFlip(kind){
  if(kind==='heads') betaUA+=1; else betaUB+=1;
  betaUN+=1;
  updateBetaUpdater();
}
function updateBetaUpdater(){
  const canvas=document.getElementById('chart-beta-update'); if(!canvas) return;
  const a0=parseFloat(document.getElementById('betau-a0').value), b0=parseFloat(document.getElementById('betau-b0').value);
  document.getElementById('betau-a0-val').textContent=a0;
  document.getElementById('betau-b0-val').textContent=b0;
  document.getElementById('betau-a').textContent=betaUA.toFixed(1);
  document.getElementById('betau-b').textContent=betaUB.toFixed(1);
  document.getElementById('betau-mean').textContent=(betaUA/(betaUA+betaUB)).toFixed(3);
  document.getElementById('betau-n').textContent=betaUN;
  drawBetaCurveToCanvas(canvas, betaUA, betaUB, [a0,b0]);
}
function wireBetaUpdater(){
  document.getElementById('betau-a0').addEventListener('input', betauSyncFromSliders);
  document.getElementById('betau-b0').addEventListener('input', betauSyncFromSliders);
  document.getElementById('betau-heads').addEventListener('click', ()=>betauFlip('heads'));
  document.getElementById('betau-tails').addEventListener('click', ()=>betauFlip('tails'));
  document.getElementById('betau-reset').addEventListener('click', betauSyncFromSliders);
  registerRedraw(updateBetaUpdater);
}

/* ================= Multinomial ================= */
let multiLastRoll=null;
function multiSyncMu(){
  let mu1=parseFloat(document.getElementById('multi-mu1').value);
  let mu2=parseFloat(document.getElementById('multi-mu2').value);
  if(mu1+mu2>0.99){
    mu2=Math.max(Math.min(mu2,0.99-mu1),0.005);
    document.getElementById('multi-mu2').value=mu2;
  }
  const mu3=1-mu1-mu2;
  document.getElementById('multi-mu1-val').textContent=mu1.toFixed(2);
  document.getElementById('multi-mu2-val').textContent=mu2.toFixed(2);
  document.getElementById('multi-mu3-val').textContent=mu3.toFixed(2);
  return [mu1,mu2,mu3];
}
function drawMultinomialChart(){
  const canvas=document.getElementById('chart-multinomial'); if(!canvas) return;
  const mus=multiSyncMu();
  const N=parseInt(document.getElementById('multi-n').value,10);
  document.getElementById('multi-n-val').textContent=N;
  const expected=mus.map(m=>m*N);
  const actual=(multiLastRoll && multiLastRoll.n===N) ? multiLastRoll.counts : null;
  const {ctx,w,h}=setupCanvas(canvas);
  ctx.clearRect(0,0,w,h);
  const padL=44,padR=16,padT=28,padB=36;
  const pw=w-padL-padR, ph=h-padT-padB;
  const maxV=Math.max(...expected, actual?Math.max(...actual):0,1)*1.2;
  drawYGrid(ctx,padL,padT,pw,ph,maxV,4);
  const labels=['Category A','Category B','Category C'];
  const slot=pw/3;
  for(let i=0;i<3;i++){
    const cx=padL+slot*i+slot/2;
    const barW=Math.min(slot*0.26,46);
    const eh=(expected[i]/maxV)*ph;
    ctx.fillStyle='rgba(159,180,199,0.35)';
    ctx.fillRect(cx-barW-4, padT+ph-eh, barW, eh);
    if(actual){
      const ah=(actual[i]/maxV)*ph;
      ctx.fillStyle='#D6A93B';
      ctx.fillRect(cx+4, padT+ph-ah, barW, ah);
    }
    ctx.fillStyle='rgba(236,229,211,0.85)'; ctx.textAlign='center'; ctx.font='12px Karla, sans-serif';
    ctx.fillText(labels[i], cx, padT+ph+18);
  }
  ctx.textAlign='left'; ctx.font='11px Karla, sans-serif';
  ctx.fillStyle='rgba(159,180,199,0.6)'; ctx.fillRect(padL,4,12,12);
  ctx.fillStyle='rgba(159,180,199,0.85)'; ctx.fillText('expected (Nμₖ)', padL+18,14);
  ctx.fillStyle='#D6A93B'; ctx.fillRect(padL+150,4,12,12);
  ctx.fillStyle='rgba(236,229,211,0.9)'; ctx.fillText('actual roll', padL+168,14);
}
function multiRoll(){
  const mus=multiSyncMu();
  const N=parseInt(document.getElementById('multi-n').value,10);
  const counts=[0,0,0];
  for(let i=0;i<N;i++){
    const r=Math.random();
    if(r<mus[0]) counts[0]++; else if(r<mus[0]+mus[1]) counts[1]++; else counts[2]++;
  }
  multiLastRoll={n:N,counts};
  drawMultinomialChart();
}
function wireMultinomial(){
  document.getElementById('multi-mu1').addEventListener('input', ()=>{ multiLastRoll=null; drawMultinomialChart(); });
  document.getElementById('multi-mu2').addEventListener('input', ()=>{ multiLastRoll=null; drawMultinomialChart(); });
  document.getElementById('multi-n').addEventListener('input', drawMultinomialChart);
  document.getElementById('multi-roll').addEventListener('click', multiRoll);
  registerRedraw(drawMultinomialChart);
}

/* ================= Dirichlet ================= */
function drawDirichletSimplex(){
  const canvas=document.getElementById('chart-dirichlet'); if(!canvas) return;
  const a1=parseFloat(document.getElementById('diri-a1').value);
  const a2=parseFloat(document.getElementById('diri-a2').value);
  const a3=parseFloat(document.getElementById('diri-a3').value);
  document.getElementById('diri-a1-val').textContent=a1.toFixed(1);
  document.getElementById('diri-a2-val').textContent=a2.toFixed(1);
  document.getElementById('diri-a3-val').textContent=a3.toFixed(1);
  const {ctx,w,h}=setupCanvas(canvas);
  ctx.clearRect(0,0,w,h);
  const marginTop=32, marginBottom=20, marginSide=30;
  const triH=h-marginTop-marginBottom;
  const triW=Math.min(w-2*marginSide, triH*1.155);
  const cx=w/2;
  const Ax=cx, Ay=marginTop;
  const Bx=cx-triW/2, By=marginTop+triH;
  const Cx=cx+triW/2, Cy=marginTop+triH;
  const cols=72, rows=64;
  const bbox={xMin:Bx,xMax:Cx,yMin:Ay,yMax:By};
  const cellW=(bbox.xMax-bbox.xMin)/cols, cellH=(bbox.yMax-bbox.yMin)/rows;
  let maxDensity=1e-9;
  const cells=[];
  for(let r=0;r<rows;r++){
    for(let c=0;c<cols;c++){
      const px=bbox.xMin+cellW*(c+0.5), py=bbox.yMin+cellH*(r+0.5);
      const [u,v,wgt]=barycentric(px,py,Ax,Ay,Bx,By,Cx,Cy);
      if(u>=-0.002 && v>=-0.002 && wgt>=-0.002){
        const d=dirichletPDFuvw(u,v,wgt,a1,a2,a3);
        cells.push([c,r,d]);
        if(d>maxDensity) maxDensity=d;
      }
    }
  }
  cells.forEach(([c,r,d])=>{
    const px=bbox.xMin+cellW*c, py=bbox.yMin+cellH*r;
    const t=Math.pow(d/maxDensity,0.45);
    ctx.fillStyle=heatColor(t);
    ctx.fillRect(px,py,cellW+0.7,cellH+0.7);
  });
  ctx.strokeStyle='rgba(234,227,211,0.5)'; ctx.lineWidth=1.5;
  ctx.beginPath(); ctx.moveTo(Ax,Ay); ctx.lineTo(Bx,By); ctx.lineTo(Cx,Cy); ctx.closePath(); ctx.stroke();
  ctx.fillStyle='rgba(236,229,211,0.9)'; ctx.font='bold 13px JetBrains Mono, monospace'; ctx.textAlign='center';
  ctx.fillText('μ₁', Ax, Ay-14);
  ctx.textAlign='right'; ctx.fillText('μ₂', Bx-10, By+6);
  ctx.textAlign='left'; ctx.fillText('μ₃', Cx+10, By+6);
}
function diriSetPreset(v1,v2,v3){
  document.getElementById('diri-a1').value=v1;
  document.getElementById('diri-a2').value=v2;
  document.getElementById('diri-a3').value=v3;
  drawDirichletSimplex();
}
function wireDirichlet(){
  ['diri-a1','diri-a2','diri-a3'].forEach(id=>document.getElementById(id).addEventListener('input', drawDirichletSimplex));
  document.getElementById('diri-preset-sparse').addEventListener('click', ()=>diriSetPreset(0.1,0.1,0.1));
  document.getElementById('diri-preset-uniform').addEventListener('click', ()=>diriSetPreset(1,1,1));
  document.getElementById('diri-preset-concentrated').addEventListener('click', ()=>diriSetPreset(10,10,10));
  document.getElementById('diri-preset-skew').addEventListener('click', ()=>diriSetPreset(9,2,2));
  registerRedraw(drawDirichletSimplex);
}

/* ================= Gaussian ================= */
let gsShowBands=true;
function drawGaussianStatic(){
  const canvas=document.getElementById('chart-gaussian-static'); if(!canvas) return;
  const mu=parseFloat(document.getElementById('gs-mu').value), sigma=parseFloat(document.getElementById('gs-sigma').value);
  document.getElementById('gs-mu-val').textContent=mu.toFixed(1);
  document.getElementById('gs-sigma-val').textContent=sigma.toFixed(1);
  const {ctx,w,h}=setupCanvas(canvas);
  ctx.clearRect(0,0,w,h);
  const padL=40,padR=16,padT=16,padB=30;
  const pw=w-padL-padR, ph=h-padT-padB;
  const xMin=-6,xMax=6;
  function xToPx(x){ return padL+((x-xMin)/(xMax-xMin))*pw; }
  const N=240;
  const xs=[]; for(let i=0;i<=N;i++) xs.push(xMin+(xMax-xMin)*i/N);
  const ys=xs.map(x=>gaussianPDF(x,mu,sigma));
  const maxV=Math.max(...ys)*1.15;
  drawYGrid(ctx,padL,padT,pw,ph,maxV,4);
  if(gsShowBands){
    const bands=[[3,'rgba(211,162,76,0.07)'],[2,'rgba(211,162,76,0.13)'],[1,'rgba(211,162,76,0.22)']];
    bands.forEach(([k,color])=>{
      const x0=Math.max(mu-k*sigma,xMin), x1=Math.min(mu+k*sigma,xMax);
      ctx.fillStyle=color;
      ctx.fillRect(xToPx(x0), padT, xToPx(x1)-xToPx(x0), ph);
    });
  }
  ctx.strokeStyle='#D6A93B'; ctx.lineWidth=2.5; ctx.beginPath();
  xs.forEach((x,i)=>{
    const px=xToPx(x), py=padT+ph-Math.min(ys[i]/maxV,1)*ph;
    if(i===0) ctx.moveTo(px,py); else ctx.lineTo(px,py);
  });
  ctx.stroke();
  ctx.fillStyle='rgba(159,180,199,0.8)'; ctx.font='11px JetBrains Mono, monospace'; ctx.textAlign='center';
  for(let t=Math.ceil(xMin);t<=Math.floor(xMax);t+=2) ctx.fillText(t, xToPx(t), padT+ph+18);
}
function wireGaussianStatic(){
  document.getElementById('gs-mu').addEventListener('input', drawGaussianStatic);
  document.getElementById('gs-sigma').addEventListener('input', drawGaussianStatic);
  document.getElementById('gs-toggle-bands').addEventListener('click', ()=>{ gsShowBands=!gsShowBands; drawGaussianStatic(); });
  registerRedraw(drawGaussianStatic);
}

const GALTON_ROWS=12;
let galtonCounts=new Array(GALTON_ROWS+1).fill(0);
let galtonTotal=0, galtonAnimTimer=null;
function galtonDropBalls(totalToAdd){
  if(galtonAnimTimer) return;
  let added=0;
  galtonAnimTimer=setInterval(()=>{
    const thisTick=Math.min(10,totalToAdd-added);
    for(let i=0;i<thisTick;i++){
      let bin=0;
      for(let r=0;r<GALTON_ROWS;r++){ if(Math.random()<0.5) bin++; }
      galtonCounts[bin]++; galtonTotal++;
    }
    added+=thisTick;
    document.getElementById('galton-count').textContent=galtonTotal;
    drawGaltonBoard();
    if(added>=totalToAdd){ clearInterval(galtonAnimTimer); galtonAnimTimer=null; }
  },40);
}
function galtonReset(){
  if(galtonAnimTimer){ clearInterval(galtonAnimTimer); galtonAnimTimer=null; }
  galtonCounts=new Array(GALTON_ROWS+1).fill(0);
  galtonTotal=0;
  document.getElementById('galton-count').textContent=0;
  drawGaltonBoard();
}
function drawGaltonBoard(){
  const canvas=document.getElementById('chart-galton'); if(!canvas) return;
  const {ctx,w,h}=setupCanvas(canvas);
  ctx.clearRect(0,0,w,h);
  const pegAreaH=h*0.4;
  const binAreaTop=pegAreaH+16;
  const binAreaH=h-binAreaTop-26;
  const padSide=18;
  const usableW=w-2*padSide;
  ctx.fillStyle='rgba(234,227,211,0.35)';
  const rowGap=pegAreaH/(GALTON_ROWS+1);
  for(let r=1;r<=GALTON_ROWS;r++){
    const pegsInRow=r+1;
    const rowY=rowGap*r;
    const rowSpan=usableW*0.74*(r/GALTON_ROWS);
    const startX=w/2-rowSpan/2;
    for(let p=0;p<pegsInRow;p++){
      const px = pegsInRow>1 ? startX+rowSpan*(p/(pegsInRow-1)) : w/2;
      ctx.beginPath(); ctx.arc(px,rowY,2.3,0,Math.PI*2); ctx.fill();
    }
  }
  const bins=GALTON_ROWS+1;
  const maxCount=Math.max(...galtonCounts,1);
  const slot=usableW/bins;
  const barW=Math.min(slot*0.82,30);
  for(let i=0;i<bins;i++){
    const bx=padSide+slot*i+slot/2;
    const bh=(galtonCounts[i]/maxCount)*binAreaH;
    ctx.fillStyle='#D6A93B';
    ctx.fillRect(bx-barW/2, binAreaTop+binAreaH-bh, barW, bh);
  }
  if(galtonTotal>10){
    const mu=GALTON_ROWS*0.5, sigma=Math.sqrt(GALTON_ROWS*0.25);
    const pixelsPerCount=binAreaH/maxCount;
    ctx.strokeStyle='rgba(239,195,114,0.95)'; ctx.lineWidth=2.5; ctx.beginPath();
    const steps=160;
    for(let i=0;i<=steps;i++){
      const xBin=(i/steps)*(bins-1);
      const expectedCount=galtonTotal*gaussianPDF(xBin,mu,sigma);
      const px=padSide+slot*(xBin+0.5);
      const py=binAreaTop+binAreaH-Math.min(expectedCount*pixelsPerCount,binAreaH*1.3);
      if(i===0) ctx.moveTo(px,py); else ctx.lineTo(px,py);
    }
    ctx.stroke();
  }
  ctx.fillStyle='rgba(159,180,199,0.65)'; ctx.font='11px Karla, sans-serif'; ctx.textAlign='center';
  ctx.fillText('final bin (0–'+GALTON_ROWS+' rightward bounces)', w/2, h-8);
}
function wireGalton(){
  document.getElementById('galton-drop').addEventListener('click', ()=>galtonDropBalls(300));
  document.getElementById('galton-reset').addEventListener('click', galtonReset);
  registerRedraw(drawGaltonBoard);
}

function drawGaussian2D(){
  const canvas=document.getElementById('chart-gaussian-2d'); if(!canvas) return;
  const rho=parseFloat(document.getElementById('g2d-rho').value);
  const v=parseFloat(document.getElementById('g2d-v').value);
  document.getElementById('g2d-rho-val').textContent=rho.toFixed(2);
  document.getElementById('g2d-v-val').textContent=v.toFixed(1);
  const mu1=0,mu2=0,sigma1=1,sigma2=1;
  const condMean=mu1+rho*(sigma1/sigma2)*(v-mu2);
  const condVar=sigma1*sigma1*(1-rho*rho);
  const condStd=Math.sqrt(condVar);
  document.getElementById('g2d-out-mean').textContent=condMean.toFixed(2);
  document.getElementById('g2d-out-std').textContent=condStd.toFixed(2);

  const {ctx,w,h}=setupCanvas(canvas);
  ctx.clearRect(0,0,w,h);
  const padT=16, padB=34;
  const plotH=h-padT-padB;
  const leftW=w*0.56;
  const rightX0=leftW+16;
  const rightW=w-rightX0-14;
  const range=3.6;
  const padLeftPanel=34;
  const contourSize=Math.min(leftW-padLeftPanel-10, plotH);
  const cx0=padLeftPanel+Math.max((leftW-padLeftPanel-10-contourSize)/2,0);
  const cy0=padT+Math.max((plotH-contourSize)/2,0);

  function x2ToPx(x2){ return cx0+((x2+range)/(2*range))*contourSize; }
  function x1ToPy(x1){ return cy0+contourSize-((x1+range)/(2*range))*contourSize; }

  const gridN=56;
  const cellSize=contourSize/gridN;
  const maxDensity=bivariateGaussianPDF(mu1,mu2,mu1,mu2,sigma1,sigma2,rho);
  for(let r=0;r<gridN;r++){
    for(let c=0;c<gridN;c++){
      const px=cx0+cellSize*(c+0.5), py=cy0+cellSize*(r+0.5);
      const x2v=((px-cx0)/contourSize)*2*range-range;
      const x1v=((cy0+contourSize-py)/contourSize)*2*range-range;
      const d=bivariateGaussianPDF(x1v,x2v,mu1,mu2,sigma1,sigma2,rho);
      const t=Math.pow(Math.min(d/maxDensity,1),0.5);
      ctx.fillStyle=heatColor(t);
      ctx.fillRect(px,py,cellSize+0.6,cellSize+0.6);
    }
  }
  ctx.strokeStyle='rgba(234,227,211,0.4)'; ctx.lineWidth=1;
  ctx.strokeRect(cx0,cy0,contourSize,contourSize);
  const sliceX=x2ToPx(v);
  ctx.strokeStyle='#ECE5D3'; ctx.lineWidth=2; ctx.setLineDash([5,4]);
  ctx.beginPath(); ctx.moveTo(sliceX,cy0); ctx.lineTo(sliceX,cy0+contourSize); ctx.stroke(); ctx.setLineDash([]);
  ctx.fillStyle='rgba(159,180,199,0.85)'; ctx.font='12px JetBrains Mono, monospace'; ctx.textAlign='center';
  ctx.fillText('x₂ →', cx0+contourSize/2, cy0+contourSize+20);
  ctx.save(); ctx.translate(cx0-22, cy0+contourSize/2); ctx.rotate(-Math.PI/2); ctx.fillText('x₁ →',0,0); ctx.restore();

  const rPadT=cy0, rPlotH=contourSize;
  const rMaxWidth=rightW-16;
  const N=120;
  let maxY=0;
  const ys=[];
  for(let i=0;i<=N;i++){ const x1=-range+2*range*i/N; const yv=gaussianPDF(x1,condMean,condStd); ys.push(yv); if(yv>maxY) maxY=yv; }
  maxY*=1.1;
  ctx.fillStyle='rgba(211,162,76,0.15)';
  ctx.beginPath(); ctx.moveTo(rightX0,rPadT);
  for(let i=0;i<=N;i++){
    const x1=-range+2*range*i/N;
    const py=x1ToPy(x1);
    const px=rightX0+(ys[i]/maxY)*rMaxWidth;
    ctx.lineTo(px,py);
  }
  ctx.lineTo(rightX0,rPadT+rPlotH); ctx.closePath(); ctx.fill();
  ctx.strokeStyle='#D6A93B'; ctx.lineWidth=2.5; ctx.beginPath();
  for(let i=0;i<=N;i++){
    const x1=-range+2*range*i/N;
    const py=x1ToPy(x1);
    const px=rightX0+(ys[i]/maxY)*rMaxWidth;
    if(i===0) ctx.moveTo(px,py); else ctx.lineTo(px,py);
  }
  ctx.stroke();
  const meanY=x1ToPy(condMean);
  ctx.strokeStyle='rgba(239,195,114,0.85)'; ctx.setLineDash([4,3]); ctx.lineWidth=1.5;
  ctx.beginPath(); ctx.moveTo(rightX0,meanY); ctx.lineTo(rightX0+rMaxWidth,meanY); ctx.stroke(); ctx.setLineDash([]);
  ctx.fillStyle='rgba(159,180,199,0.85)'; ctx.font='11px Karla, sans-serif'; ctx.textAlign='center';
  ctx.fillText('p(x₁ | x₂=v)', rightX0+rMaxWidth/2, cy0+contourSize+20);
}
function wireGaussian2D(){
  document.getElementById('g2d-rho').addEventListener('input', drawGaussian2D);
  document.getElementById('g2d-v').addEventListener('input', drawGaussian2D);
  registerRedraw(drawGaussian2D);
}

const GB_DATA_SIGMA=2.5;
let gbMeasurements=[];
function gbCollect(count){
  const trueMu=parseFloat(document.getElementById('gb-truemu').value);
  for(let i=0;i<count;i++){
    const u1=Math.random(), u2=Math.random();
    const z=Math.sqrt(-2*Math.log(Math.max(u1,1e-9)))*Math.cos(2*Math.PI*u2);
    gbMeasurements.push(trueMu+z*GB_DATA_SIGMA);
  }
  updateGaussianBayes();
}
function gbReset(){ gbMeasurements=[]; updateGaussianBayes(); }
function updateGaussianBayes(){
  const canvas=document.getElementById('chart-gaussian-bayes'); if(!canvas) return;
  const mu0=parseFloat(document.getElementById('gb-mu0').value), sigma0=parseFloat(document.getElementById('gb-sigma0').value);
  document.getElementById('gb-mu0-val').textContent=mu0.toFixed(1);
  document.getElementById('gb-sigma0-val').textContent=sigma0.toFixed(1);
  document.getElementById('gb-truemu-val').textContent=parseFloat(document.getElementById('gb-truemu').value).toFixed(1);
  const N=gbMeasurements.length;
  const xbar = N>0 ? gbMeasurements.reduce((s,x)=>s+x,0)/N : 0;
  const precPrior=1/(sigma0*sigma0);
  const precData=N/(GB_DATA_SIGMA*GB_DATA_SIGMA);
  const postVar=1/(precPrior+precData);
  const postMean=postVar*(mu0*precPrior + N*xbar/(GB_DATA_SIGMA*GB_DATA_SIGMA));
  const postStd=Math.sqrt(postVar);
  document.getElementById('gb-n').textContent=N;
  document.getElementById('gb-postmean').textContent=postMean.toFixed(2);
  document.getElementById('gb-poststd').textContent=postStd.toFixed(2);

  const {ctx,w,h}=setupCanvas(canvas);
  ctx.clearRect(0,0,w,h);
  const padL=40,padR=16,padT=28,padB=30;
  const pw=w-padL-padR, ph=h-padT-padB;
  const xMin=-6,xMax=6;
  function xToPx(x){ return padL+((x-xMin)/(xMax-xMin))*pw; }
  const N2=200;
  const priorYs=[],postYs=[];
  for(let i=0;i<=N2;i++){
    const x=xMin+(xMax-xMin)*i/N2;
    priorYs.push(gaussianPDF(x,mu0,sigma0));
    postYs.push(gaussianPDF(x,postMean,postStd));
  }
  const maxV=Math.max(...priorYs,...postYs)*1.15;
  drawYGrid(ctx,padL,padT,pw,ph,maxV,4);
  function strokeCurve(ys,color,width,alpha){
    ctx.strokeStyle=color; ctx.lineWidth=width; ctx.globalAlpha=alpha;
    ctx.beginPath();
    for(let i=0;i<=N2;i++){
      const x=xMin+(xMax-xMin)*i/N2;
      const px=xToPx(x), py=padT+ph-Math.min(ys[i]/maxV,1)*ph;
      if(i===0) ctx.moveTo(px,py); else ctx.lineTo(px,py);
    }
    ctx.stroke(); ctx.globalAlpha=1;
  }
  strokeCurve(priorYs,'#9FB4C7',1.8,0.6);
  strokeCurve(postYs,'#D6A93B',2.6,1);
  ctx.fillStyle='rgba(159,180,199,0.8)'; ctx.font='11px JetBrains Mono, monospace'; ctx.textAlign='center';
  for(let t=Math.ceil(xMin);t<=Math.floor(xMax);t+=2) ctx.fillText(t, xToPx(t), padT+ph+18);
  ctx.textAlign='left'; ctx.fillStyle='rgba(159,180,199,0.85)'; ctx.font='11px Karla, sans-serif';
  ctx.fillText('— faint = prior     — gold = posterior', padL, 14);
}
function wireGaussianBayes(){
  document.getElementById('gb-mu0').addEventListener('input', updateGaussianBayes);
  document.getElementById('gb-sigma0').addEventListener('input', updateGaussianBayes);
  document.getElementById('gb-truemu').addEventListener('input', updateGaussianBayes);
  document.getElementById('gb-collect1').addEventListener('click', ()=>gbCollect(1));
  document.getElementById('gb-collect10').addEventListener('click', ()=>gbCollect(10));
  document.getElementById('gb-reset').addEventListener('click', gbReset);
  registerRedraw(updateGaussianBayes);
}

/* ================= Worked examples ================= */
function renderWorkedExamples(){
  const filterContainer=document.getElementById('exampleFilter');
  const tags=['All'].concat(Array.from(new Set(workedExamples.map(e=>e.tag))));
  filterContainer.innerHTML=tags.map((t,i)=>'<button class="filter-chip'+(i===0?' active':'')+'" data-tag="'+t+'">'+t+'</button>').join('');
  filterContainer.querySelectorAll('.filter-chip').forEach(chip=>{
    chip.addEventListener('click', ()=>{
      filterContainer.querySelectorAll('.filter-chip').forEach(c=>c.classList.remove('active'));
      chip.classList.add('active');
      renderExampleList(chip.dataset.tag);
    });
  });
  renderExampleList('All');
}
function renderExampleList(tag){
  const listContainer=document.getElementById('exampleList');
  const items = tag==='All' ? workedExamples : workedExamples.filter(e=>e.tag===tag);
  listContainer.innerHTML = items.map(ex=>(
    '<div class="example-card" id="example-card-'+ex.id+'">'+
      '<div class="example-head" data-toggle="'+ex.id+'">'+
        '<span class="example-num">#'+String(ex.id).padStart(2,'0')+'</span>'+
        '<span class="example-title">'+ex.title+'</span>'+
        '<span class="example-tag">'+ex.tag+'</span>'+
        '<span class="example-chevron">&#9656;</span>'+
      '</div>'+
      '<div class="example-body">'+
        '<div class="example-problem"><b>Problem.</b> '+ex.problem+'</div>'+
        '<div class="example-solution">'+ex.solution+'</div>'+
        '<div class="example-concept"><b>The idea this example is testing:</b> '+ex.concept+'</div>'+
      '</div>'+
    '</div>'
  )).join('');
  listContainer.querySelectorAll('.example-head').forEach(head=>{
    head.addEventListener('click', ()=>{ head.closest('.example-card').classList.toggle('open'); });
  });
}

/* ================= Practice problems ================= */
function renderPracticeProblems(){
  const container=document.getElementById('practiceList');
  container.innerHTML='';
  practiceProblems.forEach(p=>{
    const card=document.createElement('div');
    card.className='practice-card';
    card.id='practice-card-'+p.id;
    let inner='<div class="practice-head"><span class="practice-num">Q'+p.id+' · '+p.tag+'</span></div><div class="practice-q" style="margin-bottom:12px;">'+p.question+'</div>';
    if(p.type==='mc'){
      inner+='<div class="practice-options">';
      p.options.forEach((opt,idx)=>{ inner+='<button class="check-option" data-idx="'+idx+'">'+opt+'</button>'; });
      inner+='</div>';
    } else {
      inner+='<div class="practice-input-row"><input type="text" inputmode="decimal" placeholder="your answer" id="practice-input-'+p.id+'"><button class="btn btn-gold" id="practice-check-'+p.id+'">Check</button></div>';
    }
    inner+='<div class="practice-feedback" id="practice-feedback-'+p.id+'"></div>';
    card.innerHTML=inner;
    container.appendChild(card);

    if(p.type==='mc'){
      card.querySelectorAll('.check-option').forEach(btn=>{
        btn.addEventListener('click', ()=>{
          if(quizAnsweredState[p.id] && quizAnsweredState[p.id].answered) return;
          const idx=parseInt(btn.dataset.idx,10);
          const isCorrect = idx===p.correct;
          card.querySelectorAll('.check-option').forEach(o=>{
            o.disabled=true;
            if(Number(o.dataset.idx)===p.correct) o.classList.add('marked-correct');
          });
          if(!isCorrect) btn.classList.add('marked-incorrect');
          showPracticeFeedback(p,isCorrect);
          recordPracticeAnswer(p.id,isCorrect,idx);
        });
      });
    } else {
      const input=document.getElementById('practice-input-'+p.id);
      const checkBtn=document.getElementById('practice-check-'+p.id);
      const submit=()=>{
        if(quizAnsweredState[p.id] && quizAnsweredState[p.id].answered) return;
        const parsed=parseLearnerNumber(input.value);
        if(!parsed){ input.focus(); return; }
        const tol = p.tolerance!=null?p.tolerance:0.01;
        const isCorrect=numericAnswerMatches(input.value,p.answer,tol);
        input.disabled=true; checkBtn.disabled=true;
        showPracticeFeedback(p,isCorrect);
        recordPracticeAnswer(p.id,isCorrect);
      };
      checkBtn.addEventListener('click', submit);
      input.addEventListener('keydown', (e)=>{ if(e.key==='Enter') submit(); });
    }

    if(quizAnsweredState[p.id] && quizAnsweredState[p.id].answered){
      applyAnsweredStateToCard(p,card);
    }
  });
  updatePracticeScoreUI();
}
function showPracticeFeedback(p,isCorrect){
  const fb=document.getElementById('practice-feedback-'+p.id);
  fb.className='practice-feedback shown '+(isCorrect?'correct':'incorrect');
  if(isCorrect){
    fb.innerHTML='<b>Correct.</b> '+p.explanation;
  } else {
    fb.innerHTML='<b>This answer shows that the idea needs more work.</b> The solution is being held back until the repair path is complete.';
  }
}
function recordPracticeAnswer(id,isCorrect,chosenIdx){
  // Legacy-safe fallback. The enhanced practice renderer below handles normal scoring.
  // A miss is not treated as completed and never earns positive XP.
  quizAnsweredState[id]={answered:isCorrect, correct:isCorrect, chosenIdx: chosenIdx!==undefined?chosenIdx:null};
  if(isCorrect && !gameState.awarded['practice:'+id]){
    gameState.awarded['practice:'+id]=true;
    gameState.xp += 20;
    gameState.streak+=1;
    gameState.bestStreak=Math.max(gameState.bestStreak,gameState.streak);
    showRewardToast('<b>+20 XP</b> &middot; practice correct');
  } else if(!isCorrect){
    gameState.streak=0;
  }
  updatePracticeScoreUI();
  updateGameHUD();
  saveProgress();
}
function updatePracticeScoreUI(){
  const ids=Object.keys(quizAnsweredState).filter(k=>quizAnsweredState[k] && quizAnsweredState[k].answered);
  const correctCount=ids.filter(k=>quizAnsweredState[k].correct).length;
  const streakEl=document.getElementById('practiceStreak'), scoreEl=document.getElementById('practiceScore');
  if(streakEl) streakEl.textContent=ids.length+' of '+practiceProblems.length+' answered';
  if(scoreEl) scoreEl.textContent=correctCount+' / '+practiceProblems.length;
}
function applyAnsweredStateToCard(p,card){
  const state=quizAnsweredState[p.id];
  if(p.type==='mc'){
    card.querySelectorAll('.check-option').forEach(o=>{
      o.disabled=true;
      const originalIndex=Number(o.dataset.idx);
      if(originalIndex===p.correct) o.classList.add('marked-correct');
      else if(!state.correct && originalIndex===state.chosenIdx) o.classList.add('marked-incorrect');
    });
  } else {
    const input=document.getElementById('practice-input-'+p.id);
    const btn=document.getElementById('practice-check-'+p.id);
    if(input) input.disabled=true;
    if(btn) btn.disabled=true;
  }
  showPracticeFeedback(p,state.correct);
}


function stableOptionHash(text){
  let h=2166136261>>>0; const s=String(text||'');
  for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619);}
  return h>>>0;
}
function balancedOptionEntries(options,seed){
  const arr=options.map((value,index)=>({value,index}));
  if(arr.length<2)return arr;
  // Deterministic Fisher-Yates so order is stable across reloads but not predictable by answer position.
  let state=stableOptionHash('prob-course-options-v3|'+seed)||1;
  function rnd(){state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296;}
  for(let i=arr.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[arr[i],arr[j]]=[arr[j],arr[i]];}
  return arr;
}

/* ================= Init ================= */
document.addEventListener('DOMContentLoaded', async ()=>{
  wireNav();
  wireFoundationScaffolds();
  // Static concept widgets (1-of-K selector, spread demo, marginal highlighting, etc.)
  // are few and cheap to wire once. They are intentionally separate from lazy toy-ladder wiring.
  wireDeepInteractives();
  ensureMasteryState();
  buildMasteryCards();
  await loadProgress();
  // Mastery-sensitive interactions are wired only after saved attempts and scores are restored.
  wireIntuitionChecks();
  wireMissions();
  wireSectionProblems();
  wireLLN(); wireDiscretize(); wireBalance(); wireBayesCalc();
  wireBernoulli(); wireBinomial(); wireBinomialCompare();
  wireBetaStatic(); wireBetaUpdater();
  wireMultinomial(); wireDirichlet();
  wireGaussianStatic(); wireGalton(); wireGaussian2D(); wireGaussianBayes();
  renderWorkedExamples();
  scheduleToyWiring();
  renderPracticeProblems();
  updateGameHUD();
  showModule('mod-welcome');
  // The engagement layer (engage.js) waits for this before routing and resuming.
  document.dispatchEvent(new Event('guide:ready'));
});

/* ---- part 05 ---- */
;/* ============================================================
   Mastery Edition overrides
   ============================================================ */
const MASTERY_TOPICS=["probability","discrete-continuous","variance","standard-deviation","marginal","combinatorics","algebra-logs","derivatives","integration","multivariable","optimization","linear-algebra","information-theory","bernoulli","binomial","beta","multinomial","onehot","dirichlet","conjugacy","gaussian"];

/* Numeric-answer grading
   ----------------------
   Learners may answer with decimals, fractions, percentages, or sensible
   rounding.  A mathematically sound rounded answer should not be marked
   wrong merely because the hidden answer stores more decimal places. */
function parseLearnerNumber(raw){
  if(raw==null) return null;
  let s=String(raw).trim()
    .replace(/[−–—]/g,'-')
    .replace(/[≈~]/g,'')
    .replace(/,/g,'')
    .trim();
  if(!s) return null;

  // Percentages: 33%, 33.3%, etc.
  const percent=s.match(/^([+-]?(?:\d+(?:\.\d*)?|\.\d+))\s*%$/);
  if(percent){
    const token=percent[1];
    const value=Number(token)/100;
    if(!Number.isFinite(value)) return null;
    const dot=token.indexOf('.');
    const decimals=dot>=0 ? token.length-dot-1 : 0;
    return {value,kind:'percent',decimals,roundUnit:0.01*Math.pow(10,-decimals)};
  }

  // Simple fractions: 1/3, 2 / 6, -3/4.
  const frac=s.match(/^([+-]?(?:\d+(?:\.\d*)?|\.\d+))\s*\/\s*([+-]?(?:\d+(?:\.\d*)?|\.\d+))$/);
  if(frac){
    const numerator=Number(frac[1]), denominator=Number(frac[2]);
    if(!Number.isFinite(numerator)||!Number.isFinite(denominator)||denominator===0) return null;
    return {value:numerator/denominator,kind:'fraction',decimals:null,roundUnit:0};
  }

  // Ordinary decimal/integer/scientific notation.
  if(!/^[+-]?(?:(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?)$/.test(s)) return null;
  const value=Number(s);
  if(!Number.isFinite(value)) return null;

  let decimals=null, roundUnit=0;
  if(!/[eE]/.test(s)){
    const unsigned=s.replace(/^[+-]/,'');
    const dot=unsigned.indexOf('.');
    decimals=dot>=0 ? unsigned.length-dot-1 : 0;
    roundUnit=Math.pow(10,-decimals);
  }
  return {value,kind:'decimal',decimals,roundUnit};
}

function numericAnswerMatches(raw,answer,tolerance){
  const parsed=parseLearnerNumber(raw);
  const target=Number(answer);
  const baseTol=Number.isFinite(Number(tolerance)) ? Math.abs(Number(tolerance)) : 0.001;
  if(!parsed || !Number.isFinite(target)) return false;

  const error=Math.abs(parsed.value-target);
  if(error<=baseTol+1e-12) return true;

  // Exact fractions should only need floating-point slack beyond the stated tolerance.
  if(parsed.kind==='fraction') return error<=Math.max(baseTol,1e-10);

  // Accept an answer rounded to the precision the learner actually supplied.
  // Decimal entries need at least 2 decimal places before this extra allowance is used;
  // this accepts 0.33 for 1/3 but does not accept the overly coarse 0.3.
  if(parsed.kind==='decimal' && parsed.decimals!=null && parsed.decimals>=2){
    const roundingTol=0.5*parsed.roundUnit+1e-12;
    if(error<=Math.max(baseTol,roundingTol)) return true;
  }

  // A whole-number percentage already represents hundredths in probability units,
  // so 33% is a reasonable rounded form of 1/3.
  if(parsed.kind==='percent'){
    const roundingTol=0.5*parsed.roundUnit+1e-12;
    if(error<=Math.max(baseTol,roundingTol)) return true;
  }
  return false;
}

const TOPIC_LABELS={"probability":"Probability foundations","discrete-continuous":"Discrete vs continuous","variance":"Variance","standard-deviation":"Standard deviation","marginal":"Joint, marginal & Bayes","combinatorics":"Combinatorics","algebra-logs":"Algebra, exponents, logs & notation","derivatives":"Derivatives & optimisation","integration":"Integration & improper integrals","multivariable":"Multivariable calculus & Jacobians","optimization":"Constrained optimisation","linear-algebra":"Linear algebra & eigengeometry","information-theory":"Entropy & information theory","bernoulli":"Bernoulli","binomial":"Binomial","beta":"Beta","multinomial":"Multinomial","onehot":"1-of-K coding","dirichlet":"Dirichlet","conjugacy":"Conjugate-prior pattern","gaussian":"Gaussian"};
function ensureMasteryState(){
  if(!gameState.conceptMastery) gameState.conceptMastery={};
  if(!gameState.remediated) gameState.remediated={};
  if(!gameState.sectionProblems) gameState.sectionProblems={};
  if(!gameState.anki) gameState.anki={};
  if(!gameState.toyProblems) gameState.toyProblems={};
  if(!gameState.checkAttempts) gameState.checkAttempts={};
  if(!gameState.missionAttempts) gameState.missionAttempts={};
  if(!gameState.localToyMasteryEarned) gameState.localToyMasteryEarned={};
  if(!gameState.masteryEvents) gameState.masteryEvents=[];
  if(gameState.misses==null) gameState.misses=0;
}
function conceptScore(concept){ ensureMasteryState(); return gameState.conceptMastery[concept]; }
function adjustMastery(concept,delta,reason){
  ensureMasteryState();
  const current=gameState.conceptMastery[concept]==null?50:gameState.conceptMastery[concept];
  const next=Math.max(0,Math.min(100,current+delta));
  gameState.conceptMastery[concept]=next;
  gameState.masteryEvents.push({concept,delta,reason:reason||'',score:next,t:Date.now()});
  if(gameState.masteryEvents.length>250) gameState.masteryEvents=gameState.masteryEvents.slice(-250);
  updateGameHUD(); saveProgress();
  return next;
}
function loseXP(amount,message){
  ensureMasteryState();
  gameState.xp=Math.max(0,gameState.xp-amount); gameState.streak=0; gameState.misses++;
  updateGameHUD(); saveProgress();
  showRewardToast('<b>&minus;'+amount+' XP</b> &middot; '+(message||'knowledge gap detected'));
}
const MASTERY_GROUPS={
  foundations:{label:'Probability foundations',weight:0.30,topics:['probability','discrete-continuous','variance','standard-deviation','marginal']},
  mathematics:{label:'Mathematical tools',weight:0.30,topics:['combinatorics','algebra-logs','derivatives','integration','multivariable','optimization','linear-algebra','information-theory']},
  models:{label:'Distributions & Bayesian models',weight:0.40,topics:['bernoulli','binomial','beta','multinomial','onehot','dirichlet','conjugacy','gaussian']}
};
function verifiedSkillScore(s){return Number.isFinite(s)?Math.max(0,Math.min(100,(s-50)*2)):0;}
function masteryStats(){
  ensureMasteryState();
  const assessed=MASTERY_TOPICS.filter(t=>Number.isFinite(gameState.conceptMastery[t]));
  const quality=assessed.length?assessed.reduce((sum,t)=>sum+gameState.conceptMastery[t],0)/assessed.length:0;
  const coverage=assessed.length/MASTERY_TOPICS.length;
  const groups={}; let course=0;
  Object.entries(MASTERY_GROUPS).forEach(([key,g])=>{
    const verified=g.topics.reduce((sum,t)=>sum+verifiedSkillScore(gameState.conceptMastery[t]),0)/g.topics.length;
    const rawAssessed=g.topics.filter(t=>Number.isFinite(gameState.conceptMastery[t]));
    const raw=rawAssessed.length?rawAssessed.reduce((s,t)=>s+gameState.conceptMastery[t],0)/rawAssessed.length:0;
    groups[key]={verified:Math.round(verified),quality:Math.round(raw),assessed:rawAssessed.length,total:g.topics.length,label:g.label};
    course+=g.weight*verified;
  });
  const verifiedScores=MASTERY_TOPICS.map(t=>verifiedSkillScore(gameState.conceptMastery[t]));const minVerified=Math.min(...verifiedScores);const expertReady=assessed.length===MASTERY_TOPICS.length&&course>=80&&Object.values(groups).every(g=>g.verified>=75)&&minVerified>=60;return {assessed:assessed.length,total:MASTERY_TOPICS.length,quality:Math.round(quality),coverage:Math.round(coverage*100),course:Math.round(course),groups,minVerified:Math.round(minVerified),expertReady};
}
function masteryAverage(){ return masteryStats().course; }
function masteryBand(score){ return score>=85?'strong':score>=70?'developing':score>=50?'fragile':'needs repair'; }
function buildMasteryCards(){
  const grid=document.getElementById('masteryTopicGrid');
  if(grid){
    grid.innerHTML=MASTERY_TOPICS.map(topic=>'<div class="mastery-topic" data-master-topic="'+topic+'"><span>'+TOPIC_LABELS[topic]+'</span><b>Not assessed</b><div class="mini-track"><div class="mini-fill"></div></div></div>').join('');
  }
  const sidebar=document.getElementById('masterySidebarScores');
  if(sidebar){
    const foundations=['probability','discrete-continuous','variance','standard-deviation','marginal'];
    const mathematics=['combinatorics','algebra-logs','derivatives','integration','multivariable','optimization','linear-algebra','information-theory'];
    const distributions=['bernoulli','binomial','beta','multinomial','onehot','dirichlet','conjugacy','gaussian'];
    const rows=(label,topics)=>'<div class="mastery-group-label">'+label+'</div>'+topics.map(topic=>'<div class="mastery-subrow unassessed" data-sidebar-topic="'+topic+'"><span class="ms-label">'+TOPIC_LABELS[topic]+'</span><span class="ms-score">—</span></div>').join('');
    sidebar.innerHTML=rows('Probability foundations',foundations)+rows('Mathematical tools',mathematics)+rows('Distributions & Bayesian models',distributions);
  }
  const dashboard=document.querySelector('.mastery-dashboard');
  if(dashboard && !document.getElementById('masteryDashboardSummary')){
    const summary=document.createElement('div'); summary.className='mastery-dashboard-summary'; summary.id='masteryDashboardSummary';
    summary.innerHTML='<div class="mastery-summary-chip"><span>Course mastery</span><b id="dashboardCourseMastery">Not assessed</b></div><div class="mastery-summary-chip"><span>Skills assessed</span><b id="dashboardCoverage">0 / '+MASTERY_TOPICS.length+'</b></div><div class="mastery-summary-chip"><span>Average on assessed</span><b id="dashboardQuality">—</b></div><div class="mastery-summary-chip"><span>Foundations</span><b id="dashboardFoundationMastery">0%</b></div><div class="mastery-summary-chip"><span>Math tools</span><b id="dashboardMathMastery">0%</b></div><div class="mastery-summary-chip"><span>Models</span><b id="dashboardModelMastery">0%</b></div><div class="mastery-summary-chip"><span>Expert readiness</span><b id="dashboardExpertReadiness">Building</b></div>';
    const grid=dashboard.querySelector('.mastery-topic-grid'); dashboard.insertBefore(summary,grid);
  }
}
function updateMasteryDashboard(){
  ensureMasteryState();
  document.querySelectorAll('[data-master-topic]').forEach(card=>{
    const topic=card.dataset.masterTopic, score=gameState.conceptMastery[topic];
    const b=card.querySelector('b'), fill=card.querySelector('.mini-fill');
    if(score==null){ if(b)b.textContent='Not assessed'; if(fill)fill.style.width='0%'; return; }
    if(b)b.textContent=score+'% · '+masteryBand(score);
    if(fill)fill.style.width=score+'%';
  });
  document.querySelectorAll('[data-sidebar-topic]').forEach(row=>{
    const topic=row.dataset.sidebarTopic, score=gameState.conceptMastery[topic], val=row.querySelector('.ms-score');
    const assessed=Number.isFinite(score); row.classList.toggle('unassessed',!assessed);
    if(val) val.textContent=assessed?(score+'%'):'—';
  });
  const stats=masteryStats();
  const dCourse=document.getElementById('dashboardCourseMastery'), dCoverage=document.getElementById('dashboardCoverage'), dQuality=document.getElementById('dashboardQuality');
  if(dCourse)dCourse.textContent=stats.assessed?stats.course+'%':'Not assessed';
  if(dCoverage)dCoverage.textContent=stats.assessed+' / '+stats.total;
  if(dQuality)dQuality.textContent=stats.assessed?stats.quality+'%':'—';
  const gf=document.getElementById('dashboardFoundationMastery'), gm=document.getElementById('dashboardMathMastery'), gd=document.getElementById('dashboardModelMastery');
  if(gf)gf.textContent=stats.groups.foundations.verified+'%'; if(gm)gm.textContent=stats.groups.mathematics.verified+'%'; if(gd)gd.textContent=stats.groups.models.verified+'%';
}
function updateGameHUD(){
  ensureMasteryState();
  const xp=document.getElementById('xpValue'), currentStreak=document.getElementById('currentStreakValue'), streak=document.getElementById('streakValue'), mastery=document.getElementById('masteryValue'), fill=document.getElementById('masteryFill'), meta=document.getElementById('masteryMeta');
  const stats=masteryStats();
  if(xp) xp.textContent=gameState.xp+' XP';
  if(currentStreak) currentStreak.textContent=String(gameState.streak);
  if(streak) streak.textContent=String(gameState.bestStreak);
  if(mastery) mastery.textContent=stats.assessed?(stats.course+'%'):'Not assessed';
  if(fill) fill.style.width=stats.course+'%';
  if(meta) meta.textContent=stats.assessed?(stats.assessed+' of '+stats.total+' skills assessed · '+stats.quality+'% average on assessed skills'):'No skills assessed yet.';
  updateMasteryDashboard();
}
function awardXP(key, amount, firstTry=true, concept=null){
  ensureMasteryState();
  if(gameState.awarded[key]) return;
  gameState.awarded[key]=true;
  const earned=firstTry?amount:Math.max(4,Math.round(amount*0.45));
  gameState.xp += earned;
  if(firstTry){ gameState.streak += 1; gameState.bestStreak=Math.max(gameState.bestStreak,gameState.streak); }
  else gameState.streak=0;
  // A recovered answer counts, but less strongly than a clean first retrieval.
  if(concept) adjustMastery(concept, firstTry?18:10, 'correct');
  updateGameHUD(); saveProgress();
  showRewardToast('<b>+'+earned+' XP</b> &middot; '+(firstTry?'strong evidence':'recovered after remediation'));
}

const remediationLibrary={
 'probability':{
  title:'Rebuild the probability question before calculating.',
  body:'First identify the possible outcomes and the event you care about. Then decide whether the wording asks for NOT, OR, AND, or GIVEN. Use a formula only after that translation is clear.',
  example:'For one fair die roll, “even” is the event {2,4,6}. Its probability is $3/6=0.5$. “Not even” is the complement {1,3,5}, also with probability 0.5.',
  steps:[
   {q:'On one die roll, is “even” one outcome or an event containing several outcomes?',opts:['One outcome','An event containing several outcomes'],correct:1,note:'An outcome is one exact result. An event can contain several results.'},
   {q:'If $P(A)=0.30$, what is $P(\\text{not }A)$?',opts:['0.30','0.70'],correct:1,note:'$A$ and not-A together have total probability 1.'},
   {q:'For independent $A$ and $B$, what operation gives $P(A\\text{ and }B)$?',opts:['Multiply $P(A)$ and $P(B)$','Add $P(A)$ and $P(B)$'],correct:0,note:'Independence makes the ordinary product rule reduce to multiplication.'}
  ]},
 'discrete-continuous':{
  title:'The gap is usually “recorded values” versus “possible values.”',
  body:'Do not decide by looking for decimals. Ask what values the model allows. If the allowed values come in separate steps, the variable is discrete. If values can vary continuously between nearby points, it is continuous.',
  example:'A person’s true age is continuous. “Age in completed years” is a discrete recording of that continuous quantity.',
  steps:[
   {q:'Can a count of emails equal 3.4 emails?',opts:['Yes','No'],correct:1,note:'Counts move in whole separated steps, so they are discrete.'},
   {q:'A stopwatch displays 2.31 s. Could the actual elapsed time have been 2.314 s?',opts:['Yes','No'],correct:0,note:'Yes. Display precision is not the same as the underlying continuum.'}
  ]},
 'variance':{
  title:'The missing link is “distance from the mean.”',
  body:'Variance ignores whether a deviation is left or right. It squares each deviation so opposite signs cannot cancel, then averages those squared distances.',
  example:'For values 0 and 20 with mean 10, deviations are $-10$ and +10; squared deviations are 100 and 100, so variance is 100.',
  steps:[
   {q:'If every observation equals the mean exactly, what is the variance?',opts:['0','1','It depends on the mean'],correct:0,note:'Every deviation is zero, so every squared deviation is zero.'},
   {q:'With the same mean, which dataset has larger variance?',opts:['Values packed near the mean','Values spread farther from the mean'],correct:1,note:'Larger squared distances produce larger variance.'}
  ]},
 'standard-deviation':{
  title:'Variance and standard deviation describe the same spread on different scales.',
  body:'Variance is a mean squared distance. Standard deviation takes its square root so you can speak in the original units again.',
  example:'Variance 36 $\\text{cm }^2$ corresponds to standard deviation 6 cm.',
  steps:[
   {q:'If variance is 49, what is standard deviation?',opts:['7','49','2401'],correct:0,note:'$\\sigma=\\sqrt{\\operatorname{Var}}=7$.'},
   {q:'If $X$ is measured in kilograms, what unit does $\\sigma$ use?',opts:['kg','$\\text{kg }^2$','No units'],correct:0,note:'Standard deviation is in the same units as $X$.'}
  ]},
 'marginal':{
  title:'A marginal probability describes one variable without specifying the value of another variable.',
  body:'Start with the joint probabilities. Add the mutually exclusive cases that lead to the event you care about. This removes the variable you no longer want to specify; textbooks call this ‘summing it out.’',
  example:'$P(\\text{apple})=P(\\text{red},\\text{apple})+P(\\text{blue},\\text{apple})=0.10+0.45=0.55$.',
  steps:[
   {q:'To find a row marginal in a joint table, what do you do?',opts:['Add across the row','Multiply across the row'],correct:0,note:'Alternative mutually exclusive joint cells are added.'},
   {q:'Does $P(\\text{apple})$ still specify which box was chosen?',opts:['Yes','No'],correct:1,note:'No. Box identity has been marginalised out.'}
  ]},
 'multinomial':{
  title:'Separate one categorical trial from many-trial counts.',
  body:'A categorical draw produces one category. Repeat $N$ times and collect how often each category occurred: that count vector is Multinomial.',
  example:'100 voters choosing $A/B/C$ may yield counts (47,31,22). Those counts sum to $N=100$.',
  steps:[
   {q:'What must the entries of a Multinomial count vector sum to?',opts:['1','N','K'],correct:1,note:'Every trial contributes exactly one count, so the total count is $N$.'},
   {q:'With fixed $\\mu$, what is uncertain?',opts:['The count vector','The probability vector $\\mu$'],correct:0,note:'Under the Multinomial model $\\mu$ is a parameter; the counts vary.'}
  ]},
 'onehot':{
  title:'1-of-K is a representation rule, not a distribution.',
  body:'Make $K$ indicator slots. Exactly one slot marks the observed class with 1; every other slot is 0.',
  example:'For classes cat/dog/bird, “dog” can be coded (0,1,0).',
  steps:[
   {q:'How many 1s appear in a valid one-hot label?',opts:['Exactly one','Any number','Exactly $K$'],correct:0,note:'That is the “1” in 1-of-K.'},
   {q:'Why does $\\mu_k^0$ disappear from the product?',opts:['Because any nonzero number to power 0 equals 1','Because $\\mu_k$ becomes 0'],correct:0,note:'All unobserved categories contribute multiplicative 1s.'}
  ]},
 'dirichlet':{
  title:'The Dirichlet is a distribution over probability vectors.',
  body:'A Dirichlet distribution does not describe which category will occur next. It describes uncertainty about the whole vector of category probabilities. Each probability must be nonnegative, and the vector must add to 1.',
  example:'$\\operatorname{Dir}(2,3,5)$ has mean (0.2,0.3,0.5); $\\operatorname{Dir}(20,30,50)$ has the same mean but is much more concentrated.',
  steps:[
   {q:'What does one Dirichlet draw look like?',opts:['A probability vector summing to 1','A single category label'],correct:0,note:'Its support is the simplex of probability vectors.'},
   {q:'Scaling all $\\alpha$ values by 10 while preserving ratios changes mainly what?',opts:['The mean composition','The concentration/confidence'],correct:1,note:'Ratios determine the mean vector; $\\alpha_0$ controls concentration around that mean.'}
  ]},
 'conjugacy':{
  title:'Conjugacy is about the posterior family.',
  body:'A prior is conjugate to a likelihood when Bayesian updating produces a posterior in the same family as the prior, with new parameter values.',
  example:'$\\operatorname{Beta}(a,b)$ + Binomial data ($m$ successes, $\\ell$ failures) → $\\operatorname{Beta}(a+m,b+\\ell)$.',
  steps:[
   {q:'Must a conjugate prior be the same distribution as the likelihood?',opts:['Yes','No'],correct:1,note:'No. Beta is conjugate to Binomial even though they are different families.'},
   {q:'What remains the same after a conjugate update?',opts:['The distribution family','The parameter values'],correct:0,note:'Parameters change to absorb evidence; the family stays the same.'}
  ]},
 'gaussian':{
  title:'Keep three Gaussian ideas separate: centre, spread, and the effect of adding many random contributions.',
  body:'The parameter $\\mu$ sets the centre of a Gaussian. The parameter $\\sigma$ sets its spread. Separately, the Central Limit Theorem explains why many sums and averages become approximately Gaussian under suitable conditions. It does not say that every raw variable is Gaussian.',
  example:'$N(70,10^2)$ is centred at 70 with SD 10; roughly 68% lies between 60 and 80.',
  steps:[
   {q:'If $\\sigma$ increases while $\\mu$ stays fixed, what happens?',opts:['Curve widens','Curve shifts right'],correct:0,note:'$\\sigma$ controls spread, not location.'},
   {q:'What does the CLT primarily concern?',opts:['Sums/averages of many contributions','Every individual raw variable'],correct:0,note:'Aggregation is the key trigger.'}
  ]}
};

const toyRemediationExtras={
 'bernoulli':{
  title:'Separate the 0/1 outcome from its probability parameter.',
  body:'A Bernoulli variable can only realise $x=0$ or $x=1$. The parameter $\\mu$ is not the realised outcome; it is $P(X=1)$.',
  example:'If $\\mu=0.7$, then $P(X=1)=0.7$ and $P(X=0)=0.3$.',
  steps:[
   {q:'If $X=1$ means “clicked”, what does $\\mu$ represent?',opts:['The probability of a click','The number of clicks'],correct:0,note:'$\\mu$ is a probability parameter.'},
   {q:'If $\\mu=0.8$, what is $P(X=0)$?',opts:['0.2','0.8'],correct:0,note:'The two Bernoulli probabilities add to 1.'}
  ]},
 'binomial':{
  title:'Keep “counting arrangements” separate from “probability of each arrangement.”',
  body:'$C(N,m)$ counts how many $H/T$ sequences contain $m$ heads. It is not itself a probability. The Binomial PMF multiplies that count by the probability of one qualifying ordering.',
  example:'For $N=3,m=2$: HHT, HTH, THH → three arrangements, so $C(3,2)=3$.',
  steps:[
   {q:'How many sequences have two H in three positions?',opts:['2','3','6'],correct:1,note:'HHT, HTH, THH.'},
   {q:'Does $C(N,m)$ depend on $\\mu$?',opts:['Yes','No'],correct:1,note:'No. It is pure combinatorial counting; $\\mu$ enters the probability factor.'}
  ]},
 'beta':{
  title:'Read Beta parameters first as success/failure evidence counters.',
  body:'For intuition, $a$ tracks success-side evidence and $b$ tracks failure-side evidence. The mean is $a/(a+b)$, while the total $a+b$ controls concentration.',
  example:'$\\operatorname{Beta}(8,2)$ and $\\operatorname{Beta}(80,20)$ are both centred at 0.8, but the latter is much more concentrated.',
  steps:[
   {q:'After one success, which parameter increases?',opts:['a','b'],correct:0,note:'Success evidence increments $a$.'},
   {q:'Which has stronger concentration?',opts:['$\\operatorname{Beta}(8,2)$','$\\operatorname{Beta}(80,20)$'],correct:1,note:'The total concentration $a+b$ is much larger.'}
  ]}
};

Object.assign(remediationLibrary,{
 'combinatorics':{title:'Rebuild the counting structure.',body:'Separate ordered choices from unordered patterns. Factorials count shrinking sequences of choices; combinations divide out orderings that describe the same selection.',example:'Choosing 2 positions from 5 gives $5\\times 4$ ordered picks, but each pair is counted twice, so divide by $2!$ to get 10.',steps:[{q:'Does $C(N,m)$ by itself contain a probability parameter?',opts:['No — it is a count','Yes — it is already a probability'],correct:0,note:'The combinatorial coefficient counts arrangements only.'}]},
 'algebra-logs':{title:'Rebuild the exponent/log relationship.',body:'Exponents apply repeated scaling; logarithms ask which exponent produced a positive number and convert products into sums.',example:'Because $2^3=8$, $\\log_2 8=3$. Because $\\log(ab)=\\log a+\\log b$, product likelihoods become additive log-likelihoods.',steps:[{q:'If $A\\gt B\\gt 0$, which log is larger?',opts:['log A','log B'],correct:0,note:'Log is strictly increasing on positive inputs.'}]},
 'derivatives':{title:'Rebuild local slope before optimisation.',body:'A derivative measures local sensitivity. Positive slope means moving right increases the function; zero slope identifies a stationary candidate, not automatically a maximum.',example:'For $f(x)=x^2$, $f\'(x)=2x$; at $x=3$ the local slope is 6.',steps:[{q:'If $f\'(x)\\gt 0$, what happens for a small move right?',opts:['$f$ usually increases','$f$ must decrease'],correct:0,note:'Positive derivative means positive local slope.'}]},
 'integration':{title:'Rebuild accumulation from tiny contributions.',body:'An integral adds local contributions across an interval. The Fundamental Theorem evaluates that accumulation through an antiderivative; improper integrals are limits of finite ones.',example:'$\\int_0^2 t\\,dt=\\left[t^2/2\\right]_0^2=2$.',steps:[{q:'What does an improper upper bound $\\infty$ instruct you to do?',opts:['Take a limit of finite cutoffs','Substitute $\\infty$ as a number'],correct:0,note:'Improper integrals are limiting processes.'}]},
 'multivariable':{title:'Rebuild local change and area scaling in several dimensions.',body:'Partial derivatives vary one coordinate at a time; double integrals add tiny area patches; Jacobians measure how coordinate changes stretch those patches.',example:'The map $(x,y)\\to (2x,3y)$ stretches area by 6, so a conserved density compensates by 1/6.',steps:[{q:'What does the Jacobian determinant measure locally?',opts:['Area/volume scale','The mean of the density'],correct:0,note:'It is the local stretch factor.'}]},
 'optimization':{title:'Rebuild the feasible set before optimising.',body:'A constraint restricts which points are legal. Lagrange multipliers encode the geometry of an optimum on that restricted set.',example:'Maximise xy with $x+y=10$: substituting $y=10-x$ gives a maximum at $x=y=5$.',steps:[{q:'What must a constrained optimum satisfy first?',opts:['The constraint','The unconstrained answer'],correct:0,note:'Illegal points cannot be candidates.'}]},
 'linear-algebra':{title:'Rebuild matrices as arrow transformations.',body:'A matrix transforms vectors. Eigenvectors are directions preserved by the transformation; covariance eigenvalues are variances along those directions.',example:'$\\operatorname{diag}(3,1)(1,0)=(3,0)$, so the horizontal axis is an eigenvector with eigenvalue 3.',steps:[{q:'A covariance eigenvalue is 9. What is the corresponding SD scale?',opts:['3','9'],correct:0,note:'Eigenvalues are variances; take the square root for SD.'}]},
 'information-theory':{title:'Rebuild uncertainty from surprise.',body:'Surprise is $-\\log p$; entropy averages surprise; KL divergence measures extra expected log-loss from using the wrong model.',example:'A fair coin has higher entropy than a 99%-heads coin because its next outcome is less predictable.',steps:[{q:'When $P=Q$, what is $\\operatorname{KL}(P\\mid \\mid Q)$?',opts:['0','1'],correct:0,note:'A correct model incurs no excess expected log-loss.'}]}
});

function remediationFor(concept){
  return remediationLibrary[concept] || toyRemediationExtras[concept] || {
    title:'An earlier idea needs more practice.',
    body:'Review the rule immediately above. Then solve a smaller version before returning to the original question.',
    example:'Name the random quantity, state what is known, and identify exactly what the question is asking for.',
    steps:[{q:'Can you state what quantity is random in this problem?',opts:['Yes — I can identify it now','Not yet'],correct:0,note:'Naming the random quantity is the first repair step.'}]
  };
}
function escapeRepairHtml(value){
  return String(value==null?'':value).replace(/[&<>\"]/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','\"':'&quot;'}[ch]));
}
// Readable text of an element whose maths has been rendered: each KaTeX node becomes its $TeX$ source again,
// so the text can be shown elsewhere and rendered once more (textContent would repeat every formula three times).
function mathSourceText(el){
  if(!el)return '';
  if(!el.querySelector)return String(el.textContent||'').replace(/\s+/g,' ').trim();
  const c=el.cloneNode(true);
  const tex=k=>{const a=k.querySelector('annotation[encoding="application/x-tex"]');return a?String(a.textContent||'').trim():null;};
  c.querySelectorAll('.katex-display').forEach(k=>{const t=tex(k);k.replaceWith(t==null?k.textContent:'$$'+t+'$$');});
  c.querySelectorAll('.katex').forEach(k=>{const t=tex(k);k.replaceWith(t==null?k.textContent:'$'+t+'$');});
  c.querySelectorAll('.math-fallback[data-tex-source]').forEach(k=>{const d=k.dataset.displayMath==='true'?'$$':'$';k.replaceWith(d+k.dataset.texSource+d);});
  return String(c.textContent||'').replace(/\s+/g,' ').trim();
}
function toyQuestionEl(step){ return step?step.querySelector('.toy-question,.toy-q'):null; }
function toyQuestionHtml(step){ const el=toyQuestionEl(step); return el?el.innerHTML:''; }
function toyQuestionText(step){ const el=toyQuestionEl(step); return el?el.textContent.trim():''; }

function renderDynamicMath(node){
  if(!node)return;
  // Upgrade any fallback spans created while KaTeX was unavailable.
  if(typeof window.katex==='object' && typeof window.katex.render==='function'){
    node.querySelectorAll('.math-fallback[data-tex-source]').forEach(el=>{
      try{
        window.katex.render(el.dataset.texSource||'',el,{displayMode:el.dataset.displayMath==='true',throwOnError:false});
        el.classList.remove('math-fallback','math-fallback-display');
        delete el.dataset.texSource; delete el.dataset.displayMath;
      }catch(e){}
    });
  }
  if(typeof window.renderMathInElement==='function'){
    try{window.renderMathInElement(node,{delimiters:[{left:'$$',right:'$$',display:true},{left:'$',right:'$',display:false}],throwOnError:false});return;}catch(e){}
  }
  // Network-safe fallback: preserve the TeX source so it can be upgraded later.
  const walker=document.createTreeWalker(node,NodeFilter.SHOW_TEXT);const targets=[];let t;
  while((t=walker.nextNode()))if(t.nodeValue&&t.nodeValue.includes('$')&&!t.parentElement.closest('.math-fallback,.katex,script,style,code,pre'))targets.push(t);
  targets.forEach(textNode=>{
    const parts=textNode.nodeValue.split(/(\$\$(?:\\[\s\S]|[^$\\])+?\$\$|(?<!\\)\$(?:\\[\s\S]|[^$\\])+?\$)/g);if(parts.length<2)return;
    const frag=document.createDocumentFragment();parts.forEach(part=>{
      if(/^\$\$/.test(part)){
        const tex=part.slice(2,-2),d=document.createElement('span');
        d.className='math-fallback math-fallback-display';d.dataset.texSource=tex;d.dataset.displayMath='true';d.textContent=latexFallbackText(tex);frag.appendChild(d);
      }
      else if(/^\$/.test(part)){
        const tex=part.slice(1,-1),d=document.createElement('span');
        d.className='math-fallback';d.dataset.texSource=tex;d.dataset.displayMath='false';d.textContent=latexFallbackText(tex);frag.appendChild(d);
      }
      else frag.appendChild(document.createTextNode(part));
    });textNode.parentNode.replaceChild(frag,textNode);
  });
}

function toyFeedbackText(step){ const fb=step?step.querySelector('.toy-feedback'):null; return fb?(fb.dataset.explanation||fb.textContent||'').trim():''; }
function toyCorrectText(step){
  if(!step)return '';
  if(step.dataset.answer!=null)return step.dataset.answer;
  if(step.dataset.correct!=null){
    const opts=Array.from(step.querySelectorAll('.toy-option'));
    const o=opts.find(o=>Number(o.dataset.index)===Number(step.dataset.correct));
    return o?o.textContent.trim():'';
  }
  return '';
}
function repairStepFromToy(step){
  if(!step)return null;
  const q=toyQuestionHtml(step)||toyQuestionText(step);
  const note=toyFeedbackText(step);
  if(step.dataset.answer!=null){
    return {type:'numeric',q,answer:Number(step.dataset.answer),tolerance:Number(step.dataset.tolerance||0.001),note};
  }
  const buttons=Array.from(step.querySelectorAll('.toy-option'));
  if(!buttons.length||step.dataset.correct==null)return null;

  // Preserve the question's semantic answer IDs. Display order is irrelevant.
  // This prevents a correct option from becoming "wrong" after one layer shuffles
  // the source choices and a second layer shuffles the remediation choices.
  const canonical=buttons.slice().sort((a,b)=>Number(a.dataset.index)-Number(b.dataset.index));
  const ids=canonical.map(o=>Number(o.dataset.index));
  const correctId=Number(step.dataset.correct);
  if(ids.filter(id=>id===correctId).length!==1)return null;

  // balancedOptionEntries() assigns each array element its array index. By rebuilding
  // the array in semantic-ID order, that index again equals the original answer ID.
  const opts=canonical.map(o=>o.innerHTML);
  return {type:'mc',q,opts,correct:correctId,note};
}
function auditQuestionConfiguration(){
  const errors=[];
  document.querySelectorAll('.toy-step[data-correct]').forEach(step=>{
    const expected=Number(step.dataset.correct);
    const ids=Array.from(step.querySelectorAll('.toy-option')).map(o=>Number(o.dataset.index));
    if(ids.filter(id=>id===expected).length!==1)errors.push(['toy',step.dataset.toyId,expected,ids]);
  });
  document.querySelectorAll('.mission-card[data-correct]').forEach(card=>{
    const expected=Number(card.dataset.correct);
    const ids=Array.from(card.querySelectorAll('.mission-option')).map(o=>Number(o.dataset.index));
    if(ids.filter(id=>id===expected).length!==1)errors.push(['mission',card.dataset.missionId,expected,ids]);
  });
  document.querySelectorAll('.section-problem[data-correct]').forEach(card=>{
    const expected=Number(card.dataset.correct);
    const ids=Array.from(card.querySelectorAll('.sp-option')).map(o=>Number(o.dataset.index));
    if(ids.filter(id=>id===expected).length!==1)errors.push(['section',card.dataset.problemId,expected,ids]);
  });
  document.querySelectorAll('.intuition-check').forEach(card=>{
    const n=Array.from(card.querySelectorAll('.check-option')).filter(o=>o.dataset.correct==='true').length;
    if(n!==1)errors.push(['intuition',card.dataset.checkId,'true-count',n]);
  });
  if(errors.length)console.error('Question configuration audit failed',errors);
  return errors;
}

function localRepairCandidates(ladder,currentStep){
  const all=Array.from(ladder.querySelectorAll('.toy-step'));
  const i=all.indexOf(currentStep);
  return all.filter(s=>s!==currentStep).sort((a,b)=>{
    const ia=all.indexOf(a), ib=all.indexOf(b);
    const score=(s,idx)=>{
      let v=0;
      if(idx<i)v-=30;                 // earlier rungs are prerequisites
      v+=Math.abs(idx-i)*3;           // nearby rungs stay close to the misconception
      if(s.dataset.math==='true')v+=8;// conceptual checks before heavier arithmetic
      if(s.dataset.answer!=null)v+=4;
      return v;
    };
    return score(a,ia)-score(b,ib);
  });
}
function toyRepairDiagnosis(question,wrong,correct,explanation){
  const q=(question||'').toLowerCase(), w=(wrong||'').toLowerCase();


  /* ---- New deep-dive repair diagnoses (Beta/Multinomial/Dirichlet/Gaussian extensions) ---- */

  /* ---- Extension-rung repair diagnoses (8-rung depth for the hardest topics) ---- */

  /* ---- Chart-reading ladder (Binomial comparison charts) ---- */
  if(q.includes("which curve is centred furthest to the")){
    if(w.includes('0.15'))return 'That curve’s mean is $40\\times 0.15=6$, one of the SMALLEST means among the three — its centre lies furthest to the LEFT, not the right.';
    if(w.includes('0.40'))return 'That curve’s mean, $40\\times 0.40=16$, sits between the other two — it is not the rightmost centre.';
  }
  if(q.includes('look visibly wider')&&q.includes('0.40')){
    if(w.includes('always means less spread'))return 'That is backwards here: variance grows as $\\mu$ moves toward 0.5, so $\\mu=0.40$ (closer to 0.5 than 0.15 is) actually has MORE spread, not less.';
    if(w.includes('plotting artefact'))return 'The extra width is real, not an artefact — it comes directly from the variance formula $N\\mu (1-\\mu)$, which genuinely differs between $\\mu=0.15$ and $\\mu=0.40$.';
  }
  if(q.includes('which curve has the')&&q.includes('tallest')&&q.includes('peak')){
    if(w.includes('n=80'))return 'Larger $N$ spreads the same total probability over MORE possible outcomes, which pushes the peak DOWN, not up — $N=80$ has the shortest, widest peak of the three, not the tallest.';
    if(w.includes('same height'))return 'The three peaks are visibly different heights in the chart — larger $N$ flattens the peak because the same total area (1) is spread over a wider range of outcomes.';
  }
  if(q.includes('increasing')&&q.includes('with')&&q.includes('fixed')&&q.includes('simultaneously')){
    if(w.includes('both height and width increase'))return 'Height and width move in OPPOSITE directions as $N$ grows: the curve gets wider AND shorter at the same time, because the total area under it must stay fixed at 1.';
    if(w.includes('only the peak'))return 'Both the height and the width change as $N$ grows — not just the horizontal location. Compare the $N=15$ and $N=80$ curves in the second chart directly.';
  }

  if(q.includes('directly antidifferentiating')){
    if(w.includes('always works'))return 'Direct integration does not in fact give a quick answer here \u2014 for general non-integer a,b there is no elementary antiderivative, which is precisely why the indirect Gamma-function route (writing it as a double integral) is needed instead.';
    if(w.includes('always evaluate to exactly zero'))return 'The Beta integral is a positive number for any valid $a,b\\gt 0$ (it is an area under a positive curve) — it is never exactly zero.';
  }
  if(q.includes('nearby point')&&q.includes('tangency point')){
    if(w.includes('exactly matching'))return '$f=10$ at (1,9) is not the maximum — plugging in gives $f=1\\times 9=9$, not 10. Recompute $f(1,9)$ directly and compare it with $f(5,5)=25$.';
    if(w.includes('violated'))return '$x+y=1+9=10$ still satisfies the constraint exactly — the issue is not feasibility, it is that this point gives a smaller value of $f$ than the tangency point does.';
  }
  if(q.includes('be needed to prove')&&q.includes('laplace distribution')){
    if(w.includes('every normalisation proof needs polar coordinates'))return 'Polar coordinates are a tool for this SPECIFIC integral (built from $x^2+y^2$) — not a universal requirement. Many normalisation proofs (like this one for $e^{-|x|}$) use ordinary, direct integration instead.';
    if(w.includes('negative for negative'))return '$e^{-|x|}$ is never negative — it is an exponential, always positive, for every real $x$ including negative ones.';
  }
  if(q.includes('absolute value of the determinant')){
    if(w.includes('always positive anyway'))return 'Determinants are not always positive — the $Y=-2X+1$ example above has $dx/dy=-1/2$, a negative number. That is exactly why taking the absolute value matters in practice, not just in principle.';
    if(w.includes('only occur in one dimension'))return 'Negative determinants occur in any number of dimensions \u2014 in 2D, for instance, a matrix that swaps or reflects axes has a negative determinant, and the same absolute-value rule applies there too.';
  }
  if(q.includes('multiple of the identity')&&q.includes('what shape are the density contours')){
    if(w.includes('fixed 2:1 ratio'))return 'A fixed 2:1 ratio would require two DIFFERENT eigenvalues — but $\\sigma^2I$ has every eigenvalue equal to $\\sigma^2$, so there is no direction that is stretched relative to any other.';
    if(w.includes('single point'))return 'The contours are not degenerate to a point for any $\\sigma^2\\gt 0$ — there is still spread in every direction, just the SAME amount of spread in every direction, which is what makes the contour a circle rather than an ellipse.';
  }
  if(q.includes('adding the least unjustified structure')){
    if(w.includes('treats every value as equally likely'))return 'A Uniform distribution cannot have both a specified finite mean AND a specified finite variance while remaining unbounded, and a bounded Uniform is only ONE of many distributions matching a given mean/variance \u2014 it is not the max-entropy choice; the Gaussian provably is.';
    if(w.includes('any guess is equally justified'))return 'The whole point of the max-entropy derivation is that this is false \u2014 among all distributions consistent with a given mean and variance, one specific distribution (the Gaussian) provably has more entropy than all the others, making it the least arbitrary choice.';
  }

  if(q.includes('needs a choice of'))return 'Integration by parts works best when differentiating $u$ lowers the power of $t$. Differentiating $t^z$ gives $z\\,t^{z-1}$ — exactly the lower power you want. Differentiating $e^{-t}$ just gives back $e^{-t}$ (no power reduction at all), so that choice would not simplify anything.';
  if(q.includes('boundary term')&&q.includes('vanish')){
    if(w.includes('always negative'))return '$t^z$ is not always negative — for $t\\gt0$ and $z\\gt0$, $t^z$ is positive. The real reason the boundary term vanishes is the race between exponential decay and polynomial growth, not a sign issue.';
    if(w.includes('cancels'))return 'Integration by parts does not automatically cancel boundary terms \u2014 you have to evaluate the limit at each end and confirm it is zero. Here that relies on $e^{-t}$ decaying faster than $t^z$ grows.';
  }
  if(q.includes('the integration by parts step')&&q.includes('integrates to'))return 'Integrating $dv=e^{-t}\\,dt$ with respect to $t$ gives $v=-e^{-t}$ \u2014 remember the extra minus sign (the derivative of $-e^{-t}$ is $+e^{-t}$, matching $dv$). Dropping or misplacing that sign is the most common slip here.';
  if(q.includes('why does it matter that')&&q.includes('holds for every positive real')){
    if(w.includes('symmetric'))return 'Extending the Gamma recurrence to real $z$ says nothing about symmetry — a $\\operatorname{Beta}(a,b)$ distribution is only symmetric when $a=b$, which the recurrence does not require.';
    if(w.includes('whole number'))return 'It is the opposite: real-valued $z$ (and hence real-valued a,b) is exactly what the recurrence makes possible — $\\mu$ itself was already continuous, ranging over [0,1], with or without this extension.';
  }
  if(q.includes('the proof starts by writing the product')){
    if(w.includes('single integral'))return 'A single integral over $x$ alone has nowhere to put the second Gamma factor, $\\Gamma (b)$ — the trick relies on having TWO independent integration variables ($x$ and $y$) so their combination can later be reshaped into the Beta kernel.';
    if(w.includes('sum over integer'))return '$a$ and $b$ are not restricted to integers in this proof — the argument has to work for any positive real shape parameters, which is exactly why it is built from integrals rather than a finite sum.';
  }
  if(q.includes('the two substitutions that turn this double integral')){
    if(w.includes('directly'))return 'Setting $x=y$ collapses two independent variables into one and loses the structure the proof needs — the real first move keeps $x$ and $y$ distinct and instead re-expresses their SUM as a new variable $t$.';
    if(w.includes('no second substitution'))return 'One substitution alone gets you to an integral over $t$, but the inner piece is still stuck as an x-integral over a t-dependent range. The second substitution $(x=t\\mu)$ is what rescales that inner integral onto the fixed interval [0,1] where the Beta kernel lives.';
  }
  if(q.includes('inside the inner integral')&&q.includes('accomplishes what')){
    if(w.includes('removes the exponential'))return 'The exponential term $e^{-t}$ was already isolated outside this inner integral by the earlier $t=x+y$ substitution \u2014 this substitution\u2019s job is purely to rescale $x$ onto $\\mu\\in[0,1]$, not to touch the exponential.';
    if(w.includes('swaps the roles'))return '$a$ and $b$ keep their original roles throughout — $x=t\\mu$ only changes which variable you are integrating over (from $x$ to $\\mu$), it does not relabel the exponents.';
  }
  if(q.includes('why does proving')&&q.includes('also prove the beta density integrates to 1')){
    if(w.includes('always equals 1'))return '$\\Gamma (a+b)$ is not fixed at 1 — it changes with $a$ and $b$ (e.g. $\\Gamma (5)=24$). What stays fixed is the RELATIONSHIP: the normalising constant is defined as exactly the reciprocal of $B(a,b)$, for any a,b — that relationship is what the proof establishes.';
    if(w.includes('must be equal'))return 'The identity $B(a,b)=\\Gamma (a)\\Gamma (b)/\\Gamma (a+b)$ holds for ANY positive $a$ and $b$, not only when they are equal — try $a=2,b=5$ and you still get a valid, matching Beta density.';
  }
  if(q.includes('the lagrange condition')){
    if(w.includes('perpendicular'))return 'It is the opposite of perpendicular: $\\nabla f=\\lambda \\nabla g$ means the two gradient vectors point along the SAME line (parallel) — exactly the tangency condition between the objective’s level curve and the constraint curve.';
    if(w.includes('zero vector'))return 'The gradients do not need to vanish — at an interesting constrained maximum they are usually both nonzero. The condition is about their DIRECTION matching (via the scalar $\\lambda$), not their magnitude being zero.';
  }
  if(q.includes("can't you just set")){
    if(w.includes('always negative'))return 'Observed counts $m_k$ are never negative \u2014 they are counts. The real obstacle is that $m_k/\\mu_k$, for a positive count and a probability strictly between 0 and 1, is always positive and can never equal zero.';
    if(w.includes('must be an integer'))return '$\\mu_k$ is a probability, not a count \u2014 it ranges continuously over [0,1]. The real obstacle is the constraint $\\sum_k\\mu_k=1$ linking all the $\\mu_k$ together, which an unconstrained derivative ignores entirely.';
  }
  if(q.includes('why does the same lagrange-multiplier machinery reappear')){
    if(w.includes('same formula'))return 'Entropy $H[p]=-\\int p\\log p$ and log-likelihood $\\sum_k m_k\\log\\mu_k$ are different objects being maximised for different reasons \u2014 what is shared is only the SOLUTION METHOD (Lagrange multipliers under constraints), not the formula.';
    if(w.includes('only ever apply to discrete'))return 'Lagrange multipliers apply just as well to continuous problems — the entropy derivation later in the Gaussian chapter maximises over an entire continuous function $p(x)$, using exactly the same multiplier idea.';
  }

  if(q.includes('been observed 0 times so far would be')){
    if(w.includes('exactly 1'))return 'The plain MLE is $m_k/N$ \u2014 with $m_k=0$ that is $0/N=0$, not 1. A probability of 1 would mean that category is CERTAIN, the opposite problem from never having been observed.';
    if(w.includes('undefined'))return '$0/N$ is perfectly well-defined arithmetic — it equals exactly 0. The real problem is not that it is undefined, it is that a hard zero is dangerous once it gets multiplied into later calculations.';
  }
  if(q.includes('concentration parameters')&&q.includes('play the role of')){
    if(w.includes('total sample size'))return '$N$ is the observed sample size; $\\alpha_k$ is prior concentration mass that enters the update additively like a category count, but it is not a claim about literal earlier observations.';
    if(w.includes('number of categories'))return '$K$ tells you how many categories exist; $\\alpha_k$ instead controls prior concentration for category $k$ and combines additively with observed counts during updating.';
  }
  if(q.includes('a spam filter estimates'))return 'Smoothing has nothing to do with speed or storage order \u2014 it exists because Naive Bayes MULTIPLIES per-word probabilities together, so one word with probability exactly 0 (never seen in training) would force the entire message\u2019s predicted probability to exactly 0, regardless of every other word.';
  if(q.includes('latent dirichlet allocation'))return 'LDA\u2019s Dirichlet priors sit over MIXTURES (a document\u2019s blend of topics, and a topic\u2019s blend of words) \u2014 quantities that are themselves probability vectors \u2014 not over simple counts like document totals or lengths.';
  if(q.includes("why can't you find")&&q.includes('antiderivative')){
    if(w.includes('allowed to be negative'))return 'Negative $x$ is not the obstacle — plenty of functions with negative domains have perfectly good elementary antiderivatives. The real issue is specific to the particular shape of $e^{-x^2/2}$.';
    if(w.includes('always exactly zero'))return 'The integral is a specific positive number $(\\sqrt{2\\pi}\\approx 2.5)$, not zero — $e^{-x^2/2}$ is always positive, so the area under it must be positive too.';
  }
  if(q.includes('the key trick is to compute')){
    if(w.includes('simpler single integral'))return 'Squaring I does not just relabel the SAME 1-D integral — it creates a genuine 2-D integral (a product of two separate integrals, one in $x$ and one in $y$), and that extra dimension is exactly what makes polar coordinates available.';
    if(w.includes('riemann sum'))return 'This is an exact analytic identity, not a numerical approximation, and it does not evaluate to 1 — it evaluates to $2\\pi$, which is where $\\sqrt{2\\pi}$ comes from at the very end.';
  }
  if(q.includes('in polar coordinates')&&q.includes('area element')){
    return 'The correct area element is $r\\cdot dr\\cdot d\\theta$ — the extra factor of $r$ is the Jacobian of the polar-coordinate transform ($x=r \\cos \\theta$, $y=r \\sin \\theta$), and it is exactly what turns the ordinary integral into one you can solve directly.';
  }
  if(q.includes('is established for the standard case')){
    if(w.includes('multiply'))return '$\\mu$ does not enter through multiplication — it enters through a SHIFT $(x-\\mu)$ inside the exponent. The substitution that connects the general case back to the standard one is $u=(x-\\mu)/\\sigma$, not multiplication by $\\mu$.';
    if(w.includes('unrelated proof'))return 'No new proof is needed — a single substitution, $u=(x-\\mu)/\\sigma$, converts the general integral exactly into a scaled copy of the standard one you already proved equals $\\sqrt{2\\pi}$.';
  }

  if(q.includes('on its support')&&q.includes('uniform on'))return 'Stretching the support of a uniform distribution by a factor of $k$ spreads the same total probability (area 1) over a range $k$ times as wide, so the height must shrink by exactly $1/k$. Check what factor the transform actually stretches the interval by.';
  if(q.includes('the factor')&&q.includes('corrects for')){
    if(w.includes('the mean of'))return 'This factor has nothing to do with where the distribution is centred \u2014 it is a purely local correction for how the transform reshapes width at each point, independent of the mean.';
    if(w.includes('discrete or continuous'))return 'The whole change-of-variables machinery here assumes $Y$ is continuous (like $X$) — the $|dx/dy|$ factor is about how much a continuous transform stretches or compresses the axis, not about discreteness.';
  }
  if(q.includes('the single-variable factor')&&q.includes('generalises to')){
    if(w.includes('sum of all the partial derivatives'))return 'The partial derivatives are combined into a DETERMINANT, not a simple sum \u2014 the determinant is specifically what measures how a small volume element scales, which a plain sum does not capture.';
    if(w.includes('trace of the covariance'))return 'The covariance matrix does not appear directly in the general change-of-variables rule at all — that rule is about the transform’s own Jacobian, a completely separate matrix from $\\Sigma$.';
  }
  if(q.includes('appear on both sides')){
    if(w.includes('diagonal matrix'))return '$\\Sigma$ does not need to be diagonal for this rule to hold — $\\operatorname{Cov}(Y)=A\\sum A^{\\top}$ is true for any valid covariance matrix $\\Sigma$, diagonal or not.';
    if(w.includes('only ever affects the mean'))return '$A$ affects BOTH the mean (via $\\mathbb E[Y]=A\\mu+b$) and the spread (via $\\operatorname{Cov}(Y)=A\\sum A^{\\top}$) — an affine transform reshapes the whole distribution, not just its centre.';
  }
  if(q.includes('an eigenvector')&&q.includes('satisfies')){
    if(w.includes('rotates'))return 'An eigenvector is specifically the direction that AVOIDS rotation entirely — $\\sum u=\\lambda u$ means the output still points along $u$, only rescaled by $\\lambda$. A 90° rotation would produce a different direction, contradicting the eigenvector equation.';
    if(w.includes('zero vector'))return '$\\lambda$ can be zero in special cases, but the eigenVECTOR $u$ itself is never the zero vector by definition — a zero vector cannot indicate a meaningful direction.';
  }
  if(q.includes('why are its eigenvectors a natural choice')){
    if(w.includes('standard axes'))return 'Eigenvectors coincide with the standard axes only when $\\Sigma$ is already diagonal — in general (like the tilted $\\sum=[[5,3],[3,5]]$ example above) they point in a rotated direction determined by $\\Sigma$ itself.';
    if(w.includes('1000 units'))return 'Eigenvectors are usually normalised to length 1; their significance is their DIRECTION, and the eigenVALUE (not the eigenvector\u2019s length) carries the scale information.';
  }
  if(q.includes('what role does each')){
    if(w.includes('mean of the data'))return 'The mean has already been subtracted out at this point (the quadratic form is built from $x-\\mu$) — $\\lambda_i$ describes SPREAD along that eigenvector direction, not location.';
    if(w.includes('must always be exactly 1'))return 'Eigenvalues of a covariance matrix can be any positive number (they are variances along each principal direction) \u2014 forcing them to 1 would mean every direction has the same spread, true only for very special (spherical) covariance matrices.';
  }
  if(q.includes('turn a correlated gaussian into a standard one')){
    if(w.includes('deletes the mean'))return 'Whitening SUBTRACTS the mean (recentring at the origin) as part of the transform — it does not delete anything undefined; the mean is accounted for explicitly in $(x-\\mu)$ before rotation and rescaling happen.';
    if(w.includes('identity matrix'))return '$\\Lambda^{-1/2}$ equals the identity only when every eigenvalue is already 1 \u2014 in general it is a diagonal matrix of $1/\\sqrt{\\lambda_i}$ terms, which is precisely what rescales each axis to unit variance.';
  }

  if(q.includes('entropy')&&q.includes('highest when')){
    if(w.includes('single value'))return 'That is the opposite case \u2014 a distribution concentrated on a single value is fully predictable and has entropy exactly 0, the LOWEST possible, not the highest.';
    if(w.includes('cross-entropy'))return 'Cross-entropy compares a model\u2019s predictions to the truth (two distributions); plain entropy describes one distribution\u2019s own spread. They are only guaranteed equal in the special case where the model matches the truth exactly.';
  }
  if(q.includes('the three constraints used when deriving')){
    if(w.includes('skewness'))return 'Mode and skewness are never mentioned in the derivation \u2014 only three quantities are constrained: total probability (normalisation), the mean, and the variance.';
    if(w.includes('boundedness'))return 'The derivation never assumes the distribution is bounded or symmetric in advance \u2014 symmetry EMERGES as a consequence of the math (the mean-constraint\u2019s multiplier turns out to be zero), it is not assumed as an input.';
  }
  if(q.includes('what kind of curve')){
    if(w.includes('straight line'))return 'A straight-line exponent, $\\exp (\\text{linear in }x)$, would grow or decay forever without ever producing a normalisable “bump” shape — you need the negative quadratic term specifically to make the tails shrink fast enough to integrate to a finite value.';
    if(w.includes('periodic'))return 'Nothing in the constrained-optimisation algebra introduces sines or periodicity \u2014 the exponent that falls out is built purely from the linear and quadratic constraint terms, giving a quadratic, not a periodic function.';
  }
  if(q.includes('which has the lowest entropy')){
    if(w.includes('theoretical maximum'))return 'Being the theoretical maximum-entropy distribution means the Gaussian has the HIGHEST entropy of the three, not the lowest \u2014 the ranking is backwards here.';
    if(w.includes('must all be exactly equal'))return 'Sharing the same mean and variance does NOT force equal entropy \u2014 entropy also depends on the overall SHAPE of the distribution, which differs a lot between a two-point spike, a Uniform, and a Gaussian.';
  }
  if(q.includes('how does this derivation connect back to the lagrange-multiplier work')){
    if(w.includes('completely different'))return 'It is actually the identical technique — one Lagrange multiplier per constraint, using the same tangency logic — just applied to a function $p(x)$ instead of a finite list of numbers $\\mu_k$.';
    if(w.includes('only ever apply to discrete'))return 'This section is the counterexample: it applies Lagrange multipliers to an entirely continuous problem (maximising entropy over all possible continuous densities $p(x)$).';
  }
  if(q.includes('empirical probability')||q.includes('empirical frequency')){
    if(w.includes('symmetry'))return 'A symmetry argument is theoretical: it starts from a model assumption. An empirical estimate starts from observations collected in data.';
    if(w.includes('prior'))return 'A prior belief is specified before the new data are used. An empirical estimate is calculated from observed outcomes.';
  }
  if(q.includes('prove p(heads)=0.7')||q.includes('prove')&&q.includes('7 times')){
    return 'Seven heads in ten flips gives an observed sample proportion of 0.7. A sample proportion can estimate the underlying probability, but a small sample does not prove the parameter is exactly 0.7.';
  }
  if(q.includes('independent')&&w.includes('add'))return 'For independent events, the probability that both occur is built by multiplication, not by adding their separate probabilities.';
  if(q.includes('complement')||q.includes('not a'))return 'A complement means “everything in the sample space that is not in the event.” Its probability uses the remaining part of the total 1.';
  if(q.includes('variance')&&w.includes('standard'))return 'Variance and standard deviation describe the same spread on different scales. Variance is squared; standard deviation is its square root.';
  if(q.includes('standard deviation')&&w.includes('variance'))return 'Standard deviation is not the same numerical quantity as variance. It converts variance back to the original measurement units by taking a square root.';
  if(q.includes('dirichlet')&&w.includes('single category'))return 'A Dirichlet draw is not one category. It is an entire vector of category probabilities that must add to 1.';
  if(q.includes('one-hot')||q.includes('1-of'))return 'A 1-of-K vector represents one observed class. Exactly one position is 1 and the remaining positions are 0.';
  if(q.includes('cdf'))return 'A CDF answers a cutoff question: how much probability has accumulated at or below $x$. It is not the same object as the PMF or PDF height.';
  if(q.includes('pdf')||q.includes('density'))return 'A density height is not itself a probability for a continuous variable. Probability comes from area across an interval.';
  if(q.includes('marginal'))return 'Marginalisation removes a variable by adding or integrating over all of its possible values while keeping the variable you care about.';
  if(q.includes('conjugate'))return 'Conjugacy concerns the family of the posterior. The parameter values change after data; the distribution family stays in the matching conjugate family.';
  if(explanation)return explanation;
  if(wrong)return 'You selected “'+wrong+'”. That choice does not match the distinction being tested in this exact concept. The repair below isolates that distinction before you retry.';
  return 'This miss is local to the idea immediately above. The repair below stays on that exact idea rather than sending you to unrelated probability rules.';
}
function buildToyRemediationContext(ladder,currentStep,wrongControl){
  const mappedId=currentStep&&currentStep.dataset?currentStep.dataset.repairLadder:null;
  const mapped=mappedId?document.querySelector('[data-toy-ladder="'+mappedId+'"]'):null;
  const repairLadder=mapped||ladder;
  const titleEl=repairLadder.querySelector('.toy-head h4,.toy-head h3');
  const title=titleEl?titleEl.textContent.trim():'this toy concept';
  const question=toyQuestionText(currentStep);
  const correct=toyCorrectText(currentStep);
  const explanation=toyFeedbackText(currentStep);
  let wrong='',wrongShown='';
  if(wrongControl){
    if(wrongControl.classList&&wrongControl.classList.contains('toy-option')){wrong=wrongControl.textContent.trim();wrongShown=mathSourceText(wrongControl);}
    else if(wrongControl.value!=null)wrong=wrongShown=String(wrongControl.value).trim();
  }
  const correctOpt=currentStep&&currentStep.dataset.correct!=null?Array.from(currentStep.querySelectorAll('.toy-option')).find(o=>Number(o.dataset.index)===Number(currentStep.dataset.correct)):null;
  const correctShown=correctOpt?mathSourceText(correctOpt):correct;
  const candidates=mapped?Array.from(repairLadder.querySelectorAll('.toy-step')).sort((a,b)=>{const am=a.dataset.math==='true'?1:0,bm=b.dataset.math==='true'?1:0;return am-bm;}):localRepairCandidates(repairLadder,currentStep);
  const steps=[];
  // Start with a neighbouring prerequisite/transfer from the same exact ladder.
  candidates.slice(0,3).forEach(s=>{ const rs=repairStepFromToy(s); if(rs)steps.push(rs); });
  if(!steps.length){
    steps.push({type:'mc',q:'Which statement best describes what this concept is asking you to distinguish?',opts:[correctShown||'The rule stated immediately above',wrongShown||'The alternative interpretation'],correct:0,note:explanation||'Return to the definition immediately above and state it in your own words.'});
  }
  return {
    toySpecific:true,
    ladder:repairLadder,
    currentStep,
    title:'Repair this exact concept: '+title,
    body:'This repair is tied to the problem you missed. It will not send you through a generic “probability foundations” script.',
    wrong:wrongShown,
    diagnosis:toyRepairDiagnosis(question,wrong,correct,explanation),
    example:explanation||('The key distinction here is the one named in “'+title+'”.'),
    steps:steps.slice(0,3)
  };
}
function renderConceptMeter(concept){ const s=conceptScore(concept); return '<div class="concept-meter"><span>'+TOPIC_LABELS[concept]+' mastery</span><div class="cm-track"><div class="cm-fill" style="width:'+(s==null?50:s)+'%"></div></div><b>'+(s==null?50:s)+'%</b></div>'; }
function renderToyRepairMeter(total){
  return '<div class="rem-local-meter"><span>Targeted repair</span><div class="rem-local-track"><div class="rem-local-fill" style="width:0%"></div></div><b class="rem-repair-count">0/'+total+'</b></div>';
}
function buildRemediationPanel(concept,onComplete,context={}){
  if(context && context.kind==='toy' && window.__buildRepairV35) return window.__buildRepairV35(concept,onComplete,context);
  const r=context.kind==='toy'&&context.ladder&&context.step
    ? buildToyRemediationContext(context.ladder,context.step,context.wrongControl)
    : remediationFor(concept);
  const panel=document.createElement('div'); panel.className='remediation-panel shown';
  const local=context.kind==='toy'&&r.toySpecific;
  const contextLabel=local?'<div class="rem-context">Targeted repair · exact concept</div>':'';
  const wrongBox=local&&r.wrong?'<div class="rem-choice"><b>Your answer:</b> '+escapeRepairHtml(r.wrong)+'<br><span>'+r.diagnosis+'</span></div>':'';
  const meter=local?renderToyRepairMeter(r.steps.length):renderConceptMeter(concept);
  panel.innerHTML=contextLabel+'<div class="rem-title">'+r.title+'</div><div class="rem-body">'+r.body+'</div>'+wrongBox+'<div class="rem-example"><b>'+(local?'Core idea for this concept.':'Concrete example.')+'</b> '+r.example+'</div>'+meter+'<div class="rem-steps"></div>';
  const holder=panel.querySelector('.rem-steps'); let idx=0;
  const gainCorrect=local?0:1, lossWrong=local?-1:-2, completionGain=local?0:2;
  const showStep=()=>{
    if(idx>=r.steps.length){
      const done=document.createElement('div'); done.className='rem-note'; done.innerHTML='<b style="color:var(--course-green)">Repair completed.</b> Return to the original problem now. The recovery score is intentionally smaller than first-try credit.';
      holder.appendChild(done); if(completionGain)adjustMastery(concept,completionGain,'remediation complete'); if(onComplete)onComplete(); return;
    }
    const step=r.steps[idx], wrap=document.createElement('div'); wrap.className='rem-step';
    const q='<div class="rem-q">Repair '+(idx+1)+'/'+r.steps.length+': '+step.q+'</div>';
    if(step.type==='numeric'){
      wrap.innerHTML=q+'<div class="toy-input-row"><input class="toy-input rem-num" inputmode="decimal" placeholder="type your answer" aria-label="Repair answer"><button class="btn btn-gold rem-check" type="button">Check</button></div><div class="rem-note"></div>';
      const input=wrap.querySelector('.rem-num'), check=wrap.querySelector('.rem-check'), note=wrap.querySelector('.rem-note');
      const submit=()=>{
        const parsed=parseLearnerNumber(input.value); if(!parsed){input.focus();return;}
        if(numericAnswerMatches(input.value,step.answer,step.tolerance||0.001)){
          input.disabled=true;check.disabled=true;note.innerHTML='<b style="color:var(--course-green)">Yes.</b> '+step.note;renderDynamicMath(note);if(gainCorrect)adjustMastery(concept,gainCorrect,'guided step');idx++; if(local){const f=panel.querySelector('.rem-local-fill'),c=panel.querySelector('.rem-repair-count');if(f)f.style.width=Math.round(idx/r.steps.length*100)+'%';if(c)c.textContent=idx+'/'+r.steps.length;} setTimeout(showStep,180);
        } else {
          note.innerHTML='<b style="color:var(--course-red)">Not yet.</b> Work the smaller calculation again. '+step.note;renderDynamicMath(note);if(lossWrong)adjustMastery(concept,lossWrong,'remediation miss');
        }
      };
      check.addEventListener('click',submit);input.addEventListener('keydown',e=>{if(e.key==='Enter')submit();});
    }else{
      const remEntries=balancedOptionEntries(step.opts,'repair|'+concept+'|'+idx+'|'+(step.q||'')); wrap.innerHTML=q+'<div class="rem-opts">'+remEntries.map(e=>'<button class="rem-opt" data-i="'+e.index+'">'+e.value+'</button>').join('')+'</div><div class="rem-note"></div>';
      wrap.querySelectorAll('.rem-opt').forEach(btn=>btn.addEventListener('click',()=>{
        const chosen=Number(btn.dataset.i), note=wrap.querySelector('.rem-note');
        if(chosen===step.correct){btn.classList.add('good');wrap.querySelectorAll('.rem-opt').forEach(b=>b.disabled=true);note.innerHTML='<b style="color:var(--course-green)">Yes.</b> '+step.note;renderDynamicMath(note);if(gainCorrect)adjustMastery(concept,gainCorrect,'guided step');idx++; if(local){const f=panel.querySelector('.rem-local-fill'),c=panel.querySelector('.rem-repair-count');if(f)f.style.width=Math.round(idx/r.steps.length*100)+'%';if(c)c.textContent=idx+'/'+r.steps.length;} setTimeout(showStep,180);}
        else{btn.classList.add('bad');btn.disabled=true;note.innerHTML='<b style="color:var(--course-red)">Not yet.</b> '+step.note;renderDynamicMath(note);if(lossWrong)adjustMastery(concept,lossWrong,'remediation miss');}
      }));
    }
    holder.appendChild(wrap);
    renderDynamicMath(wrap);
  };
  renderDynamicMath(panel); showStep(); return panel;
}

function wireMissions(){
  ensureMasteryState();
  const moduleConcept={'mod-bernoulli':'bernoulli','mod-binomial':'binomial','mod-beta':'beta','mod-multinomial':'multinomial','mod-dirichlet':'dirichlet','mod-gaussian':'gaussian'};
  document.querySelectorAll('.mission-card').forEach((card,index)=>{
    const id=card.dataset.missionId||('mission-'+index), correctIndex=Number(card.dataset.correct), xp=Number(card.dataset.xp||20);
    const sec=card.closest('section'), concept=moduleConcept[sec?sec.id:'']||'probability';
    const opts=card.querySelectorAll('.mission-option'), fb=card.querySelector('.mission-feedback'); let attempts=gameState.missionAttempts[id]||0,blocked=false,panel=null;
    if(fb&&!fb.dataset.fullFeedback)fb.dataset.fullFeedback=fb.innerHTML;
    const restore=()=>{blocked=false;opts.forEach(o=>{if(!o.classList.contains('wrong'))o.disabled=false;});if(fb){fb.innerHTML='<b>Repair completed.</b> Return to the discovery mission and apply the repaired idea.';fb.classList.add('shown');}};
    opts.forEach(btn=>btn.addEventListener('click',()=>{
      if(gameState.completedMissions[id]||blocked)return;attempts++;gameState.missionAttempts[id]=attempts;saveProgress();const chosen=Number(btn.dataset.index);
      if(chosen!==correctIndex){btn.classList.add('wrong');opts.forEach(o=>o.disabled=true);blocked=true;adjustMastery(concept,-10,'mission miss');loseXP(5,'discovery mission gap');if(fb){fb.innerHTML='<b>One prerequisite still needs work.</b> The guide will review that prerequisite before you try the original question again.';fb.classList.add('shown');}if(panel)panel.remove();panel=buildRemediationPanel(concept,restore);card.appendChild(panel);return;}
      btn.classList.add('correct');opts.forEach(o=>o.disabled=true);if(fb){fb.innerHTML=fb.dataset.fullFeedback||fb.innerHTML;fb.classList.add('shown');}gameState.completedMissions[id]=true;awardXP('mission:'+id,xp,attempts===1,concept);
    }));
    if(gameState.completedMissions[id]){opts.forEach(o=>{o.disabled=true;if(Number(o.dataset.index)===correctIndex)o.classList.add('correct');});if(fb){fb.innerHTML=fb.dataset.fullFeedback||fb.innerHTML;fb.classList.add('shown');}}
  });
}

function wireIntuitionChecks(){
  ensureMasteryState();
  document.querySelectorAll('.intuition-check').forEach((box,boxIndex)=>{
    const id=box.dataset.checkId||('check-'+boxIndex), concept=box.dataset.concept||'probability';
    const options=box.querySelectorAll('.check-option'), explanation=box.querySelector('.check-explanation');
    let status=box.querySelector('.check-status'); if(!status){status=document.createElement('div');status.className='check-status';status.setAttribute('aria-live','polite');box.insertBefore(status,explanation||null);}
    let attempts=gameState.checkAttempts[id]||0, remediationComplete=false, panel=null;
    const unlock=()=>{ remediationComplete=true; options.forEach(o=>{ if(!o.classList.contains('marked-incorrect'))o.disabled=false; }); status.textContent='Repair path complete. Now answer the original question again.'; };
    options.forEach(btn=>btn.addEventListener('click',()=>{
      if(gameState.completedChecks[id]) return; attempts++; gameState.checkAttempts[id]=attempts; saveProgress();
      const correct=btn.dataset.correct==='true';
      if(!correct){
        btn.classList.add('marked-incorrect'); options.forEach(o=>o.disabled=true); gameState.streak=0;
        adjustMastery(concept,-12,'intuition miss'); loseXP(5,'diagnostic miss in '+TOPIC_LABELS[concept]);
        status.textContent='This answer suggests that an earlier step needs review. Work through the short repair path, then try the original problem again.'; status.classList.add('shown');
        if(panel)panel.remove(); panel=buildRemediationPanel(concept,unlock); box.insertBefore(panel,explanation||null); saveProgress(); return;
      }
      btn.classList.add('marked-correct'); options.forEach(o=>o.disabled=true); status.textContent=attempts===1?'Correct on first retrieval.':'Correct after targeted remediation.'; status.style.color='var(--sage-bright)';status.classList.add('shown');
      if(explanation)explanation.classList.add('shown'); gameState.completedChecks[id]=true; awardXP('check:'+id,15,attempts===1,concept);
    }));
    if(gameState.completedChecks[id]){ options.forEach(o=>{o.disabled=true;if(o.dataset.correct==='true')o.classList.add('marked-correct');}); if(explanation)explanation.classList.add('shown'); status.textContent='Completed';status.style.color='var(--sage-bright)';status.classList.add('shown'); }
  });
}

function wireSectionProblems(){
  ensureMasteryState();
  document.querySelectorAll('.section-problem').forEach(card=>{
    const id=card.dataset.problemId, concept=card.dataset.concept, correct=Number(card.dataset.correct), opts=card.querySelectorAll('.sp-option'), fb=card.querySelector('.sp-feedback');
    let attempts=(gameState.sectionProblems[id]&&gameState.sectionProblems[id].attempts)||0, blocked=false, panel=null;
    const restore=()=>{ blocked=false; opts.forEach(o=>{if(!o.classList.contains('wrong'))o.disabled=false;}); if(fb){fb.innerHTML='<b>Repair completed.</b> Try the original problem again.';fb.classList.add('shown');} };
    opts.forEach(btn=>btn.addEventListener('click',()=>{
      if(gameState.sectionProblems[id]&&gameState.sectionProblems[id].correct || blocked)return;
      attempts++; const chosen=Number(btn.dataset.index);
      if(chosen!==correct){
        btn.classList.add('wrong'); opts.forEach(o=>o.disabled=true); blocked=true; adjustMastery(concept,-10,'section problem miss'); loseXP(6,'scored problem miss');
        if(fb){fb.innerHTML='<b>One prerequisite still needs work.</b> The explanation is being held back for now. Work through the smaller repair questions, then return and solve the original problem yourself.';fb.classList.add('shown');}
        if(panel)panel.remove(); panel=buildRemediationPanel(concept,restore); card.appendChild(panel); gameState.sectionProblems[id]={correct:false,attempts}; saveProgress(); return;
      }
      btn.classList.add('correct');opts.forEach(o=>o.disabled=true);if(fb){fb.innerHTML='<b>Correct.</b> '+fb.dataset.explanation;fb.classList.add('shown');}
      gameState.sectionProblems[id]={correct:true,attempts};awardXP('section:'+id,18,attempts===1,concept);saveProgress();
    }));
    const state=gameState.sectionProblems[id]; if(state&&state.correct){opts.forEach(o=>{o.disabled=true;if(Number(o.dataset.index)===correct)o.classList.add('correct');});if(fb){fb.innerHTML='<b>What this confirms.</b> '+fb.dataset.explanation;fb.classList.add('shown');}}
  });
}

function wireAnkiReview(){
  ensureMasteryState();
  document.querySelectorAll('.anki-card').forEach(card=>{
    const id=card.dataset.ankiId, concept=card.dataset.concept, reveal=card.querySelector('.anki-reveal'), ans=card.querySelector('.anki-answer'), actions=card.querySelector('.anki-actions');
    const prior=gameState.anki[id];

    // Only a confident "Good" review closes the card. "Hard" and "Again" remain active
    // because they are evidence that the idea should be retrieved again rather than retired.
    if(prior && prior.grade==='good'){
      ans.classList.add('shown'); actions.classList.add('shown'); reveal.disabled=true;
      card.querySelectorAll('.anki-grade').forEach(b=>{b.disabled=true;if(b.dataset.grade==='good')b.classList.add('btn-gold');});
      card.dataset.graded='true';
    } else if(prior){
      delete gameState.anki[id];
      saveProgress();
    }

    const resetForAnotherRecall=()=>{
      ans.classList.remove('shown');
      actions.classList.remove('shown');
      reveal.disabled=false;
      card.querySelectorAll('.anki-grade').forEach(b=>{b.disabled=false;b.classList.remove('btn-gold');});
      card.dataset.graded='false';
    };

    reveal.addEventListener('click',()=>{ans.classList.add('shown');actions.classList.add('shown');reveal.disabled=true;});
    card.querySelectorAll('.anki-grade').forEach(btn=>btn.addEventListener('click',()=>{
      if(gameState.anki[id] && gameState.anki[id].grade==='good') return;
      const g=btn.dataset.grade;
      card.querySelectorAll('.anki-grade').forEach(b=>b.disabled=true);

      if(g==='good'){
        adjustMastery(concept,5,'spaced recall');
        if(!gameState.awarded['anki:'+id]){
          gameState.awarded['anki:'+id]=true;
          gameState.xp+=5;
          showRewardToast('<b>+5 XP</b> · spaced recall strengthened');
        }
        gameState.anki[id]={grade:'good'};
        btn.classList.add('btn-gold');
        card.dataset.graded='true';
        updateGameHUD(); saveProgress();
        return;
      }

      if(g==='hard'){
        showRewardToast('<b>Needs another retrieval</b> · this card will stay active');
      } else {
        adjustMastery(concept,-5,'spaced recall failed');
        loseXP(2,'earlier concept needs another pass');
      }

      // Keep a small history signal without permanently closing a weak card.
      gameState.anki[id]={grade:g, needsReview:true, t:Date.now()};
      saveProgress();
      setTimeout(()=>{
        delete gameState.anki[id];
        saveProgress();
        resetForAnotherRecall();
      },450);
    }));
  });
}


function wireToyProblems(ladders){
  ensureMasteryState();
  (ladders || document.querySelectorAll('.toy-ladder')).forEach(ladder=>{
    if(ladder.dataset.runtimeWiredV33==='true') return;
    const steps=Array.from(ladder.querySelectorAll('.toy-step'));
    const bridge=ladder.querySelector('.toy-bridge');
    const ladderId=ladder.dataset.toyLadder;

    const isDone=(step)=>Boolean(gameState.toyProblems[step.dataset.toyId]?.correct);
    const refreshLocks=()=>{
      let open=true;
      steps.forEach((step,i)=>{
        const done=isDone(step);
        step.classList.toggle('done',done);
        step.classList.toggle('locked',!done && !open);
        const controls=step.querySelectorAll('.toy-option,.toy-input,.toy-check');
        controls.forEach(c=>c.disabled=(!done && !open) || done);
        if(done){
          const correctIndex=step.dataset.correct;
          if(correctIndex!=null) step.querySelectorAll('.toy-option').forEach(o=>{if(Number(o.dataset.index)===Number(correctIndex))o.classList.add('correct');});
          const fb=step.querySelector('.toy-feedback'); if(fb){fb.className='toy-feedback shown good';fb.innerHTML='<b>What this confirms.</b> '+(fb.dataset.explanation||'');renderDynamicMath(fb);}
        }
        if(!done) open=false;
      });
      const allDone=steps.length>0 && steps.every(isDone);
      if(bridge) bridge.classList.toggle('shown',allDone);
    };

    steps.forEach(step=>{
      const id=step.dataset.toyId;
      const concept=step.dataset.concept || ladder.dataset.concept || 'probability';
      const isLocalToy=ladder.dataset.localToy==='true';
      const fb=step.querySelector('.toy-feedback');
      let blocked=false, panel=null;
      let attempts=gameState.toyProblems[id]?.attempts||0;
      const unlockAfterRepair=()=>{
        blocked=false;
        const saved=gameState.toyProblems[id]||{}; saved.needsRepair=false; gameState.toyProblems[id]=saved; saveProgress();
        step.querySelectorAll('.toy-option,.toy-input,.toy-check').forEach(c=>c.disabled=false);
        if(fb){fb.className='toy-feedback shown';fb.innerHTML='<b>Repair completed.</b> Re-attempt this exact problem before moving up the ladder.';renderDynamicMath(fb);}
      };
      const miss=(control)=>{
        attempts++;
        if(control&&control.classList)control.classList.add('wrong');
        blocked=true;
        // Any scored miss breaks the current streak, including low-stakes local practice questions.
        gameState.streak=0;
        adjustMastery(concept,isLocalToy?-2:-3,'practice question miss'); if(!isLocalToy)loseXP(1,'practice question exposed a prerequisite gap');
        step.querySelectorAll('.toy-option,.toy-input,.toy-check').forEach(c=>c.disabled=true);
        if(fb){fb.className='toy-feedback shown gap';fb.innerHTML='<b>Practice question not yet secure.</b> This rung is intentionally small, so a miss means the prerequisite itself needs repair. The answer is not being revealed yet.';renderDynamicMath(fb);}
        if(panel)panel.remove(); panel=buildRemediationPanel(concept,unlockAfterRepair,{kind:'toy',ladder,step,wrongControl:control,isLocalToy}); step.appendChild(panel);
        gameState.toyProblems[id]={correct:false,attempts,needsRepair:true,wrongValue:(control&&control.value!=null?String(control.value):(control&&control.textContent?control.textContent.trim():''))}; saveProgress();
      };
      const success=(control)=>{
        attempts++;
        if(panel){ panel.remove(); panel=null; const summary=document.createElement('div'); summary.className='repair-used-summary'; summary.textContent='Recovered after a targeted repair on this exact concept.'; step.appendChild(summary); }
        if(control&&control.classList)control.classList.add('correct');
        step.querySelectorAll('.toy-option,.toy-input,.toy-check').forEach(c=>c.disabled=true);
        if(fb){fb.className='toy-feedback shown good';fb.innerHTML='<b>Correct.</b> '+(fb.dataset.explanation||'');renderDynamicMath(fb);}
        gameState.toyProblems[id]={correct:true,attempts,needsRepair:false};
        const firstTry=attempts===1;
        const localWeight=Number(step.dataset.weight||1);
        const earned=isLocalToy?(firstTry?localWeight:1):(firstTry?6:3);
        gameState.xp+=earned; if(firstTry){gameState.streak+=1;gameState.bestStreak=Math.max(gameState.bestStreak,gameState.streak);} else gameState.streak=0;
        if(isLocalToy){
          // Local ladders are low-stakes but still genuine mastery evidence.
          // A 50-point skill-local ceiling prevents very large ladders from dominating,
          // while 3×/2× rung weights let every tracked skill reach full mastery when
          // combined with its final mastery problem. Later misses reopen evidence room.
          const cap=50, already=Number(gameState.localToyMasteryEarned[concept]||0);
          const wanted=firstTry?(3*localWeight):(2*localWeight), allowed=Math.max(0,Math.min(wanted,cap-already));
          if(allowed>0){adjustMastery(concept,allowed,'local toy evidence');gameState.localToyMasteryEarned[concept]=already+allowed;}
        }else adjustMastery(concept,firstTry?6:2,'practice question correct');
        // Refresh explicitly because a local concept may already be at its toy-evidence cap.
        updateGameHUD();
        showRewardToast('<b>+'+earned+' XP</b> &middot; practice question '+(firstTry?'mastered first try':'recovered after repair'));
        saveProgress(); refreshLocks();
      };

      step.querySelectorAll('.toy-option').forEach(btn=>btn.addEventListener('click',()=>{
        if(step.classList.contains('locked')||isDone(step)||blocked)return;
        const chosen=Number(btn.dataset.index), correct=Number(step.dataset.correct);
        if(chosen===correct)success(btn);else miss(btn);
      }));
      const savedToy=gameState.toyProblems[id];
      // One-time reconciliation for answers that older, overly strict numeric grading
      // incorrectly marked wrong (for example 0.33 for 1/3).
      if(savedToy && !savedToy.correct && savedToy.needsRepair && step.dataset.answer!=null &&
         numericAnswerMatches(savedToy.wrongValue,Number(step.dataset.answer),Number(step.dataset.tolerance||0.001))){
        savedToy.correct=true;
        savedToy.needsRepair=false;
        savedToy.gradingReconciled=true;
        gameState.toyProblems[id]=savedToy;
        gameState.misses=Math.max(0,(gameState.misses||0)-1);
        // Refund the penalty that the false miss applied. Do not manufacture a streak,
        // because later attempts may already have occurred.
        const refund=isLocalToy?2:3;
        adjustMastery(concept,refund,'numeric grading correction');
        if(!isLocalToy) gameState.xp+=1;
        saveProgress();
      }
      if(savedToy && !savedToy.correct && savedToy.needsRepair){
        blocked=true;
        step.querySelectorAll('.toy-option,.toy-input,.toy-check').forEach(c=>c.disabled=true);
        const fakeControl={value:savedToy.wrongValue||'',textContent:savedToy.wrongValue||'',classList:{contains:()=>false}};
        panel=buildRemediationPanel(concept,unlockAfterRepair,{kind:'toy',ladder,step,wrongControl:fakeControl,isLocalToy});
        step.appendChild(panel);
        if(fb){fb.className='toy-feedback shown gap';fb.innerHTML='<b>Repair still required.</b> Continue the targeted repair for this exact concept before retrying.';renderDynamicMath(fb);}
      }
      const input=step.querySelector('.toy-input'), check=step.querySelector('.toy-check');
      if(input&&check){
        if(!input.dataset.numericHintApplied){
          input.dataset.numericHintApplied='true';
          if(!input.value && (!input.placeholder || input.placeholder==='type your answer')){
            input.placeholder='number, fraction or %';
          }
          input.title='Decimals, simple fractions, percentages, and sensible rounding are accepted.';
        }
        const submit=()=>{
          if(step.classList.contains('locked')||isDone(step)||blocked)return;
          const parsed=parseLearnerNumber(input.value); if(!parsed){input.focus();return;}
          const answer=Number(step.dataset.answer), tol=Number(step.dataset.tolerance||0.001);
          if(numericAnswerMatches(input.value,answer,tol))success(input);else miss(input);
        };
        check.addEventListener('click',submit); input.addEventListener('keydown',e=>{if(e.key==='Enter')submit();});
      }
    });
    refreshLocks();
    ladder.dataset.runtimeWiredV33='true';
  });
}

function wireDeepInteractives(){
  if(document.documentElement.dataset.deepInteractivesWired==='true') return;
  document.documentElement.dataset.deepInteractivesWired='true';
  // Discrete / continuous zoom test.
  const out=document.getElementById('dcCaseOutput');
  const cases={
    emails:['Discrete','You can receive 0,1,2,... emails. 3.4 emails is not an allowed count.'],
    height:['Continuous','Between 170.20 cm and 170.21 cm there are still physically possible heights.'],
    shoe:['Discrete','Commercial shoe sizes come from a separated allowed set, even when labels include halves or decimals.'],
    temperature:['Continuous','The physical quantity is modelled as able to vary smoothly; instrument rounding merely quantises the record.'],
    'rounded-age':['Discrete recording of a continuous quantity','True age is continuous time, but completed years creates discrete recorded bins. Always distinguish the phenomenon from the measurement scheme.']
  };
  document.querySelectorAll('.dc-case').forEach(b=>b.addEventListener('click',()=>{const [t,e]=cases[b.dataset.case];document.querySelectorAll('.dc-case').forEach(x=>x.classList.toggle('btn-gold',x===b));if(out)out.innerHTML='<b>'+t+'.</b> '+e;}));

  // Spread demo.
  const sp=document.getElementById('spreadDistance');
  function updateSpread(){ if(!sp)return; const d=Number(sp.value), vals=[10-d,10-d/2,10,10+d/2,10+d], mean=10; const variance=vals.reduce((s,v)=>s+(v-mean)**2,0)/vals.length; const sd=Math.sqrt(variance); document.getElementById('spreadDistanceVal').textContent=d.toFixed(1);document.getElementById('spreadVar').textContent=variance.toFixed(2);document.getElementById('spreadSd').textContent=sd.toFixed(2);const line=document.getElementById('spreadNumberline');line.querySelectorAll('.spread-point').forEach(x=>x.remove());vals.forEach(v=>{const p=document.createElement('div');p.className='spread-point';p.style.left=((v/20)*100)+'%';p.title=v.toFixed(1);line.appendChild(p);}); }
  if(sp){sp.addEventListener('input',updateSpread);updateSpread();}

  // Marginal highlighting.
  document.querySelectorAll('.marginal-highlight').forEach(b=>b.addEventListener('click',()=>{const f=b.dataset.fruit;document.querySelectorAll('.marginal-highlight').forEach(x=>x.classList.toggle('btn-gold',x===b));document.querySelectorAll('#marginalTable .marginal-cell').forEach(c=>c.classList.toggle('hl',c.dataset.fruit===f||c.dataset.total===f));}));

  // One-hot selector.
  const probs=[0.5,0.25,0.15,0.10];
  document.querySelectorAll('.onehot-choice').forEach(b=>b.addEventListener('click',()=>{const j=Number(b.dataset.onehot);document.querySelectorAll('.onehot-choice').forEach(x=>x.classList.toggle('btn-gold',x===b));document.querySelectorAll('#onehotVector .onehot-slot').forEach((s,i)=>{s.textContent=i===j?'1':'0';s.classList.toggle('hot',i===j);});const terms=probs.map((p,i)=>'μ<sub>'+(i+1)+'</sub><sup>'+(i===j?1:0)+'</sup>').join(' × ');document.getElementById('onehotCollapse').innerHTML=terms+' = <b style="color:var(--sage-bright)">μ<sub>'+(j+1)+'</sub> = '+probs[j].toFixed(2)+'</b>'; }));

  // Dirichlet strength.
  const ds=document.getElementById('diriStrength');
  function updateDiriStrength(){if(!ds)return;const c=Number(ds.value), a=[2*c,3*c,5*c], total=10*c;document.getElementById('diriStrengthVal').textContent=c.toFixed(1)+'×';document.getElementById('diriStrengthAlpha').textContent='('+a.map(v=>v.toFixed(1)).join(', ')+')';document.getElementById('diriStrengthTotal').textContent=total.toFixed(1);document.getElementById('diriStrengthMeter').style.width=Math.min(100,total/100*100)+'%';document.getElementById('diriStrengthWord').textContent=total<8?'very broad':total<25?'broad':total<60?'concentrated':'very concentrated';}
  if(ds){ds.addEventListener('input',updateDiriStrength);updateDiriStrength();}
}

const exampleGuides={
 Foundations:{why:'First translate the wording into events or variables. Then decide which probability rule or distribution you need.',sanity:'Ask whether every probability lies between 0 and 1 and whether complete alternatives add to 1.',ml:'These rules are used directly in likelihoods, classifiers, Bayesian inference, and uncertainty estimates.'},
 Bernoulli:{why:'Use Bernoulli for one trial with two possible coded outcomes, usually 1 and 0.',sanity:'A Bernoulli mean must lie between 0 and 1; its variance cannot exceed 0.25.',ml:'Binary classification labels and binary likelihoods are Bernoulli-shaped.'},
 Binomial:{why:'Use Binomial when you count successes across $N$ independent trials that share the same success probability.',sanity:'The count must be an integer between 0 and $N$, and the mean $N\\mu$ must also lie in that range.',ml:'Binomial likelihoods appear in conversion-rate, defect-rate, and repeated binary-event models.'},
 Beta:{why:'Use Beta when the uncertain quantity is a single probability $\\mu$ constrained between 0 and 1.',sanity:'The posterior should move toward observed data and usually concentrate as evidence accumulates.',ml:'Beta-Binomial updating is a compact Bayesian model for rates such as CTR, conversion, reliability, or success probability.'},
 Multinomial:{why:'Use Multinomial when $N$ independent trials fall into $K$ categories and you record the count in each category.',sanity:'Every count must be non-negative and all counts must sum exactly to $N$.',ml:'Multiclass labels, class counts, and softmax/categorical likelihoods are the K-category analogue of Bernoulli/Binomial.'},
 Dirichlet:{why:'Use Dirichlet when the unknown quantity is a complete vector of $K$ category probabilities that must sum to 1.',sanity:'Every posterior mean component must be between 0 and 1 and the components must sum to 1.',ml:'Dirichlet priors model uncertain class proportions, topic mixtures, and mixture weights.'},
 Gaussian:{why:'Use Gaussian for a continuous quantity that is plausibly centred around a typical value with roughly symmetric variation.',sanity:'Check units: $\\mu$ and $\\sigma$ share the data units; variance uses squared units. Also check whether Gaussian symmetry is plausible.',ml:'Gaussian likelihoods connect directly to squared-error regression and multivariate continuous latent-variable models.'},
 Applied:{why:'First identify what is random. Then choose a distribution whose possible values and assumptions match that quantity.',sanity:'Check constraints, units, totals, and whether the answer moves in the direction the evidence suggests.',ml:'In probabilistic machine learning, model choice begins by matching the likelihood and prior to the assumptions you are willing to make about the data.'}
};
const examplePlans={
 Foundations:'Write down the possible events/variables first, then decide whether you need addition across routes, multiplication along a route, conditioning, or a weighted summary.',
 Bernoulli:'Identify which outcome is coded 1, write $\\mu=P(X=1)$, and use the 0/1 structure before substituting numbers.',
 Binomial:'Confirm $N$ fixed trials, two outcomes, independence, and common $\\mu$. Then identify the requested count $m$ before using the coefficient × one-ordering probability.',
 Beta:'Separate prior shape parameters (a,b) from observed success/failure counts. The observed counts add to the parameters; then interpret posterior centre and concentration.',
 Multinomial:'List $K$ categories, verify the counts sum to $N$, then separate the ordering coefficient from the probability product.',
 Dirichlet:'Treat $\\alpha$ as a vector. Compute $\\alpha_0$, distinguish mean ratios from concentration strength, then add observed counts component by component if updating.',
 Gaussian:'Identify $\\mu$ and $\\sigma$ (not $\\sigma^2$), convert distances into standard-deviation units when useful, and check whether the question is about density, probability area, estimation, or conditioning.',
 Applied:'Translate the real situation into: what is random, what is fixed, what is observed, and what uncertainty remains. Only then choose the distribution.'
};
const exampleMistakes={
 Foundations:'Do not switch the direction of a conditional probability: $P(A\\mid B)$ and $P(B\\mid A)$ are generally different.',
 Bernoulli:'Do not confuse $\\mu$, the probability parameter, with the realised label $x\\in \\{0,1\\}$.',
 Binomial:'Do not forget the combinatorial coefficient when the order of successes/failures is not specified.',
 Beta:'Do not interpret $a$ and $b$ as probabilities; they are positive shape/evidence parameters, and the mean is $a/(a+b)$.',
 Multinomial:'Do not confuse a one-hot observation vector with the Multinomial count vector accumulated across $N$ trials.',
 Dirichlet:'Do not read $\\alpha_k$ directly as the mean probability; normalize by $\\alpha_0$. Also remember every probability vector must sum to 1.',
 Gaussian:'Do not interchange variance $\\sigma^2$ and standard deviation $\\sigma$; the 68–95–99.7 rule is stated in units of $\\sigma$.',
 Applied:'Do not choose a familiar distribution by appearance alone. Match the support and data-generating assumptions first.'
};
function renderExampleList(tag){
  const listContainer=document.getElementById('exampleList'); const items=tag==='All'?workedExamples:workedExamples.filter(e=>e.tag===tag);
  listContainer.innerHTML=items.map(ex=>{const g=exampleGuides[ex.tag]||exampleGuides.Applied;return '<div class="example-card" id="example-card-'+ex.id+'"><div class="example-head" data-toggle="'+ex.id+'"><span class="example-num">#'+String(ex.id).padStart(2,'0')+'</span><span class="example-title">'+ex.title+'</span><span class="example-tag">'+ex.tag+'</span><span class="example-chevron">&#9656;</span></div><div class="example-body"><div class="example-problem"><b>Problem.</b> '+ex.problem+'</div><div class="example-orientation"><b>Pause first: why is this the right model?</b> '+g.why+'</div><div class="example-orientation"><b>Plan the route before calculating.</b> '+(examplePlans[ex.tag]||examplePlans.Applied)+'</div><div class="example-solution">'+ex.solution+'</div><div class="example-sanity"><b>Check whether the answer makes sense.</b> '+g.sanity+'</div><div class="example-sanity"><b>A common wrong turn.</b> '+(exampleMistakes[ex.tag]||exampleMistakes.Applied)+'</div><div class="example-concept"><b>The idea this example is testing:</b> '+ex.concept+'</div><div class="example-ml"><b>Where this appears in machine learning.</b> '+g.ml+'</div></div></div>'}).join('');
  listContainer.querySelectorAll('.example-head').forEach(head=>head.addEventListener('click',()=>head.closest('.example-card').classList.toggle('open')));
}

// Practice now treats a miss as a gap: deduct, explain, remediate, then permit another attempt.
function renderPracticeProblems(){
  const container=document.getElementById('practiceList');container.innerHTML='';
  practiceProblems.forEach(p=>{
    const card=document.createElement('div');card.className='practice-card';card.id='practice-card-'+p.id;
    const concept=({Foundations:'probability','Variable types':'discrete-continuous',Variance:'variance','Standard deviation':'standard-deviation','Joint & Bayes':'marginal',Bernoulli:'bernoulli',Binomial:'binomial',Beta:'beta',Multinomial:'multinomial','1-of-K':'onehot',Dirichlet:'dirichlet',Conjugacy:'conjugacy',Gaussian:'gaussian',Combinatorics:'combinatorics','Algebra & logs':'algebra-logs',Derivatives:'derivatives',Integration:'integration',Multivariable:'multivariable',Optimisation:'optimization','Linear algebra':'linear-algebra','Information theory':'information-theory'})[p.tag]||'probability';
    card.dataset.concept=concept; let inner='<div class="practice-head"><span class="practice-num">Q'+p.id+' · '+p.tag+'</span></div><div class="practice-q" style="margin-bottom:12px;">'+p.question+'</div>';
    if(p.type==='mc'){const practiceEntries=balancedOptionEntries(p.options,'practice10|'+p.id+'|'+p.question);inner+='<div class="practice-options">'+practiceEntries.map(e=>'<button class="check-option" data-idx="'+e.index+'">'+e.value+'</button>').join('')+'</div>';}
    else inner+='<div class="practice-input-row"><input type="text" inputmode="decimal" placeholder="your answer" id="practice-input-'+p.id+'"><button class="btn btn-gold" id="practice-check-'+p.id+'">Check</button></div>';
    inner+='<div class="practice-feedback" id="practice-feedback-'+p.id+'"></div>';card.innerHTML=inner;container.appendChild(card);
    let attempts=(quizAnsweredState[p.id]&&quizAnsweredState[p.id].attempts)||0,blocked=false,panel=null;
    const restore=()=>{blocked=false;if(p.type==='mc')card.querySelectorAll('.check-option').forEach(o=>{if(!o.classList.contains('marked-incorrect'))o.disabled=false;});else{document.getElementById('practice-input-'+p.id).disabled=false;document.getElementById('practice-check-'+p.id).disabled=false;}};
    const handle=(isCorrect,chosenIdx)=>{
      attempts++;
      if(!isCorrect){adjustMastery(concept,-8,'practice miss');loseXP(5,'practice gap');const fb=document.getElementById('practice-feedback-'+p.id);fb.className='practice-feedback shown incorrect';fb.innerHTML='<b>This answer shows that the idea is not secure yet.</b> The solution is being held back. Complete the guided repair, then return and solve the original problem again.';blocked=true;if(p.type==='mc')card.querySelectorAll('.check-option').forEach(o=>o.disabled=true);else{document.getElementById('practice-input-'+p.id).disabled=true;document.getElementById('practice-check-'+p.id).disabled=true;}if(panel)panel.remove();panel=buildRemediationPanel(concept,restore);card.appendChild(panel);quizAnsweredState[p.id]={answered:false,correct:false,attempts};saveProgress();return;}
      quizAnsweredState[p.id]={answered:true,correct:true,chosenIdx:chosenIdx??null,attempts};if(p.type==='mc')card.querySelectorAll('.check-option').forEach(o=>{o.disabled=true;if(Number(o.dataset.idx)===p.correct)o.classList.add('marked-correct');});else{document.getElementById('practice-input-'+p.id).disabled=true;document.getElementById('practice-check-'+p.id).disabled=true;}showPracticeFeedback(p,true);awardXP('practice:'+p.id,20,attempts===1,concept);updatePracticeScoreUI();saveProgress();
    };
    if(p.type==='mc')card.querySelectorAll('.check-option').forEach(btn=>btn.addEventListener('click',()=>{if(blocked||quizAnsweredState[p.id]?.answered)return;const idx=Number(btn.dataset.idx),ok=idx===p.correct;if(!ok)btn.classList.add('marked-incorrect');handle(ok,idx);}));
    else {const input=document.getElementById('practice-input-'+p.id),checkBtn=document.getElementById('practice-check-'+p.id);const submit=()=>{if(blocked||quizAnsweredState[p.id]?.answered)return;const parsed=parseLearnerNumber(input.value);if(!parsed){input.focus();return;}handle(numericAnswerMatches(input.value,p.answer,p.tolerance??.01));};checkBtn.addEventListener('click',submit);input.addEventListener('keydown',e=>{if(e.key==='Enter')submit();});}
    if(quizAnsweredState[p.id]?.answered)applyAnsweredStateToCard(p,card);
  });updatePracticeScoreUI();
}
function recordPracticeAnswer(){ /* handled directly by enhanced renderPracticeProblems */ }

/* ---- Improved Galton board: actual falling balls + exact Binomial + Gaussian approximation ---- */
let galtonActiveBalls=[], galtonPending=0, galtonRAF=null, galtonLastSpawn=0, galtonSerial=0;
function galtonSpeed(){const el=document.getElementById('galton-speed');return el?Number(el.value):1;}
function galtonPathForBall(){return Array.from({length:GALTON_ROWS},()=>Math.random()<.5?0:1);}
function galtonDropBalls(n){galtonPending+=n;if(!galtonRAF){galtonLastSpawn=performance.now();galtonRAF=requestAnimationFrame(galtonFrame);}}
function galtonReset(){if(galtonRAF){cancelAnimationFrame(galtonRAF);galtonRAF=null;}galtonActiveBalls=[];galtonPending=0;galtonCounts.fill(0);galtonTotal=0;const c=document.getElementById('galton-count');if(c)c.textContent='0';const a=document.getElementById('galton-active');if(a)a.textContent='0';drawGaltonBoard();}
function galtonFrame(now){
  const speed=galtonSpeed(), spawnEvery=55/speed, maxActive=Math.round(24+18*speed);
  while(galtonPending>0 && galtonActiveBalls.length<maxActive && now-galtonLastSpawn>=spawnEvery){galtonActiveBalls.push({id:galtonSerial++,born:now,path:galtonPathForBall()});galtonPending--;galtonLastSpawn+=spawnEvery;}
  const rowMs=135/speed, finished=[];
  galtonActiveBalls.forEach(ball=>{if((now-ball.born)>=GALTON_ROWS*rowMs+160/speed)finished.push(ball);});
  if(finished.length){finished.forEach(ball=>{const bin=ball.path.reduce((s,b)=>s+b,0);galtonCounts[bin]++;galtonTotal++;});const ids=new Set(finished.map(b=>b.id));galtonActiveBalls=galtonActiveBalls.filter(b=>!ids.has(b.id));const c=document.getElementById('galton-count');if(c)c.textContent=galtonTotal;}
  const a=document.getElementById('galton-active');if(a)a.textContent=galtonActiveBalls.length+(galtonPending?' + '+galtonPending+' queued':'');drawGaltonBoard(now,rowMs);
  if(galtonPending>0||galtonActiveBalls.length){galtonRAF=requestAnimationFrame(galtonFrame);}else{galtonRAF=null;drawGaltonBoard();}
}
function drawGaltonBoard(now=performance.now(),rowMs=135/galtonSpeed()){
  const canvas=document.getElementById('chart-galton');if(!canvas)return;const {ctx,w,h}=setupCanvas(canvas);ctx.clearRect(0,0,w,h);
  const top=18, pegH=h*.50, histTop=h*.61, histBottom=h-28, center=w/2, step=Math.min((w-54)/(GALTON_ROWS+2),34), rowGap=(pegH-top)/(GALTON_ROWS+1);
  // peg triangle
  for(let r=0;r<GALTON_ROWS;r++){const y=top+(r+1)*rowGap;for(let j=0;j<=r;j++){const x=center+(j-r/2)*step;ctx.beginPath();ctx.fillStyle='rgba(234,227,211,.34)';ctx.arc(x,y,2.6,0,Math.PI*2);ctx.fill();}}
  // falling balls and an optional visible trail for single-ish drops
  galtonActiveBalls.forEach((ball,bi)=>{const elapsed=Math.max(0,now-ball.born),f=Math.min(GALTON_ROWS,elapsed/rowMs),r=Math.floor(f),frac=f-r;let rights=0;for(let i=0;i<Math.min(r,GALTON_ROWS);i++)rights+=ball.path[i];let x0=center+(rights-r/2)*step,y0=top+r*rowGap;let x1=x0,y1=y0;if(r<GALTON_ROWS){const nextRights=rights+ball.path[r];x1=center+(nextRights-(r+1)/2)*step;y1=top+(r+1)*rowGap;}const ease=frac<.5?2*frac*frac:1-Math.pow(-2*frac+2,2)/2;const x=x0+(x1-x0)*ease,y=y0+(y1-y0)*ease;ctx.beginPath();ctx.fillStyle=bi===0?'#F1C968':'rgba(239,195,114,.82)';ctx.arc(x,y,4,0,Math.PI*2);ctx.fill();if(galtonActiveBalls.length<=3){ctx.strokeStyle='rgba(239,195,114,.25)';ctx.lineWidth=1.4;ctx.beginPath();ctx.moveTo(center,top);let rr=0;for(let i=0;i<Math.min(r,GALTON_ROWS);i++){rr+=ball.path[i];ctx.lineTo(center+(rr-(i+1)/2)*step,top+(i+1)*rowGap);}ctx.stroke();}});
  const bins=GALTON_ROWS+1, maxObs=Math.max(...galtonCounts,1);const binX=i=>center+(i-GALTON_ROWS/2)*step; const histH=histBottom-histTop;
  // scale against both observed and theoretical expected counts
  let maxTheory=1;if(galtonTotal>0){for(let k=0;k<bins;k++)maxTheory=Math.max(maxTheory,galtonTotal*binomialPMF(k,GALTON_ROWS,.5));}
  const scaleMax=Math.max(maxObs,maxTheory,1);
  for(let i=0;i<bins;i++){const bh=histH*galtonCounts[i]/scaleMax;ctx.fillStyle='rgba(211,162,76,.68)';ctx.fillRect(binX(i)-step*.34,histBottom-bh,step*.68,bh);}
  if(galtonTotal>0){
    // exact Binomial expected count curve
    ctx.strokeStyle='#63B99A';ctx.lineWidth=2;ctx.beginPath();for(let k=0;k<bins;k++){const y=histBottom-histH*(galtonTotal*binomialPMF(k,GALTON_ROWS,.5))/scaleMax;const x=binX(k);if(k===0)ctx.moveTo(x,y);else ctx.lineTo(x,y);}ctx.stroke();
    // Gaussian approximation with continuity-scale normalization
    const mu=GALTON_ROWS*.5,sigma=Math.sqrt(GALTON_ROWS*.25);ctx.strokeStyle='#E28B78';ctx.lineWidth=2.3;ctx.beginPath();for(let i=0;i<=160;i++){const xb=(i/160)*GALTON_ROWS;const y=histBottom-histH*(galtonTotal*gaussianPDF(xb,mu,sigma))/scaleMax;const x=center+(xb-GALTON_ROWS/2)*step;if(i===0)ctx.moveTo(x,y);else ctx.lineTo(x,y);}ctx.stroke();
  }
  ctx.fillStyle='rgba(159,180,199,.72)';ctx.font='11px Karla, sans-serif';ctx.textAlign='center';ctx.fillText('Every row = one Bernoulli left/right decision; final bin = total right moves',w/2,h-8);
}
function wireGalton(){
  const b1=document.getElementById('galton-drop1'),b20=document.getElementById('galton-drop20'),b300=document.getElementById('galton-drop'),reset=document.getElementById('galton-reset'),speed=document.getElementById('galton-speed');
  if(b1)b1.addEventListener('click',()=>galtonDropBalls(1));if(b20)b20.addEventListener('click',()=>galtonDropBalls(20));if(b300)b300.addEventListener('click',()=>galtonDropBalls(300));if(reset)reset.addEventListener('click',galtonReset);if(speed)speed.addEventListener('input',()=>{const v=document.getElementById('galton-speed-val');if(v)v.textContent=Number(speed.value).toFixed(1)+'×';});registerRedraw(drawGaltonBoard);
}

/* ---- part 06 ---- */
;/* ============================================================
   FINAL TARGETED-REPAIR + RECOVERY OVERRIDES
   ============================================================ */
function ensureMasteryState(){
  if(!gameState.conceptMastery) gameState.conceptMastery={};
  if(!gameState.conceptPeakMastery) gameState.conceptPeakMastery={};
  if(!gameState.recoveryQueue) gameState.recoveryQueue={};
  if(!gameState.remediated) gameState.remediated={};
  if(!gameState.sectionProblems) gameState.sectionProblems={};
  if(!gameState.anki) gameState.anki={};
  if(!gameState.toyProblems) gameState.toyProblems={};
  if(!gameState.checkAttempts) gameState.checkAttempts={};
  if(!gameState.missionAttempts) gameState.missionAttempts={};
  if(!gameState.localToyMasteryEarned) gameState.localToyMasteryEarned={};
  if(!gameState.masteryEvents) gameState.masteryEvents=[];
  if(!gameState.pendingRepairs) gameState.pendingRepairs={checks:{},missions:{},sections:{},practice:{}};
  ['checks','missions','sections','practice'].forEach(k=>{if(!gameState.pendingRepairs[k])gameState.pendingRepairs[k]={};});
  if(gameState.misses==null) gameState.misses=0;
  Object.keys(gameState.conceptMastery).forEach(c=>{
    const s=Number(gameState.conceptMastery[c]);
    if(Number.isFinite(s) && !Number.isFinite(gameState.conceptPeakMastery[c])) gameState.conceptPeakMastery[c]=s;
  });
}
function conceptScore(concept){ensureMasteryState();return gameState.conceptMastery[concept];}
function conceptPeak(concept){
  ensureMasteryState();
  const now=Number(gameState.conceptMastery[concept]);
  const peak=Number(gameState.conceptPeakMastery[concept]);
  if(Number.isFinite(peak))return peak;
  return Number.isFinite(now)?now:50;
}
function recoveryRoom(concept){
  const now=Number(gameState.conceptMastery[concept]);
  if(!Number.isFinite(now))return 0;
  return Math.max(0,conceptPeak(concept)-now);
}
function reactivateAnkiForConcept(concept){
  document.querySelectorAll('.anki-card[data-concept="'+concept+'"]').forEach(card=>{
    const id=card.dataset.ankiId;
    if(gameState.anki[id] && gameState.anki[id].grade==='good') delete gameState.anki[id];
    const reveal=card.querySelector('.anki-reveal'),ans=card.querySelector('.anki-answer'),actions=card.querySelector('.anki-actions');
    if(reveal)reveal.disabled=false;
    if(ans)ans.classList.remove('shown');
    if(actions)actions.classList.remove('shown');
    card.querySelectorAll('.anki-grade').forEach(b=>{b.disabled=false;b.classList.remove('btn-gold');});
    card.dataset.graded='false';
  });
}
function adjustMastery(concept,delta,reason){
  ensureMasteryState();
  const current=Number.isFinite(gameState.conceptMastery[concept])?gameState.conceptMastery[concept]:50;
  const oldPeak=Number.isFinite(gameState.conceptPeakMastery[concept])?gameState.conceptPeakMastery[concept]:current;
  const next=Math.max(0,Math.min(100,current+delta));
  gameState.conceptMastery[concept]=next;
  if(delta<0){
    gameState.conceptPeakMastery[concept]=Math.max(oldPeak,current);
    gameState.recoveryQueue[concept]=true;
    // Re-open some low-stakes toy evidence room after a later miss. This lets a learner
    // rebuild lost evidence through fresh toy retrieval instead of hitting a lifetime cap.
    const used=Number(gameState.localToyMasteryEarned[concept]||0);
    if(used>0) gameState.localToyMasteryEarned[concept]=Math.max(0,used-Math.abs(delta));
    reactivateAnkiForConcept(concept);
  }else{
    const peak=Math.max(oldPeak,next);
    gameState.conceptPeakMastery[concept]=peak;
    if(next>=oldPeak-1e-9) delete gameState.recoveryQueue[concept];
  }
  gameState.masteryEvents.push({concept,delta,reason:reason||'',score:next,peak:gameState.conceptPeakMastery[concept],t:Date.now()});
  if(gameState.masteryEvents.length>300)gameState.masteryEvents=gameState.masteryEvents.slice(-300);
  updateGameHUD();saveProgress();return next;
}
function pendingRepairBucket(kind){
  ensureMasteryState();
  const map={check:'checks',mission:'missions',section:'sections',practice:'practice'};
  return gameState.pendingRepairs[map[kind]||kind]||null;
}
function setPendingRepair(kind,id,data){const b=pendingRepairBucket(kind);if(b)b[id]=Object.assign({t:Date.now()},data||{});saveProgress();}
function clearPendingRepair(kind,id){const b=pendingRepairBucket(kind);if(b&&b[id]){delete b[id];saveProgress();}}
function getPendingRepair(kind,id){const b=pendingRepairBucket(kind);return b?b[id]:null;}

function buildMasteryCards(){
  ensureMasteryState();
  const grid=document.getElementById('masteryTopicGrid');
  if(grid)grid.innerHTML=MASTERY_TOPICS.map(topic=>'<div class="mastery-topic" data-master-topic="'+topic+'"><span>'+TOPIC_LABELS[topic]+'</span><b>Not assessed</b><div class="mini-track"><div class="mini-fill"></div></div></div>').join('');
  const sidebar=document.getElementById('masterySidebarScores');
  if(sidebar){
    const foundations=['probability','discrete-continuous','variance','standard-deviation','marginal'];
    const mathematics=['combinatorics','algebra-logs','derivatives','integration','multivariable','optimization','linear-algebra','information-theory'];
    const distributions=['bernoulli','binomial','beta','multinomial','onehot','dirichlet','conjugacy','gaussian'];
    const rows=(label,topics)=>'<div class="mastery-group-label">'+label+'</div>'+topics.map(topic=>'<div class="mastery-subrow unassessed" data-sidebar-topic="'+topic+'"><span class="ms-label">'+TOPIC_LABELS[topic]+'</span><span class="ms-score">Not assessed</span></div>').join('');
    sidebar.innerHTML=rows('Probability foundations',foundations)+rows('Mathematical tools',mathematics)+rows('Distributions & Bayesian models',distributions)+'<div class="mastery-recovery-note"><b>Scores can recover.</b> A miss lowers current evidence, not your permanent ceiling. Correct recovery of the original problem, later application questions, spaced-recall cards, and fresh practice questions can rebuild the score. <span class="recovery-key">↗</span> marks a skill currently rebuilding toward its previous evidence peak.</div>';
  }
  const dashboard=document.querySelector('.mastery-dashboard');
  if(dashboard&&!document.getElementById('masteryDashboardSummary')){
    const summary=document.createElement('div');summary.className='mastery-dashboard-summary';summary.id='masteryDashboardSummary';
    summary.innerHTML='<div class="mastery-summary-chip"><span>Course mastery</span><b id="dashboardCourseMastery">Not assessed</b></div><div class="mastery-summary-chip"><span>Skills assessed</span><b id="dashboardCoverage">0 / '+MASTERY_TOPICS.length+'</b></div><div class="mastery-summary-chip"><span>Average on assessed</span><b id="dashboardQuality">Not assessed</b></div><div class="mastery-summary-chip"><span>Foundations</span><b id="dashboardFoundationMastery">0%</b></div><div class="mastery-summary-chip"><span>Math tools</span><b id="dashboardMathMastery">0%</b></div><div class="mastery-summary-chip"><span>Models</span><b id="dashboardModelMastery">0%</b></div><div class="mastery-summary-chip"><span>Expert readiness</span><b id="dashboardExpertReadiness">Building</b></div>';
    const g=dashboard.querySelector('.mastery-topic-grid');dashboard.insertBefore(summary,g);
  }
}
function updateMasteryDashboard(){
  ensureMasteryState();
  document.querySelectorAll('[data-master-topic]').forEach(card=>{
    const topic=card.dataset.masterTopic,score=gameState.conceptMastery[topic],b=card.querySelector('b'),fill=card.querySelector('.mini-fill');
    if(!Number.isFinite(score)){if(b)b.textContent='Not assessed';if(fill)fill.style.width='0%';card.classList.remove('recovery-due');return;}
    const recovering=Boolean(gameState.recoveryQueue[topic]&&recoveryRoom(topic)>0);
    card.classList.toggle('recovery-due',recovering);
    if(b)b.textContent=score+'% · '+masteryBand(score)+(recovering?' · rebuilding ↗':'');
    if(fill)fill.style.width=score+'%';
  });
  document.querySelectorAll('[data-sidebar-topic]').forEach(row=>{
    const topic=row.dataset.sidebarTopic,score=gameState.conceptMastery[topic],val=row.querySelector('.ms-score'),assessed=Number.isFinite(score);
    const recovering=assessed&&Boolean(gameState.recoveryQueue[topic]&&recoveryRoom(topic)>0);
    row.classList.toggle('unassessed',!assessed);row.classList.toggle('recovery-due',recovering);
    if(val){val.textContent=assessed?(score+'%'+(recovering?' ↗':'')):'Not assessed';val.title=recovering?'This skill is below its previous evidence peak. Later successful retrieval can rebuild it.':'';}
  });
  const stats=masteryStats(),dc=document.getElementById('dashboardCourseMastery'),dv=document.getElementById('dashboardCoverage'),dq=document.getElementById('dashboardQuality');
  if(dc)dc.textContent=stats.assessed?stats.course+'%':'Not assessed';if(dv)dv.textContent=stats.assessed+' / '+stats.total;if(dq)dq.textContent=stats.assessed?stats.quality+'%':'Not assessed';const gf=document.getElementById('dashboardFoundationMastery'),gm=document.getElementById('dashboardMathMastery'),gd=document.getElementById('dashboardModelMastery');if(gf)gf.textContent=stats.groups.foundations.verified+'%';if(gm)gm.textContent=stats.groups.mathematics.verified+'%';if(gd)gd.textContent=stats.groups.models.verified+'%';const er=document.getElementById('dashboardExpertReadiness');if(er){er.textContent=stats.expertReady?'Expert ready':'Building';er.title=stats.expertReady?'All breadth and minimum-skill guardrails are satisfied.':'Requires 21/21 assessed, course ≥80%, every group ≥75%, and every verified skill ≥60%.';}
}
function latexFallbackText(s){
  let x=String(s||'').trim();

  // Remove purely typographic TeX instructions before interpreting relation commands.
  x=x.replace(/\\(?:left|right|displaystyle|textstyle|scriptstyle|scriptscriptstyle|big|Big|bigg|Bigg|Bigl|Bigr|bigl|bigr)\b/g,'');
  x=x.replace(/\\(?:qquad|quad|enspace|hspace\*?\{[^{}]*\})/g,' ');
  x=x.replace(/\\[!,;:]/g,' ');
  x=x.replace(/\\\{/g,'⦃').replace(/\\\}/g,'⦄');

  // Semantic wrappers. Both braced and common single-token forms are supported.
  // Keep underbrace content readable in the offline fallback without leaking the command name.
  x=x.replace(/\\underbrace/g,'');
  x=x.replace(/\\operatorname\{([^{}]+)\}/g,'$1')
     .replace(/\\mathrm\{([^{}]+)\}/g,'$1')
     .replace(/\\text\{([^{}]+)\}/g,'$1')
     .replace(/\\mathbf\{([^{}]+)\}/g,'$1')
     .replace(/\\boldsymbol\{([^{}]+)\}/g,'$1')
     .replace(/\\mathcal\{([^{}]+)\}/g,'$1')
     .replace(/\\mathsf\{([^{}]+)\}/g,'$1')
     .replace(/\\mathbb\{R\}/g,'ℝ')
     .replace(/\\mathbb\{E\}/g,'E')
     .replace(/\\mathbb\s*\{?E\}?/g,'E');
  x=x.replace(/\\(?:mathbf|boldsymbol|mathrm|mathcal|mathsf)\s*(\\[A-Za-z]+|[A-Za-z])/g,'$1');

  // Combinatorics before generic command replacement.
  x=x.replace(/\\binom\s*\{([^{}]+)\}\s*\{([^{}]+)\}/g,'C($1,$2)');
  x=x.replace(/\\binom\s*([A-Za-z0-9])\s*([A-Za-z0-9])/g,'C($1,$2)');

  const sym={
    '\\varepsilon':'ε','\\epsilon':'ε','\\Gamma':'Γ','\\gamma':'γ','\\mu':'μ','\\sigma':'σ','\\theta':'θ','\\alpha':'α','\\beta':'β','\\lambda':'λ',
    '\\pi':'π','\\rho':'ρ','\\tau':'τ','\\phi':'φ','\\Phi':'Φ','\\Omega':'Ω','\\omega':'ω','\\Delta':'Δ','\\delta':'δ','\\Sigma':'Σ','\\Lambda':'Λ',
    '\\ell':'ℓ','\\infty':'∞','\\partial':'∂','\\nabla':'∇','\\times':'×','\\cdot':'·','\\pm':'±','\\mp':'∓','\\top':'ᵀ','\\succ':'≻',
    '\\neq':'≠','\\leq':'≤','\\le':'≤','\\geq':'≥','\\ge':'≥','\\approx':'≈','\\sim':'∼','\\propto':'∝','\\equiv':'≡',
    '\\mid':'∣','\\in':'∈','\\notin':'∉','\\subseteq':'⊆','\\subset':'⊂','\\cup':'∪','\\cap':'∩','\\emptyset':'∅',
    '\\to':'→','\\rightarrow':'→','\\longrightarrow':'→','\\leftarrow':'←','\\Rightarrow':'⇒','\\Longrightarrow':'⇒','\\leftrightarrow':'↔','\\mapsto':'↦',
    '\\sum':'Σ','\\prod':'Π','\\iint':'∬','\\int':'∫','\\sqrt':'√','\\cdots':'…','\\ldots':'…','\\dots':'…','\\exp':'exp','\\ln':'ln','\\det':'det','\\cos':'cos','\\sin':'sin','\\max':'max'
  };
  Object.entries(sym).sort((a,b)=>b[0].length-a[0].length).forEach(([k,v])=>{ x=x.split(k).join(v); });

  // Roots and common fractions. Handle braced forms plus compact single-token forms.
  x=x.replace(/√\s*\{([^{}]+)\}/g,'√($1)');
  x=x.replace(/\\(?:d?frac)\s*\{([^{}]+)\}\s*\{([^{}]+)\}/g,'($1)/($2)');
  x=x.replace(/\\(?:d?frac)\s*([A-Za-z0-9]+)\s*(√\([^)]*\)|[A-Za-z0-9]+)/g,'($1)/($2)');

  // Limits.
  x=x.replace(/\\lim_\{?([^{}]+)\}?/g,'lim[$1]');

  // Matrix environments: readable rows/columns when KaTeX is unavailable.
  x=x.replace(/\\begin\{(?:p|b|B|v|V)?matrix\}/g,'[')
     .replace(/\\end\{(?:p|b|B|v|V)?matrix\}/g,']')
     .replace(/\\\\/g,'; ')
     .replace(/\s*&\s*/g,', ');

  // Accent-like wrappers.
  x=x.replace(/\\(?:widehat|hat|bar|overline|vec)\s*\{([^{}]+)\}/g,'$1');

  // Scripts: use true Unicode when every symbol has a mapping; otherwise preserve grouping clearly.
  const sub={'0':'₀','1':'₁','2':'₂','3':'₃','4':'₄','5':'₅','6':'₆','7':'₇','8':'₈','9':'₉','a':'ₐ','e':'ₑ','h':'ₕ','i':'ᵢ','j':'ⱼ','k':'ₖ','l':'ₗ','m':'ₘ','n':'ₙ','o':'ₒ','p':'ₚ','r':'ᵣ','s':'ₛ','t':'ₜ','x':'ₓ','+':'₊','-':'₋','=':'₌','(':'₍',')':'₎'};
  const sup={'0':'⁰','1':'¹','2':'²','3':'³','4':'⁴','5':'⁵','6':'⁶','7':'⁷','8':'⁸','9':'⁹','i':'ⁱ','n':'ⁿ','+':'⁺','-':'⁻','=':'⁼','(':'⁽',')':'⁾'};
  const mapped=(v,m)=>[...v].every(c=>Object.prototype.hasOwnProperty.call(m,c))?[...v].map(c=>m[c]).join(''):null;
  x=x.replace(/_\{([^{}]+)\}/g,(_,v)=>mapped(v,sub)??('₍'+v.replace(/-/g,'−')+'₎'));
  x=x.replace(/\^\{([^{}]+)\}/g,(_,v)=>mapped(v,sup)??('⁽'+v.replace(/-/g,'−')+'⁾'));
  x=x.replace(/_([0-9aehijklmnoprstx])/g,(_,v)=>sub[v]||('₍'+v+'₎'));
  x=x.replace(/\^([0-9in+\-=])/g,(_,v)=>sup[v]||('⁽'+v+'⁾'));
  // Any remaining simple script token is grouped visibly rather than leaking raw TeX syntax.
  x=x.replace(/_([A-Za-z][A-Za-z0-9]*)/g,(_,v)=>'₍'+v+'₎');
  x=x.replace(/\^([A-Za-z][A-Za-z0-9]*)/g,(_,v)=>'⁽'+v+'⁾');

  x=x.replace(/[{}]/g,'').replace(/⦃/g,'{').replace(/⦄/g,'}');

  // Never leak a raw TeX command into the learner-facing fallback.
  x=x.replace(/\\([A-Za-z]+)/g,'$1');
  return x.replace(/\s+/g,' ').trim();
}
function renderDynamicMath(node){
  if(!node)return;

  // If KaTeX has arrived since a fallback was shown, upgrade fallback nodes first.
  if(window.katex && typeof window.katex.render==='function'){
    node.querySelectorAll('.math-fallback[data-tex-source]').forEach(el=>{
      const tex=el.dataset.texSource||'';
      const display=el.dataset.displayMath==='true';
      try{
        window.katex.render(tex,el,{throwOnError:false,displayMode:display});
        el.classList.remove('math-fallback','math-fallback-display');
        el.classList.add('math-rendered-v68');
      }catch(e){}
    });
  }

  if(typeof window.renderMathInElement==='function'){
    try{window.renderMathInElement(node,{delimiters:[{left:'$$',right:'$$',display:true},{left:'$',right:'$',display:false}],throwOnError:false});return;}catch(e){}
  }

  // Offline/slow-network fallback: convert only explicit $...$ / $$...$$ text nodes.
  const walker=document.createTreeWalker(node,NodeFilter.SHOW_TEXT,{acceptNode(t){
    const p=t.parentElement;
    if(!p || p.closest('.katex,.math-fallback,script,style,textarea,code,pre,svg,math')) return NodeFilter.FILTER_REJECT;
    return t.nodeValue&&t.nodeValue.includes('$')?NodeFilter.FILTER_ACCEPT:NodeFilter.FILTER_REJECT;
  }});
  const targets=[];let t;while((t=walker.nextNode()))targets.push(t);
  targets.forEach(textNode=>{
    const parts=textNode.nodeValue.split(/(\$\$(?:\\[\s\S]|[^$\\])+?\$\$|(?<!\\)\$(?:\\[\s\S]|[^$\\])+?\$)/g);if(parts.length<2)return;
    const frag=document.createDocumentFragment();
    parts.forEach(part=>{
      let tex=null,display=false;
      if(/^\$\$/.test(part)){tex=part.slice(2,-2);display=true;}
      else if(/^\$/.test(part)){tex=part.slice(1,-1);}
      if(tex!==null){
        const d=document.createElement('span');
        d.className=display?'math-fallback math-fallback-display':'math-fallback';
        d.dataset.texSource=tex; d.dataset.displayMath=String(display);
        d.textContent=latexFallbackText(tex); frag.appendChild(d);
      }else frag.appendChild(document.createTextNode(part));
    });
    textNode.parentNode.replaceChild(frag,textNode);
  });
}
function Rmc(q,opts,correct,note,hint,purpose){return{type:'mc',q,opts,correct,note,hint:hint||'Compare each option with the rule in the teaching card above.',purpose:purpose||'Contrast the competing interpretations.'};}
function Rnum(q,answer,tolerance,note,hint,purpose){return{type:'numeric',q,answer,tolerance:tolerance==null?0.001:tolerance,note,hint:hint||'Write the small pieces first, then combine them.',purpose:purpose||'Rebuild the idea through a small calculation.'};}
function RP(title,rebuild,example,steps){return{title,rebuild,example,steps};}
function repairPackForTitle(rawTitle){
  const t=String(rawTitle||'').toLowerCase();
  // Outcomes, sample spaces, events, notation.
  if(t.includes('random experiment'))return RP('Separate the process from the result.','A random experiment is the process you repeat; an outcome is one result it can produce. Before calculating anything, name those two objects separately.','Draw one card from a bag containing $R$, $R$, $B$. “Draw a card” is the experiment; $R$ or $B$ is an outcome.',[
    Rmc('Fresh case: a spinner is spun once. Which phrase names the experiment?',['the act of spinning once','landing on sector 3','the set {1,2,3,4}'],0,'The experiment is the random process, not one of its results.','Ask: what action is being repeated?'),
    Rmc('A coin is tossed twice and HT is observed. What is HT?',['the experiment','one outcome of the experiment','the probability model'],1,'HT is one exact result of the two-toss experiment.','An outcome is what happened, not the procedure.'),
    Rmc('Which order is most useful when starting a probability problem?',['formula → outcomes → question','experiment → possible outcomes → event of interest','answer → experiment → formula'],1,'First identify the process, then what can happen, then which outcomes answer the question.','Use the same order you would use to build a sample space from scratch.','Transfer the distinction to a new problem.')]);
  if(t.includes('sample space'))return RP('Build the list around the random variable or question.','A sample space is the complete set of outcomes for the experiment as you have chosen to describe it. Different questions can justify different useful representations.','For two coin flips you can list HH, HT, TH, TT. If the random variable is “number of heads,” its possible values are instead 0,1,2.',[
    Rmc('Fresh case: roll one six-sided die. Which set is a complete outcome list?',['{1,2,3,4,5,6}','{even,odd,prime}','{1,6}'],0,'Those six faces exhaust the possible die results.','Complete means nothing the die can show is missing.'),
    Rmc('If $X$ counts defective items among two inspected items, which set is the support of $X$?',['{good,defective}','{0,1,2}','{DD,DG,GD,GG}'],1,'The raw outcomes are combinations of item states; the count variable $X$ can only be 0,1,2.','Ask what numerical values $X$ can return.'),
    Rmc('Why might HH,HT,TH,TT and 0,1,2 both be useful descriptions of the same two-flip experiment?',['they answer different modelling questions','one of them must be mathematically wrong','probability requires exactly one universal representation'],0,'Raw sequences preserve order; the count representation deliberately throws order away.','A representation is useful when it preserves the information the question needs.')]);
  if(t.includes('events let')||t.includes('mutually exclusive')||t.includes('exhaustive'))return RP('An event is a yes/no condition applied to outcomes.','One outcome is one exact result. An event collects every outcome that makes a statement true. Two separate questions then matter: can two events happen together, and do they cover everything?','On a die, $A=\\{2,4,6\\}$ and $B=\\{4,5,6\\}$. They overlap at {4,6}, so they are not mutually exclusive. Their union is {2,4,5,6}, so they are not exhaustive either.',[
    Rmc('Fresh case: on one die roll, $A=\\{1,2\\}$ and $B=\\{3,4\\}$. Can both occur on the same roll?',['yes','no'],1,'They have no shared outcome, so they are mutually exclusive.','Look for an intersection.'),
    Rmc('A quality check labels every item either “pass” or “fail,” with no third label. Do the events pass and fail exhaust the possible outcomes?',['yes','no'],0,'Every item receives one of those two labels, so together the events cover the full sample space.','Ask whether any possible outcome is left outside both events.'),
    Rmc('Events $E$ and $F$ overlap but their union covers every outcome. Which description is correct?',['mutually exclusive but not exhaustive','exhaustive but not mutually exclusive','neither'],1,'Coverage and overlap are separate properties.','Answer the overlap question and the coverage question separately.')]);
  if(t.includes('set notation'))return RP('Translate symbols into ordinary-language actions.','Set notation is shorthand for operations on outcome collections. Read $\\cup$ as OR, $\\cap$ as AND, a superscript $c$ as NOT, and $\\in$ as “is an element of.”','If $A=\\{2,4,6\\}$ and $B=\\{4,5,6\\}$, then $A\\cap B=\\{4,6\\}$ and $A\\cup B=\\{2,4,5,6\\}$.',[
    Rmc('Fresh case: $A=\\{1,3,5\\}$, $B=\\{3,4,5\\}$. What is $A\\cap B$?',['{1,3,4,5}','{3,5}','{1,4}'],1,'The intersection keeps only outcomes shared by both sets.','For $\\cap$, keep only items appearing in both lists.'),
    Rmc('Using the same sets, what is $A\\cup B$?',['{1,3,4,5}','{3,5}','{1,4}'],0,'The union keeps outcomes appearing in either set, without duplicates.','For $\\cup$, combine the lists and remove repeats.'),
    Rmc('If the sample space is {1,2,3,4,5,6} and $A=\\{2,4,6\\}$, what is $A^c$?',['{1,3,5}','{2,4,6}','{}'],0,'The complement contains everything outside $A$.','Start from the full sample space and remove $A$.')]);
  if(t.includes('stop listing outcomes'))return RP('Use structure when enumeration explodes.','Listing is useful for tiny problems because it exposes the structure. Once the number of raw outcomes grows, count or factor repeated patterns instead of writing every sequence.','Ten coin flips have $2^{10}=1024$ raw sequences. To ask for exactly 8 heads, it is better to count the qualifying positions than list all 1024.',[
    Rnum('Fresh calculation: how many raw sequences are possible in 4 binary trials?',16,0,'Each trial has 2 choices, so there are $2^4=16$ sequences.','Use $2\\times 2\\times 2\\times 2$.'),
    Rmc('If you only care about the number of heads in 20 flips, which representation is more efficient?',['list all $1{,}048{,}576 H/T$ strings','use a count variable from 0 through 20','record only the first flip'],1,'The count keeps the information the question needs and discards irrelevant order.','Ask which details matter to the target question.'),
    Rmc('Why do combinations become useful for “exactly $m$ successes”?',['they count qualifying positions without enumerating every sequence','they change the success probability','they make trials dependent'],0,'Combinations compress a large enumeration into a counting formula.','Think of choosing which trial positions contain the successes.')]);

  // Probability meaning, sources, calibration, frequency.
  if(t.includes('four common ways')||t.includes('where can a probability come from'))return RP('Separate the number from the justification for the number.','A probability is a value between 0 and 1. The same value can come from symmetry, a model, observed data, or a stated belief. Those sources are different kinds of evidence.','A fair die gives $P(6)=1/6$ from symmetry. If 170 of 1000 manufactured parts fail, 0.17 is an empirical estimate from data.',[
    Rmc('Fresh case: “52 of 200 customers clicked” supports which kind of probability statement?',['empirical estimate','symmetry argument','logical certainty'],0,'52/200 is computed from observed frequency.','Ask whether data were counted.'),
    Rmc('“Every card in this deck is red, so $P(\\text{red})=1$.” What supports the probability?',['an empirical sample only','a stated model/fact about all possible outcomes','a prior that ignores the deck'],1,'If every possible outcome is red, the event is certain under the stated setup.','Look at the claim about the whole sample space.'),
    Rnum('From 45 successes in 60 observed trials, what is the empirical success proportion?',0.75,0.001,'$45/60=0.75$.','Observed proportion = successes ÷ trials.','Calculate evidence from a new dataset.')]);
  if(t.includes('probability and observed frequency')||t.includes('calibration')||t.includes('near 1 is not'))return RP('A probability describes a process; one finite sample is noisy evidence about it.','Observed frequency can estimate probability, but samples fluctuate. Calibration asks whether predictions of a given probability come true at about that rate across many comparable cases. A high probability is still not a guarantee.','If a well-calibrated model labels 1000 cases “80% likely,” roughly 800 should occur over many such cases—not necessarily exactly 8 of every 10 consecutive cases.',[
    Rnum('Fresh data: an event occurs 18 times in 30 trials. What is the observed frequency?',0.6,0.001,'$18/30=0.60$. This is the sample proportion, not proof of the true parameter.','Divide observed successes by the number observed.'),
    Rmc('A model says 0.9 for an event and the event fails once. Does that single failure prove the model is wrong?',['yes','no'],1,'A 10% failure chance is built into a 0.9 forecast. Calibration is judged over many comparable forecasts.','Probability close to 1 still leaves room for failure.'),
    Rmc('Across 500 cases predicted at 0.70, about 348 occur. What does that suggest?',['reasonable calibration near 0.70','the true probability must be exactly 0.696 forever','probabilities cannot be checked empirically'],0,'$348/500=0.696$, close to 0.70 in a large group.','Compare long-run frequency with the forecast level.')]);
  if(t.includes('normalisation'))return RP('Normalisation is a conservation rule.','If your listed possibilities are mutually exclusive and exhaustive, exactly one must occur. Their probabilities therefore have to add to 1.','A three-outcome model with probabilities 0.20,0.35,0.45 is normalised because they sum to 1.',[
    Rnum('Fresh calculation: a model gives probabilities 0.25, 0.30, and $q$ for three exhaustive outcomes. What must $q$ be?',0.45,0.001,'$q=1-0.25-0.30=0.45$.','The missing probability is whatever remains from 1.'),
    Rmc('Probabilities 0.2,0.5,0.4 are assigned to three mutually exclusive exhaustive outcomes. What is wrong?',['nothing','they sum to more than 1','each must equal 1/3'],1,'$0.2+0.5+0.4=1.1$, so the model cannot be normalised as written.','Add them before interpreting the model.'),
    Rmc('Why does normalisation matter?',['it ensures the model assigns exactly 100% of probability across all possibilities','it forces all outcomes to be equally likely','it removes randomness'],0,'Normalisation concerns total probability, not equal probability.','Ask what total mass a complete probability model must contain.')]);

  // NOT / OR / AND / independence / trees / powers.
  if(t.includes('not means'))return RP('Complement means “everything except $A$.”','$A$ and its complement $A^c$ cannot occur together and together cover the entire sample space. So the probability left outside $A$ is $1-P(A)$.','If a test has 0.12 probability of a false positive, the probability of no false positive is $1-0.12=0.88$.',[
    Rnum('Fresh calculation: $P(A)=0.37$. What is $P(A^c)$?',0.63,0.001,'$1-0.37=0.63$.','Start from total probability 1 and remove $A$.'),
    Rmc('Which relationship makes the complement shortcut valid?',['$A$ and $A^c$ are disjoint and exhaustive','$A$ and $A^c$ are independent','$A$ and $A^c$ have equal probability'],0,'Exactly one of $A$ or $A^c$ must occur.','Think “happens” versus “does not happen.”'),
    Rnum('A component fails with probability 0.04 on one independent day. What is the probability it does not fail that day?',0.96,0.001,'$1-0.04=0.96$.','Use the complement of failure.','Transfer the rule to a new context.')]);
  if(t.includes('or means'))return RP('OR combines routes, but shared outcomes must be counted once.','Adding $P(A)+P(B)$ counts every outcome in $A$ and every outcome in $B$. If an outcome lies in both, it was counted twice, so subtract the overlap once.','If $P(A)=0.5$, $P(B)=0.4$, and $P(A\\cap B)=0.2$, then $P(A\\cup B)=0.5+0.4-0.2=0.7$.',[
    Rnum('A raffle has 20 tickets: 5 blue and 3 gold, and no ticket is both colours. What is $P(\\text{blue or gold})$?',0.4,0.001,'There are 8 qualifying tickets out of 20, so $8/20=0.4$.','Count the disjoint routes first, then divide by the total.'),
    Rnum('Among 100 users, 40 use the app, 35 use the website, and 15 use both. What fraction use at least one of the two?',0.6,0.001,'Count $40+35-15=60$ users, then divide by 100 to get 0.60.','The 15 users in both groups were counted twice and must be removed once.'),
    Rmc('Why is the overlap subtracted?',['because it was counted twice in $P(A)+P(B)$','because $A$ and $B$ must be independent','because probabilities must be negative'],0,'The subtraction is a bookkeeping correction for double counting.','Imagine highlighting $A$ and $B$ on the same Venn diagram.')]);
  if(t.includes('and means')||t.includes('product rule'))return RP('AND follows a sequence of conditions.','To get both $A$ and $B$, first reach $A$, then among those A-cases reach $B$. That is why the product rule is $P(A)\\times P(B\\mid A)$. If independent, the second factor simplifies to $P(B)$.','If 40% enter a shop and 25% of entrants buy, $0.40\\times 0.25=0.10$ of all passers-by both enter and buy.',[
    Rnum('Fresh calculation: $P(A)=0.6$ and $P(B\\mid A)=0.5$. What is $P(A\\cap B)$?',0.3,0.001,'$0.6\\times 0.5=0.30$.','Multiply the chance of reaching $A$ by the conditional chance of continuing to $B$.'),
    Rmc('If $A$ and $B$ are independent, what happens to $P(B\\mid A)$?',['it becomes $P(B)$','it becomes $1-P(B)$','it becomes $P(A)+P(B)$'],0,'Independence means learning $A$ does not change $B$’s probability.','Use the definition of independence.'),
    Rnum('A fair coin is flipped twice. What is $P(H\\text{ on first AND }H\\text{ on second})$?',0.25,0.001,'$0.5\\times 0.5=0.25$.','The two flips are independent, so multiply their head probabilities.')]);
  if(t.includes('independence is not'))return RP('Independence means “learning one does not change the other.”','Mutually exclusive events cannot occur together. If $A$ occurs and makes $B$ impossible, then $P(B\\mid A)=0$, which usually differs from $P(B)$. That is dependence, not independence.','On a single roll, “the die shows 1” and “the die shows 2” are mutually exclusive. Two separate coin flips are independent.',[
    Rmc('Fresh case: A card is drawn. $A=\\text{“heart”}$, $B=\\text{“red”}$. If $A$ occurs, does it change $B$?',['yes—$B$ becomes certain','no—$B$ stays at its original probability'],0,'A heart is always red, so learning $A$ changes the probability of $B$ to 1.','Compare $P(B\\mid A)$ with $P(B)$.'),
    Rnum('If $P(A)=0.4$ and $P(B)=0.3$ and A,B are independent, what must $P(A\\cap B)$ be?',0.12,0.001,'$0.4\\times 0.3=0.12$.','Independence gives the product of the marginal probabilities.'),
    Rmc('Two events have positive probability and cannot happen together. Can they be independent?',['yes','no'],1,'If $A$ occurs, $B$ becomes impossible, so $B$’s probability changes.','For positive-probability events, mutual exclusivity creates dependence.')]);
  if(t.includes('trees make'))return RP('A tree separates sequential AND from alternative OR.','Multiply down one path because the branches happen in sequence. Add different terminal paths when they are alternative, non-overlapping ways to reach the same target.','Supplier A handles 70% with 2% defects; $B$ handles 30% with 5%. Defect via $A$ is $0.7\\times 0.02$, via $B$ is $0.3\\times 0.05$, then the routes add.',[
    Rnum('Fresh calculation: a path has branch probabilities 0.8 then 0.25. What is the path probability?',0.2,0.001,'$0.8\\times 0.25=0.20$.','A full route is an AND sequence.'),
    Rnum('Two disjoint terminal routes to “success” have probabilities 0.20 and 0.15. What is total success probability?',0.35,0.001,'$0.20+0.15=0.35$.','Alternative non-overlapping routes add.'),
    Rmc('Which phrase summarises tree arithmetic?',['add down, multiply across','multiply down, add across alternative routes','subtract down, divide across'],1,'Sequential branches multiply; alternative completed routes add.','Trace one route first, then compare separate routes.')]);
  if(t.includes('repeated independent trials create powers'))return RP('A power is shorthand for repeated multiplication of the same trial probability.','Write one concrete sequence first. Each success contributes $\\mu$, each failure contributes $1-\\mu$, and independence tells you to multiply. Only then compress repeated factors with exponents.','For HHTH with $\\mu=0.7$: $0.7\\times 0.7\\times 0.3\\times 0.7=0.7^3\\times 0.3$.',[
    Rnum('Fresh sequence: with success probability 0.6, what is $P(S,S,F)$ for independent trials?',0.144,0.001,'$0.6\\times 0.6\\times 0.4=0.144$.','Write the three factors before using powers.'),
    Rmc('Why does three successes contribute $\\mu^3$?',['because $\\mu$ is multiplied once for each success','because success probability triples','because there are three possible outcomes'],0,'The exponent counts repeated factors, not added probability.','Expand $\\mu^3$ as $\\mu \\times \\mu \\times \\mu$.'),
    Rnum('With $\\mu=0.8$, what is the probability of the specific sequence S,F,F?',0.032,0.001,'$0.8\\times 0.2\\times 0.2=0.032$.','One success factor and two failure factors.')]);

  // Random variables and support.
  if(t.includes('capital-letter/lowercase'))return RP('Keep the rule separate from one realised value.','Uppercase $X$ names the random variable—the uncertain numerical quantity/rule. Lowercase $x$ names one possible or observed value of that variable.','If $X$ is number of emails tomorrow, $X$ is the random quantity. After tomorrow, $x=7$ might be the observed value.',[
    Rmc('Fresh case: $X$ is tomorrow’s rainfall in mm. After the day ends you record 12.4. Which symbol naturally names 12.4?',['X','x'],1,'The observed numerical value is a lowercase realisation $x$.','Uppercase is the random quantity before observation.'),
    Rmc('In $P(X=3)$, what does the 3 represent?',['one possible value of $X$','the random-variable rule itself','the sample space'],0,'The equation asks for the event that $X$ takes the particular value 3.','Read it as “$X$ equals this realised value.”'),
    Rmc('Which statement keeps the convention straight?',['$X$ may vary; $x$ is one specified value','$x$ is always random; $X$ is always fixed data','$X$ and $x$ mean unrelated quantities'],0,'The notation separates the variable from a particular value.','Say “random variable $X$, value $x$.”')]);
  if(t.includes('random variable is a function'))return RP('Separate three objects: raw outcome → rule → numerical output.','A random variable is the conversion rule. The raw outcome is its input. The number produced is its output. The useful question is not “what letter is $X$?” but “what operation does this rule perform on every possible outcome?”','Suppose delivery outcomes are Early, On time, and Late. Define $Y$ as minutes from schedule: $Y(\\text{Early})=-5$, $Y(\\text{On time})=0$, $Y(\\text{Late})=12$. The words are raw outcomes; $Y$ is the fixed conversion rule; $-5,0,12$ are numerical outputs.',[
    Rnum('Fresh mapping: using the delivery rule above, what number does $Y$ assign to Late?',12,0,'The rule explicitly maps Late to 12.','Read the raw outcome as the input to the rule, then report the numerical output.','Apply a completely different mapping, not a coin-count example.'),
    Rmc('The same physical coin-flip outcomes are kept, but we replace “count heads” with “1 if both flips match, 0 otherwise.” What changed?',['the random-variable rule changed','the raw sample space disappeared','the coin became biased'],0,'A different mapping on the same raw outcomes defines a different random variable.','Keep the experiment fixed and ask what mathematical rule was replaced.','See that a random variable is defined by its mapping, not by the experiment alone.'),
    Rmc('Which condition must any valid random-variable rule satisfy?',['each raw outcome is assigned exactly one numerical value','every numerical value must come from exactly one raw outcome','all assigned numbers must be probabilities'],0,'A function gives one output for each input. Several inputs may still share an output.','Focus on the defining property of a function: one output per input.','Generalise the mapping idea beyond the original toy wording.')]);
  if(t.includes('support is the set'))return RP('Support describes the numerical values a random variable can take; for continuous variables, use the neighbourhood definition rather than point probability.','Once the random variable is defined, its support is the set of values the rule can actually return. Build it by asking what the smallest, next, and largest possible outputs are.','If $X$ counts defects among two items, $X$ can be 0,1,2. The raw outcomes GG,GD,DG,DD are not the support of $X$.',[
    Rmc('A traffic signal is encoded as $Y=0$ for red, 1 for amber, and 2 for green. What is the support of $Y$?',['{0,1,2}','{red,amber,green}','all integers'],0,'Support lists the numerical outputs the random-variable rule can produce.','Translate the raw labels through the encoding rule.'),
    Rmc('A temperature alarm variable $Z$ can return only $-1$, 0, or +1. Which proposed observation is outside its support?',['0','1','2'],2,'The rule never outputs 2.','Use the variable’s output rule, not the physical story.'),
    Rmc('If $X$ has support {0,1,2} and $Z=2X$, what is the support of $Z$?',['{0,1,2}','{0,2,4}','{2,3,4}'],1,'Transform each allowed $X$ value through $Z=2X$.','Apply the transformation to every support value.')]);
  if(t.includes('indicator variables'))return RP('An indicator turns a yes/no event into 1 or 0.','The rule is simple: output 1 when the event is true and 0 when it is false. That lets event counts become sums of ordinary numbers.','If $I_i=1$ when customer $i$ buys and 0 otherwise, then $I_1+\\ldots+I_n$ is the number of buyers.',[
    Rmc('Fresh case: $I=1$ if a die roll is even, 0 otherwise. What is I when the roll is 5?',['0','1','5'],0,'Five is not even, so the indicator returns 0.','Indicators report whether the condition is true.'),
    Rnum('For rolls 2,5,6,3 with $I=1$ for even, what is $I_1+I_2+I_3+I_4$?',2,0,'The indicators are 1,0,1,0, which sum to 2.','Convert each outcome to 0 or 1 before adding.'),
    Rmc('Ten items have indicators $I_1,\\ldots,I_{10}$, where $I_i=1$ exactly when item $i$ is defective. What does $I_1+\\cdots+I_{10}$ return?',['the number of defective items','the probability that every item is defective','the severity of the worst defect'],0,'Adding 0/1 indicators counts how many conditions are true.','Imagine replacing every defective item by 1 and every non-defective item by 0.')]);
  if(t.includes('distribution describes'))return RP('Define the random variable before choosing its distribution.','A distribution assigns probability to the possible values of a particular random variable. If you redefine the variable, you may need a different distribution even when the underlying experiment is unchanged.','Three coin flips can produce a Bernoulli variable for “first flip is head” or a Binomial count for “number of heads.” Same experiment, different $X$.',[
    Rmc('Fresh case: one die roll. $X=\\text{“}\\text{is}$ the roll six?” Which support fits $X$?',['{0,1}','{1,2,3,4,5,6}','all real numbers'],0,'This definition creates a binary indicator variable.','Use the variable definition, not the physical object, to find support.'),
    Rmc('On the same die, $Y$ = the face value. Is $Y$ the same random variable as $X$?',['yes','no'],1,'$Y$ keeps six possible values; $X$ compresses the outcome into two values.','Compare what each rule returns.'),
    Rmc('The same three coin flips are used to define $X$ = number of heads and $Z=1$ if at least one head occurs, 0 otherwise. Can $X$ and $Z$ have different distributions even though the underlying experiment is the same?',['yes—because they are different random variables with different supports','no—the physical experiment uniquely fixes one distribution for every variable'],0,'A distribution belongs to a defined random variable, not to the physical experiment by itself.','Compare what each rule outputs.')]);
  if(t.includes('transformations create'))return RP('A transformation applies a new rule to every possible value.','If $Y=g(X)$, take each allowed $X$ value, run it through $g$, and collect the resulting $Y$ values. Probabilities move with the values that generated them.','If $X\\in \\{0,1,2\\}$ and $Y=X+10$, then $Y\\in \\{10,11,12\\}$.',[
    Rmc('Fresh case: $X\\in \\{-1,0,1\\}$ and $Y=X^2$. What is $Y$’s support?',['$\\{-1,0,1\\}$','{0,1}','{1,2,3}'],1,'Squaring $-1$ and 1 both gives 1, while 0 gives 0.','Transform each support point and remove duplicates.'),
    Rnum('If $X=3$ and $Y=2X+1$, what realised value does $Y$ take?',7,0,'$2\\times 3+1=7$.','Apply the transformation to the realised value.'),
    Rmc('Can a transformation make two different $X$ values become one $Y$ value?',['yes','no'],0,'Non-one-to-one transformations such as squaring can merge values.','Consider $X=-1$ and $X=1$ under $Y=X^2$.')]);

  // Discrete / continuous / PMF / PDF / CDF.
  if(t.includes('can i list the possible values'))return RP('Ask whether allowed values come in separated steps or fill intervals.','Discrete does not mean “integer” and continuous does not mean “has decimals.” Focus on the model’s allowed values.','Number of calls is discrete. Exact waiting time is continuous. A rounded temperature record can be discrete even though physical temperature is continuous.',[
    Rmc('Fresh case: number of goals in a match is:',['discrete','continuous'],0,'The possible counts are separated: 0,1,2,…','Ask whether values between 2 and 3 goals are allowed.'),
    Rmc('Exact time until a bus arrives is modelled as:',['discrete','continuous'],1,'Any value in an interval of time can be possible in the model.','Imagine zooming between 4.2 and 4.3 minutes.'),
    Rmc('A sensor reports temperature only to the nearest whole degree. The recorded variable is:',['discrete, even though the underlying physical quantity is continuous','continuous because temperature is always continuous'],0,'The measurement rule determines the recorded variable’s allowed values.','Separate phenomenon from recording scheme.')]);
  if(t.includes('pmf:'))return RP('A PMF is a lookup table for discrete point probabilities.','For each allowed discrete value $x$, $p_X(x)$ tells you $P(X=x)$. Valid PMF values are nonnegative and sum to 1 across the support.','If $X\\in \\{0,1,2\\}$ with PMF 0.2,0.5,0.3, then $P(X=1)=0.5$ and $P(X\\ge 1)=0.5+0.3=0.8$.',[
    Rnum('Fresh PMF: $p(0)=0.1$, $p(1)=0.6$, $p(2)=0.3$. What is $P(X=2)$?',0.3,0.001,'Read the probability directly from the PMF at $x=2$.','A PMF gives probability mass at exact discrete points.'),
    Rnum('Using that PMF, what is $P(X\\ge 1)$?',0.9,0.001,'$p(1)+p(2)=0.6+0.3=0.9$.','Add the masses of the values that satisfy the event.'),
    Rmc('Which candidate could be a valid PMF on {0,1}?',['$p(0)=0.4,p(1)=0.6$','$p(0)=0.8,p(1)=0.8$','$p(0)=-0.1,p(1)=1.1$'],0,'PMF masses must be nonnegative and sum to 1.','Check both constraints.')]);
  if(t.includes('pdf:'))return RP('Turn density height into probability by giving it width.','For a continuous variable, $f_X(x)$ is a height. Probability appears only after that height is accumulated across an interval. For a flat section, the area is literally height × width.','Imagine a flat density of height 0.25 from $x=0$ to $x=4$. The full rectangle has area $0.25\\times 4=1$. The interval from $x=1$ to $x=3$ has width 2, so its probability is $0.25\\times 2=0.5$.',[
    Rmc('A flat density has the same height across two intervals. Interval $B$ is twice as wide as interval $A$. How do their probabilities compare?',['$B$ has twice the probability of $A$','they have the same probability because the height is the same','$A$ has twice the probability of $B$'],0,'With the same height, area grows in direct proportion to width.','Picture two rectangles with equal height but different widths.','Move from density height to interval area.'),
    Rnum('A flat density has height 0.20 on an interval of width 3. What probability lies in that interval?',0.6,0.001,'Area = $\\text{height}\\times\\text{width}=0.20\\times 3=0.60$.','Do not use the height alone; multiply by interval width.','Build probability from a rectangle rather than from a point.'),
    Rmc('Why is $f_X(2)=0.8$ not enough by itself to tell you $P(1.9\\lt X\\lt2.1)$?',['because probability also depends on the width and shape of the density across that interval','because a density can never be used for probability','because 0.8 must first be rounded to 1'],0,'A single height does not determine the area of a whole interval.','Ask what region must be accumulated, not only what the curve does at one point.','Transfer the area idea to a nonzero interval.')]);
  if(t.includes('exact values are impossible'))return RP('Zero probability at one exact point does not mean the value cannot occur.','For a continuous model, an exact point has zero width. Zero width gives zero area, so $P(X=x)=0$. The model still allows values arbitrarily close to $x$—and an observed measurement can equal $x$ after finite rounding.','A dart landing position is continuous. The probability of landing at exactly $x=0.500000\\ldots$ is zero, but the probability of landing between 0.49 and 0.51 can be positive.',[
    Rmc('A continuous waiting time has positive density near 5 minutes. Which statement is correct?',['$P(X=5\\text{ exactly})=0$, but a small interval around 5 can have positive probability','$P(X=5\\text{ exactly})$ must equal the density height','5 minutes is impossible'],0,'Point probability is zero; interval probability can be positive.','Separate “zero probability at one mathematical point” from “outside the support.”'),
    Rmc('If $P(X=2)=0$ for a continuous variable, what would show that 2 is actually outside the support?',['the density is zero throughout some neighbourhood around 2','the density at nearby values is positive','the CDF is defined at 2'],0,'Support is about where the distribution can place mass in neighbourhoods, not about point probability alone.','Check a region around the point.'),
    Rnum('A flat density has height 0.5 near $x=2$. What is the probability of the interval $1.99\\lt X\\lt 2.01$?',0.01,0.0002,'The width is 0.02, so area = $0.5\\times 0.02=0.01$.','Give the point a small width and compute area.')]);
  if(t.includes('density can be greater'))return RP('A density height can exceed 1 because height is not probability.','For a continuous distribution, the rule is about total area. A tall density can still be valid if it is narrow enough. For a flat density, probability over an interval equals height × width.','Suppose a density is flat at height 0.5 from $x=0$ to $x=2$. The full area is 1. Over $0\\le X\\le 1$, the width is 1, so the probability is 0.5—not 1.',[
    Rmc('A flat density has height 3. Which extra fact do you need before deciding whether it is valid?',['the width of the region carrying that density','whether 3 is less than 100','whether the random variable is discrete'],0,'Validity depends on total area, so height must be considered together with width.','Ask what area the density creates.'),
    Rnum('A density is flat at height 0.25 from $x=0$ to $x=4$. What is $P(1\\le X\\le 3)$?',0.5,0.001,'The interval width is 2. Area = $0.25\\times 2=0.5$.','Find width first, then multiply by density height.','Transfer the same rectangle idea to a different interval.'),
    Rmc('A flat density is made twice as tall while it must still have total area 1. What must happen to the width of its support?',['it must be halved','it must be doubled','it can stay unchanged'],0,'For a rectangle, $\\text{height}\\times\\text{width}$ must remain 1. Doubling height therefore requires halving width.','Use conservation of total area rather than treating height as probability.')]);
  if(t.includes('cdf gives'))return RP('A CDF accumulates probability from the left up to a cutoff.','$F_X(x)=P(X\\le x)$. As $x$ moves right, the CDF can stay flat or increase but cannot decrease. Interval probabilities come from differences of CDF values.','If $F(7)=0.80$ and $F(3)=0.25$, then $P(3\\lt X\\le 7)=0.80-0.25=0.55$.',[
    Rnum('Fresh CDF values: $F(10)=0.72$ and $F(4)=0.20$. What is $P(4\\lt X\\le 10)$?',0.52,0.001,'$0.72-0.20=0.52$.','Subtract accumulated probability at the lower cutoff from the upper cutoff.'),
    Rmc('Which statement must every CDF satisfy?',['it never decreases as $x$ increases','it integrates to 1 over $x$','it is always bell-shaped'],0,'Accumulated probability cannot be lost as the cutoff expands.','Think of adding more allowed outcomes as $x$ moves right.'),
    Rmc('For a discrete variable, why can a CDF have jumps?',['a point can carry positive probability mass','density is always greater than 1','the variable becomes continuous at the jump'],0,'Crossing a discrete support point adds that point’s probability all at once.','Connect PMF mass to cumulative probability.')]);

  // Expectation / variance / SD.
  if(t.includes('expectation is'))return RP('Expectation is a probability-weighted average of possible values.','Multiply each possible value by how likely it is, then add. Values with more probability pull the long-run average more strongly.','If $X$ is 0 with probability 0.25 and 4 with probability 0.75, $\\mathbb E[X]=0\\times 0.25+4\\times 0.75=3$.',[
    Rnum('A game pays 0 with probability 0.75 and 8 with probability 0.25. What is the long-run average payout per play?',2,0.001,'$0\\times 0.75+8\\times 0.25=2$.','Treat expectation as the average payout over many repetitions.'),
    Rmc('Why is expectation not necessarily an actually possible outcome?',['it is an average location, not a guarantee of one realised value','it must always be in the support','it ignores probabilities'],0,'The weighted average can fall between discrete support points.','Think of an average of many repetitions.'),
    Rnum('A fair die has expected value 3.5. If you roll it once, what probability is assigned to the exact outcome 3.5?',0,0,'3.5 is not a die face; expectation is a long-run centre, not an outcome.','Separate “average location” from “possible realised value.”')]);
  if(t.includes('average distance')||t.includes('variance is expected squared')||t.includes('units problem'))return RP('Spread needs distances that do not cancel.','Raw deviations $x-\\mu$ can be positive or negative and average to zero. Squaring makes every contribution nonnegative. Variance averages those squared deviations; standard deviation takes the square root to return to original units.','For values 8 and 12 with mean 10, deviations are $-2$ and +2. Squared deviations are 4 and 4, so variance is 4 and SD is 2.',[
    Rnum('Fresh set: values 3 and 7 have mean 5. What is the average of the raw signed deviations?',0,0,'The deviations are $-2$ and +2; they cancel to 0.','Compute $x-\\text{mean}$ before thinking about spread.'),
    Rnum('For the same values 3 and 7, what is the population variance?',4,0.001,'Squared deviations are 4 and 4; their average is 4.','Square each deviation, then average.'),
    Rnum('What is the standard deviation when variance is 4?',2,0.001,'$\\operatorname{SD}=\\sqrt{4}=2$, returning to the original units.','Take the square root of variance.')]);
  if(t.includes('computational identity'))return RP('The shortcut $\\mathbb E[X^2]-\\mathbb E[X]^2$ is the expanded variance formula.','It gives the same variance as averaging $(X-\\mu)^2$, but often needs fewer repeated steps. The order matters: square the mean only after computing it.','If $\\mathbb E[X^2]=13$ and $\\mathbb E[X]=3$, $\\operatorname{Var}(X)=13-9=4$.',[
    Rnum('Fresh calculation: $\\mathbb E[X^2]=20$ and $\\mathbb E[X]=4$. What is $\\operatorname{Var}(X)$?',4,0.001,'$20-4^2=20-16=4$.','Use $\\mathbb E[X^2]-(\\mathbb E[X])^2$.'),
    Rmc('Which quantity is squared in the second term?',['the expectation $\\mathbb E[X]$','the variance','every probability'],0,'The term is $(\\mathbb E[X])^2$.','Read the parentheses before squaring.'),
    Rnum('If $\\mathbb E[X]=2$ and $\\operatorname{Var}(X)=5$, what must $\\mathbb E[X^2]$ be?',9,0.001,'$5=\\mathbb E[X^2]-4$, so $\\mathbb E[X^2]=9$.','Rearrange the identity.')]);
  if(t.includes('variance adds for independent'))return RP('Independent sources of uncertainty add their variances.','For independent $X$ and $Y$, $\\operatorname{Var}(X+Y)=\\operatorname{Var}(X)+\\operatorname{Var}(Y)$. Standard deviations do not add directly; combine variances first, then take a square root.','If SDs are 3 and 4 independently, variances are 9 and 16; total variance 25 gives SD 5.',[
    Rnum('Two independent error sources have combined variance 13. If one source contributes variance 4, what variance must the other contribute?',9,0.001,'Independent variances add, so the missing contribution is $13-4=9$.','Use the additive rule in reverse.'),
    Rmc('Why is simply adding independent standard deviations usually wrong?',['because independence makes variances add, so the combined SD is the square root of the summed variances','because standard deviation can never be combined','because only means may be added'],0,'Variance is the additive quantity under independence.','Think: square → add → square root.'),
    Rmc('Why can SDs not generally be added directly?',['variance, not SD, is the additive quantity under independence','SD can be negative','independence makes spread disappear'],0,'The additive rule is about squared spread.','Convert SD to variance before combining.')]);
  if(t.includes('distribution variance versus'))return RP('Distinguish a population/model quantity from an estimate computed from data.','A distribution can have a true variance parameter. A finite sample gives an estimate of that quantity, and different samples can produce different estimates.','If repeated samples come from the same Gaussian, each sample variance can differ even though the underlying model variance is fixed.',[
    Rmc('Fresh case: two samples from the same population give sample variances 4.8 and 5.3. Is that possible?',['yes','no'],0,'Sampling variability makes estimates differ.','An estimate is random because the sample is random.'),
    Rmc('Which quantity is fixed in a model but unknown to the analyst?',['the population variance parameter','the particular sample variance after data are observed'],0,'The parameter belongs to the distribution; the statistic is computed from sampled data.','Separate model truth from data summary.'),
    Rmc('Why use many observations to estimate variance?',['more data usually stabilise the estimate','one observation determines spread perfectly','variance is impossible to estimate'],0,'Spread cannot be learned reliably from almost no variation information.','Think about how unstable a tiny sample can be.')]);

  // Joint / marginal / conditional / Bayes.
  if(t.includes('joint distribution'))return RP('A joint distribution keeps combinations of two variables.','Instead of asking only about $X$ or only about $Y$, a joint probability assigns probability to pairs such as $(X=x,Y=y)$. Rows and columns can later be summed to recover marginals.','A table of $\\text{Weather}\\times\\text{Umbrella}$ can tell you $P(\\text{rain AND umbrella})$ in one cell.',[
    Rnum('Fresh joint table cell: $P(X=1,Y=1)=0.18$. What is the probability of that exact pair?',0.18,0.001,'A joint cell is already the probability of both conditions together.','Read the pair as an AND event.'),
    Rmc('What information does a joint distribution preserve?',['how variables occur together','only the mean of $X$','only one variable at a time'],0,'Joint structure records combinations and dependence.','Think of table cells indexed by both variables.'),
    Rmc('What operation turns a joint table into a marginal for $X$?',['sum across $Y$ values for each $X$','multiply all cells','keep only the largest cell'],0,'Marginalisation sums away the variable you no longer want.','Hold $X$ fixed and collect every possible $Y$ route.')]);
  if(t.includes('marginal probability'))return RP('Marginalisation means keep one variable and account for every value of the other.','For a discrete joint table, hold $X$ fixed and sum the joint probabilities over all $Y$. You are not conditioning on $Y$; you are removing it from the final question.','If $P(X=1,Y=0)=0.2$ and $P(X=1,Y=1)=0.3$, then $P(X=1)=0.5$.',[
    Rnum('Fresh table: $P(X=a,Y=0)=0.12$, $P(X=a,Y=1)=0.28$. What is $P(X=a)$?',0.4,0.001,'$0.12+0.28=0.40$.','Add all $Y$ routes compatible with $X=a$.'),
    Rmc('When marginalising $Y$, what happens to $Y$?',['its possible values are summed/integrated over','one $Y$ value is treated as observed evidence','$Y$ becomes independent'],0,'Marginalisation removes $Y$ by accounting for every possible value.','Contrast “sum over” with “condition on.”'),
    Rmc('Which question is marginal?',['What is $P(X=1)$, regardless of $Y$?','What is $P(X=1\\mid Y=0)$?','What is $P(X=1,Y=0)$?'],0,'“Regardless of $Y$” signals that $Y$ should be summed away.','Look for the variable absent from the final probability statement.')]);
  if(t.includes('conditioning means'))return RP('Conditioning changes the reference group.','$P(A\\mid B)$ asks: among cases where $B$ is known to be true, what fraction also satisfy $A$? Restrict to $B$ first, then renormalise so the B-world totals 1.','In 100 people, 40 exercise and 20 both exercise and cycle. Among exercisers, $P(\\text{cycle}\\mid\\text{exercise})=20/40=0.5$.',[
    Rnum('Fresh case: 30 of 120 customers use coupons; 18 of those 30 also buy item $A$. What is $P(A\\mid\\text{coupon})$?',0.6,0.001,'$18/30=0.60$.','The denominator is the conditioned group, not the full 120.'),
    Rmc('What changes when you condition on $B$?',['the sample space is restricted to B-cases and probabilities are rescaled','$B$ is ignored','$A$ and $B$ become independent'],0,'Conditioning changes the reference population.','Imagine filtering the dataset to rows satisfying $B$.'),
    Rmc('Which denominator belongs in $P(A\\mid B)$?',['$P(B)$','$P(A)$','$1-P(B)$'],0,'$P(A\\mid B)=P(A\\cap B)/P(B)$.','The denominator is the evidence/reference group.')]);
  if(t.includes('law of total probability'))return RP('Add all mutually exclusive routes through a hidden partition.','If $B_1,\\dots,B_k$ split the sample space, event $A$ can occur through any one route $B_i$. Compute each route $P(A\\mid B_i)\\,P(B_i)$, then add them.','Two factories make 60% and 40% of items with defect rates 1% and 3%. Overall defect $=0.6\\times 0.01+0.4\\times 0.03=0.018$.',[
    Rnum('Fresh routes: group 1 is 70% with 10% success; group 2 is 30% with 40% success. Overall success probability?',0.19,0.001,'$0.7\\times 0.1+0.3\\times 0.4=0.07+0.12=0.19$.','Multiply within each route, then add across groups.'),
    Rmc('Why must the route groups form a partition?',['so every case is counted exactly once','so all groups have equal probability','so outcomes become independent'],0,'A partition is exhaustive and non-overlapping.','Total probability is careful route accounting.'),
    Rmc('Which pattern matches total probability?',['multiply down each route, then add routes','add within each route, then multiply routes','subtract all conditional probabilities'],0,'It is the same tree logic used earlier.','Trace each hidden route separately.')]);
  if(t.includes("bayes' theorem")||t.includes('prior × likelihood'))return RP('Bayes reverses a conditional question by reweighting hypotheses with evidence.','Start with prior plausibility of each hypothesis. Multiply by how compatible the observed evidence is under that hypothesis. Then divide by total evidence so the resulting posterior probabilities sum to 1.','A rare disease can still have a low posterior probability after a positive test if false positives are common relative to the low prior prevalence.',[
    Rnum('Fresh two-hypothesis weights: $\\text{prior}\\times\\text{likelihood}$ gives 0.12 for $H_1$ and 0.03 for $H_2$. What posterior probability belongs to $H_1$?',0.8,0.001,'Normalise: $0.12/(0.12+0.03)=0.80$.','Posterior = one hypothesis weight ÷ total weight.'),
    Rmc('In Bayes, what does the likelihood measure?',['how compatible the observed data are under a proposed hypothesis/parameter','the probability the hypothesis was true before data','the final normalising constant only'],0,'Likelihood scores the data under each candidate explanation.','Keep “probability of data given hypothesis” separate from “probability of hypothesis given data.”'),
    Rmc('Why divide by evidence/total weight?',['to normalise posterior probabilities so they sum to 1','to make the prior disappear','to force every hypothesis to be equally likely'],0,'The denominator rescales the updated weights into probabilities.','Add all unnormalised hypothesis weights first.')]);
  if(t.includes('continuous marginalisation'))return RP('Integration is continuous summation.','When the variable being removed can take continuously many values, you cannot add a finite list of joint probabilities. Instead integrate the joint density over all values of that variable.','To get the marginal density of $X$ from $f(x,y)$, integrate $f(x,y)$ over every possible $y$.',[
    Rmc('Fresh concept check: marginalising a discrete $Y$ uses a sum. Marginalising a continuous $Y$ uses:',['an integral','a factorial','a maximum'],0,'An integral accumulates density over continuously many possible $y$ values.','Use the continuous analogue of summation.'),
    Rmc('When computing $f_X(x)=\\int f_{X,Y}(x,y)\\,dy$, which variable remains fixed?',['x','y','neither'],0,'You want a function of $x$, so $x$ remains while $y$ is integrated away.','The variable absent from the final marginal is the one you integrate over.'),
    Rmc('What is the conceptual job of the integral here?',['account for every possible hidden $y$ value','select one observed $y$ value','make $X$ and $Y$ independent'],0,'Marginalisation accumulates all routes through $y$.','Think “regardless of $Y$.”')]);

  // Bernoulli / Binomial.
  if(t.includes('compact formula from the two obvious cases'))return RP('Build the Bernoulli formula as an on/off switch, not as a memorised expression.','Write the two cases first: when $x=1$ the answer must be $\\mu$; when $x=0$ it must be $1-\\mu$. The exponents $x$ and $1-x$ are chosen only to switch the unwanted factor to power 0.','If $x=1$, $\\mu^x(1-\\mu)^{1-x}=\\mu^1(1-\\mu)^0=\\mu$. If $x=0$, it becomes $\\mu^0(1-\\mu)^1=1-\\mu$.',[Rmc('Fresh case: when $x=0$, what should the Bernoulli PMF return?',['$1-\\mu$','$\\mu$','0 always'],0,'Failure has probability $1-\\mu$.','Start from the two-case definition.'),Rmc('When $x=1$, what happens to the factor $(1-\\mu)^{1-x}$?',['its exponent becomes 0, so the factor becomes 1','it becomes negative','it becomes $\\mu$'],0,'$1-x=0$ when $x=1$.','Evaluate the exponent before the factor.'),Rnum('With $\\mu=0.7$ and $x=0$, what probability does the Bernoulli formula return?',0.3,0.001,'It returns $1-0.7=0.3$.','Use the failure case.')]);
  if(t.includes('derive the mean from the definition')||t.includes('derive variance using'))return RP('Derive Bernoulli moments from its two possible values.','Expectation is a weighted average over $x=0$ and $x=1$. Because 0 contributes nothing, $\\mathbb E[X]=\\mu$. For variance, use $X^2=X$ on {0,1}, so $\\mathbb E[X^2]=\\mu$ and $\\operatorname{Var}(X)=\\mu-\\mu^2=\\mu (1-\\mu)$.','At $\\mu=0.25$, mean $=0.25$ and variance $=0.25\\times 0.75=0.1875$.',[Rnum('Fresh calculation: $\\mu=0.6$. What is $\\mathbb E[X]$ for Bernoulli $X$?',0.6,0.001,'The mean equals $\\mu$.','Compute $0\\times (1-\\mu)+1\\times \\mu$.'),Rmc('For a Bernoulli variable, why does the second moment $\\mathbb E[X^2]$ collapse to the same value as $\\mathbb E[X]$?',['because squaring either allowed value, 0 or 1, leaves it unchanged','because every Bernoulli variable has variance zero','because $\\mu$ is always 1'],0,'The identity $X^2=X$ holds point-by-point on the Bernoulli support.','Check $0^2$ and $1^2$ rather than memorising the result.'),Rmc('Which Bernoulli variable is more variable: $\\mu=0.5$ or $\\mu=0.05$?',['$\\mu=0.5$','$\\mu=0.05$','they have equal variance'],0,'$\\mu (1-\\mu)$ is largest near 0.5 and small near 0 or 1.','Think about which coin is hardest to predict on one trial.')]);
  if(t.includes('from probability to likelihood'))return RP('Likelihood reverses which quantity is allowed to vary.','After $x$ is observed, keep $x$ fixed and compare candidate $\\mu$ values. The Bernoulli expression is numerically the same, but now it is a function of $\\mu$ rather than a probability distribution over $x$.','Observed $x=1$ gives $L(\\mu)=\\mu$; observed $x=0$ gives $L(\\mu)=1-\\mu$.',[Rmc('Fresh case: $x=1$ is observed. Which $\\mu$ gives greater likelihood?',['0.9','0.2'],0,'A success is more compatible with higher $\\mu$.','For $x=1$, $L(\\mu)=\\mu$.'),Rmc('Observed $x=0$. Which $\\mu$ is favoured?',['0.8','0.1'],1,'A failure is more compatible with lower success probability.','For $x=0$, $L(\\mu)=1-\\mu$.'),Rmc('What is fixed in a likelihood calculation after observing data?',['the observed data','the candidate parameter $\\mu$','nothing'],0,'Likelihood compares parameters while data stay fixed.','Ask what has already been observed.')]);
  if(t.includes('more worked examples — change the story')||t.includes('practical computation and diagnostics'))return RP('Transfer the Bernoulli structure across different stories.','Ignore the story label and look for one trial with exactly two outcomes. Define success, identify $\\mu$, and then check whether independence or repeated-trial assumptions are being introduced.','Fraud/no fraud, pass/fail, click/no click, and defect/no defect can all be Bernoulli observations when considered one trial at a time.',[Rmc('Fresh case: one transaction is either fraudulent or legitimate. Suitable one-trial model?',['Bernoulli','Gaussian','Dirichlet'],0,'One binary outcome is Bernoulli.','Count possible outcomes for one trial.'),Rnum('If fraud probability is 0.03, what is legitimate probability?',0.97,0.001,'$1-0.03=0.97$.','Use the complement.'),Rmc('What diagnostic question matters before multiplying across many transactions?',['are the trials reasonably independent with a common probability?','are the labels alphabetically ordered?','is $\\mu$ an integer?'],0,'Repeated Bernoulli/Binomial logic needs assumptions about trial structure.','Check the data-generating process.')]);
  if(t==='6. mean and spread')return RP('Binomial mean and spread come from adding independent Bernoulli indicators.','A Binomial count $M$ is $X_1+\\dots+X_N$. Means add to $N\\mu$. Under independence, variances add to $N\\mu (1-\\mu)$, and SD is its square root.','For $N=25$, $\\mu=0.4$: mean $=10$, variance $=6$, $\\operatorname{SD}\\approx 2.45$.',[Rnum('Fresh calculation: $N=50$, $\\mu=0.2$. What is $\\mathbb E[M]$?',10,0.001,'$50\\times 0.2=10$.','Use $N\\mu$.'),Rnum('For the same model, what is $\\operatorname{Var}(M)$?',8,0.001,'$50\\times 0.2\\times 0.8=8$.','Use $N\\mu (1-\\mu)$.'),Rnum('What is the SD?',Math.sqrt(8),0.01,'$\\sqrt{8}\\approx 2.83$.','Take the square root of variance.')]);
  if(t.includes('more worked examples — learn the shapes through decisions'))return RP('Use Beta by separating the posterior mean from uncertainty.','For any $\\operatorname{Beta}(a,b)$, first compute $a/(a+b)$ for the mean direction, then inspect $a+b$ for concentration. Decisions should reflect both the posterior mean and how uncertain the parameter remains.','$\\operatorname{Beta}(3,2)$ and $\\operatorname{Beta}(30,20)$ share mean 0.6, but the second supports more confident decisions.',[Rnum('Fresh case: $\\operatorname{Beta}(9,6)$. What is its mean?',0.6,0.001,'$9/15=0.6$.','Compute $a/(a+b)$.'),Rmc('Which is more uncertain around mean 0.6?',['$\\operatorname{Beta}(3,2)$','$\\operatorname{Beta}(30,20)$'],0,'Lower total concentration is wider.','Compare $a+b$.'),Rmc('Why can two same-mean Betas imply different decisions?',['their uncertainty/concentration can differ','their support is different','one is not normalised'],0,'Decision risk depends on uncertainty as well as centre.','Use both mean and spread.')]);
  if(t.includes('more worked examples — move beyond toy labels'))return RP('Transfer Multinomial reasoning to real count vectors.','Identify $N$, the $K$ category probabilities, and the observed count vector. Check that counts sum to $N$ before applying coefficient/probability calculations.','Traffic sources, product choices, and survey response categories all share the same count-vector structure.',[Rmc('Fresh counts (12,8,10). What is $N$?',['30','12','3'],0,'Add all category counts.','Counts must sum to $N$.'),Rnum('If $N=30$ and category-2 count is 9, what is its MLE probability?',0.3,0.001,'$9/30=0.3$.','Observed proportion estimates $\\mu_2$.'),Rmc('What assumption should be checked before ordinary Multinomial modelling?',['trials share one probability vector and are suitably independent','counts can be negative','categories must be ordered'],0,'Ordinary Multinomial uses a common $\\mu$ vector.','Check whether probabilities vary across groups.')]);
  if(t.includes('when ordinary multinomial is not enough'))return RP('Ordinary Multinomial can be too rigid when category probabilities vary or trials cluster.','The standard model assumes one fixed $\\mu$ vector and independent categorical trials. Extra heterogeneity creates more count variability than that model predicts. A Dirichlet–Multinomial is one common extension.','Different stores may have different product-share vectors; pooling them under one fixed Multinomial can understate variability.',[Rmc('Fresh case: each school has its own category proportions. Which model can represent between-school probability variation?',['Dirichlet–Multinomial','one fixed Multinomial only'],0,'The Dirichlet layer lets $\\mu$ vary across groups.','Ask whether the probability vector itself changes.'),Rmc('What symptom suggests overdispersion?',['observed count variation exceeds fixed-Multinomial predictions','all counts equal expectations exactly','only two categories'],0,'Extra heterogeneity inflates variability.','Compare observed spread with model spread.'),Rmc('Does overdispersion mean the Multinomial PMF is algebraically wrong?',['no—the assumptions may be wrong for the data','yes—the coefficient is invalid'],0,'A correct model formula can still be a poor model for a process.','Separate mathematics from modelling assumptions.')]);
  if(t.includes('more worked examples — simplex intuition under pressure'))return RP('Keep Dirichlet reasoning anchored to the simplex constraints.','Every example should preserve nonnegative components summing to 1. Then use $\\alpha$ ratios for mean direction and $\\alpha_0$ for confidence.','When one posterior $\\alpha$ component grows after repeated observations, its predictive share rises while the whole vector remains normalised.',[Rnum('Fresh $\\alpha=(4,3,3)$. What is mean probability for category 1?',0.4,0.001,'$4/10=0.4$.','Divide $\\alpha_1$ by $\\alpha_0$.'),Rmc('Which vector is valid?',['(0.6,0.1,0.3)','$(0.6,0.5,-0.1)$'],0,'Valid probability components are nonnegative and sum to 1.','Check simplex constraints.'),Rmc('If $\\alpha$ is scaled from (4,3,3) to (40,30,30), what changes most?',['concentration increases while mean stays the same','mean becomes 10 times larger','support changes'],0,'Ratios are unchanged but $\\alpha_0$ is larger.','Separate direction from concentration.')]);
  if(t.includes('more worked examples — learn what the parameters mean in decisions'))return RP('Interpret Gaussian parameters in decision units, not only symbols.','$\\mu$ gives the typical level and $\\sigma$ gives a practical scale for ordinary deviations. Translate thresholds into z-scores before judging whether they are routine or unusual.','If $\\mu=100$ and $\\sigma=10$, a value 130 has $z=3$ and is far into the tail.',[Rnum('Fresh case: $\\mu=80$, $\\sigma=5$, $x=90$. What is $z$?',2,0.001,'$(90-80)/5=2$.','Convert raw distance to SD units.'),Rmc('Which is more unusual under the same Gaussian: $z=0.5$ or $z=2.5$?',['$z=2.5$','$z=0.5$'],0,'Larger absolute $z$ lies farther into the tail.','Use $|z|$ as distance from centre.'),Rmc('Why is $\\sigma$ useful for decisions?',['it puts deviations on a common probability-relevant scale','it fixes every observation','it is always equal to $\\mu$'],0,'A raw difference is meaningful only relative to typical spread.','Compare distance with $\\sigma$.')]);
  if(t.includes('bernoulli')||t.includes('one trial, two')){
    if(t.includes('likelihood')||t.includes('unknown'))return RP('Likelihood keeps the observed data fixed and varies the parameter.','The Bernoulli probability formula can be read in two directions. For prediction, $\\mu$ is known and $X$ is uncertain. For likelihood, $x$ has been observed and candidate $\\mu$ values are compared by how well they explain $x$.','If $x=1$, likelihood is proportional to $\\mu$; larger $\\mu$ values make the observed success less surprising.',[
      Rmc('Fresh case: one observed success $x=1$. Which candidate $\\mu$ gives higher likelihood?',['0.8','0.2'],0,'For $x=1$, $L(\\mu)=\\mu$.','Plug the observed $x$ into the Bernoulli expression.'),
      Rmc('One observed failure $x=0$ favours which candidate?',['$\\mu=0.9$','$\\mu=0.1$'],1,'For $x=0$, likelihood is $1-\\mu$, so a smaller success probability fits a failure better.','Think about the failure probability.'),
      Rmc('What changes when probability is reinterpreted as likelihood?',['which quantity is treated as the variable of the function','the numerical formula must be completely different','the data become random again after observing them'],0,'Same expression, different question: vary $\\mu$ with data fixed.','Ask what is fixed and what is being compared.')]);
    if(t.includes('mean')||t.includes('variance'))return RP('For a Bernoulli variable, 0/1 arithmetic makes moments simple.','$X$ is 1 with probability $\\mu$ and 0 with probability $1-\\mu$. Therefore $\\mathbb E[X]=\\mu$. Because $X^2=X$ for both 0 and 1, variance simplifies to $\\mu (1-\\mu)$.','$A \\operatorname{Bernoulli}(0.3)$ has mean 0.3 and variance $0.3\\times 0.7=0.21$.',[
      Rnum('Fresh calculation: Bernoulli $\\mu=0.4$. What is $\\mathbb E[X]$?',0.4,0.001,'For a Bernoulli indicator, the mean equals the success probability.','Compute $1\\times \\mu+0\\times (1-\\mu)$.'),
      Rnum('For $\\mu=0.4$, what is $\\operatorname{Var}(X)$?',0.24,0.001,'$0.4\\times 0.6=0.24$.','Use $\\mu (1-\\mu)$.'),
      Rmc('Why does $X^2=X$ for Bernoulli $X$?',['both $0^2=0$ and $1^2=1$','because $\\mu=1$','because variance is zero'],0,'The identity follows from the only two possible values.','Check both support points.')]);
    return RP('Bernoulli models one binary trial.','Choose what counts as success, encode success as 1 and failure as 0, and let $\\mu$ be the probability of success. The compact formula is an on/off switch that selects $\\mu$ when $x=1$ and $1-\\mu$ when $x=0$.','A click/no-click observation is Bernoulli when one trial has exactly those two outcomes.',[
      Rmc('Fresh case: one email is either opened or not opened. Which model fits one observation?',['Bernoulli','Binomial count over many emails','Gaussian'],0,'One binary observation is the Bernoulli setting.','Count the trials and the number of possible outcomes per trial.'),
      Rnum('If $\\mu=0.65$, what is $P(X=0)$?',0.35,0.001,'Failure probability is $1-0.65=0.35$.','Use the complement of success.'),
      Rmc('What does $x\\in \\{0,1\\}$ represent in a Bernoulli model?',['the observed binary outcome','the number of repeated trials','the prior distribution'],0,'$x$ is the realised value of the binary random variable.','Separate outcome $x$ from parameter $\\mu$.')]);
  }
  if(t.includes('factorial'))return RP('Factorial counts ordered sequences of choices.','$N!$ means $N\\times (N-1)\\times \\ldots \\times 1$. It appears when arranging $N$ distinct objects because the number of available choices decreases by one at each position.','$4!=4\\times 3\\times 2\\times 1=24$.',[
    Rnum('Fresh calculation: what is $5!$?',120,0,'$5\\times 4\\times 3\\times 2\\times 1=120$.','Multiply the positive integers down to 1.'),
    Rnum('Four distinct books are placed in a row. How many different orders are possible?',24,0,'There are 4 choices for the first position, then 3, then 2, then 1: $4!=24$.','Use factorial as a counting story rather than a bare symbol.'),
    Rmc('Why is $0!$ defined as 1 in combinatorics?',['it keeps counting identities such as choosing zero items consistent','because zero multiplied by anything is one','because factorials are probabilities'],0,'There is one empty arrangement/way to choose nothing.','Think of “number of ways to do nothing.”')]);
  if(t.includes('choose m')||t.includes('multinomial coefficient'))return RP('A combination counts placements while ignoring order inside the chosen group.','For $N$ choose $m$, select which $m$ of the $N$ positions receive successes. The factorial ratio removes the over-counting caused by rearranging chosen successes among themselves and failures among themselves.','For 4 positions and 2 successes, the six success-position sets are {1,2},{1,3},{1,4},{2,3},{2,4},{3,4}; so $C(4,2)=6$.',[
    Rnum('Fresh calculation: how many ways can exactly 1 success be placed in 5 trial positions?',5,0,'Choose any one of the five positions.','This is $C(5,1)$.'),
    Rnum('How many ways can exactly 2 successes be placed in 4 positions?',6,0,'$C(4,2)=4!/(2!2!)=6$.','Use the small enumeration or combination formula.'),
    Rmc('Does $C(N,m)$ contain the success probability $\\mu$?',['no—it is pure counting','yes—it changes when $\\mu$ changes'],0,'The coefficient counts arrangements; probability enters later.','Keep counting separate from probability.')]);
  if(t.includes('probability of one arrangement')||t.includes('assemble the binomial'))return RP('The Binomial PMF has two jobs: count qualifying sequences, then weight one such sequence.','Every sequence with $m$ successes and $N-m$ failures has the same probability $\\mu^m(1-\\mu)^{N-m}$. There are $C(N,m)$ such sequences. Multiply those two quantities.','For $N=3,m=2,\\mu=0.5$: one arrangement has probability $0.5^3=0.125$; there are 3 arrangements; total $=0.375$.',[
    Rnum('Fresh case: $N=4,m=1,\\mu=0.5$. What is the probability of one particular sequence with one success?',0.0625,0.0001,'$0.5^1\\times 0.5^3=0.5^4=0.0625$.','First ignore how many arrangements exist.'),
    Rnum('For $N=4,m=1$, how many qualifying positions are there?',4,0,'$C(4,1)=4$.','Now do only the counting part.'),
    Rnum('Combine the previous two pieces. What is $P(M=1)$?',0.25,0.001,'$4\\times 0.0625=0.25$.','Count × probability of one arrangement.')]);
  if(t.includes('at least / at most'))return RP('Translate the words into a set of count values before calculating.','“At least $m$” means $m,m+1,\\ldots,N$. “At most $m$” means 0,…,m. Sometimes summing a short side is easy; sometimes the complement is shorter.','For $N=10$, $P(M\\ge 1)=1-P(M=0)$ is usually faster than summing ten terms.',[
    Rmc('Fresh translation: for $N=8$, “at least 6 successes” means:',['$M\\in \\{6,7,8\\}$','$M\\in \\{0,1,2,3,4,5,6\\}$','$M=6$ only'],0,'At least includes the threshold and everything above it.','List the allowed counts before touching the formula.'),
    Rmc('For $N=20$, which is the shorter route to $P(M\\ge 1)$?',['$1-P(M=0)$','sum $P(M=m)$ for $m=1,\\ldots,20$'],0,'The complement contains just one term.','Compare how many terms each route requires.'),
    Rmc('“At most 2” includes which counts?',['0,1,2','2,3,…,N','2 only'],0,'At most means no more than 2.','Start at the minimum possible count.')]);
  if(t.includes('binomial theorem'))return RP('Binomial normalisation comes from expanding $(\\mu+(1-\\mu))^N$.','The Binomial theorem generates one term for every possible success count $m$. Since $\\mu+(1-\\mu)=1$, the sum of all Binomial PMF terms equals $1^N=1$.','For $N=2$ the probabilities of 0,1,2 successes add to $(1-\\mu)^2+2\\mu (1-\\mu)+\\mu^2=1$.',[
    Rmc('Fresh case: what does $\\mu+(1-\\mu)$ equal?',['1','$\\mu^2$','0'],0,'Success and failure exhaust one Bernoulli trial.','They are complements.'),
    Rmc('What does expanding $(a+b)^N$ generate?',['terms indexed by how many $b$ factors are chosen','only one term','a probability larger than 1'],0,'The binomial coefficients count choices of which factors contribute $b$.','Connect expansion terms to success-count arrangements.'),
    Rmc('Why does the full Binomial PMF sum to 1?',['its terms form the expansion of $1^N$','every count is equally likely','$C(N,m)$ always equals 1'],0,'The theorem guarantees all count possibilities exhaust total probability.','Normalisation follows from the algebraic expansion.')]);
  if(t.includes('mean and spread')&&t.includes('binomial')||t.includes('maximum likelihood flips'))return RP('For a Binomial count, repeated Bernoulli means and variances add.','$M$ is the sum of $N$ independent Bernoulli indicators. Each has mean $\\mu$ and variance $\\mu (1-\\mu)$, giving $\\mathbb E[M]=N\\mu$ and $\\operatorname{Var}(M)=N\\mu (1-\\mu)$. The MLE of $\\mu$ is observed proportion $m/N$.','For $N=100$, $\\mu=0.3$, mean count $=30$ and $\\operatorname{SD}=\\sqrt{21}\\approx 4.58$.',[
    Rnum('Fresh calculation: $N=20$, $\\mu=0.4$. What is $\\mathbb E[M]$?',8,0.001,'$20\\times 0.4=8$.','Mean count = number of trials × mean per trial.'),
    Rnum('For $N=20$, $\\mu=0.4$, what is $\\operatorname{Var}(M)$?',4.8,0.001,'$20\\times 0.4\\times 0.6=4.8$.','Add $N$ independent Bernoulli variances.'),
    Rnum('A Binomial likelihood is maximised at the observed success proportion. If the data show a success proportion of 0.42, what value of $\\mu$ maximises the likelihood?',0.42,0.001,'The Binomial MLE is the observed proportion, so $\\hat{\\mu}=0.42$.','Use the meaning of the MLE rather than recomputing the same count example.')]);

  // Beta.
  if(t.includes('two layers of uncertainty'))return RP('Separate a future outcome from uncertainty about the parameter generating outcomes.','A Bernoulli variable $X$ describes whether the next trial succeeds. A Beta variable $\\mu$ describes uncertainty about the unknown success probability itself. These are different random quantities living on different levels.','You may believe $\\mu$ is around 0.7 but uncertain; conditional on a chosen $\\mu$, the next click $X$ is still Bernoulli.',[
    Rmc('Fresh case: “Will the next user click?” is uncertainty about:',['an outcome $X$','the unknown click-rate parameter $\\mu$'],0,'The next trial outcome is the observation-level variable.','Ask whether the question is about one next event or the hidden rate.'),
    Rmc('“What is the true click probability?” is uncertainty about:',['the parameter $\\mu$','one observed 0/1 outcome'],0,'This is parameter uncertainty.','The unknown rate is not itself a click outcome.'),
    Rmc('Can both types of uncertainty exist at once?',['yes','no'],0,'You can be uncertain about $\\mu$ and, even given $\\mu$, uncertain about the next Bernoulli draw.','Think of a two-level generative process.')]);
  if(t.includes('beta density')||t.includes('shape intuition'))return RP('Beta shape comes from two competing edge pulls plus a normaliser.','The factor $\\mu^{a-1}$ controls behaviour near 0; $(1-\\mu)^{b-1}$ controls behaviour near 1. Their relative sizes tilt the distribution, while $a+b$ controls concentration. The normalising constant only rescales the total area to 1.','$\\operatorname{Beta}(8,2)$ concentrates toward high $\\mu$; $\\operatorname{Beta}(2,8)$ mirrors it toward low $\\mu$; $\\operatorname{Beta}(80,20)$ has the same mean as $\\operatorname{Beta}(8,2)$ but is tighter.',[
    Rnum('Fresh calculation: for $\\operatorname{Beta}(6,4)$, what is the mean $a/(a+b)$?',0.6,0.001,'$6/(6+4)=0.60$.','Use the ratio for direction/centre.'),
    Rmc('Which is more concentrated around the same mean 0.6?',['$\\operatorname{Beta}(6,4)$','$\\operatorname{Beta}(60,40)$'],1,'The total concentration is 100 instead of 10.','Compare $a+b$ while holding their ratio fixed.'),
    Rnum('Suppose the unnormalised Beta-shaped kernel has total area 2. What multiplier would rescale that area to 1?',0.5,0.001,'Multiplying the whole curve by 0.5 changes total area from 2 to 1.','A normalising constant rescales total area, not the relative shape.')]);
  if(t.includes('gamma is factorial'))return RP('Gamma extends factorial-style products beyond positive integers.','For positive integers $n$, $\\Gamma (n)=(n-1)!$. In Beta/Dirichlet formulas Gamma provides compact normalising constants that still work for non-integer shape parameters.','$\\Gamma (5)=4!=24$.',[
    Rnum('Fresh calculation: $\\Gamma (4)$ equals $3!$. What is its value?',6,0,'$\\Gamma (4)=3\\times 2\\times 1=6$.','Use $\\Gamma (n)=(n-1)!$ for positive integers.'),
    Rmc('Why is Gamma useful in Beta/Dirichlet distributions?',['it generalises factorial-like normalisers to non-integer parameters','it forces all parameters to be integers','it is the probability of success'],0,'Shape parameters need not be whole-number counts.','Think “continuous extension of factorial.”'),
    Rmc('Does a beginner need to derive the Gamma integral to use Beta correctly?',['no—the role of the normaliser can be understood first','yes—otherwise no Beta calculation is meaningful'],0,'You can understand the distribution’s shape and update rules without deriving the advanced integral.','Separate conceptual role from advanced calculus derivation.')]);
  if(t.includes('pseudo-counts'))return RP('Pseudo-counts are an intuition for how Beta parameters update, not literal observed counts in every prior.','After $s$ successes and $f$ failures, $\\operatorname{Beta}(a,b)$ updates to $\\operatorname{Beta}(a+s,b+f)$. This looks like adding counts, which is why the metaphor is useful. But $a$ and $b$ can be non-integers and may represent prior strength rather than actual past trials.','$\\operatorname{Beta}(2.5,1.5)$ is perfectly valid even though there were not literally 2.5 successes.',[
    Rmc('Fresh update: prior $\\operatorname{Beta}(3,2)$, observe 4 successes and 1 failure. Posterior?',['$\\operatorname{Beta}(7,3)$','$\\operatorname{Beta}(4,1)$','$\\operatorname{Beta}(3,2)$'],0,'Add successes to $a$ and failures to $b$.','Update each side separately.'),
    Rmc('Can Beta parameters be non-integers?',['yes','no'],0,'Pseudo-count is a helpful analogy, not a restriction to literal counts.','Recall Gamma allows positive real parameters.'),
    Rmc('What does $a+b$ mainly communicate?',['prior/posterior concentration or strength','the next binary outcome','the number of categories'],0,'Larger total concentration makes the distribution tighter around its mean.','Separate mean $a/(a+b)$ from concentration $a+b$, and remember that mean is not the same as mode.')]);
  if(t.includes('derive conjugacy')||t.includes('posterior predictive')||t.includes('posterior variance'))return RP('Beta–Bernoulli conjugacy is exponent bookkeeping.','Multiply the Beta prior kernel $\\mu^{a-1}(1-\\mu)^{b-1}$ by likelihood factors $\\mu^s(1-\\mu)^f$. Exponents add, producing another Beta kernel with parameters $a+s$ and $b+f$.','$\\operatorname{Beta}(2,3)$ plus 5 successes and 2 failures gives $\\operatorname{Beta}(7,5)$.',[
    Rmc('Fresh update: $\\operatorname{Beta}(4,6)$ plus 3 successes and 2 failures becomes:',['$\\operatorname{Beta}(7,8)$','$\\operatorname{Beta}(3,2)$','$\\operatorname{Beta}(6,9)$'],0,'Add success evidence to $a$ and failure evidence to $b$.','Track the two exponents separately.'),
    Rmc('A Dirichlet posterior vector $\\alpha$ is multiplied by 10 in every component. What happens to the posterior predictive category probabilities $\\alpha_k/\\alpha_0$?',['they stay the same because all ratios are unchanged','each probability becomes 10 times larger','they all become equal'],0,'Scaling all $\\alpha$ values changes concentration but not the predictive mean vector.','Focus on the ratio $\\alpha_k/\\alpha_0$.'),
    Rmc('After much more data, what usually happens to posterior variance?',['it decreases as concentration increases','it must increase','it stays fixed regardless of data'],0,'More evidence increases $a+b$ and usually tightens the posterior.','Connect concentration to uncertainty.')]);
  if(t.includes('map, mle'))return RP('MLE, MAP, and posterior mean optimise or summarise different objects.','MLE maximises likelihood and ignores the prior. MAP maximises posterior density and includes the prior. Posterior mean averages over the posterior rather than choosing its peak.','With little data, MAP/mean can differ noticeably from MLE because the prior matters more.',[
    Rmc('Fresh concept: which estimator ignores the prior?',['MLE','MAP','posterior mean'],0,'MLE uses likelihood only.','Look at what objective each estimator uses.'),
    Rmc('Which estimator chooses the peak of the posterior?',['MAP','MLE','posterior mean'],0,'MAP means maximum a posteriori.','Translate the acronym.'),
    Rmc('Which quantity is an average over all posterior parameter values?',['posterior mean','MAP only','MLE only'],0,'The posterior mean weights values by posterior probability/density.','Distinguish “average” from “peak.”')]);
  if(t.includes('beta is not enough'))return RP('Beta fits one probability parameter on [0,1], not every uncertainty problem.','Use Beta when the unknown object is a single Bernoulli/Binomial success probability. Multiple category probabilities need Dirichlet; unconstrained real-valued parameters often need other families.','A three-class probability vector cannot be represented by one Beta variable because it has three linked components that must sum to 1.',[
    Rmc('Fresh case: unknown probability of a coin landing heads. Natural prior family?',['Beta','Dirichlet over 5 categories','Gaussian count'],0,'One binary success probability is the Beta setting.','Count the number of probability components.'),
    Rmc('Unknown probabilities for red/green/blue categories. Better family?',['Dirichlet','single Beta','Bernoulli'],0,'A probability vector with $K\\gt 2$ categories points to Dirichlet.','The components must sum to 1.'),
    Rmc('Why might Beta be poor for a real-valued parameter that can be negative?',['Beta support is only 0 to 1','Beta always has zero variance','Beta cannot be normalised'],0,'Distribution support must match the parameter’s possible values.','Check the range first.')]);

  // Multinomial / one-hot.
  if(t.includes('categorical distribution'))return RP('Categorical is one trial with $K$ mutually exclusive categories.','Bernoulli is the $K=2$ special case. A categorical variable returns one class label; probabilities $\\mu_1,\\dots,\\mu_K$ are nonnegative and sum to 1.','One website visit ending in Search, Social, or Direct is a categorical observation.',[
    Rmc('Fresh case: one customer chooses Basic, Pro, or Enterprise. Which distribution fits one choice?',['Categorical','Multinomial count over many customers','Gaussian'],0,'One trial with one of $K$ labels is categorical.','Count trials: one.'),
    Rnum('A Categorical model has classes A, B, C with probabilities 0.2, 0.5, 0.3. If A and B are temporarily grouped as “not C,” what is $P(\\text{not }C)$?',0.7,0.001,'Add the probabilities of the two grouped categories: $0.2+0.5=0.7$.','Use the category probabilities as mutually exclusive masses.'),
    Rmc('Can two categories occur simultaneously in one ordinary categorical trial?',['no','yes, always'],0,'The categories are mutually exclusive outcomes of one trial.','One draw returns one label.')]);
  if(t.includes('1-of-k')||t.includes('one-hot'))return RP('One-hot coding represents a label without imposing numerical order.','Create a vector with one component per category. Put 1 at the observed category and 0 everywhere else. The vector’s components sum to 1.','For categories [cat,dog,bird], observing dog becomes [0,1,0].',[
    Rmc('Fresh labels [red,green,blue]. If blue is observed, which vector is one-hot?',['[0,0,1]','[1,1,0]','[0,0,3]'],0,'Exactly one position is 1, at the observed class.','Match vector position to the label list.'),
    Rnum('How many 1s are in any valid one-hot vector?',1,0,'One-hot means exactly one active class.','The vector represents one categorical observation.'),
    Rmc('Why not encode classes as 1,2,3 when they have no order?',['those numbers can falsely suggest distance/order','one-hot makes probabilities unnecessary','categorical variables cannot use numbers at all'],0,'One-hot treats labels symmetrically rather than implying class 3 is “larger” than class 1.','Think about unintended geometry.')]);
  if(t.includes('categorical pmf uses'))return RP('The one-hot exponents act as selectors.','In $\\prod_k \\mu_k^{x_k}$, exactly one $x_k$ equals 1 and all others equal 0. Terms with exponent 0 become 1; the observed category’s probability is the only factor left.','For $\\mu=[0.2,0.5,0.3]$ and $x=[0,1,0]$, product $=0.2^0\\times 0.5^1\\times 0.3^0=0.5$.',[
    Rnum('Fresh case: $\\mu=[0.1,0.6,0.3]$, $x=[0,0,1]$. What probability does the product select?',0.3,0.001,'Only the third exponent is 1, so the product is $\\mu_3=0.3$.','Turn zero-exponent factors into 1.'),
    Rmc('What does $x_k=0$ do to $\\mu_k^{x_k}$?',['turns that factor into 1','makes it negative','selects that class'],0,'Any positive $\\mu_k$ to power 0 is 1.','Zero exponent switches the factor off.'),
    Rmc('What is the purpose of the product notation here?',['compress one formula that works for every category','multiply all category probabilities regardless of observation','force equal class probabilities'],0,'One-hot exponents make one expression select the observed class.','Expand a three-class example.')]);
  if(t.includes('repeat the categorical')||t.includes('multinomial coefficient')||t.includes('multinomial pmf'))return RP('Multinomial moves from one label to counts across many categorical trials.','After N independent categorical trials, keep the count vector $m_1,\\dots,m_K$ with sum $N$. The coefficient counts distinct label sequences producing those counts; the probability product weights one such sequence.','For counts (2,1) across 3 binary-category trials, there are $3!/(2!1!)=3$ sequences.',[
    Rmc('Fresh case: 10 trials across 3 categories produce counts (2,5,3). What must the counts sum to?',['10','3','5'],0,'The count vector allocates all $N$ trials across categories.','Add the components.'),
    Rnum('For counts (2,1) over 3 trials, what is the Multinomial coefficient $3!/(2!1!)$?',3,0,'$6/(2\\times 1)=3$.','Do the counting term separately.'),
    Rnum('If category probabilities are (0.5,0.5) and counts are (2,1), what is the probability of one particular ordered sequence?',0.125,0.001,'$0.5^2\\times 0.5^1=0.125$.','Do the probability-of-one-sequence part separately.')]);
  if(t.includes('negatively related')||t.includes('maximum likelihood gives observed'))return RP('Multinomial counts are linked by a fixed total.','Because all counts must sum to $N$, an unusually large count in one category leaves fewer trials available for others, producing negative covariance. MLE estimates each category probability by observed proportion $m_k/N$.','With $N=100$ and counts (20,50,30), MLE probabilities are (0.2,0.5,0.3).',[
    Rnum('Fresh MLE: $N=50$ and category count $m_2=15$. What is $\\widehat\\mu_{2,\\mathrm{MLE}}$?',0.3,0.001,'$\\widehat\\mu_{2,\\mathrm{MLE}}=15/50=0.30$.','Observed category proportion estimates its probability.'),
    Rmc('In a Multinomial experiment with fixed total $N$, category A gains one extra count while $N$ stays fixed. Can every other category count remain unchanged?',['no—at least one other category count must fall','yes—the total $N$ automatically increases','yes—counts are unrelated'],0,'All category counts must still sum to the same $N$.','Use the fixed-sum constraint to see where the negative relationship comes from.'),
    Rmc('If all $N$ trials fall in category 1, what happens to every other count?',['they must be 0','they can still sum to $N$','they become negative'],0,'The counts must still add to $N$.','Use the fixed-total constraint at an extreme.')]);
  if(t.includes('softmax'))return RP('Softmax produces a valid categorical probability vector; cross-entropy scores the observed class.','Softmax converts arbitrary real-valued logits into positive probabilities that sum to 1. With a one-hot target, the categorical log-likelihood keeps only log probability of the correct class; negative log-likelihood is cross-entropy.','If target class probability is 0.8, its loss contribution is $-\\log (0.8)$, smaller than if the model gave it 0.2.',[
    Rmc('Fresh case: which output is a valid softmax probability vector?',['[0.2,0.5,0.3]','$[1.2,-0.1,-0.1]$','[0.4,0.4,0.4]'],0,'Softmax outputs positive probabilities summing to 1.','Check positivity and normalisation.'),
    Rmc('With a one-hot target, which predicted probability dominates cross-entropy loss?',['the probability assigned to the true class','the largest probability regardless of truth','the sum of logits'],0,'The one-hot target selects the true-class log probability.','Expand $-\\sum_k x_k\\log\\mu_k$.'),
    Rmc('Which prediction gives lower loss for the correct class?',['0.9','0.3'],0,'$-\\log (p)$ decreases as the correct-class probability $p$ increases.','Higher confidence in the correct class is rewarded.')]);

  // Dirichlet.
  if(t.includes('random draw is not a class'))return RP('A Dirichlet draw is an entire probability vector.','One draw gives $\\boldsymbol\\mu=(\\mu_1,\\dots,\\mu_K)$ with nonnegative components summing to 1. A later categorical observation then selects one class using that vector.','For $K=3$, (0.2,0.5,0.3) is a possible Dirichlet draw; “class 2” is a categorical draw, not a Dirichlet draw.',[
    Rmc('Fresh case: which could be a Dirichlet draw for 3 categories?',['(0.1,0.7,0.2)','class 2','$(0.5,0.6,-0.1)$'],0,'A Dirichlet draw is a valid probability vector.','Check nonnegativity and sum 1.'),
    Rmc('After drawing $\\mu$ from a Dirichlet, what object can be drawn next from $\\operatorname{Categorical}(\\mu)$?',['one category label','another concentration parameter automatically','a negative probability'],0,'The hierarchy is probability vector first, category outcome second.','Separate parameter uncertainty from observation uncertainty.'),
    Rnum('For vector (0.15,0.25,q), what must $q$ be?',0.6,0.001,'$q=1-0.15-0.25=0.60$.','Probability-vector components must sum to 1.')]);
  if(t.includes('support is a simplex'))return RP('The simplex is the set of all valid probability vectors.','For $K=3$, the constraints $\\mu_1,\\mu_2,\\mu_3\\ge 0$ and $\\mu_1+\\mu_2+\\mu_3=1$ leave a triangular 2D surface inside 3D coordinate space. The geometry comes from the sum-to-one constraint.','Vertices such as (1,0,0) mean certainty in one category; interior points mix categories.',[
    Rmc('Moving a probability vector toward the simplex corner (1,0,0) has what interpretation?',['category 1 receives more of the total probability mass','all three categories become equally likely','the vector stops summing to 1'],0,'A simplex corner assigns all probability to one category.','Interpret geometry as changing probability shares.'),
    Rmc('What does a simplex vertex such as (0,1,0) represent?',['certainty on category 2','equal uncertainty across all categories','an invalid probability vector'],0,'One component is 1 and the rest are 0.','Interpret each component as a category probability.'),
    Rmc('Why is the 3-category simplex two-dimensional?',['the sum-to-one constraint removes one degree of freedom','because there are only two categories','because probabilities can be negative'],0,'Knowing two components determines the third.','Use $\\mu_3=1-\\mu_1-\\mu_2$.')]);
  if(t.includes('parameter vector α does two jobs')||t.includes('below, equal to, or above 1'))return RP('Dirichlet $\\alpha$ controls both direction and concentration.','Relative $\\alpha$ values determine the mean proportions $\\alpha_k/\\alpha_0$. Total concentration $\\alpha_0=\\sum_k\\alpha_k$ determines how tightly draws cluster around that mean. Individual $\\alpha$ values below 1 favour sparse/edge behaviour; above 1 favour interior mass.','$\\operatorname{Dirichlet}(2,3,5)$ and (20,30,50) share mean (0.2,0.3,0.5), but the second is much tighter.',[
    Rnum('Fresh calculation: $\\alpha=(2,6,2)$. What is $\\alpha_0$?',10,0,'$2+6+2=10$.','Total concentration is the sum of components.'),
    Rnum('For $\\alpha=(2,6,2)$, what is the mean probability of category 2?',0.6,0.001,'$6/10=0.60$.','Mean component $=\\alpha_k/\\alpha_0$.'),
    Rmc('Which is more concentrated around the same proportions?',['(2,6,2)','(20,60,20)'],1,'Scaling all $\\alpha$ values up raises $\\alpha_0$ while preserving their ratios.','Compare total concentration, not just mean ratios.')]);
  if(t.includes('multi-category version of beta')||t.includes('derive conjugacy with the multinomial'))return RP('Dirichlet–Multinomial conjugacy is the same exponent-addition pattern as Beta–Binomial, repeated across $K$ categories.','The Dirichlet prior kernel has factors $\\mu_k^{\\alpha_k-1}$. The Multinomial likelihood contributes $\\mu_k^{m_k}$. Multiplying adds exponents, producing posterior parameters $\\alpha_k+m_k$.','Prior $\\alpha=(1,1,1)$, counts $m=(2,5,3)$ → posterior $\\alpha=(3,6,4)$.',[
    Rmc('Fresh update: $\\alpha=(2,2,2)$, counts $=(1,4,0)$. Posterior $\\alpha$?',['(3,6,2)','(1,4,0)','(2,2,2)'],0,'Add each category count to its matching $\\alpha$ component.','Update component by component.'),
    Rnum('For posterior $\\alpha=(3,6,2)$, what is $\\alpha_0$?',11,0,'$3+6+2=11$.','Add the updated concentrations.'),
    Rnum('What is the posterior predictive probability of category 2?',6/11,0.001,'Predictive probability is $\\alpha_2/\\alpha_0=6/11$.','Use the posterior mean of that component.')]);
  if(t.includes('negatively correlated under the simplex'))return RP('Probability components compete because their sum is fixed at 1.','If $\\mu_1$ rises while the vector must still sum to 1, at least one other component must fall. That geometric constraint creates negative covariance between different components.','In a 3-category vector, moving from (0.3,0.4,0.3) to $\\mu_1=0.5$ leaves only 0.5 total for categories 2 and 3.',[
    Rmc('Fresh case: $\\mu_1$ increases by 0.1 while the vector must still sum to 1. What must happen overall to the other components?',['their combined total falls by 0.1','their combined total rises by 0.1','nothing must change'],0,'The total budget remains exactly 1.','Think of probability mass as a fixed budget.'),
    Rnum('If $\\mu=(0.5,0.2,q)$, what is $q$?',0.3,0.001,'$q=1-0.5-0.2=0.3$.','Use the simplex constraint.'),
    Rmc('Is negative covariance here evidence that category outcomes influence each other causally?',['no—it can arise purely from the sum-to-one constraint','yes—negative covariance always proves causation'],0,'The dependence is mathematical/geometric, not necessarily causal.','Separate constraint-induced dependence from causation.')]);
  if(t.includes('dirichlet–multinomial')||t.includes('extra variability'))return RP('Dirichlet–Multinomial allows category probabilities to vary across groups or batches.','Ordinary Multinomial assumes one fixed probability vector $\\mu$ for all trials. Dirichlet–Multinomial first draws $\\mu$ from a Dirichlet, then draws counts. That extra layer creates overdispersion relative to a fixed Multinomial.','If different schools have different underlying category proportions, a Dirichlet–Multinomial can model more between-school variation than one common Multinomial.',[
    Rmc('Fresh case: which model assumes the same fixed category probabilities for every trial?',['ordinary Multinomial','Dirichlet–Multinomial with a new $\\mu$ per group'],0,'Ordinary Multinomial conditions on one fixed $\\mu$ vector.','Identify whether $\\mu$ varies.'),
    Rmc('What does the Dirichlet layer add?',['uncertainty/variation in the probability vector itself','a guarantee that counts are equal','negative counts'],0,'It randomises $\\mu$ before counts are generated.','Think of a hierarchical model.'),
    Rmc('What empirical symptom can motivate Dirichlet–Multinomial?',['count variation larger than a fixed Multinomial predicts','all observations identical to expectation','only two categories'],0,'The hierarchical mixture produces extra variability.','Look for overdispersion.')]);

  // Gaussian.
  if(t.includes('gaussian is a family'))return RP('$\\mu$ sets the centre; $\\sigma$ sets the horizontal scale.','There is not one universal bell curve. Changing $\\mu$ shifts the curve left/right. Changing $\\sigma$ spreads or tightens it while preserving total area 1.','$N(10,2^2)$ and $N(30,2^2)$ have the same shape but different centres; $N(10,5^2)$ is wider.',[
    Rmc('Fresh case: which parameter moves a Gaussian’s centre?',['$\\mu$','$\\sigma$ only'],0,'$\\mu$ is the mean/location parameter.','Separate location from spread.'),
    Rmc('Holding $\\mu$ fixed, increasing $\\sigma$ makes the curve:',['wider and lower','narrower and taller'],0,'The same total area is spread across a wider range.','Area must remain 1.'),
    Rnum('For $\\mu=12$ and $\\sigma=3$, what value is one standard deviation above the mean?',15,0,'$12+3=15$.','Use $\\sigma$ as a horizontal ruler.')]);
  if(t.includes('read the formula from the inside')||t.includes('density is not probability at a point'))return RP('The Gaussian density is built from distance from $\\mu$, measured in units of $\\sigma$.','Start with $x-\\mu$, square it so left/right distances count equally, divide by $\\sigma^2$ to scale distance relative to spread, multiply by $-1/2$, then exponentiate so farther points receive rapidly smaller density. The front constant makes total area 1.','At $x=\\mu$ the squared distance is 0, so the exponential factor is largest: $e^0=1$.',[
    Rnum('Fresh case: $\\mu=10$, $\\sigma=2$, $x=14$. What is the z-score $(x-\\mu)/\\sigma$?',2,0.001,'$(14-10)/2=2$.','Standardise distance before thinking about density.'),
    Rmc('Why square $x-\\mu$ inside the density?',['to treat equally distant values on either side of $\\mu$ symmetrically','to make every density equal','to remove $\\sigma$'],0,'+d and $-d$ should receive the same density in a symmetric Gaussian.','Compare $x=\\mu+d$ and $x=\\mu-d$.'),
    Rmc('What does the leading normalising factor mainly do?',['rescales the curve so total area is 1','sets the mean to zero','turns density into point probability'],0,'The exponential creates relative shape; the constant fixes total area.','Separate shape from normalisation.')]);
  if(t.includes('standard deviation is the natural')||t.includes('68–95–99.7'))return RP('Standard deviation turns Gaussian distance into a reusable scale.','A z-score counts how many standard deviations $x$ lies from $\\mu$. For an ideal Gaussian, about 68% lies within $\\pm 1\\sigma$, 95% within $\\pm 2\\sigma$, and 99.7% within $\\pm 3\\sigma$.','If $\\mu=100$, $\\sigma=15$, then $x=130$ has $z=2$ and lies two SDs above the mean.',[
    Rnum('Fresh z-score: $\\mu=50$, $\\sigma=5$, $x=40$. What is $z$?',-2,0.001,'$(40-50)/5=-2$.','Subtract the mean, then divide by SD.'),
    Rmc('A Gaussian has $\\mu=100$ and $\\sigma=10$. Which interval contains about 68% of the distribution?',['90 to 110','80 to 120','70 to 130'],0,'About 68% lies within one standard deviation of the mean.','Translate $\\mu \\pm \\sigma$ into actual measurement values.'),
    Rmc('What does $z=-1.5$ mean?',['1.5 standard deviations below the mean','1.5 units below zero','a probability of $-1.5$'],0,'The sign gives direction; magnitude gives SD distance.','Translate $z$ into a sentence.')]);
  if(t.includes('central limit theorem')||t.includes('additive effects'))return RP('The CLT concerns sums/averages of many contributions, not every dataset magically becoming Gaussian.','Under broad conditions, a properly standardised sum or average of many independent-ish contributions tends toward a Gaussian shape as the number of contributions grows. The original variables themselves need not be Gaussian.','The distribution of individual household incomes can be skewed while averages of large random samples are much more Gaussian.',[
    Rmc('Fresh concept: what object does the CLT primarily describe?',['the distribution of sums/averages','every individual observation','only Bernoulli variables'],0,'The theorem is about aggregated quantities.','Look for repeated addition/averaging.'),
    Rmc('Must the original observations be Gaussian for the CLT to apply?',['no','yes'],0,'The point of the CLT is that aggregation can approach Gaussian under suitable conditions.','Original shape and sampling distribution are different objects.'),
    Rmc('Does the CLT guarantee a good Gaussian approximation for tiny $n$ or extremely heavy-tailed cases?',['no','yes, always'],0,'Convergence quality depends on sample size and distribution conditions.','Treat the CLT as an asymptotic pattern, not magic.')]);
  if(t.includes('maximum likelihood estimate of μ'))return RP('For Gaussian data with known variance, the sample mean balances squared deviations best.','The log-likelihood differs from a negative sum of squared distances from $\\mu$. The $\\mu$ that minimises that sum is the arithmetic mean of the observations.','Data 2,4,6 have mean 4; placing $\\mu$ at 4 gives smaller total squared error than placing it at 3 or 5.',[
    Rmc('Every observation in a dataset is increased by 7. What happens to the Gaussian MLE of $\\mu$?',['it also increases by 7','it is unchanged','it is multiplied by 7'],0,'The MLE is the sample mean, and adding the same constant to every value adds that constant to the mean.','Use a transformation property instead of recomputing another average.'),
    Rmc('What objective is Gaussian mean MLE effectively minimising?',['sum of squared deviations from $\\mu$','sum of absolute probabilities','number of observations'],0,'The log-likelihood turns the Gaussian exponent into squared-error minimisation.','Read the exponent as a distance penalty.'),
    Rmc('Why can one outlier pull the Gaussian MLE mean strongly?',['squaring gives large deviations heavy influence','the mean ignores data','Gaussian likelihood uses medians'],0,'Large residuals become very large squared residuals.','Connect squared error to sensitivity.')]);
  if(t.includes('maximum likelihood estimate of variance'))return RP('Gaussian variance MLE is the average squared residual around the fitted mean.','First estimate $\\mu$ by the sample mean. Then measure each observation’s squared distance from that mean and average those squared distances using denominator $N$ for the MLE.','For data 1,3 with mean 2, squared residuals are 1 and 1; variance MLE is $(1+1)/2=1$.',[
    Rnum('Fresh data: 2,4,6 have mean 4. What is the sum of squared residuals?',8,0.001,'$(-2)^2+0^2+2^2=4+0+4=8$.','Compute deviations before averaging.'),
    Rnum('Using denominator $N=3$, what is the variance MLE?',8/3,0.001,'$8/3\\approx 2.667$.','MLE divides the squared-residual sum by $N$.'),
    Rmc('Why does the unbiased sample-variance formula often use $N-1$ instead?',['it corrects finite-sample downward bias when estimating population variance','it is the Gaussian likelihood MLE','it forces variance to be an integer'],0,'MLE and unbiased estimation optimise different criteria.','Do not confuse the two denominators.')]);
  if(t.includes('squared-error regression'))return RP('Gaussian noise turns regression likelihood into squared-error loss.','Assume $y=f(x)+\\varepsilon$ with $\\varepsilon$ Gaussian of constant variance. The Gaussian exponent penalises $(y-f(x))^2$. Maximising likelihood therefore matches minimising the sum of squared residuals.','A residual twice as large contributes four times the squared-error penalty.',[
    Rnum('Fresh residual: prediction $=7$, target $=10$. What squared error does this point contribute?',9,0.001,'$\\text{Residual}=3$; squared error $=9$.','Subtract prediction from target, then square.'),
    Rmc('Which noise assumption naturally leads to ordinary squared-error regression?',['Gaussian noise with constant variance','Bernoulli binary noise','Categorical labels only'],0,'The Gaussian log-likelihood contains a squared residual.','Match likelihood shape to loss shape.'),
    Rmc('Why does a residual of 6 matter more than two residuals of 3 under squared error?',['36 is greater than 9+9','all residuals have equal penalty','squared error clips large residuals'],0,'Squaring strongly weights large deviations.','Compare the arithmetic explicitly.')]);
  if(t.includes('mean vector and covariance matrix'))return RP('A multivariate Gaussian needs a centre vector and a covariance matrix.','The mean vector gives the centre in each coordinate. Diagonal covariance entries are variances; off-diagonal entries describe how coordinates move together. The quadratic form measures distance after accounting for this covariance geometry.','A positive covariance between height and weight tilts elliptical density contours upward rather than keeping them axis-aligned.',[
    Rmc('Fresh matrix: which entries of a covariance matrix are variances?',['the diagonal entries','only the off-diagonal entries','none of them'],0,'$\\operatorname{Cov}(X_i,X_i)=\\operatorname{Var}(X_i)$.','Set the two variables in covariance equal.'),
    Rmc('What does a positive off-diagonal covariance suggest?',['the two coordinates tend to move above/below their means together','one variable has zero variance','the variables must be identical'],0,'Positive covariance means deviations often share sign.','Think of an upward-tilted cloud.'),
    Rmc('What is the job of $\\Sigma^{-1}$ inside Gaussian distance?',['scale directions by their covariance/spread structure','normalise probabilities to sum exactly over discrete points','choose the sample size'],0,'It creates covariance-aware (Mahalanobis) distance.','Wide directions should penalise a given raw displacement less.')]);
  if(t.includes('marginals and conditionals stay gaussian'))return RP('Gaussian families are closed under marginalisation and conditioning.','If a joint vector is multivariate Gaussian, selecting a subset of coordinates gives a Gaussian marginal. Conditioning on observed coordinates also gives a Gaussian, with its mean and covariance updated according to cross-covariance.','In a correlated height/weight Gaussian, observing unusually high height shifts the conditional distribution of weight upward when covariance is positive.',[
    Rmc('Fresh concept: take a 3D Gaussian and ignore coordinate 3. What family describes coordinates 1 and 2?',['Gaussian','Dirichlet','Bernoulli'],0,'Gaussian marginals remain Gaussian.','Marginalisation does not leave the family.'),
    Rmc('With positive correlation, observing $X$ above its mean usually shifts conditional $\\mathbb E[Y\\mid X]$ in which direction?',['above $Y$’s mean','necessarily below $Y$’s mean','no shift is possible'],0,'Positive covariance links same-direction deviations.','Use the sign of covariance.'),
    Rmc('What changes after Gaussian conditioning?',['mean and uncertainty can change while the family remains Gaussian','the result must become discrete','all covariance becomes zero'],0,'Conjugate-like closure here concerns the family, not unchanged parameters.','Separate family shape from parameter values.')]);
  if(t.includes('gaussian–gaussian conjugacy'))return RP('Gaussian conjugacy combines information using precision weights.','For an unknown mean with known variance, a Gaussian prior and Gaussian data likelihood produce a Gaussian posterior. Precisions (inverse variances) add, and the posterior mean is a precision-weighted compromise between prior mean and data mean.','A very precise prior moves little after noisy data; a vague prior moves strongly toward the sample mean.',[
    Rmc('Fresh case: which source gets more weight in a precision-weighted posterior mean?',['the source with smaller variance','the source with larger variance'],0,'Smaller variance means larger precision and more information.','Precision is 1/variance.'),
    Rnum('Prior precision $=2$ and data precision $=6$. What is posterior precision?',8,0.001,'Independent Gaussian information precisions add: $2+6=8$.','Add information weights.'),
    Rmc('Does conjugacy mean the posterior parameters equal the prior parameters?',['no—the family stays Gaussian but parameters update','yes—nothing changes'],0,'Conjugacy preserves family, not parameter values.','Distinguish form from values.')]);
  if(t.includes('gaussian is a poor model'))return RP('Check support, symmetry, tails, and data-generating structure before choosing Gaussian.','Gaussian is natural for roughly symmetric real-valued quantities with additive noise. It can be poor for bounded probabilities, counts, strongly skewed positive quantities, heavy tails, or multimodal data.','A probability parameter restricted to [0,1] is usually better matched by Beta than an unconstrained Gaussian.',[
    Rmc('Fresh case: which variable is least naturally Gaussian?',['probability parameter constrained to [0,1]','measurement error around a calibration target','average of many small additive effects'],0,'Gaussian support extends over all real numbers.','Match distribution support to the variable.'),
    Rmc('Strongly right-skewed positive waiting times suggest:',['consider a positive skewed family instead of default Gaussian','Gaussian must still be exact','use Bernoulli'],0,'Shape matters as well as mean and variance.','Inspect support and skew.'),
    Rmc('Why can a mixture of two separated groups be poorly summarised by one Gaussian?',['one bell curve can hide two modes','Gaussian distributions cannot have means','mixtures have zero variance'],0,'A single unimodal bell may erase real subgroup structure.','Look for multimodality.')]);

  // Synthesis and conjugacy.
  if(t.includes('what exactly is the random quantity'))return RP('Model choice starts by naming the random object and its support.','Before asking “which distribution?”, write one sentence defining what varies. Is it a binary outcome, a count, a category, a probability parameter, a probability vector, or a real-valued measurement?','“Number of defaults among 50 loans” points to a count model; “unknown default probability” points to a parameter-uncertainty model.',[
    Rmc('Fresh case: “which of four products a customer chooses” is what kind of random quantity?',['one categorical label','a probability vector itself','an unconstrained real measurement'],0,'One observation returns one of $K$ named categories.','Name what one draw produces.'),
    Rmc('“Unknown market shares for four products” is what kind of object?',['a four-component probability vector','one categorical label','a binary count'],0,'The object is a vector of probabilities summing to 1.','Separate parameter from observation.'),
    Rmc('Why ask about support first?',['it rules out distribution families that assign mass/density to impossible values','support determines the exact sample size','support makes all models equivalent'],0,'A model must be capable of producing the values the variable can take.','Start with possible values before formula names.')]);
  if(t.includes('observation models and parameter'))return RP('Observation uncertainty and parameter uncertainty live on different levels.','An observation model says how data are generated given parameters. A prior/posterior describes uncertainty about those parameters themselves. Mixing these levels creates common modelling mistakes.','Bernoulli can model a click $X$ given $\\mu$; Beta can model uncertainty about $\\mu$.',[
    Rmc('Fresh hierarchy: Dirichlet describes uncertainty about:',['a category-probability vector','one observed category label'],0,'Dirichlet is a distribution over probability vectors.','Ask whether the draw is a parameter or observation.'),
    Rmc('Given a fixed probability vector $\\mu$, one class label is naturally modelled by:',['Categorical','Dirichlet'],0,'Categorical is the observation model conditional on $\\mu$.','Move one level down the hierarchy.'),
    Rmc('Why keep these levels separate?',['the two random objects have different supports and roles','it makes all priors unnecessary','they always use identical formulas'],0,'A parameter distribution and data distribution answer different probability questions.','Name the random object at each level.')]);
  if(t.includes('conjugate-prior pattern')||t.includes('conjugacy is a convenience'))return RP('Conjugacy means the posterior stays in the same distribution family after multiplying prior by likelihood.','The reason is algebraic: prior and likelihood have matching parameter-dependent factors, so multiplication changes exponents/precision parameters without changing the family’s basic shape. This is computational convenience, not a law requiring that prior.','Beta pairs with Bernoulli/Binomial; Dirichlet pairs with Categorical/Multinomial; Gaussian can pair with Gaussian likelihoods under suitable known-variance assumptions.',[
    Rmc('Fresh concept: Beta prior × Bernoulli likelihood gives which posterior family?',['Beta','Gaussian','Dirichlet over three classes'],0,'Matching powers of $\\mu$ and $1-\\mu$ preserve the Beta kernel.','Look for exponent addition.'),
    Rmc('Suppose a nonconjugate prior better reflects strong domain knowledge but requires numerical computation. Is it invalid merely because it is not conjugate?',['no—the modelling justification can matter more than algebraic convenience','yes—only conjugate priors are valid probabilities'],0,'Conjugacy is a computational convenience, not a scientific truth criterion.','Separate ease of computation from appropriateness of assumptions.'),
    Rmc('What stays the same under conjugacy?',['the distribution family form','all parameter values','the observed data'],0,'Parameters update; the family is preserved.','Separate family identity from parameter values.')]);
  if(t.includes('compact modelling workflow'))return RP('Use a repeatable sequence instead of guessing a named distribution.','Define the random quantity, identify support, decide whether you model observations or parameters, inspect independence/structure, choose a family, then check assumptions against data.','A count bounded by $N$ suggests Binomial only after confirming fixed $N$, binary trial outcomes, common success probability, and suitable independence.',[
    Rmc('Fresh workflow: what should come before choosing “Gaussian”?',['define the random quantity and support','write the Gaussian density from memory','assume symmetry'],0,'Model family choice comes after identifying what can vary.','Start with the question, not the formula.'),
    Rmc('After choosing a model, what should you do next?',['check whether its assumptions fit the data-generating situation','treat the choice as proven','ignore diagnostics'],0,'A model is an assumption set that should be tested or criticised.','Good modelling includes diagnostics.'),
    Rmc('Which is the strongest reason to choose a distribution?',['its support and assumptions match the random quantity and process','its formula looks familiar','it has the shortest name'],0,'Model choice should be structurally justified.','Match the mechanism, not the typography.')]);

  // Fallback: still fresh, representation-changing, and not copied from the practice ladder.
  return RP('Rebuild this idea from a different representation.','State the concept in ordinary language first. Then make a tiny example with different numbers or labels. Finally explain what would change if one assumption were removed.','Do not memorise the wording of the practice question. The goal is to reproduce the rule on a fresh case.',[
    Rmc('Which action gives the strongest evidence that you understand this concept?',['solving a fresh example with different surface details','recognising the exact sentence you just read','memorising the position of the correct option'],0,'Transfer to a new example is stronger evidence than recognition.','Choose the task that cannot be solved by remembering wording.'),
    Rmc('If a formula is involved, what should you do before substituting numbers?',['say what each factor/operator is doing','copy the formula without interpreting it','skip directly to a calculator'],0,'Interpretation prevents mechanical errors and makes transfer possible.','Translate the formula into operations.'),
    Rmc('What should you check after solving a fresh case?',['whether the result fits the concept’s constraints and intuition','whether it matches the previous option position','nothing'],0,'A sanity check is part of understanding.','Use support, bounds, signs, and qualitative direction.')]);
}
function textOf(node,selectors){for(const sel of selectors){const el=node&&node.querySelector?node.querySelector(sel):null;if(el)return el.textContent.trim();}return'';}
function conceptTitleOf(ladder){const el=ladder&&ladder.querySelector('.toy-head h4,.toy-head h3');return el?el.textContent.trim():'the prerequisite concept';}
function repairTokens(s){const stop=new Set(['the','a','an','and','or','of','to','from','in','is','are','what','why','how','with','for','this','that','one','two','means','distribution','probability']);return String(s||'').toLowerCase().replace(/[^a-z0-9μσ]+/g,' ').split(/\s+/).filter(x=>x.length>2&&!stop.has(x));}
function tokenScore(a,b){const A=new Set(repairTokens(a)),B=new Set(repairTokens(b));let s=0;A.forEach(x=>{if(B.has(x))s+=x.length>7?3:2;});return s;}
const REPAIR_TARGET_HINTS={
  'check-f0-1':'Events let us ask useful questions',
  'check-f1-1':'Probability and observed frequency',
  'check-f1b-1':'OR means combine routes',
  'check-f2-1':'support is the set of values',
  'check-f2b-1':'PDF: a continuous point',
  'check-f3-1':'Variance is expected squared',
  'check-f4-1':'Prior × likelihood ÷ evidence',
  'check-bern-1':'Derive variance using',
  'check-binom-1':'Mean and spread',
  'check-beta-1':'Shape intuition: direction and concentration',
  'check-beta-2':'When Beta is not enough',
  'check-multi-1':'Start with one trial: the Categorical',
  'check-diri-1':'below, equal to, or above 1',
  'check-gauss-1':'Central Limit Theorem',
  'check-gauss-2':'Gaussian marginals and conditionals',
  'mission-bernoulli':'Normalisation can be checked',
  'mission-binomial':'Mean and spread',
  'mission-beta':'Shape intuition: direction and concentration',
  'mission-multinomial':'Mean, variance, and why category counts',
  'mission-dirichlet':'support is a simplex',
  'mission-gaussian':'Gaussian is a family',
  'dc-p1':'can I list the possible values',
  'dc-p2':'PMF:',
  'var-p1':'Variance is expected squared',
  'sd-p1':'units problem: variance',
  'marg-p1':'Marginal probability means',
  'marg-p2':'Marginal probability means',
  'oh-p1':'1-of-K coding',
  'multi-p1':'Repeat the categorical trial',
  'multi-p2':'Mean, variance, and why category counts',
  'diri-p1':'parameter vector α does two jobs',
  'diri-p2':'random draw is not a class',
  'gauss-p1':'Gaussian is a family',
  'gauss-p2':'Central Limit Theorem',
  'conj-p1':'conjugate-prior pattern',
  'conj-p2':'conjugate-prior pattern',
  'practice-card-1':'Normalisation:',
  'practice-card-2':'Prior × likelihood ÷ evidence',
  'practice-card-3':'Derive variance using',
  'practice-card-4':'Mean and spread',
  'practice-card-5':'Probability of one arrangement',
  'practice-card-6':'Derive conjugacy from multiplication',
  'practice-card-7':'Shape intuition: direction and concentration',
  'practice-card-8':'Derive conjugacy with the Multinomial',
  'practice-card-9':'68–95–99.7',
  'practice-card-10':'standard deviation is the natural horizontal ruler'
};
function nodeRepairKey(node){if(!node)return'';return node.dataset?.checkId||node.dataset?.missionId||node.dataset?.problemId||node.id||'';}
function findBestRepairLadder(node,question,concept){
  const exact=REPAIR_TARGET_HINTS[nodeRepairKey(node)];
  if(exact){const needle=exact.toLowerCase();const hit=Array.from(document.querySelectorAll('.concept-toy-ladder')).find(l=>conceptTitleOf(l).toLowerCase().includes(needle));if(hit)return hit;}
  let candidates=[];const sec=node&&node.closest?node.closest('section'):null;
  if(sec)candidates=Array.from(sec.querySelectorAll('.concept-toy-ladder'));
  if(!candidates.length)candidates=Array.from(document.querySelectorAll('.concept-toy-ladder[data-concept="'+concept+'"]'));
  if(!candidates.length)candidates=Array.from(document.querySelectorAll('.concept-toy-ladder'));
  let best=null,bestScore=-1;const q=String(question||'');
  candidates.forEach(l=>{const title=conceptTitleOf(l);let s=tokenScore(title,q);if(l.dataset.concept===concept)s+=1;const box=l.previousElementSibling;if(box&&box.textContent)s+=Math.min(4,tokenScore(box.textContent,q));if(s>bestScore){bestScore=s;best=l;}});
  return best;
}
function normalizeQuestion(s){return String(s||'').toLowerCase().replace(/\$[^$]*\$/g,' math ').replace(/[^a-z0-9]+/g,' ').trim();}
function freshenPackAgainstLadder(pack,ladder){
  if(!pack||!ladder)return pack;
  const old=Array.from(ladder.querySelectorAll('.toy-question,.toy-q')).map(x=>normalizeQuestion(x.textContent));
  pack.steps=pack.steps.map((st,i)=>{
    const c=Object.assign({},st);let nq=normalizeQuestion(c.q);
    if(old.includes(nq))c.q='Fresh transfer '+(i+1)+': '+c.q;
    return c;
  });
  return pack;
}
function answerTextFromControl(control){if(!control)return'';if(control.value!=null&&String(control.value).trim())return String(control.value).trim();return mathSourceText(control);}
function auditRepairRouting(){
  const errors=[];
  document.querySelectorAll('.concept-toy-ladder').forEach(l=>{
    const title=conceptTitleOf(l),pack=repairPackForTitle(title);
    if(!pack||!pack.steps||pack.steps.length<3||pack.title==='Rebuild this idea from a different representation.') errors.push(['repair-pack',title]);
  });
  document.querySelectorAll('.toy-step[data-repair-ladder]').forEach(step=>{
    const id=step.dataset.repairLadder;
    if(!document.querySelector('[data-toy-ladder="'+id+'"]')) errors.push(['repair-route',step.dataset.toyId,id]);
  });
  if(errors.length)console.error('Repair routing audit failed',errors);
  return errors;
}

function makeRepairContext(concept,context={}){
  // Exact toy-to-concept routing takes precedence over the broader section ladder.
  let ladder=null;
  const sourceStep=context.step||context.node||null;
  if(context.kind==='toy' && sourceStep && sourceStep.dataset && sourceStep.dataset.repairLadder){
    const mappedId=sourceStep.dataset.repairLadder;
    ladder=document.querySelector('[data-toy-ladder="'+mappedId+'"]');
  }
  if(!ladder)ladder=context.ladder||null;
  const question=context.question||textOf(context.node||context.step,['.toy-question','.toy-q','.mission-question','.check-question','.sp-question','.practice-q']);
  if(!ladder)ladder=findBestRepairLadder(context.node||context.step,question,concept);
  const title=conceptTitleOf(ladder);
  const pack=freshenPackAgainstLadder(repairPackForTitle(title),ladder);
  const wrong=context.wrongText||answerTextFromControl(context.wrongControl);
  const correct=context.correctText||'';
  let diagnosis='Your answer shows that the distinction in this concept is not secure yet.';
  if(wrong)diagnosis+=' You chose “'+wrong+'”.';
  if(correct)diagnosis+=' The target idea is not to memorise “'+correct+'”, but to reconstruct why it is correct on a new case.';
  diagnosis+=' The repair below deliberately uses different examples and representations from the missed question.';
  return {ladder,title,pack,question,wrong,diagnosis,kind:context.kind||'generic'};
}
function renderRepairProgress(panel,done,total){const f=panel.querySelector('.rem-local-fill'),c=panel.querySelector('.rem-repair-count');if(f)f.style.width=Math.round(done/Math.max(1,total)*100)+'%';if(c)c.textContent=done+'/'+total;}
function repairVisualForTitle(title){
  const t=String(title||'').toLowerCase();
  const flow=(parts)=>'<div class="repair-flow">'+parts.map((x,i)=>'<div class="repair-flow-node">'+x+'</div>'+(i<parts.length-1?'<div class="repair-flow-arrow">→</div>':'')).join('')+'</div>';
  if(t.includes('three objects'))return flow(['raw outcome<br><b>Late</b>','rule <b>$Y$</b><br>minutes from schedule','numerical output<br><b>12</b>']);
  if(t.includes('support means'))return flow(['raw outcomes','apply random-variable rule','collect possible outputs<br><b>support</b>']);
  if(t.includes('spread needs'))return flow(['value','deviation from mean','square it','average<br><b>variance</b>','square root<br><b>SD</b>']);
  if(t.includes('marginalisation means'))return flow(['joint probabilities','hold $X$ fixed','add over every $Y$','<b>marginal $P(X)$</b>']);
  if(t.includes('binomial pmf'))return flow(['probability of<br>one sequence','×','number of qualifying<br>sequences','<b>total probability</b>']);
  if(t.includes('bayes reverses'))return flow(['prior','× likelihood','normalise by evidence','<b>posterior</b>']);
  if(t.includes('dirichlet draw'))return flow(['Dirichlet draw','probability vector<br><b>$(\\mu_1,\\ldots,\\mu_k)$</b>','Categorical trial','one class']);
  if(t.includes('gaussian density'))return flow(['raw distance<br>$x-\\mu$','scale by $\\sigma$','square','exponential decay','density height']);
  if(t.includes('density')||t.includes('pdf'))return '<div class="repair-density-visual"><div class="rdv-label">density height</div><div class="rdv-rect"><span>area = probability</span></div><div class="rdv-width">interval width</div><div class="rdv-rule"><b>height × width = area</b> (for a flat density)</div></div>';
  return '';
}
function buildRemediationPanel(concept,onComplete,context={}){
  const rc=makeRepairContext(concept,context),p=rc.pack,panel=document.createElement('div');
  panel.className='remediation-panel shown targeted-v2';panel.dataset.repairConcept=rc.ladder?rc.ladder.dataset.toyLadder||'':'';
  const wrong=rc.wrong?'<div class="repair-why-wrong"><b>What this miss tells us</b><p>'+escapeRepairHtml(rc.diagnosis)+'</p></div>':'';
  panel.innerHTML='<div class="rem-context">Targeted repair · different examples · same concept</div><div class="rem-title">'+escapeRepairHtml(p.title)+'</div>'+wrong+
    '<div class="repair-teach-grid"><div class="repair-teach-card"><span>Rebuild the idea</span><p>'+p.rebuild+'</p></div><div class="repair-teach-card"><span>Fresh example</span><p>'+p.example+'</p></div></div>'+repairVisualForTitle(p.title)+
    renderToyRepairMeter(p.steps.length)+'<div class="rem-steps"></div>';
  renderDynamicMath(panel);
  const holder=panel.querySelector('.rem-steps');let idx=0;
  const showStep=()=>{
    if(idx>=p.steps.length){
      const done=document.createElement('div');done.className='rem-note repair-complete';done.innerHTML='<b>Repair complete.</b> You have now rebuilt the idea using different examples. Return to the original problem and solve it again without relying on the repair answers.';holder.appendChild(done);renderDynamicMath(done);if(onComplete)onComplete();return;
    }
    const step=p.steps[idx],wrap=document.createElement('div');wrap.className='rem-step fresh-repair-step';
    const purpose='<div class="rem-step-purpose">'+escapeRepairHtml(step.purpose||'Build transfer on a fresh case.')+'</div>';
    const q='<div class="rem-q">Repair '+(idx+1)+'/'+p.steps.length+': '+step.q+'</div>';
    if(step.type==='numeric'){
      wrap.innerHTML=purpose+q+'<div class="toy-input-row"><input class="toy-input rem-num" inputmode="decimal" placeholder="number, fraction or %" aria-label="Repair answer"><button class="btn btn-gold rem-check" type="button">Check</button></div><div class="rem-note"></div>';
      const input=wrap.querySelector('.rem-num'),check=wrap.querySelector('.rem-check'),note=wrap.querySelector('.rem-note');
      const submit=()=>{
        if(!parseLearnerNumber(input.value)){input.focus();return;}
        if(numericAnswerMatches(input.value,step.answer,step.tolerance==null?0.001:step.tolerance)){
          input.disabled=true;check.disabled=true;note.innerHTML='<b style="color:var(--course-green)">Yes.</b> '+step.note;renderDynamicMath(note);idx++;renderRepairProgress(panel,idx,p.steps.length);setTimeout(showStep,160);
        }else{
          note.innerHTML='<b style="color:var(--course-red)">Not yet.</b> <span>'+escapeRepairHtml(step.hint||'Break the calculation into smaller pieces and try again.')+'</span>';renderDynamicMath(note);adjustMastery(concept,-1,'repair step miss');
        }
      };
      check.addEventListener('click',submit);input.addEventListener('keydown',e=>{if(e.key==='Enter')submit();});
    }else{
      const entries=balancedOptionEntries(step.opts,'fresh-repair|'+(panel.dataset.repairConcept||concept)+'|'+idx+'|'+step.q);
      wrap.innerHTML=purpose+q+'<div class="rem-opts">'+entries.map(e=>'<button class="rem-opt" data-i="'+e.index+'">'+e.value+'</button>').join('')+'</div><div class="rem-note"></div>';
      wrap.querySelectorAll('.rem-opt').forEach(btn=>btn.addEventListener('click',()=>{
        const chosen=Number(btn.dataset.i),note=wrap.querySelector('.rem-note');
        if(chosen===step.correct){btn.classList.add('good');wrap.querySelectorAll('.rem-opt').forEach(b=>b.disabled=true);note.innerHTML='<b style="color:var(--course-green)">Yes.</b> '+step.note;renderDynamicMath(note);idx++;renderRepairProgress(panel,idx,p.steps.length);setTimeout(showStep,160);}
        else{btn.classList.add('bad');btn.disabled=true;note.innerHTML='<b style="color:var(--course-red)">Not yet.</b> <span>'+escapeRepairHtml(step.hint||'Use the teaching card above and eliminate one misconception at a time.')+'</span>';renderDynamicMath(note);adjustMastery(concept,-1,'repair step miss');}
      }));
    }
    holder.appendChild(wrap);renderDynamicMath(wrap);
  };
  showStep();return panel;
}
function optionCorrectText(nodes,attr,correctValue){const arr=Array.from(nodes||[]);const hit=arr.find(o=>attr==='bool'?o.dataset.correct==='true':Number(o.dataset[attr])===Number(correctValue));return hit?mathSourceText(hit):'';}
function appendRecoveredSummary(host){if(!host||host.querySelector('.repair-used-summary'))return;const s=document.createElement('div');s.className='repair-used-summary';s.textContent='Recovered after targeted repair using different examples.';host.appendChild(s);}

function wireMissions(){
  ensureMasteryState();
  const moduleConcept={'mod-bernoulli':'bernoulli','mod-binomial':'binomial','mod-beta':'beta','mod-multinomial':'multinomial','mod-dirichlet':'dirichlet','mod-gaussian':'gaussian'};
  document.querySelectorAll('.mission-card').forEach((card,index)=>{
    if(card.dataset.wiredRepairV4==='true')return;card.dataset.wiredRepairV4='true';
    const id=card.dataset.missionId||('mission-'+index),correctIndex=Number(card.dataset.correct),xp=Number(card.dataset.xp||20),sec=card.closest('section'),concept=card.dataset.concept||moduleConcept[sec?sec.id:'']||'probability';
    const opts=card.querySelectorAll('.mission-option'),fb=card.querySelector('.mission-feedback'),question=textOf(card,['.mission-question']);
    if(fb&&!fb.dataset.fullFeedback)fb.dataset.fullFeedback=fb.innerHTML;
    let attempts=gameState.missionAttempts[id]||0,blocked=false,panel=null;
    const repairContext=(wrongText)=>({kind:'mission',node:card,question,wrongText,correctText:optionCorrectText(opts,'index',correctIndex)});
    const restore=()=>{blocked=false;clearPendingRepair('mission',id);opts.forEach(o=>{if(!o.classList.contains('wrong'))o.disabled=false;});if(fb){fb.innerHTML='<b>Repair completed.</b> Now solve the original mission again without copying the repair examples.';fb.classList.add('shown');}};
    const startRepair=(wrongText)=>{blocked=true;opts.forEach(o=>o.disabled=true);if(panel)panel.remove();panel=buildRemediationPanel(concept,restore,repairContext(wrongText));card.appendChild(panel);};
    opts.forEach(btn=>btn.addEventListener('click',()=>{
      if(gameState.completedMissions[id]||blocked)return;attempts++;gameState.missionAttempts[id]=attempts;saveProgress();const chosen=Number(btn.dataset.index);
      if(chosen!==correctIndex){btn.classList.add('wrong');adjustMastery(concept,-10,'mission miss');loseXP(5,'discovery mission gap');const wrong=mathSourceText(btn);setPendingRepair('mission',id,{wrongText:wrong,question,concept});if(fb){fb.innerHTML='<b>This miss needs a targeted repair.</b> The repair uses different examples so you have to reconstruct the idea rather than recognise the original wording.';fb.classList.add('shown');}startRepair(wrong);return;}
      btn.classList.add('correct');opts.forEach(o=>o.disabled=true);clearPendingRepair('mission',id);if(panel){panel.remove();panel=null;appendRecoveredSummary(card);}if(fb){fb.innerHTML=fb.dataset.fullFeedback||fb.innerHTML;fb.classList.add('shown');renderDynamicMath(fb);}gameState.completedMissions[id]=true;awardXP('mission:'+id,xp,attempts===1,concept);saveProgress();
    }));
    if(gameState.completedMissions[id]){opts.forEach(o=>{o.disabled=true;if(Number(o.dataset.index)===correctIndex)o.classList.add('correct');});if(fb){fb.innerHTML=fb.dataset.fullFeedback||fb.innerHTML;fb.classList.add('shown');renderDynamicMath(fb);}return;}
    const pending=getPendingRepair('mission',id);if(pending){if(fb){fb.innerHTML='<b>Repair still required.</b> Continue the targeted repair before retrying this mission.';fb.classList.add('shown');}startRepair(pending.wrongText||'');}
  });
}

function wireIntuitionChecks(){
  ensureMasteryState();
  document.querySelectorAll('.intuition-check').forEach((box,boxIndex)=>{
    if(box.dataset.wiredRepairV4==='true')return;box.dataset.wiredRepairV4='true';
    const id=box.dataset.checkId||('check-'+boxIndex),concept=box.dataset.concept||'probability',options=box.querySelectorAll('.check-option'),explanation=box.querySelector('.check-explanation'),question=textOf(box,['.check-question']);
    let status=box.querySelector('.check-status');if(!status){status=document.createElement('div');status.className='check-status';status.setAttribute('aria-live','polite');box.insertBefore(status,explanation||null);}
    let attempts=gameState.checkAttempts[id]||0,blocked=false,panel=null;
    const correctText=optionCorrectText(options,'bool',true);
    const restore=()=>{blocked=false;clearPendingRepair('check',id);options.forEach(o=>{if(!o.classList.contains('marked-incorrect'))o.disabled=false;});status.textContent='Repair complete. Now answer the original question again from memory.';status.classList.add('shown');};
    const startRepair=(wrong)=>{blocked=true;options.forEach(o=>o.disabled=true);if(panel)panel.remove();panel=buildRemediationPanel(concept,restore,{kind:'check',node:box,question,wrongText:wrong,correctText});box.insertBefore(panel,explanation||null);};
    options.forEach(btn=>btn.addEventListener('click',()=>{
      if(gameState.completedChecks[id]||blocked)return;attempts++;gameState.checkAttempts[id]=attempts;saveProgress();
      if(btn.dataset.correct!=='true'){btn.classList.add('marked-incorrect');adjustMastery(concept,-12,'intuition miss');loseXP(5,'diagnostic miss in '+TOPIC_LABELS[concept]);const wrong=mathSourceText(btn);setPendingRepair('check',id,{wrongText:wrong,question,concept});status.textContent='This answer reveals a local gap. The repair will approach the idea through fresh examples before you retry.';status.classList.add('shown');startRepair(wrong);return;}
      btn.classList.add('marked-correct');options.forEach(o=>o.disabled=true);clearPendingRepair('check',id);if(panel){panel.remove();panel=null;appendRecoveredSummary(box);}status.textContent=attempts===1?'Correct on first retrieval.':'Correct after targeted repair.';status.style.color='var(--course-green)';status.classList.add('shown');if(explanation){explanation.classList.add('shown');renderDynamicMath(explanation);}gameState.completedChecks[id]=true;awardXP('check:'+id,15,attempts===1,concept);saveProgress();
    }));
    if(gameState.completedChecks[id]){options.forEach(o=>{o.disabled=true;if(o.dataset.correct==='true')o.classList.add('marked-correct');});if(explanation)explanation.classList.add('shown');status.textContent='Completed';status.classList.add('shown');return;}
    const pending=getPendingRepair('check',id);if(pending){status.textContent='Repair still required before this intuition check can be retried.';status.classList.add('shown');startRepair(pending.wrongText||'');}
  });
}

function wireSectionProblems(){
  ensureMasteryState();
  document.querySelectorAll('.section-problem').forEach(card=>{
    if(card.dataset.wiredRepairV4==='true')return;card.dataset.wiredRepairV4='true';
    const id=card.dataset.problemId,concept=card.dataset.concept,correct=Number(card.dataset.correct),opts=card.querySelectorAll('.sp-option'),fb=card.querySelector('.sp-feedback'),question=textOf(card,['.sp-question']);
    let state=gameState.sectionProblems[id]||{},attempts=state.attempts||0,blocked=false,panel=null;const correctText=optionCorrectText(opts,'index',correct);
    const restore=()=>{blocked=false;clearPendingRepair('section',id);state=gameState.sectionProblems[id]||{};state.needsRepair=false;gameState.sectionProblems[id]=state;opts.forEach(o=>{if(!o.classList.contains('wrong'))o.disabled=false;});if(fb){fb.innerHTML='<b>Repair completed.</b> Solve the original scored problem again.';fb.classList.add('shown');}saveProgress();};
    const startRepair=(wrong)=>{blocked=true;opts.forEach(o=>o.disabled=true);if(panel)panel.remove();panel=buildRemediationPanel(concept,restore,{kind:'section',node:card,question,wrongText:wrong,correctText});card.appendChild(panel);};
    opts.forEach(btn=>btn.addEventListener('click',()=>{
      if(gameState.sectionProblems[id]?.correct||blocked)return;attempts++;const chosen=Number(btn.dataset.index);
      if(chosen!==correct){btn.classList.add('wrong');adjustMastery(concept,-10,'section problem miss');loseXP(6,'scored problem miss');const wrong=mathSourceText(btn);gameState.sectionProblems[id]={correct:false,attempts,needsRepair:true,wrongText:wrong};setPendingRepair('section',id,{wrongText:wrong,question,concept});if(fb){fb.innerHTML='<b>The answer is being held back.</b> Complete a fresh targeted repair sequence, then solve this original problem again.';fb.classList.add('shown');}startRepair(wrong);saveProgress();return;}
      btn.classList.add('correct');opts.forEach(o=>o.disabled=true);clearPendingRepair('section',id);if(panel){panel.remove();panel=null;appendRecoveredSummary(card);}if(fb){fb.innerHTML='<b>Correct.</b> '+fb.dataset.explanation;fb.classList.add('shown');renderDynamicMath(fb);}gameState.sectionProblems[id]={correct:true,attempts,needsRepair:false};awardXP('section:'+id,18,attempts===1,concept);saveProgress();
    }));
    state=gameState.sectionProblems[id]||{};if(state.correct){opts.forEach(o=>{o.disabled=true;if(Number(o.dataset.index)===correct)o.classList.add('correct');});if(fb){fb.innerHTML='<b>What this confirms.</b> '+fb.dataset.explanation;fb.classList.add('shown');renderDynamicMath(fb);}return;}
    const pending=getPendingRepair('section',id)|| (state.needsRepair?{wrongText:state.wrongText}:null);if(pending){if(fb){fb.innerHTML='<b>Repair still required.</b> Continue before retrying the original problem.';fb.classList.add('shown');}startRepair(pending.wrongText||'');}
  });
}

function wireAnkiReview(){
  ensureMasteryState();
  document.querySelectorAll('.anki-card').forEach(card=>{
    if(card.dataset.wiredRecoveryV4==='true')return;card.dataset.wiredRecoveryV4='true';
    const id=card.dataset.ankiId,concept=card.dataset.concept,reveal=card.querySelector('.anki-reveal'),ans=card.querySelector('.anki-answer'),actions=card.querySelector('.anki-actions');
    if(gameState.recoveryQueue[concept]&&gameState.anki[id]?.grade==='good')delete gameState.anki[id];
    const prior=gameState.anki[id];
    const reset=()=>{if(ans)ans.classList.remove('shown');if(actions)actions.classList.remove('shown');if(reveal)reveal.disabled=false;card.querySelectorAll('.anki-grade').forEach(b=>{b.disabled=false;b.classList.remove('btn-gold');});card.dataset.graded='false';};
    if(prior&&prior.grade==='good'){ans?.classList.add('shown');actions?.classList.add('shown');if(reveal)reveal.disabled=true;card.querySelectorAll('.anki-grade').forEach(b=>{b.disabled=true;if(b.dataset.grade==='good')b.classList.add('btn-gold');});card.dataset.graded='true';}
    else if(prior){delete gameState.anki[id];saveProgress();reset();}
    if(reveal)reveal.addEventListener('click',()=>{ans?.classList.add('shown');actions?.classList.add('shown');reveal.disabled=true;renderDynamicMath(ans);});
    card.querySelectorAll('.anki-grade').forEach(btn=>btn.addEventListener('click',()=>{
      if(gameState.anki[id]?.grade==='good')return;const g=btn.dataset.grade;card.querySelectorAll('.anki-grade').forEach(b=>b.disabled=true);
      if(g==='good'){
        adjustMastery(concept,5,'spaced recall recovery');if(!gameState.awarded['anki:'+id]||gameState.recoveryQueue[concept]){gameState.xp+=5;showRewardToast('<b>+5 XP</b> · spaced recall strengthened');}
        gameState.awarded['anki:'+id]=true;gameState.anki[id]={grade:'good',t:Date.now()};btn.classList.add('btn-gold');card.dataset.graded='true';updateGameHUD();saveProgress();return;
      }
      if(g==='hard'){showRewardToast('<b>Needs another retrieval</b> · card remains active');}
      else{adjustMastery(concept,-5,'spaced recall failed');loseXP(2,'earlier concept needs another pass');}
      gameState.anki[id]={grade:g,needsReview:true,t:Date.now()};saveProgress();setTimeout(()=>{delete gameState.anki[id];saveProgress();reset();},450);
    }));
  });
}
function renderPracticeProblems(){
  ensureMasteryState();
  const container=document.getElementById('practiceList');if(!container)return;container.innerHTML='';
  practiceProblems.forEach(p=>{
    const card=document.createElement('div');card.className='practice-card';card.id='practice-card-'+p.id;
    const concept=({Foundations:'probability','Variable types':'discrete-continuous',Variance:'variance','Standard deviation':'standard-deviation','Joint & Bayes':'marginal',Bernoulli:'bernoulli',Binomial:'binomial',Beta:'beta',Multinomial:'multinomial','1-of-K':'onehot',Dirichlet:'dirichlet',Conjugacy:'conjugacy',Gaussian:'gaussian',Combinatorics:'combinatorics','Algebra & logs':'algebra-logs',Derivatives:'derivatives',Integration:'integration',Multivariable:'multivariable',Optimisation:'optimization','Linear algebra':'linear-algebra','Information theory':'information-theory'})[p.tag]||'probability';
    card.dataset.concept=concept;let inner='<div class="practice-head"><span class="practice-num">Q'+p.id+' · '+p.tag+'</span></div><div class="practice-q" style="margin-bottom:12px;">'+p.question+'</div>';
    if(p.type==='mc'){const entries=balancedOptionEntries(p.options,'practice-v4|'+p.id+'|'+p.question);inner+='<div class="practice-options">'+entries.map(e=>'<button class="check-option" data-idx="'+e.index+'">'+e.value+'</button>').join('')+'</div>';}
    else inner+='<div class="practice-input-row"><input type="text" inputmode="decimal" placeholder="number, fraction or %" id="practice-input-'+p.id+'"><button class="btn btn-gold" id="practice-check-'+p.id+'">Check</button></div>';
    inner+='<div class="practice-feedback" id="practice-feedback-'+p.id+'"></div>';card.innerHTML=inner;container.appendChild(card);renderDynamicMath(card);
    let state=quizAnsweredState[p.id]||{},attempts=state.attempts||0,blocked=false,panel=null;const question=textOf(card,['.practice-q']);
    const correctText=p.type==='mc'?String(p.options[p.correct]||''):String(p.answer);
    const restore=()=>{blocked=false;clearPendingRepair('practice',p.id);state=quizAnsweredState[p.id]||{};state.needsRepair=false;quizAnsweredState[p.id]=state;if(p.type==='mc')card.querySelectorAll('.check-option').forEach(o=>{if(!o.classList.contains('marked-incorrect'))o.disabled=false;});else{const input=document.getElementById('practice-input-'+p.id),btn=document.getElementById('practice-check-'+p.id);if(input)input.disabled=false;if(btn)btn.disabled=false;}const fb=document.getElementById('practice-feedback-'+p.id);if(fb){fb.className='practice-feedback shown';fb.innerHTML='<b>Repair completed.</b> Return to the original practice problem and solve it again.';}saveProgress();};
    const startRepair=(wrong)=>{blocked=true;if(p.type==='mc')card.querySelectorAll('.check-option').forEach(o=>o.disabled=true);else{const input=document.getElementById('practice-input-'+p.id),btn=document.getElementById('practice-check-'+p.id);if(input)input.disabled=true;if(btn)btn.disabled=true;}if(panel)panel.remove();panel=buildRemediationPanel(concept,restore,{kind:'practice',node:card,question,wrongText:wrong,correctText});card.appendChild(panel);};
    const handle=(ok,chosenIdx,wrongText)=>{
      attempts++;
      if(!ok){adjustMastery(concept,-8,'practice miss');loseXP(5,'practice gap');const fb=document.getElementById('practice-feedback-'+p.id);if(fb){fb.className='practice-feedback shown incorrect';fb.innerHTML='<b>This needs repair, not a revealed solution.</b> Work through fresh examples first, then solve the original problem again.';}quizAnsweredState[p.id]={answered:false,correct:false,attempts,needsRepair:true,wrongText};setPendingRepair('practice',p.id,{wrongText,question,concept});startRepair(wrongText);saveProgress();return;}
      quizAnsweredState[p.id]={answered:true,correct:true,chosenIdx:chosenIdx==null?null:chosenIdx,attempts,needsRepair:false};clearPendingRepair('practice',p.id);if(panel){panel.remove();panel=null;appendRecoveredSummary(card);}if(p.type==='mc')card.querySelectorAll('.check-option').forEach(o=>{o.disabled=true;if(Number(o.dataset.idx)===Number(p.correct))o.classList.add('marked-correct');});else{const input=document.getElementById('practice-input-'+p.id),btn=document.getElementById('practice-check-'+p.id);if(input)input.disabled=true;if(btn)btn.disabled=true;}showPracticeFeedback(p,true);awardXP('practice:'+p.id,20,attempts===1,concept);updatePracticeScoreUI();saveProgress();
    };
    if(p.type==='mc')card.querySelectorAll('.check-option').forEach(btn=>btn.addEventListener('click',()=>{if(blocked||quizAnsweredState[p.id]?.answered)return;const idx=Number(btn.dataset.idx),ok=idx===Number(p.correct);if(!ok)btn.classList.add('marked-incorrect');handle(ok,idx,mathSourceText(btn));}));
    else{const input=document.getElementById('practice-input-'+p.id),check=document.getElementById('practice-check-'+p.id);const submit=()=>{if(blocked||quizAnsweredState[p.id]?.answered)return;if(!parseLearnerNumber(input.value)){input.focus();return;}const ok=numericAnswerMatches(input.value,p.answer,p.tolerance==null?0.01:p.tolerance);handle(ok,null,input.value.trim());};check.addEventListener('click',submit);input.addEventListener('keydown',e=>{if(e.key==='Enter')submit();});}
    state=quizAnsweredState[p.id]||{};
    if(state.answered){if(p.type==='mc')card.querySelectorAll('.check-option').forEach(o=>{o.disabled=true;if(Number(o.dataset.idx)===Number(p.correct))o.classList.add('marked-correct');});else{const input=document.getElementById('practice-input-'+p.id),btn=document.getElementById('practice-check-'+p.id);if(input)input.disabled=true;if(btn)btn.disabled=true;}showPracticeFeedback(p,true);}
    else{const pending=getPendingRepair('practice',p.id)||(state.needsRepair?{wrongText:state.wrongText}:null);if(pending){const fb=document.getElementById('practice-feedback-'+p.id);if(fb){fb.className='practice-feedback shown incorrect';fb.innerHTML='<b>Repair still required.</b> Continue the targeted repair before retrying this question.';}startRepair(pending.wrongText||'');}}
  });updatePracticeScoreUI();
}

function auditAllInteractionLogic(){
  const errors=[];
  const base=auditQuestionConfiguration();if(base&&base.length)errors.push(...base);const repairAudit=auditRepairRouting();if(repairAudit&&repairAudit.length)errors.push(...repairAudit);
  // Practice configuration.
  practiceProblems.forEach(p=>{
    if(p.type==='mc'&&(!Array.isArray(p.options)||!Number.isInteger(Number(p.correct))||Number(p.correct)<0||Number(p.correct)>=p.options.length))errors.push(['practice-config',p.id,p.correct]);
    if(p.type!=='mc'&&!Number.isFinite(Number(p.answer)))errors.push(['practice-numeric',p.id,p.answer]);
  });
  // Fresh repair packs must be valid and must not copy the ladder's toy question text exactly.
  document.querySelectorAll('.concept-toy-ladder').forEach(l=>{
    const title=conceptTitleOf(l),pack=freshenPackAgainstLadder(repairPackForTitle(title),l),toyQs=new Set(Array.from(l.querySelectorAll('.toy-question,.toy-q')).map(x=>normalizeQuestion(x.textContent)));
    pack.steps.forEach((st,i)=>{
      if(toyQs.has(normalizeQuestion(st.q)))errors.push(['repair-repeats-toy',l.dataset.toyLadder,i,st.q]);
      if(st.type==='mc'&&(!Array.isArray(st.opts)||!Number.isInteger(Number(st.correct))||Number(st.correct)<0||Number(st.correct)>=st.opts.length))errors.push(['repair-mc',l.dataset.toyLadder,i]);
      if(st.type==='numeric'&&!Number.isFinite(Number(st.answer)))errors.push(['repair-num',l.dataset.toyLadder,i]);
    });
  });
  // Every pending-repair category must exist so a reload cannot silently bypass repair.
  ensureMasteryState();['checks','missions','sections','practice'].forEach(k=>{if(!gameState.pendingRepairs[k])errors.push(['pending-bucket',k]);});
  if(errors.length)console.error('Full interaction audit failed',errors);else console.info('Full interaction audit passed: grading IDs, repair packs, practice config, and pending-repair state are valid.');
  return errors;
}

/* ---- part 07 ---- */
;(function(){
  'use strict';
  document.documentElement.dataset.runtimeBuild='v33-lazy-module';

  const mathOpts={
    delimiters:[
      {left:'$$',right:'$$',display:true},
      {left:'$',right:'$',display:false}
    ],
    throwOnError:false
  };

  function renderModuleMath(module){
    if(!module) return;
    const targets=module.querySelector(':scope > .lesson')
      ? Array.from(module.querySelectorAll(':scope > .lesson:not([hidden])'))
      : [module];
    targets.forEach(node=>{
      if(node.dataset.mathRenderedV33==='true') return;
      try{
        if(typeof window.renderMathInElement==='function'){
          // renderDynamicMath also upgrades any offline fallback shown before KaTeX arrived.
          if(typeof window.renderDynamicMath==='function') window.renderDynamicMath(node);
          else window.renderMathInElement(node,mathOpts);
          node.dataset.mathRenderedV33='true';
        }else if(typeof window.renderDynamicMath==='function'){
          window.renderDynamicMath(node);
          node.dataset.mathRenderedV33='fallback';
        }
      }catch(err){ console.error('Lesson math render failed:',err); }
    });
  }
  window.renderLessonMath=renderModuleMath;

  function wireModuleToys(module){
    if(!module || typeof window.wireToyProblems!=='function') return;
    const ladders=Array.from(module.querySelectorAll('.toy-ladder')).filter(l=>l.dataset.runtimeWiredV33!=='true');
    if(ladders.length) window.wireToyProblems(ladders);
  }

  window.scheduleToyWiring=function(){
    const active=document.querySelector('.module.active');
    if(active) wireModuleToys(active);
  };

  if(typeof window.showModule==='function'){
    const originalShowModule=window.showModule;
    window.showModule=function(id){
      const result=originalShowModule.apply(this,arguments);
      const module=document.getElementById(id);
      if(module){
        wireModuleToys(module);
        setTimeout(()=>renderModuleMath(module),0);
      }
      return result;
    };
  }

  function initializeVisibleModule(){
    const active=document.querySelector('.module.active');
    if(active){
      wireModuleToys(active);
      setTimeout(()=>renderModuleMath(active),0);
    }
  }

  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',initializeVisibleModule,{once:true});
  else initializeVisibleModule();

  window.addEventListener('error',function(e){console.error('Guide runtime error:',e.error||e.message);});
})();

/* ---- part 08 ---- */
;(function(){
  'use strict';
  function esc(s){return String(s==null?'':s).replace(/[&<>\"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));}
  function txt(el){return el?String(el.textContent||'').replace(/\s+/g,' ').trim():'';}
  function mathText(el){
    if(!el)return '';
    if(typeof window.mathSourceText==='function')return window.mathSourceText(el);
    const ann=el.querySelector&&el.querySelector('annotation[encoding="application/x-tex"]');
    if(ann)return '$'+String(ann.textContent||'').trim()+'$';
    return txt(el);
  }
  function renderMath(node){
    if(!node)return;
    if(typeof window.renderDynamicMath==='function'){try{window.renderDynamicMath(node);return;}catch(e){}}
    if(typeof window.renderMathInElement==='function'){try{window.renderMathInElement(node,{delimiters:[{left:'$$',right:'$$',display:true},{left:'$',right:'$',display:false}],throwOnError:false});}catch(e){}}
  }
  function parseNumber(raw){
    let s=String(raw||'').trim().replace(/,/g,''); if(!s)return null;
    if(/%$/.test(s)){const n=Number(s.slice(0,-1));return Number.isFinite(n)?n/100:null;}
    const m=s.match(/^(-?\d+(?:\.\d+)?)\s*\/\s*(-?\d+(?:\.\d+)?)$/); if(m){const a=Number(m[1]),b=Number(m[2]);return b&&Number.isFinite(a)&&Number.isFinite(b)?a/b:null;}
    const n=Number(s);return Number.isFinite(n)?n:null;
  }
  function meta(step){
    const ladder=step.closest('.toy-ladder'); let repair={};
    try{repair=JSON.parse(ladder?.dataset.v8Repair||'{}');}catch(e){}
    let correct=(step.dataset.v10Correct||'').trim();
    if(!correct){
      if(step.dataset.answer!=null)correct=step.dataset.answer;
      else if(step.dataset.correct!=null){const o=[...step.querySelectorAll('.toy-option')].find(x=>Number(x.dataset.index)===Number(step.dataset.correct));correct=o?mathText(o):'';}
    }
    return {
      ladder,
      concept:(step.dataset.v10Concept||ladder?.dataset.v8BridgeTitle||'').trim(),
      question:(step.dataset.v10Question||txt(step.querySelector('.toy-question,.toy-q'))).trim(),
      correct,
      rule:(step.dataset.v10Rule||repair.reason||'').trim(),
      idea:(step.dataset.v10Idea||repair.idea||'').trim(),
      example:(step.dataset.v10Example||repair.example||'').trim(),
      trap:(step.dataset.v10Trap||repair.trap||'').trim(),
      prereqs:(step.dataset.v10Prereqs||repair.prereqs||'').trim()
    };
  }
  function wrongAnswer(context){
    if(context.wrongText)return String(context.wrongText).trim();
    const c=context.wrongControl;
    if(!c)return '';
    if(c.classList&&c.classList.contains('toy-option'))return mathText(c);
    if(c.value!=null)return String(c.value).trim();
    return txt(c);
  }
  function chooseSibling(step){
    const ladder=step.closest('.toy-ladder'); if(!ladder)return null;
    const all=[...ladder.querySelectorAll('.toy-step')]; const i=all.indexOf(step);
    const curMath=step.dataset.answer!=null || step.dataset.math==='true';
    const scored=all.map((s,j)=>({s,j,dist:Math.abs(j-i),opp:((s.dataset.answer!=null||s.dataset.math==='true')!==curMath)?0:1,before:j<i?0:1}))
      .filter(x=>x.s!==step)
      .sort((a,b)=>a.opp-b.opp||a.before-b.before||a.dist-b.dist);
    return scored.length?scored[0].s:null;
  }
  function chooseReveal(ladder,step){
    if(!ladder)return null;
    const qs=[...ladder.querySelectorAll('.quick-reveal-v26')];
    if(!qs.length)return null;
    const target=[step?.dataset?.v10Question,step?.dataset?.v10Idea,step?.dataset?.v10Rule].filter(Boolean).join(' ').toLowerCase();
    const words=x=>new Set(String(x||'').toLowerCase().replace(/[^a-z0-9 ]+/g,' ').split(/\s+/).filter(w=>w.length>3&&!['this','that','with','from','what','which','when','where','then','than','into','does','have'].includes(w)));
    const tw=words(target);
    let best=qs[0],bestScore=-1;
    qs.forEach(q=>{
      const qw=words((q.querySelector('.qr-question')?.textContent||'')+' '+(q.querySelector('.qr-answer')?.textContent||''));
      let score=0;qw.forEach(w=>{if(tw.has(w))score++;});
      if(score>bestScore){bestScore=score;best=q;}
    });
    return best;
  }
  function addSiblingCheck(container,sibling,onPass){
    if(!sibling){onPass();return;}
    const q=sibling.querySelector('.toy-question,.toy-q');
    const block=document.createElement('div');block.className='r35-block r35-active';
    const qwrap=document.createElement('div');qwrap.className='r35-q';qwrap.innerHTML='<strong>Recovery check.</strong> '+(q?q.innerHTML:esc(sibling.dataset.v10Question||'Apply the idea once.'));
    block.appendChild(qwrap);
    const note=document.createElement('div');note.className='r35-note';
    if(sibling.dataset.answer!=null){
      const row=document.createElement('div');row.className='r35-input-row';
      row.innerHTML='<input class="r35-input" inputmode="decimal" aria-label="Recovery answer" placeholder="type your answer"><button type="button" class="btn btn-gold r35-check">Check</button>';
      block.appendChild(row);block.appendChild(note);
      const input=row.querySelector('.r35-input'),btn=row.querySelector('.r35-check');
      const target=Number(sibling.dataset.answer),tol=Number(sibling.dataset.tolerance||0.001);
      const submit=()=>{const n=parseNumber(input.value);if(n==null){note.innerHTML='<b>Enter a number, fraction, or percentage.</b>';return;}if(Math.abs(n-target)<=tol){input.disabled=true;btn.disabled=true;note.innerHTML='<b style="color:#176f62">Yes.</b> '+esc(sibling.dataset.v10Rule||sibling.querySelector('.toy-feedback')?.dataset.explanation||'You have recovered the local operation.');renderMath(note);onPass();}else{note.innerHTML='<b style="color:#a94331">Not yet.</b> '+esc(sibling.dataset.v10Trap||'Return to the worked example above and identify which quantity the rule is asking you to compute.');renderMath(note);}};
      btn.addEventListener('click',submit);input.addEventListener('keydown',e=>{if(e.key==='Enter')submit();});
    }else{
      const opts=[...sibling.querySelectorAll('.toy-option')];
      const holder=document.createElement('div');holder.className='r35-options';
      const correctIndex=Number(sibling.dataset.correct);
      opts.forEach(orig=>{const b=orig.cloneNode(true);b.disabled=false;b.classList.remove('correct','wrong','marked-correct','marked-incorrect');b.classList.add('r35-option');b.addEventListener('click',()=>{const ok=Number(orig.dataset.index)===correctIndex;if(ok){holder.querySelectorAll('button').forEach(x=>x.disabled=true);b.classList.add('good');note.innerHTML='<b style="color:#176f62">Yes.</b> '+esc(sibling.dataset.v10Rule||sibling.querySelector('.toy-feedback')?.dataset.explanation||'That is the distinction this idea depends on.');renderMath(note);onPass();}else{b.classList.add('bad');setTimeout(()=>b.classList.remove('bad'),500);note.innerHTML='<b style="color:#a94331">Not yet.</b> '+esc(sibling.dataset.v10Trap||'Use the explanation above to compare what each option is actually claiming.');renderMath(note);}});holder.appendChild(b);});
      block.appendChild(holder);block.appendChild(note);
    }
    container.appendChild(block);renderMath(block);
  }
  function build(concept,onComplete,context={}){
    const step=context.step||context.node;if(!step||!step.closest)return null;
    const m=meta(step),wrong=wrongAnswer(context),ladder=m.ladder,reveal=chooseReveal(ladder,step),sibling=chooseSibling(step);
    const p=document.createElement('div');p.className='remediation-panel shown exact-repair-v35';
    const revealHtml=reveal?'<div class="r35-block r35-think"><strong>3. Explain the idea before looking at the model answer</strong><div class="r35-q" style="margin-top:8px">'+reveal.querySelector('.qr-question').innerHTML+'</div><textarea class="r35-self-answer" aria-label="Write your explanation" placeholder="Write one or two sentences in your own words. Do not copy the formula."></textarea><button type="button" class="btn btn-ghost r35-reveal">Compare with the model explanation</button><div class="r35-think-answer" hidden>'+reveal.querySelector('.qr-answer').innerHTML+'</div><div class="r35-note r35-compare-note"></div></div>':'';
    p.innerHTML='<div class="r35-kicker">Targeted recovery</div><div class="r35-title">'+esc(m.concept||'Rebuild this idea')+'</div>'+
      '<div class="r35-block"><strong>The question you missed</strong><br>'+esc(m.question)+(wrong?'<br><br><strong>Your answer</strong><br>'+esc(wrong):'')+'</div>'+
      '<div class="r35-block r35-teach"><strong>1. Rebuild the idea</strong><br>'+esc(m.idea||m.rule)+(m.rule&&m.rule!==m.idea?'<br><br><strong>Why the rule follows</strong><br>'+esc(m.rule):'')+(m.trap?'<br><br><strong>Watch for this confusion</strong><br>'+esc(m.trap):'')+'</div>'+
      (m.example?'<div class="r35-block r35-example"><strong>2. Walk through a concrete example</strong><br>'+esc(m.example)+'</div>':'')+
      revealHtml+
      '<div class="r35-scaffold-slot" '+(reveal?'hidden':'')+'></div><div class="r35-actions"><button type="button" class="btn btn-gold r35-retry" hidden>Retry the original question</button></div>';
    const slot=p.querySelector('.r35-scaffold-slot'),retry=p.querySelector('.r35-retry');
    let scaffoldBuilt=false;
    const unlock=()=>{retry.hidden=false;retry.scrollIntoView({block:'nearest',behavior:'smooth'});};
    const showScaffold=()=>{
      if(scaffoldBuilt)return; scaffoldBuilt=true; slot.hidden=false;
      if(sibling){addSiblingCheck(slot,sibling,unlock);}else{unlock();}
    };
    if(reveal){
      const b=p.querySelector('.r35-reveal'),a=p.querySelector('.r35-think-answer'),input=p.querySelector('.r35-self-answer'),note=p.querySelector('.r35-compare-note');
      b.addEventListener('click',()=>{
        const own=String(input.value||'').trim();
        if(own.length<12){note.innerHTML='<b style="color:#a94331">Write your own explanation first.</b> The point is to retrieve the idea before seeing the model answer.';input.focus();return;}
        a.hidden=false;b.disabled=true;input.disabled=true;
        note.innerHTML='<b style="color:#176f62">Now compare.</b> Look for the same causal idea, not identical wording. If your explanation omitted an important step, add it mentally before continuing.';
        renderMath(a);showScaffold();
      });
    }else showScaffold();
    retry.addEventListener('click',()=>{if(onComplete)onComplete();});
    renderMath(p);return p;
  }
  window.__buildRepairV35=build;
  const fallback=window.buildRemediationPanel;
  window.buildRemediationPanel=function(concept,onComplete,context={}){
    if(context&&context.kind==='toy'&&(context.step||context.node))return build(concept,onComplete,context);
    return fallback?fallback(concept,onComplete,context):null;
  };
  try{buildRemediationPanel=window.buildRemediationPanel;}catch(e){}
  document.documentElement.dataset.repairRenderer='v35-content-recovery';
})();

/* ---- part 09 ---- */
;(function(){
  'use strict';
  if(window.__quickRevealV48Installed) return;
  window.__quickRevealV48Installed=true;

  const mathOpts={
    delimiters:[
      {left:'$$',right:'$$',display:true},
      {left:'$',right:'$',display:false}
    ],
    throwOnError:false
  };

  function renderMath(node){
    if(!node) return;
    if(typeof window.renderDynamicMath==='function'){ try{ window.renderDynamicMath(node); return; }catch(err){} }
    if(typeof window.renderMathInElement==='function'){ try{ window.renderMathInElement(node,mathOpts); }catch(err){ console.error('Reveal math render failed:',err); } }
  }

  document.addEventListener('click',function(event){
    const button=event.target.closest('.qr-reveal');
    if(!button) return;

    const card=button.closest('.quick-reveal-v26');
    if(!card) return;

    const answer=card.querySelector('.qr-answer');
    if(!answer) return;

    event.preventDefault();
    answer.hidden=false;
    answer.classList.add('shown');
    answer.setAttribute('aria-live','polite');
    renderMath(answer);

    button.disabled=true;
    button.textContent='Answer revealed';
    button.setAttribute('aria-expanded','true');
  },false);

  document.addEventListener('DOMContentLoaded',function(){
    document.querySelectorAll('.quick-reveal-v26 .qr-reveal').forEach(function(button){
      button.setAttribute('aria-expanded','false');
      const card=button.closest('.quick-reveal-v26');
      const answer=card && card.querySelector('.qr-answer');
      if(answer && !answer.id){
        answer.id='qr-answer-'+Math.random().toString(36).slice(2,10);
      }
      if(answer) button.setAttribute('aria-controls',answer.id);
    });
  },{once:true});
})();

/* ---- part 10 ---- */
;(function(){
  'use strict';
  if(window.__spacedRecallV59Installed) return;
  window.__spacedRecallV59Installed=true;

  function safeCall(name,args){
    try{
      const fn=window[name] || (typeof globalThis[name]==='function' ? globalThis[name] : null);
      if(typeof fn==='function') return fn.apply(null,args||[]);
    }catch(err){ console.error('Spaced recall helper failed:',name,err); }
  }

  function renderMath(node){
    if(!node) return;
    if(typeof window.renderDynamicMath==='function'){ try{ window.renderDynamicMath(node); return; }catch(err){} }
    if(typeof window.renderMathInElement==='function'){
      try{window.renderMathInElement(node,{delimiters:[{left:'$$',right:'$$',display:true},{left:'$',right:'$',display:false}],throwOnError:false});}
      catch(err){ console.error('Spaced recall math render failed:',err); }
    }
  }

  function getState(){
    try{
      if(typeof gameState!=='undefined' && gameState) return gameState;
    }catch(e){}
    return null;
  }

  function resetCard(card){
    const reveal=card.querySelector('.anki-reveal');
    const answer=card.querySelector('.anki-answer');
    const actions=card.querySelector('.anki-actions');
    if(answer) answer.classList.remove('shown');
    if(actions) actions.classList.remove('shown');
    if(reveal){
      reveal.disabled=false;
      reveal.textContent='Reveal answer';
      reveal.setAttribute('aria-expanded','false');
    }
    card.querySelectorAll('.anki-grade').forEach(btn=>{
      btn.disabled=false;
      btn.classList.remove('btn-gold');
    });
    card.dataset.graded='false';
  }

  function restoreCard(card){
    const state=getState();
    const id=card.dataset.ankiId;
    const reveal=card.querySelector('.anki-reveal');
    const answer=card.querySelector('.anki-answer');
    const actions=card.querySelector('.anki-actions');

    if(answer && !answer.id) answer.id='anki-answer-'+String(id||Math.random().toString(36).slice(2,9)).replace(/[^a-zA-Z0-9_-]/g,'-');
    if(reveal && answer){
      reveal.setAttribute('aria-controls',answer.id);
      reveal.setAttribute('aria-expanded',answer.classList.contains('shown')?'true':'false');
    }

    if(!state || !state.anki || !id) return;
    const prior=state.anki[id];
    if(prior && prior.grade==='good'){
      if(answer) answer.classList.add('shown');
      if(actions) actions.classList.add('shown');
      if(reveal){ reveal.disabled=true; reveal.textContent='Answer revealed'; reveal.setAttribute('aria-expanded','true'); }
      card.querySelectorAll('.anki-grade').forEach(btn=>{
        btn.disabled=true;
        if(btn.dataset.grade==='good') btn.classList.add('btn-gold');
      });
      card.dataset.graded='true';
      renderMath(answer);
    }
  }

  function restoreAll(){
    document.querySelectorAll('.anki-card').forEach(restoreCard);
  }

  document.addEventListener('click',function(event){
    const reveal=event.target.closest('.anki-reveal');
    if(reveal){
      const card=reveal.closest('.anki-card');
      if(!card) return;
      const answer=card.querySelector('.anki-answer');
      const actions=card.querySelector('.anki-actions');
      if(!answer || !actions) return;
      event.preventDefault();
      answer.classList.add('shown');
      actions.classList.add('shown');
      reveal.disabled=true;
      reveal.textContent='Answer revealed';
      reveal.setAttribute('aria-expanded','true');
      renderMath(answer);
      return;
    }

    const gradeBtn=event.target.closest('.anki-grade');
    if(!gradeBtn) return;
    const card=gradeBtn.closest('.anki-card');
    if(!card) return;
    event.preventDefault();

    const state=getState();
    const id=card.dataset.ankiId;
    const concept=card.dataset.concept;
    const grade=gradeBtn.dataset.grade;
    if(!id || !concept || !grade) return;
    if(state && state.anki && state.anki[id] && state.anki[id].grade==='good') return;

    card.querySelectorAll('.anki-grade').forEach(btn=>btn.disabled=true);

    if(grade==='good'){
      safeCall('adjustMastery',[concept,5,'spaced recall recovery']);
      if(state){
        state.anki=state.anki||{};
        state.awarded=state.awarded||{};
        if(!state.awarded['anki:'+id] || (state.recoveryQueue && state.recoveryQueue[concept])){
          state.xp=(Number(state.xp)||0)+5;
          safeCall('showRewardToast',['<b>+5 XP</b> · spaced recall strengthened']);
        }
        state.awarded['anki:'+id]=true;
        state.anki[id]={grade:'good',t:Date.now()};
      }
      gradeBtn.classList.add('btn-gold');
      card.dataset.graded='true';
      safeCall('updateGameHUD',[]);
      safeCall('saveProgress',[]);
      return;
    }

    if(grade==='hard'){
      safeCall('showRewardToast',['<b>Needs another retrieval</b> · card remains active']);
    }else if(grade==='again'){
      safeCall('adjustMastery',[concept,-5,'spaced recall failed']);
      safeCall('loseXP',[2,'earlier concept needs another pass']);
    }

    if(state){
      state.anki=state.anki||{};
      state.anki[id]={grade:grade,needsReview:true,t:Date.now()};
      safeCall('saveProgress',[]);
    }

    window.setTimeout(function(){
      if(state && state.anki){
        delete state.anki[id];
        safeCall('saveProgress',[]);
      }
      resetCard(card);
    },450);
  },false);

  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',restoreAll,{once:true});
  else restoreAll();
})();
