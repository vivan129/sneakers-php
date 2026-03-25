-- Page content table for CMS-editable pages (About, Contact, FAQ)

CREATE TABLE IF NOT EXISTS page_content (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    page_slug VARCHAR(50) NOT NULL UNIQUE,
    title VARCHAR(255) NOT NULL DEFAULT '',
    subtitle VARCHAR(500) NOT NULL DEFAULT '',
    body TEXT NOT NULL DEFAULT '',
    extra JSON NULL,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Seed default content
INSERT INTO page_content (page_slug, title, subtitle, body, extra) VALUES
(
    'about',
    'Our Story',
    '',
    'We launched because we were tired of paying for hype. Every pair we carry is handpicked — not for clout, not for a logo, but for the craft behind it. From limited runs to everyday wearers, we stock what actually moves culture forward.\n\nAuthenticity isn''t a marketing word here. Every sneaker is verified before it ships. If it doesn''t pass our inspection, it doesn''t reach you. Simple.',
    JSON_OBJECT(
        'hero_heading', 'Built for the Culture.',
        'hero_sub', 'NO LOGO JUST VIBE started as a simple idea: great sneakers don''t need a billboard. They speak for themselves.'
    )
),
(
    'contact',
    'Get In Touch',
    'We respond to every message within 24 hours.',
    '',
    JSON_OBJECT(
        'email', 'support@nologojustvibe.in',
        'hours', 'Mon – Sat, 10am – 6pm IST',
        'note', 'For order issues, have your order number ready. For authenticity questions, include photos.'
    )
),
(
    'faq',
    'Frequently Asked Questions',
    'Everything you need to know about ordering, shipping, and returns.',
    '',
    JSON_OBJECT(
        'faqs', JSON_ARRAY(
            JSON_OBJECT('q', 'Are all your sneakers authentic?', 'a', 'Yes — every pair goes through a thorough authenticity check before it ships. We inspect stitching, tags, box details, and sole patterns.'),
            JSON_OBJECT('q', 'How long does shipping take?', 'a', 'Standard shipping is 3–5 business days within India. Express 1–2 day options are available at checkout.'),
            JSON_OBJECT('q', 'What is your return policy?', 'a', 'We accept returns within 7 days of delivery for unworn items in original packaging. Sale items are final sale.'),
            JSON_OBJECT('q', 'How do I find my size?', 'a', 'We use US sizing for all footwear. Check the brand''s official size chart if you''re between sizes — most customers size up 0.5 for comfort.'),
            JSON_OBJECT('q', 'Can I cancel or change my order?', 'a', 'Orders can be cancelled within 1 hour of placement. Contact us immediately and we''ll do our best to help.'),
            JSON_OBJECT('q', 'What payment methods do you accept?', 'a', 'We accept all major cards, UPI, net banking, and wallets via Razorpay. All payments are encrypted and secure.')
        )
    )
)
ON DUPLICATE KEY UPDATE id = id;
