"""Rewritten "what does this symbol mean?" questions.

The original guide auto-generated 32 notation questions that referred to "this
formula" without showing it, and whose wrong options were sentence fragments
lifted from formula walkthroughs. Each entry below replaces one of them. Keys are
the question's data-toy-id; the first option is the correct one.
"""

FIXES = {
    "ct-deep-f0-3-3-events-let-us-ask-useful-questions-without-lis-3": (
        r"In $A=\{(1,6),(2,5),(3,4),(4,3),(5,2),(6,1)\}$, what is $A$?",
        ["The event “the two dice total 7”: every outcome that gives a total of 7",
         "One particular outcome of rolling two dice",
         "The whole sample space of 36 ordered pairs"]),
    "ct-deep-f1b-1-1-not-means-take-what-is-left-4": (
        r"In $P(A^c)=1-P(A)$, what does $A^c$ stand for?",
        [r"The complement: every outcome outside $A$",
         "The total probability of all outcomes",
         r"The probability assigned to $A$"]),
    "ct-deep-f1b-2-2-or-means-combine-routes-but-deal-with-overlap-4": (
        r"In $P(A\cup B)=P(A)+P(B)-P(A\cap B)$, what does $A\cup B$ stand for?",
        [r"“$A$ or $B$”: outcomes in at least one of the two events",
         r"“$A$ and $B$”: outcomes shared by both events",
         "The overlap that was counted twice and must be subtracted"]),
    "ct-deep-f1b-3-3-and-means-follow-a-route-4": (
        r"What does $P(A\cap B)$ (written $P(X,Y)$ for random variables) measure?",
        ["The joint probability: both conditions hold at once",
         "The probability of the first event on its own",
         "The probability of the second event given that the first has occurred"]),
    "ct-deep-f2-2-2-a-random-variable-is-a-function-from-outcomes--3": (
        r"Two coins are flipped and $X$ counts the heads. What is $X$?",
        ["A rule that turns each outcome into a number (HT gives 1, HH gives 2, and so on)",
         "The list of raw outcomes HH, HT, TH, TT",
         "The probability of getting a head"]),
    "ct-deep-f2b-3-3-pdf-a-continuous-point-cannot-hold-a-positive--4": (
        r"For a continuous $X$, what does $P(a\le X\le b)$ give?",
        [r"The probability that $X$ lands between $a$ and $b$: an area under the density",
         r"The height of the density curve at the point $a$",
         r"The width of the interval, $b-a$"]),
    "ct-deep-f3-1-1-expectation-is-what-repeated-averages-settle-t-4": (
        r"What does $\mathbb E[X]$ stand for?",
        [r"The expected value (mean) of $X$: its probability-weighted average",
         r"The single most likely value of $X$",
         r"The probability that $X$ equals its mean"]),
    "ct-deep-f4-3-3-conditioning-means-keep-only-cases-that-match--4": (
        r"What does $P(X=x,Y=y)$ measure?",
        [r"The probability that both statements are true: $X=x$ and $Y=y$",
         r"The probability that $X=x$ once we already know $Y=y$",
         r"The total probability of $Y=y$, summed over every value of $X$"]),
    "ct-deep-f4-5-5-the-law-of-total-probability-adds-every-hidden-4": (
        r"In $P(A)=\sum_k P(A\mid B_k)P(B_k)$, what must $B_1,\ldots,B_K$ be?",
        ["A complete set of non-overlapping cases that together cover every outcome",
         r"Any events that happen to involve $A$",
         r"Repeated observations of $A$"]),
    "ct-deep-f4-6-6-bayes-theorem-comes-from-writing-the-same-join-4": (
        r"In Bayes' theorem, what does $P(A\mid B)$ represent?",
        [r"The updated probability of $A$ after learning that $B$ happened",
         r"How likely $B$ would be if $A$ were true",
         r"The probability of $A$ before $B$ is taken into account"]),
    "ct-deep-bernoulli-1-1-the-setup-one-trial-two-mutually-exclusive-out-3": (
        r"What does $X\in\{0,1\}$ tell you about a Bernoulli variable?",
        ["Its only possible values are 0 and 1",
         "Its probability of being 1",
         "Its probability of being 0"]),
    "ct-deep-bernoulli-2-2-build-the-compact-formula-from-the-two-obvious-4": (
        r"In $p(x\mid\mu)=\mu^x(1-\mu)^{1-x}$, what is $x$?",
        ["The observed value, either 0 or 1",
         "The probability of success",
         "The number of trials"]),
    "ct-deep-bernoulli-3-3-normalisation-can-be-checked-in-one-line-4": (
        r"To check that $\sum_{x\in\{0,1\}}p(x\mid\mu)=1$, what does $x\in\{0,1\}$ tell you to do?",
        ["Add the formula's value at both possible outcomes, 0 and 1",
         r"Use only the success case, $x=1$",
         r"Average $\mu$ over many trials"]),
    "ct-deep-bernoulli-4-4-derive-the-mean-from-the-definition-4": (
        r"In $\mathbb E[X]=0(1-\mu)+1\cdot\mu$, what does the term $0(1-\mu)$ represent?",
        ["The failure outcome's contribution, which is zero because its value is 0",
         "The success outcome's contribution",
         "The whole expectation"]),
    "ct-deep-bernoulli-6-6-from-probability-to-likelihood-now-is-the-unkn-4": (
        r"What does $L(\mu;x)$ represent?",
        [r"The likelihood: how well each candidate $\mu$ explains the fixed observation $x$",
         r"A distribution over possible data $x$ with $\mu$ held fixed",
         r"The candidate parameter value itself"]),
    "ct-deep-bernoulli-7-7-many-bernoulli-observations-lead-naturally-to--4": (
        r"In $\prod_{n=1}^{N}\mu^{x_n}(1-\mu)^{1-x_n}$, what does $\prod_{n=1}^{N}$ tell you to do?",
        [r"Multiply one factor for each of the $N$ observations",
         "Add one term for each observation",
         r"Raise $\mu$ to the power $N$"]),
    "ct-deep-binomial-benchmark-2-2-n-choose-m-counts-positions-for-the-successes-4": (
        r"In $\binom Nm=\dfrac{N!}{m!(N-m)!}$, what does $N!$ count?",
        [r"Every ordering of $N$ labelled positions",
         r"The orderings of the $m$ successes among themselves",
         r"The orderings of the $N-m$ failures among themselves"]),
    "ct-deep-binomial-benchmark-5-5-normalisation-is-guaranteed-by-the-binomial-th-4": (
        r"In $\sum_{m=0}^{N}P(M=m)=1$, what does $m=0,\ldots,N$ cover?",
        ["Every number of successes the Binomial variable can take",
         "Only the most likely count",
         r"The $N$ individual trials"]),
    "ct-deep-binomial-benchmark-7-7-maximum-likelihood-flips-the-question-around-4": (
        r"In $\widehat\mu_{\mathrm{MLE}}=m/N$, what is $m$?",
        ["The observed number of successes",
         "The number of trials",
         "The observed proportion of successes"]),
    "ct-deep-beta-6-6-derive-conjugacy-from-multiplication-6": (
        r"After $m$ successes and $l$ failures, a $\mathrm{Beta}(a,b)$ prior becomes $\mathrm{Beta}(a+m,\,b+l)$. What is $a+m$?",
        ["The new success-side parameter",
         "The new failure-side parameter",
         "The posterior probability of success"]),
    "ct-deep-beta-8-8-posterior-predictive-probability-use-the-poste-4": (
        r"In $p(x=1\mid D)=\dfrac{a'}{a'+b'}$, what are $a'$ and $b'$?",
        ["The updated Beta parameters after observing the data",
         "Predictive probabilities for the next observation",
         "The prior parameters before any data"]),
    "ct-deep-multinomial-1-1-start-with-one-trial-the-categorical-distribut-4": (
        r"In a categorical distribution, what does $\mu_k$ stand for?",
        [r"The probability of category $k$",
         r"The number of times category $k$ was observed",
         "The number of categories"]),
    "ct-deep-multinomial-2-2-1-of-k-coding-turns-the-class-label-into-a-vec-4": (
        r"In 1-of-K coding, $\mathbf x=(0,0,1,0)$. What does each position of the vector correspond to?",
        ["One category; the single 1 marks the category that was observed",
         "One trial in a sequence of trials",
         r"One probability $\mu_k$"]),
    "ct-deep-multinomial-3-3-the-categorical-pmf-uses-1-of-k-exponents-to-s-4": (
        r"In $p(\mathbf x\mid\boldsymbol\mu)=\prod_{k=1}^{K}\mu_k^{x_k}$, what does $\prod_{k=1}^{K}$ tell you to do?",
        ["Multiply one factor per category",
         "Add one term per category",
         r"Keep only the largest $\mu_k$"]),
    "ct-deep-multinomial-8-8-mean-variance-and-why-category-counts-are-nega-5": (
        r"What does $\mathbb{E}[M_k]=N\mu_k$ give?",
        [r"The expected count in category $k$ after $N$ trials",
         r"The spread of the count in category $k$",
         r"The probability of category $k$ on a single trial"]),
    "ct-deep-multinomial-10-10-softmax-classification-uses-this-one-hot-like-4": (
        r"In softmax, $\mu_k=\dfrac{e^{z_k}}{\sum_j e^{z_j}}$. What is $z_k$?",
        [r"The raw model score (logit) for class $k$",
         r"The probability of class $k$",
         "The total of all exponentiated scores"]),
    "ct-deep-dirichlet-1-1-the-random-draw-is-not-a-class-it-is-a-probabi-3": (
        r"In the Dirichlet density $p(\boldsymbol\mu\mid\boldsymbol\alpha)$, what is $\boldsymbol\mu$?",
        ["The random vector of category probabilities being modelled",
         "The concentration parameters",
         "The observed category counts"]),
    "ct-deep-dirichlet-7-7-posterior-predictive-probabilities-are-smoothe-4": (
        r"In $p(x_k=1\mid D)=\dfrac{\alpha_k'}{\sum_j\alpha_j'}$, what is $\alpha_k'$?",
        [r"The updated concentration for category $k$: prior $\alpha_k$ plus its observed count",
         "The sum of all updated concentrations",
         r"The posterior mean probability of category $k$"]),
    "ct-deep-gaussian-4-4-standard-deviation-is-the-natural-horizontal-r-4": (
        r"In the z-score $z=\dfrac{x-\mu}{\sigma}$, what does $x-\mu$ measure?",
        ["The raw distance from the mean, in the data's own units",
         "The distance measured in standard deviations",
         "One standard deviation"]),
    "ct-deep-gaussian-8-8-maximum-likelihood-estimate-of-variance-5": (
        r"In $\widehat{\sigma}^2=\frac1N\sum_n (x_n-\widehat\mu)^2$, what is $x_n-\widehat\mu$?",
        [r"How far observation $n$ sits from the fitted centre",
         "The squared deviation",
         "The sum of all squared deviations"]),
    "ct-deep-gaussian-9-9-why-squared-error-regression-is-gaussian-maxim-4": (
        r"In the regression model $Y=f(\mathbf x)+\varepsilon$, what is $Y$?",
        ["The observed target value",
         "The random error term",
         "The systematic prediction from the input features"]),
    "ct-deep-together-2-2-observation-models-and-parameter-uncertainty-m-3": (
        "In an observation model, what does a parameter (such as a coin's bias) do?",
        ["Describes the underlying process that generates the data",
         "Records the outcome we actually get to see",
         "Counts how many successes were observed"]),
    # Second pass (2026-12-13): fifteen more symbol questions whose options were
    # walkthrough fragments ("means 'add all the listed terms.'", "undoes the squaring…").
    "ct-deep-f1-4-4-normalisation-all-possible-outcomes-must-add-t-4": (
        r"In $\sum_{k=1}^{K}P(A_k)=1$, what does $\sum$ tell you to do?",
        [r"Add up the probabilities $P(A_1)$ through $P(A_K)$",
         r"Multiply the probabilities $P(A_1)$ through $P(A_K)$",
         r"Take the probability of the $K$th outcome only"]),
    "ct-deep-f3-3-3-variance-is-expected-squared-distance-from-the-4": (
        r"In $\operatorname{Var}(X)=\mathbb E\big[(X-\mu)^2\big]$ with $\mu=\mathbb E[X]$, what is $\mu$?",
        ["The mean: the centre of the distribution",
         "How far one outcome lies from the centre",
         "The average squared distance from the centre"]),
    "ct-deep-f3-4-4-the-units-problem-variance-is-deliberately-in--4": (
        r"In $\sigma=\sqrt{\operatorname{Var}(X)}$, what is $\sigma$?",
        ["The standard deviation, in the same units as $X$",
         "The variance, in squared units",
         "The mean of $X$"]),
    "ct-deep-f3-5-5-the-computational-identity-for-variance-4": (
        r"In $\operatorname{Var}(X)=\mathbb E[X^2]-\big(\mathbb E[X]\big)^2$, what is $\mathbb E[X^2]$?",
        ["The average of the squared values",
         "The square of the mean",
         "The variance itself"]),
    "ct-deep-f3-6-6-variance-adds-for-independent-sources-of-uncer-4": (
        r"In $\operatorname{Var}(X+Y)=\operatorname{Var}(X)+\operatorname{Var}(Y)$, what is $X+Y$?",
        ["The combined random total of the two quantities",
         "The covariance of $X$ and $Y$",
         "The sum of the two variances"]),
    "ct-deep-f4-2-2-marginal-probability-means-keep-this-variable--4": (
        r"In $p_X(x)=\sum_y p_{X,Y}(x,y)$, what does $p_{X,Y}(x,y)$ give?",
        [r"The probability that $X=x$ and $Y=y$ at the same time",
         r"The probability that $X=x$, whatever $Y$ is",
         r"The probability that $Y=y$ given $X=x$"]),
    "ct-deep-f4-8-8-continuous-marginalisation-uses-integration-in-4": (
        r"In $p_X(x)=\int p_{X,Y}(x,y)\,dy$, what does $p_{X,Y}(x,y)$ describe?",
        [r"How densely probability sits near the pair $(x,y)$",
         r"The marginal density of $X$ alone",
         r"The exact probability that $X=x$ and $Y=y$"]),
    "ct-deep-bernoulli-5-5-derive-variance-using-the-fact-that-x-2-x-for--4": (
        r"In the Bernoulli variance $\operatorname{Var}(X)=\mu(1-\mu)$, what is $\mu$?",
        [r"The probability that $X=1$",
         r"The probability that $X=0$",
         "The variance of one trial"]),
    "ct-deep-beta-2-2-the-beta-density-and-what-each-factor-does-4": (
        r"In the Beta density $f(\mu)\propto \mu^{a-1}(1-\mu)^{b-1}$, what is $\mu$?",
        ["The unknown probability itself, treated as a variable between 0 and 1",
         r"The shape parameters $a$ and $b$",
         "The number of successes observed"]),
    "ct-deep-beta-6-6-derive-conjugacy-from-multiplication-5": (
        r"In $\mu^{a-1}(1-\mu)^{b-1}\cdot\mu^{m}(1-\mu)^{\ell}=\mu^{a+m-1}(1-\mu)^{b+\ell-1}$, what are $a-1$ and $b-1$?",
        ["The exponents that come from the prior",
         "The observed numbers of successes and failures",
         "The exponents of the posterior"]),
    "ct-deep-beta-7-7-posterior-variance-quantifies-how-much-uncerta-4": (
        r"In the Beta variance $\dfrac{ab}{(a+b)^2(a+b+1)}$, what does the numerator $ab$ capture?",
        ["How balanced the two sides are: it is largest when $a$ and $b$ are equal for a given total",
         "The total concentration, which narrows the distribution as it grows",
         r"The mean of $\mu$"]),
    "ct-deep-multinomial-4-4-repeat-the-categorical-trial-n-times-and-keep--4": (
        r"In $\sum_{k=1}^{K}M_k=N$, what does $M_k$ count before the sample is observed?",
        [r"The random number of trials that will land in category $k$",
         "The total number of trials",
         r"The probability of category $k$"]),
    "ct-deep-multinomial-5-5-derive-the-multinomial-coefficient-by-undoing--4": (
        r"In $\dfrac{N!}{m_1!\cdots m_K!}$, what does $N!$ count?",
        [r"Every ordering of the $N$ trials, before identical outcomes are treated as the same",
         r"The orderings within category $k$ that are being removed",
         "The number of distinct sequences with the given counts"]),
    "ct-deep-dirichlet-3-3-the-parameter-vector-does-two-jobs-at-once-5": (
        r"In the Dirichlet mean $\mathbb E[\mu_k]=\alpha_k/\alpha_0$, what is $\alpha_k$?",
        [r"The concentration assigned to category $k$",
         r"The total concentration $\alpha_0$",
         r"The observed count for category $k$"]),
    "ct-deep-dirichlet-4-4-read-the-density-as-a-multi-category-version-o-4": (
        r"In $\operatorname{Dir}(\boldsymbol\mu\mid\boldsymbol\alpha)\propto\prod_k \mu_k^{\alpha_k-1}$, what is $\boldsymbol\mu$?",
        ["A candidate vector of category probabilities",
         "The vector of concentration parameters",
         "The vector of observed counts"]),
}
