import { skillIcon } from './skill-icons.mjs'

export const resume = '/assets/Puneet-Kumar-Resume.pdf'
const downloadIcon =
  '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5"/></svg>'
export const download = (label = 'Download résumé', classes = '') =>
  `<a class="resume ${classes}" href="${resume}" download="Puneet-Kumar-Resume.pdf" aria-label="Download résumé (PDF)">${label} ${downloadIcon}</a>`

const groups = [
  ['Languages', ['TypeScript', 'JavaScript', 'Python', 'SQL']],
  ['Backend & APIs', ['Node.js', 'NestJS', 'Express.js', 'Sails.js', 'REST APIs', 'gRPC', 'Microservices']],
  ['Frontend', ['React.js', 'Next.js', 'HTML5', 'CSS3']],
  [
    'Events & messaging',
    [
      'Kafka',
      'SQS FIFO',
      'EventBridge',
      'Change Streams',
      'WebSockets',
      'SNS',
      'Debezium',
      'Event-driven systems',
    ],
  ],
  [
    'Databases & search',
    ['MongoDB', 'PostgreSQL', 'MySQL', 'DynamoDB', 'Redis', 'ClickHouse', 'Elasticsearch', 'TypeORM'],
  ],
  [
    'Testing & observability',
    [
      'Jest',
      'Cypress',
      'Postman',
      'New Relic',
      'CubeAPM',
      'CloudWatch',
      'Prometheus',
      'Grafana',
      'Hoppscotch',
      'WatchDog',
    ],
  ],
  [
    'Cloud & infrastructure',
    [
      'AWS',
      'Lambda',
      'EC2',
      'ECS / Fargate',
      'S3 & CloudFront',
      'Serverless',
      'VPC & IAM',
      'KMS & SSM Parameter Store',
      'Step Functions',
      'API Gateway',
      'Route 53',
      'Service Connect',
    ],
  ],
  [
    'Engineering & delivery',
    [
      'System design',
      'Distributed systems',
      'DSA & OOP',
      'Docker',
      'CI/CD',
      'Git & GitHub',
      'GitHub Actions',
      'Jenkins',
      'Cursor',
      'Claude Code',
    ],
  ],
  [
    'AI & voice',
    [
      'OpenAI API',
      'Tool calling',
      'MCP integrations',
      'Multi-agent orchestration',
      'Prompt engineering',
      'Braintrust',
      'LLM evaluation',
      'LiveKit',
      'Vapi',
      'Twilio',
    ],
  ],
]
const safe = (s) => s.replaceAll('&', '&amp;')
export const skills = `<section id="skills" class="section" aria-labelledby="skills-heading">
<div class="head"><div class="eyeline">My skills</div><h2 id="skills-heading">What I build with<span>.</span></h2></div>
<div class="skill-grid">${groups
  .map(
    ([title, items]) => `<article class="skill-group">
<h3>${safe(title)}</h3><ul role="list">${items.map((label) => `<li>${skillIcon(label)}<span>${safe(label)}</span></li>`).join('')}</ul></article>`,
  )
  .join('')}</div>
</section>`

const flow = `<svg class="profile-flow" viewBox="0 0 500 88" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
<g class="tracks">
<path d="M110 12H155C204 12 197 44 246 44H366"/>
<path d="M110 76H155C204 76 197 44 246 44H366"/>
<path d="M110 44H366"/>
</g>
<g stroke="none" fill="currentColor" font-size="14">
<text x="0" y="17">Calls</text><text x="0" y="49">SMS</text><text x="0" y="81">Notes</text><text x="427" y="49">Profile</text>
</g>
<g class="event-beads" stroke="none" fill="currentColor">
<circle cx="110" cy="12" r="4"/><circle cx="110" cy="44" r="4"/><circle cx="110" cy="76" r="4"/>
<circle cx="240" cy="44" r="5"/><circle cx="272" cy="44" r="5"/><circle cx="304" cy="44" r="5"/>
</g>
<rect x="360" y="19" width="50" height="50" rx="13" fill="var(--soft)" stroke="none"/>
<circle cx="385" cy="38" r="6"/><path d="M373 55c0-11 24-11 24 0"/>
</svg>`
// One cell for each evaluation. Fourteen cases were isolated as flaky.
// The other cells represent the remaining cases, not a pass rate.
const evaluations = `<svg class="evaluation-map" viewBox="0 0 493 88" aria-hidden="true">
<defs><pattern id="scenario" width="17" height="8" patternUnits="userSpaceOnUse"><rect width="14" height="5" rx="1.5" fill="currentColor" /></pattern></defs>
<rect width="493" height="88" fill="url(#scenario)"/>
<path d="M255 82.5H490" stroke="var(--hot)" stroke-width="5" stroke-dasharray="14 3"/>
</svg>`
export const work = `<section id="work" class="section" aria-labelledby="work-heading">
<div class="head row"><h2 id="work-heading">At work<span>.</span></h2><a class="more" href="#experience">Experience ${downloadIcon.replace('M4 15v5h16v-5', '')}</a></div>
<div class="cases">
<article><div class="eyeline">Customer intelligence</div>
<div class="metric">2.6M<span>+</span></div><div class="chart">${flow}</div>
<h3>Events processed for customer profiles</h3><p>At Spyne, I built a pipeline that extracts intent from calls, texts and notes. When two sources disagree, it weighs confidence and recency before updating the customer’s profile.</p></article>
<article><div class="eyeline">Image processing</div>
<div class="metric">9h <span>→</span> 1h</div><div class="runtime chart" aria-hidden="true"><div><span>Before</span><i></i><span>9h</span></div><div><span>After</span><i></i><span>1h</span></div></div>
<h3>Scoring images for 50,000+ vehicles a day</h3><p>On my Spyne assignment through Antino, I built the Webmine scoring pipeline. We cut the daily run from nine hours to one with Lambda, Kafka, Redis and consumers in multiple regions.</p></article>
<article><div class="eyeline">MongoDB</div>
<div class="metric">60<span>%</span></div>
<div class="chart footprint" aria-hidden="true">${Array.from({ length: 10 }, () => '<i></i>').join('')}</div>
<h3>Less storage for a million records</h3><p>I redesigned a MongoDB schema for over a million records to match how our services queried them. The new schema used 60% less storage and made queries 40% faster.</p></article>
<article><div class="eyeline">AI evaluation</div>
<div class="metric">300<span>+</span></div><div class="chart">${evaluations}</div>
<h3>Scenarios for testing AI changes</h3><p>I rebuilt Spyne’s Braintrust checks for pull requests. I isolated 14 flaky cases out of 319 evaluations and made sure an older run couldn’t report results for a newer change.</p></article>
</div></section>`

const more = (label, content) => `<details class="role-detail">
<summary><span class="more-label">${label}</span><span class="less-label">Show less</span><i aria-hidden="true"></i></summary>
<div>${content}</div></details>`

export const experience = `<section id="experience" class="section two" aria-labelledby="experience-heading">
<div><h2 id="experience-heading">Experience<span>.</span></h2>${download('Download résumé', 'pill light')}</div>
<div class="history">
<article class="job"><div class="row"><h3>Spyne</h3><span>Jan 2026 – Present</span></div>
<p class="job-title">Software Development Engineer I · Backend</p>
<ul>
<li>I built the tools voice agents use to look up customers and book, reschedule or cancel dealership appointments. I added identity checks to prevent bookings against the wrong customer.</li>
<li>I connected EventBridge, SQS and Lambda to turn conversations into structured customer profiles. The pipeline has processed more than 2.6 million events.</li>
</ul>
${more(
  'More about my work at Spyne',
  `<ul>
<li>I integrated booking tools with Reynolds &amp; Reynolds, CDK, Autosoft, VinSolutions and eLeads so the agent can check available slots against the dealer’s own systems.</li>
<li>I moved traffic for 16 ECS services and 45 Lambda functions onto private routes using AWS Service Connect and Route 53. I also removed 73 unused API routes.</li>
<li>I used CubeAPM to investigate why a lead export took six and a half minutes. Requests for individual leads were failing silently. I replaced them with batches of 500, limited concurrency and fetched only the fields the export needed.</li>
<li>I added on-demand Braintrust evaluations to pull requests and cancelled superseded runs so reviewers could see which version they were evaluating.</li>
</ul>`,
)}
</article>
<article class="job"><div class="row"><h3>Antino Labs</h3><span>Feb 2024 – Dec 2025</span></div>
<p class="job-title">Associate Software Developer · Aug 2024 – Dec 2025</p>
<p class="prior-role">Software Development Trainee · Feb – Aug 2024</p>
<ul>
<li>At Spyne, I built image scoring for dealer inventories and a separate pipeline that scores dealer websites. I added caching and deduplication so repeated requests could reuse work.</li>
<li>At Zoca, I worked on keyword processing and asynchronous jobs for over 100,000 metadata records. At BLive, I built services for vehicle tracking and rentals.</li>
</ul>
${more(
  'Explore the three client assignments',
  `<div class="client"><h4>Spyne <span>Mar – Dec 2025</span></h4><p>I used Kafka and multi-region consumers for image scoring. The website pipeline sent work through SQS and Lambda, stored GPT scores in S3 and handled failures with transactional updates.</p></div>
<div class="client"><h4>Zoca <span>Jan – Mar 2025</span></h4><p>I separated responsibilities in a Node.js monorepo and built a keyword workflow with an LLM and the Google Ads API. ECS workers processed metadata through SQS.</p></div>
<div class="client"><h4>BLive <span>Feb – Dec 2024</span></h4><p>I built NestJS services with PostgreSQL and TypeORM, automated customer identity verification, integrated LocoNav and Ola APIs and helped resolve production issues.</p></div>`,
)}
<p class="awards">Rising Star and Gem of the Month awards at Antino Labs</p></article>
<article class="job"><div class="row"><h3>GLA University</h3><span>Aug 2020 – May 2024</span></div>
<p class="job-title">B.Tech in Computer Science and Engineering</p><p class="prior-role">Mathura, India · CGPA 7.6/10</p>
</article>
</div></section>`
