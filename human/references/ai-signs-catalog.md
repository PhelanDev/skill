# Comprehensive Catalog of AI Writing Signs (Reference Field Guide)

This reference guide details empirical indicators of large language model (LLM) generated text, derived from **Wikipedia:Signs of AI writing** (WP:AISIGNS, WP:AITELLS, WP:LLMSIGNS) and linguistic analyses of modern transformer models.

---

## 1. Complete AI Vocabulary Blacklist & Human Equivalents

The following words and phrases appear with statistically abnormal frequency in post-2022 AI output. When humanizing text, replace or eliminate them entirely.

| Overused AI Term | Problem / Subtext | Natural Human Alternative |
|---|---|---|
| **additionally** (sentence starter) | Monotonous mechanical connector | Connect clauses naturally, or start directly with subject |
| **align with** | Corporate jargon / superficial buzzword | fit, match, comply with, follow |
| **beacon** (abstract) | Grandiose metaphor | model, example, leader (or omit entirely) |
| **boast(s)** | Euphemism replacing "has" | has, contains, includes |
| **bolster(ed)** | Inflated substitute for "support" | support, strengthen, help |
| **crucial** | Inflationary adjective | important, necessary, needed |
| **deep dive** | Overused tech colloquialism | detailed look, analysis, review |
| **delve** | Stereotypical ChatGPT tell | explore, examine, study, look into |
| **diverse array of** | Generic padding | many, various, several |
| **emphasizing** | Unnecessary participial comment | (state the actual fact directly) |
| **enduring (legacy)** | Editorial puffery | lasting, long-term, continued |
| **enhance** | Automatic positive modifier | improve, raise, increase |
| **exemplifies** | Pretentious copula avoidance | shows, demonstrates, is an example of |
| **foster(ing)** | Cliche substitute for "encourage" | encourage, support, build, cause |
| **garner(ed)** | Pompous substitute for "received" | received, won, got, earned |
| **groundbreaking** | Unsubstantiated hype | new, original, first |
| **harness / leverage** (verb) | Generic tech buzzword | use, apply, work with |
| **highlight (verb)** | Editorial crutch | show, note, mention, point out |
| **indelible mark** | Cliché legacy trope | lasting impact, notable influence |
| **interplay** | Hollow academic filler | relationship, interaction, connection |
| **intricate / intricacies** | Vague claims of complexity | complex, detailed, specific parts |
| **key (as adjective)** | Overused intensifier | main, chief, important |
| **landscape (abstract)** | Cliché conceptual container | field, sector, market, environment |
| **meticulous(ly)** | Unfounded praise for standard work | careful, thorough, detailed |
| **multifaceted** | Evasive description of simple topics | varied, complex, with many parts |
| **nestled** | Travel-brochure cliché | located in, in, situated at |
| **paramount** | Dramatic superlative | chief, primary, most important |
| **pivotal** | Automatic marker of significance | important, critical, turning point |
| **profound** | Vague puffery | deep, large, significant, clear |
| **resonate with** | Emotional buzzword | appeal to, connect with, be accepted by |
| **robust** | Universal vague positive descriptor | reliable, stable, strong, effective |
| **serves as / stands as** | Pretentious replacement for "is" | is, was |
| **showcase(s)** | Marketing verb | show, display, present |
| **tapestry (abstract)** | Ubiquitous LLM metaphor | mix, combination, collection (or omit) |
| **testament** ("stands as a testament") | Dramatic legacy cliché | evidence, proof, sign |
| **underscore (verb)** | Ubiquitous figurative verb | emphasize, point to, indicate |
| **valuable insights** | Hollow praise | useful information, findings, data |
| **vibrant** | Indiscriminate travel-guide adjective | lively, active, colorful, crowded |

---

## 2. Structural & Rhetorical Tells (Syntactic Patterns)

### 2.1. Dangling Participial Tails (WP:SUPERFICIAL)
- **Pattern**: A factual clause followed by a comma and a present participle (`-ing`) phrase offering superficial editorializing:
  - *AI*: "The committee revised the budget**, ensuring optimal alignment with future fiscal priorities and fostering stakeholder trust**."
  - *Human*: "The committee revised the budget."
  - *AI*: "She published her second monograph in 2019**, highlighting her ongoing engagement with post-war European aesthetics**."
  - *Human*: "She published her second monograph in 2019."

### 2.2. Copula Avoidance (WP:AINOCOPULA)
- **Pattern**: Reluctance to use simple verbs like *is*, *are*, *has*:
  - *AI*: "The gallery **serves as** the municipal museum and **boasts** three distinct exhibition wings."
  - *Human*: "The gallery **is** the municipal museum and **has** three exhibition wings."
  - *AI*: "The new regulations **represent** a fundamental shift in privacy policy."
  - *Human*: "The new regulations change privacy policy."

### 2.3. Negative Parallelisms (WP:AIPARALLEL)
- **Pattern**: Rhetorical contrasts addressing imaginary audience preconceptions:
  - *AI*: "The novel is **not merely** a detective thriller, **but rather** an intricate meditation on mortality."
  - *Human*: "The detective novel deals with themes of mortality."
  - *AI*: "He prioritized empirical governance **rather than** ideological conformity."
  - *Human*: "He focused on administrative tasks over political doctrine."

### 2.4. Mechanical Rule of Three (WP:RO3)
- **Pattern**: Triadic grouping of adjectives, nouns, or parallel verb phrases:
  - *AI*: "Delivering a solution that is **scalable, resilient, and intuitive**."
  - *Human*: "Delivering a reliable system."

### 2.5. Formulaic Conclusions & Hedged Challenges (WP:FACESCHALLENGES, WP:CONCLUSION)
- **Pattern**: Automatic concluding paragraph structuring:
  - *"Despite its [successes], [subject] faces several challenges..."* followed by vague optimism about *"navigating the evolving landscape"*.
  - *Rule*: Human informational writing stops when the facts are stated. Do not summarize or offer unprompted moral wrap-ups.

---

## 3. Formatting & Surface-Level AI Hallmarks

1. **Inline-Header Vertical Lists (WP:AILIST)**:
   - Converting straightforward explanations into lists where every bullet has an inline bold title followed by a colon:
     ```markdown
     - **Efficiency**: Improves performance.
     - **Scalability**: Handles larger loads.
     ```
   - *Fix*: Write natural, connected paragraphs.
2. **Excessive Boldface (WP:AIBOLD)**:
   - Mechanically bolding key takeaway terms in the middle of sentences.
   - *Fix*: Remove bolding from running prose.
3. **Decorative Emoji Spoilage (WP:AIEMOJI)**:
   - Prefixing headers or list items with emojis (✨, 🚀, 💡, 📌).
   - *Fix*: Strip all decorative icons.
4. **Conversational Meta-Chat (WP:CERTAINLY, WP:COLLABCOMM)**:
   - "Certainly! Here is...", "I hope this helps!", "Let me know if you would like me to expand on this."
   - *Fix*: Provide the humanized text directly with zero introductory or concluding chatter.
