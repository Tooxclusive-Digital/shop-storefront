// Default legal copy, used when a store's config carries no policies
// block of its own.
//
// {{placeholders}} are filled at render time from the store's config —
// see resolvePolicyContent. Do NOT hardcode a brand name, support email
// or address here: these pages are shared by every tenant, so a literal
// value shows another company's details on their legal pages.

export const refundPolicyHtml = [
  `<h1>Refund Policy</h1>`,

  `<p>We have a <strong>7-day return policy</strong>, which means you have 7 days after receiving your item to request a return.</p>`,

  `<p>To be eligible for a return, your item must be in the same condition that you received it, unused, with tags, and in its original packaging. You’ll also need the receipt or proof of purchase.</p>`,

  `<p>To start a return, you can contact us at <a href="mailto:{{supportEmail}}">{{supportEmail}}</a>. Please note that returns will need to be sent to the company address where the order was fulfilled from.</p>`,

  `<p>If your return is accepted, we’ll send you a return shipping label, as well as instructions on how and where to send your package. Items sent back to us without first requesting a return will not be accepted.</p>`,

  `<p>You can always contact us for any return questions at <a href="mailto:{{supportEmail}}">{{supportEmail}}</a>.</p>`,

  `<h2>Damages and Issues</h2>
  <p>Please inspect your order upon receiving it and contact us immediately if the item is defective, damaged, or if you receive the wrong item, so that we can evaluate the issue and make it right.</p>`,

  `<h2>Exceptions / Non-returnable Items</h2>
  <p>Certain types of items cannot be returned, like custom products (such as special orders or personalized items), and compressed items. Please get in touch if you have questions or concerns about your specific item.</p>
  <p>Unfortunately, we cannot accept returns on sale items or gift cards.</p>`,

  `<h2>Exchanges</h2>
  <p>The fastest way to ensure you get what you want is to return the item you have, and once the return is accepted, make a separate purchase for the new item.</p>`,

  `<h2>Refunds</h2>
  <p>We will notify you once we’ve received and inspected your return, and let you know if the refund was approved or not. If approved, you’ll be automatically refunded on your original payment method within <strong>30 business days</strong>. Please remember it can take some time for your bank or credit card company to process and post the refund too.</p>
  <p>If more than <strong>45 business days</strong> have passed since we’ve approved your return, please contact us at <a href="mailto:{{supportEmail}}">{{supportEmail}}</a>.</p>`,
];

export const termsOfServiceHtml = [
  `<h1>Terms of Service</h1>`,

  `<h2>Overview</h2>
  <p>This website is operated by {{storeName}}. Throughout the site, the terms “we”, “us” and “our” refer to {{storeName}}. {{storeName}} offers this website, including all information, tools and Services available from this site to you, the user, conditioned upon your acceptance of all terms, conditions, policies and notices stated here.</p>
  <p>By visiting our site and/ or purchasing something from us, you engage in our “Service” and agree to be bound by the following terms and conditions (“Terms of Service”, “Terms”), including those additional terms and conditions and policies referenced herein and/or available by hyperlink. These Terms of Service apply to all users of the site, including without limitation users who are browsers, vendors, customers, merchants, and/ or contributors of content.</p>
  <p>Please read these Terms of Service carefully before accessing or using our website. By accessing or using any part of the site, you agree to be bound by these Terms of Service. If you do not agree to all the terms and conditions of this agreement, then you may not access the website or use any Services. If these Terms of Service are considered an offer, acceptance is expressly limited to these Terms of Service.</p>
  <p>Any new features or tools which are added to the current store shall also be subject to the Terms of Service. You can review the most current version of the Terms of Service at any time on this page. We reserve the right to update, change or replace any part of these Terms of Service by posting updates and/or changes to our website. It is your responsibility to check this page periodically for changes. Your continued use of or access to the website following the posting of any changes constitutes acceptance of those changes.</p>
  <p>Our store is hosted on Shopify Inc. They provide us with the online e-commerce platform that allows us to sell our products and Services to you.</p>`,

  `<h2>Section 1 - Online Store Terms</h2>
  <p>By agreeing to these Terms of Service, you represent that you are at least the age of majority in your state or province of residence, or that you are the age of majority in your state or province of residence and you have given us your consent to allow any of your minor dependents to use this site.</p>
  <p>You may not use our products for any illegal or unauthorized purpose nor may you, in the use of the Service, violate any laws in your jurisdiction (including but not limited to copyright laws).</p>
  <p>You must not transmit any worms or viruses or any code of a destructive nature.</p>
  <p>A breach or violation of any of the Terms will result in an immediate termination of your Services.</p>`,

  `<h2>Section 2 - General Conditions</h2>
  <p>We reserve the right to refuse Service to anyone for any reason at any time.</p>
  <p>You understand that your content (not including credit card information), may be transferred unencrypted and involve (a) transmissions over various networks; and (b) changes to conform and adapt to technical requirements of connecting networks or devices. Credit card information is always encrypted during transfer over networks.</p>
  <p>You agree not to reproduce, duplicate, copy, sell, resell or exploit any portion of the Service, use of the Service, or access to the Service or any contact on the website through which the Service is provided, without express written permission by us.</p>
  <p>The headings used in this agreement are included for convenience only and will not limit or otherwise affect these Terms.</p>`,

  `<h2>Section 3 - Accuracy, Completeness and Timeliness of Information</h2>
  <p>We are not responsible if information made available on this site is not accurate, complete or current. The material on this site is provided for general information only and should not be relied upon or used as the sole basis for making decisions without consulting primary, more accurate, more complete or more timely sources of information. Any reliance on the material on this site is at your own risk.</p>
  <p>This site may contain certain historical information. Historical information, necessarily, is not current and is provided for your reference only. We reserve the right to modify the contents of this site at any time, but we have no obligation to update any information on our site. You agree that it is your responsibility to monitor changes to our site.</p>`,

  `<h2>Section 4 - Modifications to the Service and Prices</h2>
  <p>Prices for our products are subject to change without notice.</p>
  <p>We reserve the right at any time to modify or discontinue the Service (or any part or content thereof) without notice at any time.</p>
  <p>We shall not be liable to you or to any third-party for any modification, price change, suspension or discontinuance of the Service.</p>`,

  `<h2>Section 5 - Products or Services (if applicable)</h2>
  <p>Certain products or Services may be available exclusively online through the website. These products or Services may have limited quantities and are subject to return or exchange only according to our Refund Policy: [LINK TO REFUND POLICY]</p>
  <p>We have made every effort to display as accurately as possible the colors and images of our products that appear at the store. We cannot guarantee that your computer monitor's display of any color will be accurate.</p>
  <p>We reserve the right, but are not obligated, to limit the sales of our products or Services to any person, geographic region or jurisdiction. We may exercise this right on a case-by-case basis. We reserve the right to limit the quantities of any products or Services that we offer. All descriptions of products or product pricing are subject to change at anytime without notice, at the sole discretion of us. We reserve the right to discontinue any product at any time. Any offer for any product or Service made on this site is void where prohibited.</p>
  <p>We do not warrant that the quality of any products, Services, information, or other material purchased or obtained by you will meet your expectations, or that any errors in the Service will be corrected.</p>`,

  `<h2>Section 6 - Accuracy of Billing and Account Information</h2>
  <p>We reserve the right to refuse any order you place with us. We may, in our sole discretion, limit or cancel quantities purchased per person, per household or per order. These restrictions may include orders placed by or under the same customer account, the same credit card, and/or orders that use the same billing and/or shipping address. In the event that we make a change to or cancel an order, we may attempt to notify you by contacting the e-mail and/or billing address/phone number provided at the time the order was made. We reserve the right to limit or prohibit orders that, in our sole judgment, appear to be placed by dealers, resellers or distributors.</p>
  <p>You agree to provide current, complete and accurate purchase and account information for all purchases made at our store. You agree to promptly update your account and other information, including your email address and credit card numbers and expiration dates, so that we can complete your transactions and contact you as needed.</p>
  <p>For more details, please review our Refund Policy: [LINK TO REFUND POLICY]</p>`,

  `<h2>Section 7 - Optional Tools</h2>
  <p>We may provide you with access to third-party tools over which we neither monitor nor have any control nor input.</p>
  <p>You acknowledge and agree that we provide access to such tools “as is” and “as available” without any warranties, representations or conditions of any kind and without any endorsement. We shall have no liability whatsoever arising from or relating to your use of optional third-party tools.</p>
  <p>Any use by you of the optional tools offered through the site is entirely at your own risk and discretion and you should ensure that you are familiar with and approve of the terms on which tools are provided by the relevant third-party provider(s).</p>
  <p>We may also, in the future, offer new Services and/or features through the website (including the release of new tools and resources). Such new features and/or Services shall also be subject to these Terms of Service.</p>`,

  `<h2>Section 8 - Third-Party Links</h2>
  <p>Certain content, products and Services available via our Service may include materials from third-parties.</p>
  <p>Third-party links on this site may direct you to third-party websites that are not affiliated with us. We are not responsible for examining or evaluating the content or accuracy and we do not warrant and will not have any liability or responsibility for any third-party materials or websites, or for any other materials, products, or Services of third-parties.</p>
  <p>We are not liable for any harm or damages related to the purchase or use of goods, Services, resources, content, or any other transactions made in connection with any third-party websites. Please review carefully the third-party's policies and practices and make sure you understand them before you engage in any transaction. Complaints, claims, concerns, or questions regarding third-party products should be directed to the third-party.</p>`,

  `<h2>Section 9 - User Comments, Feedback and Other Submissions</h2>
  <p>If, at our request, you send certain specific submissions (for example contest entries) or without a request from us, you send creative ideas, suggestions, proposals, plans, or other materials, whether online, by email, by postal mail, or otherwise (collectively, 'comments'), you agree that we may, at any time, without restriction, edit, copy, publish, distribute, translate and otherwise use in any medium any comments that you forward to us. We are and shall be under no obligation (1) to maintain any comments in confidence; (2) to pay compensation for any comments; or (3) to respond to any comments.</p>
  <p>We may, but have no obligation to, monitor, edit or remove content that we determine in our sole discretion to be unlawful, offensive, threatening, libelous, defamatory, pornographic, obscene or otherwise objectionable or violates any party’s intellectual property or these Terms of Service.</p>
  <p>You agree that your comments will not violate any right of any third-party, including copyright, trademark, privacy, personality or other personal or proprietary right. You further agree that your comments will not contain libelous or otherwise unlawful, abusive or obscene material, or contain any computer virus or other malware that could in any way affect the operation of the Service or any related website. You may not use a false e-mail address, pretend to be someone other than yourself, or otherwise mislead us or third-parties as to the origin of any comments. You are solely responsible for any comments you make and their accuracy. We take no responsibility and assume no liability for any comments posted by you or any third-party.</p>`,

  `<h2>Section 10 - Personal Information</h2>
  <p>Your submission of personal information through the store is governed by our Privacy Policy, which can be viewed here: [LINK TO PRIVACY POLICY]</p>`,

  `<h2>Section 11 - Errors, Inaccuracies and Omissions</h2>
  <p>Occasionally there may be information on our site or in the Service that contains typographical errors, inaccuracies or omissions that may relate to product descriptions, pricing, promotions, offers, product shipping charges, transit times and availability. We reserve the right to correct any errors, inaccuracies or omissions, and to change or update information or cancel orders if any information in the Service or on any related website is inaccurate at any time without prior notice (including after you have submitted your order).</p>
  <p>We undertake no obligation to update, amend or clarify information in the Service or on any related website, including without limitation, pricing information, except as required by law. No specified update or refresh date applied in the Service or on any related website, should be taken to indicate that all information in the Service or on any related website has been modified or updated.</p>`,

  `<h2>Section 12 - Prohibited Uses</h2>
  <p>In addition to other prohibitions as set forth in the Terms of Service, you are prohibited from using the site or its content: (a) for any unlawful purpose; (b) to solicit others to perform or participate in any unlawful acts; (c) to violate any international, federal, provincial or state regulations, rules, laws, or local ordinances; (d) to infringe upon or violate our intellectual property rights or the intellectual property rights of others; (e) to harass, abuse, insult, harm, defame, slander, disparage, intimidate, or discriminate based on gender, sexual orientation, religion, ethnicity, race, age, national origin, or disability; (f) to submit false or misleading information; (g) to upload or transmit viruses or any other type of malicious code that will or may be used in any way that will affect the functionality or operation of the Service or of any related website, other websites, or the Internet; (h) to collect or track the personal information of others; (i) to spam, phish, pharm, pretext, spider, crawl, or scrape; (j) for any obscene or immoral purpose; or (k) to interfere with or circumvent the security features of the Service or any related website, other websites, or the Internet. We reserve the right to terminate your use of the Service or any related website for violating any of the prohibited uses.</p>`,

  `<h2>Section 13 - Disclaimer of Warranties; Limitation of Liability</h2>
  <p>We do not guarantee, represent or warrant that your use of our Service will be uninterrupted, timely, secure or error-free.</p>
  <p>We do not warrant that the results that may be obtained from the use of the Service will be accurate or reliable.</p>
  <p>You agree that from time to time we may remove the Service for indefinite periods of time or cancel the Service at any time, without notice to you.</p>
  <p>You expressly agree that your use of, or inability to use, the Service is at your sole risk. The Service and all products and Services delivered to you through the Service are (except as expressly stated by us) provided 'as is' and 'as available' for your use, without any representation, warranties or conditions of any kind, either express or implied, including all implied warranties or conditions of merchantability, merchantable quality, fitness for a particular purpose, durability, title, and non-infringement.</p>
  <p>In no case shall {{storeName}}, our directors, officers, employees, affiliates, agents, contractors, interns, suppliers, Service providers or licensors be liable for any injury, loss, claim, or any direct, indirect, incidental, punitive, special, or consequential damages of any kind, including, without limitation lost profits, lost revenue, lost savings, loss of data, replacement costs, or any similar damages, whether based in contract, tort (including negligence), strict liability or otherwise, arising from your use of any of the Service or any products procured using the Service, or for any other claim related in any way to your use of the Service or any product, including, but not limited to, any errors or omissions in any content, or any loss or damage of any kind incurred as a result of the use of the Service or any content (or product) posted, transmitted, or otherwise made available via the Service, even if advised of their possibility. Because some states or jurisdictions do not allow the exclusion or the limitation of liability for consequential or incidental damages, in such states or jurisdictions, our liability shall be limited to the maximum extent permitted by law.</p>`,
];

export const termsOfServiceSections14to20 = [
  `<h2>Section 14 - Indemnification</h2>
  <p>You agree to indemnify, defend and hold harmless {{storeName}} and our parent, subsidiaries, affiliates, partners, officers, directors, agents, contractors, licensors, Service providers, subcontractors, suppliers, interns and employees, harmless from any claim or demand, including reasonable attorneys’ fees, made by any third-party due to or arising out of your breach of these Terms of Service or the documents they incorporate by reference, or your violation of any law or the rights of a third-party.</p>`,

  `<h2>Section 15 - Severability</h2>
  <p>In the event that any provision of these Terms of Service is determined to be unlawful, void or unenforceable, such provision shall nonetheless be enforceable to the fullest extent permitted by applicable law, and the unenforceable portion shall be deemed to be severed from these Terms of Service, such determination shall not affect the validity and enforceability of any other remaining provisions.</p>`,

  `<h2>Section 16 - Termination</h2>
  <p>The obligations and liabilities of the parties incurred prior to the termination date shall survive the termination of this agreement for all purposes.</p>
  <p>These Terms of Service are effective unless and until terminated by either you or us. You may terminate these Terms of Service at any time by notifying us that you no longer wish to use our Services, or when you cease using our site.</p>
  <p>If in our sole judgment you fail, or we suspect that you have failed, to comply with any term or provision of these Terms of Service, we also may terminate this agreement at any time without notice and you will remain liable for all amounts due up to and including the date of termination; and/or accordingly may deny you access to our Services (or any part thereof).</p>`,

  `<h2>Section 17 - Entire Agreement</h2>
  <p>The failure of us to exercise or enforce any right or provision of these Terms of Service shall not constitute a waiver of such right or provision.</p>
  <p>These Terms of Service and any policies or operating rules posted by us on this site or in respect to the Service constitutes the entire agreement and understanding between you and us and governs your use of the Service, superseding any prior or contemporaneous agreements, communications and proposals, whether oral or written, between you and us (including, but not limited to, any prior versions of the Terms of Service).</p>
  <p>Any ambiguities in the interpretation of these Terms of Service shall not be construed against the drafting party.</p>`,

  `<h2>Section 18 - Governing Law</h2>
  <p>These Terms of Service and any separate agreements whereby we provide you Services shall be governed by and construed in accordance with the laws of Nigeria.</p>`,

  `<h2>Section 19 - Changes to Terms of Service</h2>
  <p>You can review the most current version of the Terms of Service at any time at this page.</p>
  <p>We reserve the right, at our sole discretion, to update, change or replace any part of these Terms of Service by posting updates and changes to our website. It is your responsibility to check our website periodically for changes. Your continued use of or access to our website or the Service following the posting of any changes to these Terms of Service constitutes acceptance of those changes.</p>`,

  `<h2>Section 20 - Contact Information</h2>
  <p>Questions about the Terms of Service should be sent to us at <a href="mailto:{{supportEmail}}">{{supportEmail}}</a>.</p>
  <p><strong>Our contact information is posted below:</strong><br>
  {{storeName}}<br>
  <a href="mailto:{{supportEmail}}">{{supportEmail}}</a><br><br>
  Plot 8 Omorinre Johnson Street, {{storeAddress}}, Lagos, Nigeria<br><br>
  +2348097148669
  </p>`,
];

export const privacyPolicyHtml = [
  `<h1>{{storeName}} Privacy Policy</h1>
  <p><strong>Last Updated: September 16, 2024</strong></p>
  <p>{{storeName}} values our customers and respects your privacy. This Privacy Policy (“Policy”) describes the Personal Information we collect about you, why we collect it, how we use and protect it, when we share it with third parties, and how third parties may use that information. It also explains the choices you can make about how we collect and use your information.</p>
  <p>By providing your Personal Information to {{storeName}} while using our website (“Site”), you consent to the practices described in this Policy.</p>
  <p>If our information practices change, we will post an updated version of this Policy on our Site. You can tell if the Policy has changed by checking the “Last Updated” date above. You may exercise your choices about how we collect and use your information consistent with this Policy at any time.</p>`,

  `<h2>A Note About Children</h2>
  <p>We do not intentionally collect Personal Information from visitors under the age of 16. If a child under 16 submits Personal Information to {{storeName}} and we learn that the Personal Information is the information of a child under 16, we will attempt to delete the information as soon as possible.</p>
  <p>If you believe that we might have any Personal Information from a child under 16, please contact us by phone at <a href="tel:+2348097148669">+2348097148669</a> or by email at <a href="mailto:{{supportEmail}}">{{supportEmail}}</a> with the subject line “Privacy”.</p>`,

  `<h2>Personal Information We Collect</h2>
  <p>The Personal Information that we collect depends on your interactions with us and the Site, the choices you make, and the products and features you use.</p>
  <p>When we talk about “Personal Information” in this Privacy Policy, we are talking about Device Information, Order Information, and other information described in this Policy.</p>`,

  `<h2>Device Information</h2>
  <p>When you visit, use, or navigate the Site, we automatically collect certain information about your device, including information about your web browser, IP address, time zone, approximate location, and some of the cookies that are installed on your device. Additionally, as you browse the Site, we collect information about the individual web pages or products that you view, what websites or search terms referred you to the Site, and information about how you interact with the Site. We refer to this automatically-collected information as “Device Information”.</p>
  <h3>Cookies and Similar Technologies</h3>
  <p>We collect Device Information using technologies including:</p>
  <ul>
    <li><strong>Cookies</strong> – data files that are placed on your device or computer and often include an anonymous unique identifier.</li>
    <li><strong>Log files</strong> – track actions occurring on the Site and collect data including your IP address, browser type, Internet service provider, referring/exit pages, and date/time stamps.</li>
    <li><strong>Web beacons, tags, and pixels</strong> – electronic files used to record information about how you browse the Site.</li>
  </ul>
  <p>Cookies, pixel tags, and similar technologies enable you to be remembered when using a device in order to interact with websites and online services. They can be used to manage features and content, store preferences, and present personalized content. They also help us improve our Site and track its performance.</p>
  <p>When you first visit our Site, you may be notified that we use first and third-party cookies to help the Site function efficiently, to give you a smooth customer experience, and to deliver our ads and promotional materials. Most browsers automatically accept cookies, but if you prefer, you can change your browser settings to reject cookies. Please note that disabling cookies may affect the functionality of the Site.</p>
  <p>For more information about cookies, you can visit <a href="http://www.allaboutcookies.org" target="_blank" rel="noopener noreferrer">www.allaboutcookies.org</a>.</p>`,

  `<h2>Order Placement and Other Information You Provide</h2>
  <p>When you make a purchase or attempt to make a purchase through the Site, we collect certain information from you, including your name, billing address, shipping address, payment information (such as credit card details processed by our payment partners), email address, and phone number. We refer to this information as “Order Information”.</p>
  <p>We also collect Personal Information that you voluntarily provide to us when you:</p>
  <ul>
    <li>Register for an account on the Site;</li>
    <li>Express an interest in our products or services;</li>
    <li>Sign up for newsletters or marketing communications;</li>
    <li>Participate in promotions, contests, or surveys;</li>
    <li>Submit product reviews or user-generated content; or</li>
    <li>Contact us via email, phone, WhatsApp, or social media.</li>
  </ul>
  <p>If you interact with us on a social media platform using your social media account (e.g., Facebook, Instagram), we may receive Personal Information about you such as your name, email address, handle, and any other information you choose to share, subject to your social media account settings.</p>`,

  `<h2>Information From Other Sources</h2>
  <p>We may combine Personal Information you provide to us with Personal Information from other sources, such as:</p>
  <ul>
    <li>Third-party data providers and information services that supply demographic, preference, or household information;</li>
    <li>Advertising and analytics partners who use cookies and similar technologies on our Site; and</li>
    <li>Public sources such as social media platforms.</li>
  </ul>
  <p>This information helps us better understand our customers, improve our products and services, and provide more relevant marketing communications.</p>`,

  `<h2>How We Use Your Personal Information</h2>
  <p>We use the Personal Information we collect for various business purposes, including to:</p>
  <ul>
    <li>Process and fulfill your orders, including sending you emails or text messages to confirm your order and shipment status;</li>
    <li>Provide customer support and respond to your questions or requests;</li>
    <li>Communicate with you and send you information by email, SMS, phone, or other channels about our products, services, promotions, and events (where permitted by law or with your consent);</li>
    <li>Administer and fulfill promotions, contests, and other offers;</li>
    <li>Understand your shopping preferences and personalize your experience on the Site;</li>
    <li>Send you important administrative information, such as changes to our terms, conditions, and policies;</li>
    <li>Help us address problems with, and improve, our Site design, products, and services;</li>
    <li>Analyze trends, usage, activities, and statistics related to our Site and services;</li>
    <li>Protect the security and integrity of our Site, business, and customers;</li>
    <li>Detect and prevent fraud or other unlawful activity;</li>
    <li>Comply with legal obligations and enforce our terms and policies; and</li>
    <li>Contact you as otherwise necessary or appropriate.</li>
  </ul>`,

  `<h2>Sharing Your Personal Information</h2>
  <p>We may share your Personal Information with third parties to help us operate our business and provide services to you. Examples include:</p>
  <ul>
    <li><strong>Service Providers:</strong> Third parties that perform services on our behalf, such as website hosting, payment processing, order fulfillment, email or SMS delivery, analytics, and marketing support.</li>
    <li><strong>Advertising &amp; Analytics Partners:</strong> Third-party companies (such as advertising networks and social media platforms) that use cookies and similar technologies to collect information about your interactions with our Site and our ads, so that we can measure performance and deliver more relevant advertising.</li>
    <li><strong>Fraud Prevention &amp; Security:</strong> Third parties that help us detect and prevent fraudulent transactions and maintain the security of our Site and systems.</li>
    <li><strong>Business Transfers:</strong> In connection with, or during negotiations of, any merger, sale of company assets, financing, or acquisition of all or a portion of our business, customer information may be transferred as a business asset.</li>
    <li><strong>Legal Obligations:</strong> When required by law or to respond to legal processes, government requests, or to protect the rights, property, or safety of {{storeName}}, our customers, or others.</li>
  </ul>
  <p>We may also share aggregated or de-identified information that does not reasonably identify you directly, for purposes such as analytics, research, and improving our services.</p>`,

  `<h2>Text Marketing</h2>
  <p>With your consent (opt-in), we may send you text messages about our store, new products, offers, and other updates, including order and delivery notifications. Message frequency will vary.</p>
  <p>You can opt out of receiving marketing text messages from us at any time by replying with “STOP” or “UNSUBSCRIBE” to any message you receive. You may also contact us at <a href="mailto:{{supportEmail}}">{{supportEmail}}</a> to stop future text messages.</p>
  <p>We will only use the information you provide when opting in to manage and deliver text messages. We may share such information with platform providers, phone companies, and other vendors that assist us in the delivery of text messages, but we do not sell your text messaging opt-in data.</p>`,

  `<h2>Behavioral Advertising</h2>
  <p>As described above, we may use your Personal Information to provide you with targeted advertisements or marketing communications we believe may be of interest to you.</p>
  <p>For more information about how targeted advertising works, you can visit the Network Advertising Initiative’s educational page at <a href="http://www.networkadvertising.org/understanding-online-advertising/how-does-it-work" target="_blank" rel="noopener noreferrer">http://www.networkadvertising.org/understanding-online-advertising/how-does-it-work</a>.</p>
  <p>You can opt out of certain targeted advertising by visiting the settings or preferences on the platforms you use and by using industry opt-out tools where available.</p>`,

  `<h2>Consent</h2>
  <h3>How Do You Get My Consent?</h3>
  <p>When you provide us with Personal Information to complete a transaction, verify your payment method, place an order, arrange for a delivery, or return a purchase, we imply that you consent to our collecting it and using it for that specific purpose only.</p>
  <p>If we ask for your Personal Information for a secondary purpose, such as marketing, we will either ask you directly for your explicit consent, or provide you with an opportunity to say no.</p>
  <h3>How Do I Withdraw My Consent?</h3>
  <p>You may withdraw your consent for us to contact you and for the continued collection, use, or disclosure of your Personal Information at any time by contacting us at <a href="mailto:{{supportEmail}}">{{supportEmail}}</a>. You can also unsubscribe from marketing emails by clicking on the unsubscribe link in those emails, or stop receiving text messages by replying “STOP” or “UNSUBSCRIBE”.</p>`,

  `<h2>How We Keep Your Information</h2>
  <p>We will retain your Personal Information only for as long as necessary to fulfill the purposes described in this Policy, unless a longer retention period is required or permitted by law (for example, for tax, accounting, or legal reporting requirements).</p>
  <p>When we no longer have an ongoing legitimate business need to process your Personal Information, we will either delete or anonymize it, or, if this is not possible, then we will securely store your Personal Information and isolate it from any further processing until deletion is possible.</p>`,

  `<h2>How We Keep Your Information Safe</h2>
  <p>We have implemented appropriate technical and organizational measures designed to protect the security of any Personal Information we process. However, no electronic transmission over the Internet or information storage technology can be guaranteed to be 100% secure, and therefore we cannot promise or guarantee that unauthorized third parties will not be able to defeat our security and improperly access, steal, or modify your information.</p>
  <p>Although we will do our best to protect your Personal Information, transmission of Personal Information to and from our Site is at your own risk. You should only access our Site within a secure environment.</p>`,

  `<h2>Do Not Track</h2>
  <p>Some browsers offer a “Do Not Track” (“DNT”) signal which, when enabled, sends a signal to websites requesting that your browsing not be tracked. There is no accepted standard on how to respond to DNT signals, and we do not currently respond to DNT browser signals or any other mechanism that automatically communicates your choice not to be tracked online.</p>`,

  `<h2>Data Retention</h2>
  <p>When you place an order through the Site, we may maintain your Order Information for our records unless and until you ask us to delete this information, subject to any legal requirements to retain such data.</p>
  <p>If you would like to request deletion of your information or have questions about our data retention practices, please contact us at <a href="mailto:{{supportEmail}}">{{supportEmail}}</a>.</p>`,

  `<h2>Accessibility</h2>
  <p>We are committed to making our Site and this Privacy Policy accessible to all customers. If you require this Policy in an alternative format or need assistance understanding it, please contact us at <a href="mailto:{{supportEmail}}">{{supportEmail}}</a> or call us at <a href="tel:+2348097148669">+2348097148669</a>.</p>`,

  `<h2>California Residents: Your Rights</h2>
  <p>If you are a California resident, you may have rights under the California Consumer Privacy Act (“CCPA”) or similar laws. Subject to certain limitations, these rights may include:</p>
  <ul>
    <li><strong>Right to Know:</strong> To request information about the categories and specific pieces of Personal Information we have collected, used, disclosed, or “sold” (as that term is defined under applicable law).</li>
    <li><strong>Right to Access:</strong> To request a copy of the Personal Information we have collected about you in a portable format.</li>
    <li><strong>Right to Deletion:</strong> To request that we delete Personal Information we have collected from you, subject to certain exceptions.</li>
    <li><strong>Right to Opt-Out of “Sale”:</strong> To request that we do not “sell” your Personal Information to third parties, where “sale” is defined under applicable law.</li>
    <li><strong>Right to Non-Discrimination:</strong> We will not discriminate against you for exercising any of these rights.</li>
  </ul>
  <p>To exercise your rights, you may contact us at <a href="mailto:{{supportEmail}}">{{supportEmail}}</a>. We may need to verify your identity before fulfilling your request.</p>`,

  `<h2>Canadian Residents</h2>
  <p>If you are a Canadian resident, you may have the right to access, update, or correct inaccuracies in your Personal Information, and to withdraw your consent to the collection, use, or disclosure of your Personal Information, subject to legal or contractual restrictions.</p>
  <p>To exercise these rights, or to ask questions about how we or our service providers process your Personal Information, please contact us at <a href="mailto:{{supportEmail}}">{{supportEmail}}</a>.</p>`,

  `<h2>European Residents: Your Rights (GDPR)</h2>
  <p>If you are a resident of the European Economic Area (EEA), you have certain data protection rights under the General Data Protection Regulation (“GDPR”), which may include the right to:</p>
  <ul>
    <li>Access the Personal Information we hold about you;</li>
    <li>Request that we correct or update your Personal Information;</li>
    <li>Request that we delete your Personal Information;</li>
    <li>Restrict the processing of your Personal Information;</li>
    <li>Object to certain processing of your Personal Information; and</li>
    <li>Request the transfer of your Personal Information to another organization, where technically feasible.</li>
  </ul>
  <p>We process your Personal Information to fulfill contracts we might have with you (for example, if you make an order through the Site), to pursue our legitimate business interests as described in this Policy, and to comply with legal obligations.</p>
  <p>Please note that your information may be transferred outside of Europe, including to Nigeria and other countries where our service providers are located. We will take appropriate measures to ensure your Personal Information is protected in accordance with applicable data protection laws.</p>
  <p>If you would like to exercise any of your rights, please contact us at <a href="mailto:{{supportEmail}}">{{supportEmail}}</a>.</p>`,

  `<h2>Contact Us</h2>
  <p>If you have any questions about this Privacy Policy, want to exercise your rights, or would like to make a complaint, please contact us using the details below:</p>
  <p><strong>{{storeName}}</strong><br />
  Plot 8 Omorinre Johnson Street,<br />
  {{storeAddress}}, Lagos, Nigeria<br />
  Phone: <a href="tel:+2348097148669">+2348097148669</a><br />
  Email: <a href="mailto:{{supportEmail}}">{{supportEmail}}</a></p>
  <p>For more information about the categories of Personal Information we collect and how we use and share that Personal Information, please refer to the other sections of this Policy.</p>`,
];
