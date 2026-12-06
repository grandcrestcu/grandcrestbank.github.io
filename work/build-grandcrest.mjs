import { writeFile } from 'node:fs/promises';

const out = new URL('../outputs/grandcrest/', import.meta.url);
const navigation = [
  ['accounts', 'Accounts'], ['loans', 'Lending'], ['digital-banking', 'Digital banking'],
  ['about', 'About'], ['support', 'Support']
];
const link = (page, label, variant = '') =>
  `<a class="button ${variant}" href="./${page}.html">${label}</a>`;
const logo = `<a class="wordmark" href="./index.html"><img src="./brand.svg" width="44" height="44" alt=""><span>Grandcrest<small>Credit Union</small></span></a>`;
const tiles = (items) => `<div class="tiles">${items.map(([name, copy, page, label]) =>
  `<article class="tile"><h3>${name}</h3><p>${copy}</p>${page ? `<a href="./${page}.html">${label}</a>` : ''}</article>`
).join('')}</div>`;
const container = (title, content) => `<section class="section"><div class="wrap"><h2>${title}</h2>${content}</div></section>`;
const faq = (items) => `<div class="faq">${items.map(([question, answer]) =>
  `<details><summary>${question}</summary><p>${answer}</p></details>`
).join('')}</div>`;
const page = (name, title, description, content) => writeFile(new URL(`${name}.html`, out), `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${title} | Grandcrest Credit Union</title>
  <meta name="description" content="${description}">
  <link rel="icon" href="./brand.svg" type="image/svg+xml">
  <link rel="stylesheet" href="./site.css?v=loan-guides">
${['personal-loans', 'auto-loans', 'home-loans'].includes(name) ? '  <script type="module" src="./loan-practice.mjs"></script>\n' : ''}
  ${name === 'index' ? `<script>
    const callback = new URLSearchParams(location.hash.slice(1));
    if (callback.has('access_token') || callback.has('error_code')) {
      const banking = new URL('./banking.html', location.href);
      banking.hash = location.hash;
      location.replace(banking);
    }
  </script>\n` : ''}</head>
<body id="top">
  <a class="skip-link" href="#main-content">Skip to content</a>
${name === 'index' ? '  <div class="banner">Simulated banking system · No real funds are held or transferred.</div>\n' : ''}  <header class="mast"><div class="wrap">
    ${logo}
    <nav class="nav" aria-label="Main navigation">${navigation.map(([slug, label]) =>
      `<a href="./${slug}.html"${slug === name ? ' aria-current="page"' : ''}>${label}</a>`).join('')}</nav>
    <div class="header-actions">
      ${link('banking', 'Sign in', 'header-sign-in')}
      <a class="button header-join" href="./banking.html?view=signup">Create an account</a>
    </div>
  </div></header>
  <main id="main-content">${content}</main>
  <footer class="footer"><div class="wrap"><div class="foot-top">
    ${logo}
    <nav class="foot-links" aria-label="Members">
      <strong>Member resources</strong><a href="./membership.html">Membership</a><a href="./transfers.html">Transfers</a><a href="./financial-education.html">Financial education</a>
    </nav>
    <nav class="foot-links" aria-label="Help and policies">
      <strong>Help and policies</strong><a href="./support.html">Help center</a><a href="./security.html">Security</a><a href="./accessibility.html">Accessibility</a><a href="./privacy.html">Privacy</a><a href="./terms.html">Terms of use</a>
    </nav>
  </div>${name === 'index' ? '<div class="footer-end"><a class="back-top" href="#top">Back to top</a></div>' : ''}</div></footer>
</body>
</html>
`);
const subpage = (name, title, intro, body) => page(name, title, intro,
  `<section class="subhero"><div class="wrap"><h1>${title}</h1><p>${intro}</p></div></section>${body}`);
const start = link('banking', 'Open online banking');
const loanGuide = ({ slug, title, intro, topics, source, purposes, terms }) => page(slug, title, intro, `
  <section class="subhero"><div class="wrap">
    <p class="loan-breadcrumb"><a href="./loans.html">Lending</a></p>
    <h1>${title}</h1><p>${intro}</p>
    <a class="button" href="#practice-application">Start practice application</a>
  </div></section>
  ${container('How it works', tiles(topics) + `<p class="loan-source"><a href="${source}">Read the Consumer Financial Protection Bureau guide</a></p>`)}
  <section class="section soft" id="practice-application"><div class="wrap split loan-practice">
    <div><h2>Practice application</h2><p>Review your entries in the browser. The form does not send a loan application or run a credit check.</p></div>
    <form class="loan-form" data-loan-practice aria-label="${title} practice application">
      <label for="loan-purpose">Purpose</label>
      <select id="loan-purpose" required><option value="">Choose a purpose</option>${purposes.map((purpose) => `<option>${purpose}</option>`).join('')}</select>
      <label for="loan-amount">Loan amount in USD</label>
      <input id="loan-amount" type="number" min="1" max="100000000" step="0.01" inputmode="decimal" required>
      <label for="loan-term">Repayment term</label>
      <select id="loan-term" required><option value="">Choose a term</option>${terms.map((term) => `<option value="${term}">${term} months</option>`).join('')}</select>
      <button class="button" type="submit" disabled>Review practice application</button>
      <section class="loan-result" id="loan-result" aria-live="polite" tabindex="-1" hidden>
        <h3>Practice application summary</h3>
        <dl><dt>Purpose</dt><dd id="summary-purpose"></dd><dt>Loan amount</dt><dd id="summary-amount"></dd><dt>Term</dt><dd id="summary-term"></dd></dl>
      </section>
    </form>
  </div></section>`);

await Promise.all([
  page('index', 'Home', 'Explore Grandcrest Credit Union accounts, online banking, membership, and support.', `
    <section class="hero"><div class="wrap hero-grid">
      <div class="hero-copy"><h1>Everyday banking.<br>Clear next steps.</h1>
        <p>Find your account details, follow transfer requests, and get help from Grandcrest in one place.</p>
        <div class="actions"><a class="button" href="./banking.html?view=signup">Create an account</a>${link('digital-banking', 'Explore digital banking', 'outline')}</div>
      </div>
      <div class="hero-art"><img src="./branch-conversation.jpg" width="1536" height="1024" fetchpriority="high" alt="A credit union adviser and a member talking in front of a Grandcrest Credit Union wall sign."></div>
    </div></section>
    <nav class="quick-access" aria-label="Quick access"><div class="wrap">
      <a href="./banking.html"><strong>Sign in</strong><span>Open your dashboard</span></a>
      <a href="./transfers.html"><strong>Transfers</strong><span>Submit and track requests</span></a>
      <a href="./membership.html"><strong>Membership</strong><span>Get started with Grandcrest</span></a>
      <a href="./support.html"><strong>Help center</strong><span>Find answers and support</span></a>
    </div></nav>
    ${container('Explore Grandcrest', tiles([
      ['Accounts', 'Find your account number, check your balance, and track recent activity.', 'accounts', 'Explore accounts'],
      ['Digital banking', 'Learn how to sign in, find your account information, and contact support.', 'digital-banking', 'Explore digital banking'],
      ['Lending', 'Get familiar with common loan types and the terms used to compare them.', 'loans', 'Explore lending']
    ]))}
    <section class="section soft"><div class="wrap split home-feature">
      <div><h2>From sign-up to your first transfer</h2><p>Keep track of each request from the moment you submit it.</p><div class="actions">${link('transfers', 'View the transfer guide', 'light')}</div></div>
      <ol class="steps"><li>Create an account and confirm your email.</li><li>Find your account number on your dashboard.</li><li>Enter the recipient’s account number to submit a transfer for review.</li></ol>
    </div></section>
    ${container('Member resources', tiles([
      ['Financial education', 'Get familiar with budgeting, saving, and borrowing terms.', 'financial-education', 'Browse topics'],
      ['Account security', 'Learn how to protect your password and sign out on shared devices.', 'security', 'Review security guidance'],
      ['Accessibility', 'Find tips for using the site with keyboard navigation and browser zoom.', 'accessibility', 'View accessibility help']
    ]))}
    <section class="section home-support" aria-labelledby="home-support-heading"><div class="wrap home-support-grid">
      <div><h2 id="home-support-heading">How can we help?</h2><p>Find an answer below or send a private message to Grandcrest support.</p><a class="text-link" href="./support.html">Browse the help center</a></div>
      <div class="home-chat">
        <h3>Support messages</h3>
        ${faq([
          ['Where do I find my account number?', 'Sign in to Online Banking. Your 10-digit account number appears below your available balance.'],
          ['Why is my transfer pending?', 'Each request stays pending until it has been reviewed. Check Account activity for the latest status.']
        ])}
        <a class="button" href="./banking.html?support=1">Message support</a>
        <p>Sign in to send a message or check for replies.</p>
      </div>
    </div></section>`),
  subpage('accounts', 'Accounts', 'Choose a personal or business profile. Both come with checking and savings accounts with their own account numbers.', container('Your accounts', tiles([
    ['Checking', 'View your checking balance and account number. Choose Checking when you submit a transfer from this account.'],
    ['Savings', 'View your savings balance separately. You can use your savings account number to request a transfer from checking to savings.'],
    ['Business accounts', 'Select Business at registration and enter your business name. Your checking and savings accounts are both listed under that name.']
  ]) + `<p class="actions">${start}</p>`)),
  subpage('loans', 'Lending', 'Compare three common types of loans and try a separate practice application for each.', container('Common loan types', tiles([
    ['Personal loans', 'A lump sum repaid in installments. Learn how fees and repayment terms affect the cost.', 'personal-loans', 'Explore personal loans'],
    ['Auto loans', 'Financing for a vehicle purchase. See how the down payment and loan term affect the amount financed.', 'auto-loans', 'Explore auto loans'],
    ['Home loans', 'Financing for a home purchase. Learn about the monthly payment, closing costs, and Loan Estimates.', 'home-loans', 'Explore home loans']
  ]))),
  loanGuide({
    slug: 'personal-loans', title: 'Personal loans',
    intro: 'A personal installment loan provides a lump sum that you repay in scheduled payments.',
    topics: [
      ['Amount and term', 'The principal is the amount borrowed. The term is the period over which you repay it.'],
      ['Interest and fees', 'The annual percentage rate, or APR, helps compare borrowing costs. Ask what fees apply and how they are charged.'],
      ['Repayment', 'Compare the scheduled payment and the total amount you would repay over the entire term.']
    ],
    source: 'https://www.consumerfinance.gov/ask-cfpb/do-personal-installment-loans-have-fees-en-2120/',
    purposes: ['Household expense', 'Home improvement', 'Debt consolidation'], terms: [12, 24, 36, 48, 60]
  }),
  loanGuide({
    slug: 'auto-loans', title: 'Auto loans',
    intro: 'An auto loan finances a vehicle. Compare the amount financed, APR, loan length, and total repayment.',
    topics: [
      ['Amount financed', 'The amount borrowed can include the purchase price and financed charges, reduced by a down payment or trade-in credit.'],
      ['Term and monthly payment', 'A longer term can lower the monthly payment while increasing total interest. Compare both numbers across offers.'],
      ['Vehicle costs', 'The loan payment is one part of ownership. Insurance, registration, and maintenance add to the total cost.']
    ],
    source: 'https://www.consumerfinance.gov/ask-cfpb/how-do-i-compare-auto-loan-offers-what-should-i-look-at-besides-the-monthly-payment-en-753/',
    purposes: ['New vehicle purchase', 'Used vehicle purchase'], terms: [24, 36, 48, 60, 72]
  }),
  loanGuide({
    slug: 'home-loans', title: 'Home loans',
    intro: 'A mortgage finances a home purchase. Compare the payment and upfront costs using Loan Estimates from lenders.',
    topics: [
      ['Down payment and principal', 'A down payment is paid toward the purchase price. The loan principal is the amount you borrow.'],
      ['Monthly housing payment', 'In addition to principal and interest, the total payment can include amounts for property taxes, insurance, and mortgage insurance.'],
      ['Closing costs', 'Review the Loan Estimate for lender charges and other closing costs. Compare the amount due at closing across offers.']
    ],
    source: 'https://www.consumerfinance.gov/owning-a-home/loan-estimate/',
    purposes: ['Home purchase', 'Mortgage refinance'], terms: [180, 240, 360]
  }),
  subpage('digital-banking', 'Digital banking', 'Learn where to find the tools you need in your Grandcrest dashboard.',
    container('What you can do online', tiles([
      ['Review your account', 'Find your account number, available balance, and recent activity on your dashboard.', 'accounts', 'Account overview'],
      ['Track a transfer', 'Check Account activity to see whether a request is pending, approved, or rejected.', 'transfers', 'Transfer guide'],
      ['Message support', 'Open Messages after signing in to send a private question or read a reply.', 'support', 'Get help']
    ]) + `<p class="actions">${start}</p>`)),
  subpage('transfers', 'Transfer guide', 'Submit a transfer request and check its status in Online Banking.',
    container('Submitting a transfer', `<ol class="steps"><li>Sign in, open <strong>Transfers</strong>, and choose Checking or Savings as the account to transfer from.</li><li>Enter the nine-digit Grandcrest routing reference shown beside the form, the recipient’s 10-digit Grandcrest account number, and the amount. Use your other account number for a transfer between your own accounts.</li><li>Select <strong>Submit for review</strong> and check <strong>Activity</strong> for updates.</li></ol><p class="actions"><a class="button" href="./banking.html?view=transfers">Open transfers</a></p>`) +
    container('Understanding the status', tiles([
      ['Pending', 'Your request is waiting for review.'],
      ['Approved', 'The transfer was accepted and appears in account activity.'],
      ['Rejected', 'The request was declined and the balances stay the same.']
    ]))),
  subpage('financial-education', 'Financial education', 'A plain-language introduction to everyday money terms.',
    container('Money basics', tiles([
      ['Budget', 'A plan for how you expect to use your income over a period of time.'],
      ['Savings goal', 'An amount you set aside for a particular purpose, such as an upcoming expense.'],
      ['Annual percentage rate', 'An annual measure of borrowing cost. It can include certain fees in addition to interest.', 'loans', 'Explore lending terms']
    ]))),
  subpage('accessibility', 'Accessibility', 'Find ways to navigate Grandcrest and ask for help if something gets in your way.',
    container('Using the website', tiles([
      ['Keyboard navigation', 'Use Tab and Shift+Tab to move through controls, and Enter to open links. At the top of each page, the Skip to content link takes you past the header.'],
      ['Text and display', 'Use your browser’s zoom controls to make text and interface elements larger.'],
      ['Report a barrier', 'If a page or form is difficult to use, tell support which page and what you were trying to do.', 'support', 'Open the help center']
    ]))),
  subpage('membership', 'Membership', 'Choose a personal or business profile to open checking and savings under one sign-in.',
    container('Get started', `<ol class="steps"><li>Open Online Banking and choose <strong>Create an account</strong>.</li><li>Enter the name you want displayed and select Personal or Business. For Business, enter the name to display on both accounts.</li><li>Enter your email and a password with at least 6 characters, then confirm your email.</li><li>Sign in to see both account numbers and balances. Open <strong>Profile</strong> to change your display name, add account nicknames, or choose your activity time zone.</li></ol><div class="actions"><a class="button" href="./banking.html?view=signup">Register a personal profile</a><a class="button outline" href="./banking.html?view=signup&amp;profile=business">Register a business profile</a></div>`)),
  subpage('about', 'About Grandcrest', 'Explore what you can do in Grandcrest Online Banking.',
    container('How Online Banking works', `<div class="split"><p>Create an account, verify your email, and use the dashboard to view your balance and account number.</p><p>Review the status of your transfer requests in Account activity, or use Messages to ask the support team for help.</p></div>`)),
  subpage('support', 'Help center', 'Find answers about registration, the dashboard, and transfers.',
    container('Message Grandcrest support', '<p>Sign in to send a private message and check for replies. Keep passwords and payment details out of your message.</p><a class="button" href="./banking.html?support=1">Open support messages</a>') +
    container('Frequently asked questions', faq([
      ['Where is my confirmation email?', 'Check your spam or junk folder and verify the address you entered. If it still hasn’t arrived, contact the person who set up your access.'],
      ['Where do I find my account number?', 'Sign in to online banking and look below your available balance.'],
      ['Why is my transfer pending?', 'A staff member needs to review the request. Check Account activity to follow its status.'],
      ['What if I forget my password?', 'Ask your Grandcrest administrator to help you recover access.']
    ]))),
  subpage('security', 'Security', 'Protect access to your Grandcrest account.',
    container('Using your account securely', tiles([
      ['Use a unique password', 'Choose a password you use only for Grandcrest and keep it private.'],
      ['Check the address', 'Use the Grandcrest link provided by your administrator before entering your account credentials.'],
      ['Sign out on shared devices', 'Use the dashboard’s Sign out button when you finish.']
    ]))),
  subpage('privacy', 'Privacy', 'How Grandcrest uses your account information.',
    container('Account information', `<div class="faq"><p>Grandcrest uses Supabase for sign-in and email verification. Account records include account numbers, balances, activity, support messages, and any business name you provide. Administrators can review account activity. Staff can view assigned accounts and respond to their support messages.</p><p>Your Online Banking profile holds your display name, optional age range, account nicknames, and time zone. You can use a nickname as your display name. Keep passwords, identity documents, and payment card information out of your profile and support messages.</p></div>`)),
  subpage('terms', 'Terms of use', 'What to know before using Grandcrest Online Banking.',
    container('Using Online Banking', `<div class="faq"><p>Use account numbers from participants who have agreed to receive your transfer requests. Bank names entered for wire and ACH requests are for reference only. Requests do not send funds to external institutions.</p><p>Lending guides and practice applications are educational. The forms run in your browser and do not lead to credit decisions or funding.</p></div>`))
]);
