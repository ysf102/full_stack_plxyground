require('dotenv').config();
const bcrypt = require('bcrypt');
const { v4: uuidv4 } = require('uuid');
const db = require('./database');

async function seed() {
  console.log('🌱 Seeding database...');

  // ── ADMIN ──────────────────────────────────────────────
  const existingAdmin = db.prepare('SELECT id FROM admins WHERE email = ?').get('admin@plxyground.local');
  if (!existingAdmin) {
    const adminHash = await bcrypt.hash('Internet2026@', 10);
    db.prepare(`INSERT INTO admins (id, email, password_hash, role, is_active) VALUES (?, ?, ?, 'ADMIN', 1)`)
      .run(uuidv4(), 'admin@plxyground.local', adminHash);
    console.log('✅ Admin created: admin@plxyground.local / Internet2026@');
  }

  // ── CREATORS ───────────────────────────────────────────
  const creators = [
    { name: 'Sarah Johnson', email: 'sarahjohnson@plxyground.local', slug: 'sarahjohnson', bio: 'Sports filmmaker & visual storyteller. I document the creative process behind athletic performance.', location: 'Los Angeles, CA', role: 'creator' },
    { name: 'Marcus Delroy', email: 'marcus@plxyground.local', slug: 'marcusdelroy', bio: 'Basketball content creator. Breaking down the game one play at a time.', location: 'Chicago, IL', role: 'creator' },
    { name: 'Maya Chen', email: 'maya@plxyground.local', slug: 'mayachen', bio: 'Fitness & wellness creator. Helping athletes reach peak performance.', location: 'New York, NY', role: 'creator' },
    { name: 'Jordan Rivera', email: 'jordan@plxyground.local', slug: 'jordanrivera', bio: 'Football analyst and content creator. Film room breakdowns every week.', location: 'Dallas, TX', role: 'creator' },
    { name: 'Sam Torres', email: 'sam@plxyground.local', slug: 'samtorres', bio: 'Documentary filmmaker focused on sports culture and community.', location: 'Miami, FL', role: 'creator' },
  ];

  const creatorIds = {};

  for (const c of creators) {
    const existing = db.prepare('SELECT id FROM creator_accounts WHERE email = ?').get(c.email);
    if (!existing) {
      const creatorId = uuidv4();
      const accountId = uuidv4();
      const hash = await bcrypt.hash('Password1!', 10);

      db.prepare(`INSERT INTO creators (id, name, role, bio, location, profile_slug, social_links, is_active) VALUES (?, ?, ?, ?, ?, ?, ?, 1)`)
        .run(creatorId, c.name, c.role, c.bio, c.location, c.slug, JSON.stringify({ twitter: `@${c.slug}`, instagram: `@${c.slug}` }));

      db.prepare(`INSERT INTO creator_accounts (id, creator_id, email, password_hash, is_approved, email_verified) VALUES (?, ?, ?, ?, 1, 1)`)
        .run(accountId, creatorId, c.email, hash);

      creatorIds[c.slug] = creatorId;
      console.log(`✅ Creator: ${c.email} / Password1!`);
    } else {
      const creator = db.prepare('SELECT creator_id FROM creator_accounts WHERE email = ?').get(c.email);
      creatorIds[c.slug] = creator.creator_id;
    }
  }

  // ── BUSINESSES ─────────────────────────────────────────
  const businesses = [
    { name: 'Nike Sports', email: 'nike@plxyground.local', slug: 'nikesports', bio: 'Just Do It. Partnering with creators who push limits.', location: 'Beaverton, OR', role: 'business' },
    { name: 'Urban Threads Co', email: 'urbanthreads@plxyground.local', slug: 'urbanthreads', bio: 'Athletic apparel for the modern creator.', location: 'New York, NY', role: 'business' },
    { name: 'TrendShift Media', email: 'trendshift@plxyground.local', slug: 'trendshift', bio: 'Sports media agency connecting brands with top creators.', location: 'Los Angeles, CA', role: 'business' },
  ];

  for (const b of businesses) {
    const existing = db.prepare('SELECT id FROM creator_accounts WHERE email = ?').get(b.email);
    if (!existing) {
      const creatorId = uuidv4();
      const accountId = uuidv4();
      const hash = await bcrypt.hash('Password1!', 10);

      db.prepare(`INSERT INTO creators (id, name, role, bio, location, profile_slug, social_links, is_active) VALUES (?, ?, ?, ?, ?, ?, ?, 1)`)
        .run(creatorId, b.name, b.role, b.bio, b.location, b.slug, JSON.stringify({ website: `https://${b.slug}.com` }));

      db.prepare(`INSERT INTO creator_accounts (id, creator_id, email, password_hash, is_approved, email_verified) VALUES (?, ?, ?, ?, 1, 1)`)
        .run(accountId, creatorId, b.email, hash);

      creatorIds[b.slug] = creatorId;
      console.log(`✅ Business: ${b.email} / Password1!`);
    } else {
      const creator = db.prepare('SELECT creator_id FROM creator_accounts WHERE email = ?').get(b.email);
      creatorIds[b.slug] = creator.creator_id;
    }
  }

  // ── CONTENT ────────────────────────────────────────────
  const mediaUrls = {
    sports1: 'https://images.unsplash.com/photo-1546519638405-a9f9e3562cfd?w=800',
    sports2: 'https://images.unsplash.com/photo-1574629810360-7efbbe195018?w=800',
    sports3: 'https://images.unsplash.com/photo-1552674605-db6ffd4facb5?w=800',
    sports4: 'https://images.unsplash.com/photo-1517649763962-0c623066013b?w=800',
    sports5: 'https://images.unsplash.com/photo-1579952363873-27f3bade9f55?w=800',
    sports6: 'https://images.unsplash.com/photo-1560272564-c83b66b1ad12?w=800',
    sports7: 'https://images.unsplash.com/photo-1587280501635-68a0e82cd5ff?w=800',
    sports8: 'https://images.unsplash.com/photo-1526676037777-05a232554f77?w=800',
  };

  const posts = [
    {
      creatorSlug: 'sarahjohnson',
      type: 'article',
      title: 'How I built my first 1K audience as a sports creator',
      body: `It took me 14 months to hit my first 1,000 followers. Here's everything I learned along the way.\n\nFirst, consistency matters more than quality. I know that sounds counterintuitive, but showing up every single day — even when your content isn't perfect — builds trust with your audience faster than posting one perfect video a month.\n\nSecond, niche down hard. I went from "sports content" to "behind-the-scenes filmmaking in college basketball" and my growth tripled overnight. The more specific you are, the more your ideal audience can find you.\n\nThird, engage before you create. Spend 30 minutes every morning commenting on posts from creators in your niche. Not generic "great post!" comments — real, thoughtful responses. This drove more profile visits than any single piece of content I've ever made.\n\nFinally, don't chase the algorithm. The algorithm rewards what your audience already loves. Focus on your audience, and the algorithm will follow.`,
      media: mediaUrls.sports1,
      published: 1,
    },
    {
      creatorSlug: 'sarahjohnson',
      type: 'image_story',
      title: 'Behind the lens: my studio setup for sports shoots',
      body: `People always ask me what gear I use. Here's the full breakdown of my current setup.\n\nCamera: Sony A7IV — the autofocus is unreal for fast-moving subjects. I've tried Canon and Nikon, but nothing tracks athletes in motion like Sony's real-time tracking.\n\nLenses: I shoot 90% of my content on a 35mm f/1.8. It's sharp, fast, and gives that cinematic depth of field without being too compressed. For stadium shots I bring the 70-200mm.\n\nLighting: Two Aputure 300D IIs for studio work. On location I rely on natural light and a small reflector. Keep it simple.\n\nEditing: Premiere Pro for video, Lightroom for photos. I have one preset I've refined over 3 years — happy to share it in my next post if you're interested.`,
      media: mediaUrls.sports2,
      published: 1,
    },
    {
      creatorSlug: 'marcusdelroy',
      type: 'video_embed',
      title: 'Breaking down Steph Curry\'s off-ball movement — film room',
      body: `This week I spent 6 hours watching every Steph Curry possession from the 2023-24 season. What I found changed how I think about basketball IQ.\n\nMost people focus on his shooting. But the real genius is how he moves WITHOUT the ball. In this breakdown I cover:\n\n1. The ghost screen — how Steph uses phantom screens to create confusion in defensive rotations\n2. His off-ball sprint patterns — he runs more than any guard in the league without the ball\n3. How he reads the defense BEFORE the screen is even set\n\nThis is the stuff they don't teach you. Watch the full breakdown at the link in my bio.`,
      media: mediaUrls.sports3,
      published: 1,
    },
    {
      creatorSlug: 'mayachen',
      type: 'article',
      title: '5 recovery protocols every serious athlete needs',
      body: `Recovery isn't passive. It's the most active thing you can do for your performance.\n\nAfter working with over 200 athletes across 12 sports, here are the 5 non-negotiables I recommend to every single one of them.\n\n1. Sleep architecture — not just hours, but quality. Most athletes need 9 hours but few get it. Blue light blocking glasses after 8pm, room temperature at 67°F, no screens 30 minutes before bed.\n\n2. Cold-warm contrast therapy — 3 minutes cold, 1 minute warm, repeated 4 times. The contrast pumps inflammatory markers out of muscles faster than cold alone.\n\n3. Protein timing — 40g within 30 minutes of training. Not 20g. Not 2 hours later. The window is real.\n\n4. Active mobility — 15 minutes of slow controlled movement at the end of every session. Not stretching. Movement.\n\n5. Nasal breathing during low-intensity work — trains your diaphragm and increases CO2 tolerance, which directly improves VO2 max over 8-12 weeks.\n\nImplement all five for 30 days and track your performance metrics. I guarantee you'll see a difference.`,
      media: mediaUrls.sports4,
      published: 1,
    },
    {
      creatorSlug: 'jordanrivera',
      type: 'article',
      title: 'Why zone defense is taking over the NFL',
      body: `Zone defense used to be a dirty word in the NFL. Now it's the foundation of every championship defense. Here's why.\n\nThe shift started with the 2018 Patriots. Bill Belichick noticed that modern offenses were too fast and too complex for man coverage to keep up with. Route combinations had evolved faster than defensive athletes could adapt.\n\nHis solution: take away space, not matchups. By dropping into zone, you force quarterbacks to make decisions based on coverage rotations rather than individual matchups — and most QBs aren't trained to read zone at the speed the modern game demands.\n\nFast forward to today: 67% of defensive snaps in the 2023 NFL season were zone coverage. That's up from 41% in 2015.\n\nThe offenses are adapting. Mesh concepts, drive routes, and levels designs are all built to stress zone rotations. The counter-counter is coming. But for now, zone wins.\n\nIn my next post I'll break down the specific zone coverages that are dominating — Cover 3 buzz, Cover 6, and the new quarters-match hybrid that's been destroying slot receivers.`,
      media: mediaUrls.sports5,
      published: 1,
    },
    {
      creatorSlug: 'samtorres',
      type: 'video_embed',
      title: 'Raw footage: building a sports documentary from scratch',
      body: `I've been working on a documentary about youth basketball in Miami for 8 months. This is the raw, unfiltered behind-the-scenes.\n\nNo script. No storyboard. Just a camera and a story I needed to tell.\n\nWhat you'll see in this clip: the first week of filming, where everything went wrong. Wrong locations, wrong lighting, wrong interviews. And how those failures actually led to the most honest footage I've ever captured.\n\nDocumentary filmmaking is about patience. You don't find the story — you let the story find you. The best moments happen when your subjects forget you're there.\n\nFull documentary drops in March. Subscribe to follow the journey.`,
      media: mediaUrls.sports6,
      published: 1,
    },
    {
      creatorSlug: 'sarahjohnson',
      type: 'article',
      title: 'My pitch deck for landing brand partnerships',
      body: `I landed my first $5,000 brand deal with a pitch deck I built in Canva. Here's the exact structure.\n\nPage 1: Hook — one sentence about who you are and what you do. Mine was: "I make sports brands look human."\n\nPage 2: Audience — demographics, not just numbers. Brands don't care about followers. They care about who those followers are. Age, location, income bracket, buying behavior.\n\nPage 3: Content examples — 3-5 of your best pieces. Not your most popular. Your most relevant to the brand you're pitching.\n\nPage 4: Partnership options — give them 3 tiers. Low, mid, premium. Never send one number. Let them choose.\n\nPage 5: Results — if you've done brand work before, show the metrics. If not, show engagement rates and compare to industry benchmarks.\n\nPage 6: Next steps — one clear CTA. "Let's jump on a 20-minute call this week."\n\nThat's it. Six pages. I've closed over $40,000 in deals with this exact deck.`,
      media: mediaUrls.sports7,
      published: 1,
    },
    {
      creatorSlug: 'marcusdelroy',
      type: 'image_story',
      title: 'Training day: inside my morning routine before content creation',
      body: `5:30am. Alarm goes off. Before I touch my phone, before I check notifications, before I think about content — I train.\n\nThis is non-negotiable. 90 minutes every morning, six days a week. It's not about being fit. It's about being sharp. The mental clarity I get from training is the single biggest factor in my content quality.\n\nHere's the routine:\n- 5:30am: Wake, hydrate (500ml water + electrolytes)\n- 5:45am: Dynamic warmup (15 min)\n- 6:00am: Skill work — ball handling, shooting form (30 min)\n- 6:30am: Strength — upper/lower split alternating days (30 min)\n- 7:00am: Film study — 30 minutes of game tape\n- 7:30am: Content planning — what am I making today and why\n\nBy the time most people are waking up, I've already done the most important things. Everything after 8am is execution.\n\nTry this for two weeks. Your output will double.`,
      media: mediaUrls.sports8,
      published: 1,
    },
    {
      creatorSlug: 'mayachen',
      type: 'article',
      title: 'New training program dropping next week — preview inside',
      body: `I've been building this for 6 months. It's the most comprehensive athlete performance program I've ever created.\n\n12 weeks. Three phases. Built for creators and athletes who train seriously but don't have access to a professional coaching staff.\n\nPhase 1 (weeks 1-4): Foundation. Mobility, movement patterns, aerobic base. Most people skip this. Most people plateau.\n\nPhase 2 (weeks 5-8): Strength. Progressive overload, sport-specific movement patterns, neuromuscular coordination.\n\nPhase 3 (weeks 9-12): Power and performance. Plyometrics, speed work, peak output training.\n\nEvery workout is under 75 minutes. Every session has a video demo. Every week has a recovery protocol.\n\nDropping next Tuesday. Early access for newsletter subscribers. Link in bio.`,
      media: mediaUrls.sports1,
      published: 0,
    },
    {
      creatorSlug: 'jordanrivera',
      type: 'video_embed',
      title: 'PENDING: Exclusive NFL draft prospect breakdown',
      body: `This is my most detailed breakdown yet. I spent three weeks analyzing every snap from the top 10 quarterback prospects in this year's draft class.\n\nThis is pending admin review before publishing.`,
      media: mediaUrls.sports2,
      published: 0,
    },
  ];

  for (const post of posts) {
    const creatorId = creatorIds[post.creatorSlug];
    if (!creatorId) continue;

    const existing = db.prepare('SELECT id FROM content WHERE title = ? AND creator_id = ?').get(post.title, creatorId);
    if (!existing) {
      const postId = uuidv4();
      db.prepare(`
        INSERT INTO content (id, creator_id, content_type, title, body, media_url, is_published, published_at, feed_rank_at, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now', '-' || ? || ' days'))
      `).run(
        postId, creatorId, post.type, post.title, post.body,
        post.media, post.published,
        post.published ? new Date().toISOString() : null,
        post.published ? new Date().toISOString() : null,
        Math.floor(Math.random() * 30)
      );

      // Add pending posts to moderation queue
      if (!post.published) {
        db.prepare(`
          INSERT INTO moderation_queue (id, type, status, title_or_name, submitted_by, entity_id)
          VALUES (?, 'content', 'pending', ?, ?, ?)
        `).run(uuidv4(), post.title, post.creatorSlug, postId);
      }

      console.log(`✅ Post: "${post.title.slice(0, 40)}..." (${post.published ? 'published' : 'pending'})`);
    }
  }

  // ── OPPORTUNITIES ──────────────────────────────────────
  const opps = [
    { slug: 'nikesports', title: 'Brand Ambassador — Nike Training', role_type: 'Ambassador', body: 'We are looking for fitness and sports creators with authentic voices to represent Nike Training Club. This is a 6-month partnership with content deliverables.', requirements: 'Min 5K followers, fitness/sports niche, high engagement rate', benefits: 'Monthly retainer, free product, event access' },
    { slug: 'urbanthreads', title: 'Content Creator Partnership', role_type: 'Content Creator', body: 'Urban Threads is seeking creators who live and breathe athletic fashion. Create 2 posts per month featuring our new collections.', requirements: 'Fashion/lifestyle or sports niche, aesthetic feed', benefits: 'Free product, 20% commission on sales, creative freedom' },
  ];

  for (const opp of opps) {
    const creatorId = creatorIds[opp.slug];
    if (!creatorId) continue;
    const existing = db.prepare('SELECT id FROM opportunities WHERE title = ?').get(opp.title);
    if (!existing) {
      db.prepare(`INSERT INTO opportunities (id, creator_id, title, role_type, body, requirements, benefits, is_published) VALUES (?, ?, ?, ?, ?, ?, ?, 1)`)
        .run(uuidv4(), creatorId, opp.title, opp.role_type, opp.body, opp.requirements, opp.benefits);
      console.log(`✅ Opportunity: ${opp.title}`);
    }
  }

  // ── AUDIT LOG SAMPLES ──────────────────────────────────
  const auditExists = db.prepare('SELECT id FROM audit_log LIMIT 1').get();
  if (!auditExists) {
    const auditEntries = [
      { action: 'USER_CREATED', actor: 'system', target: 'sarahjohnson@plxyground.local', reason: 'Seed data' },
      { action: 'CONTENT_APPROVED', actor: 'admin@plxyground.local', target: 'Post: How I built my first 1K audience', reason: 'Meets community guidelines' },
      { action: 'USER_VERIFIED', actor: 'admin@plxyground.local', target: 'marcus@plxyground.local', reason: 'Email verified' },
    ];
    for (const entry of auditEntries) {
      db.prepare(`INSERT INTO audit_log (id, action_type, actor, target, reason) VALUES (?, ?, ?, ?, ?)`)
        .run(uuidv4(), entry.action, entry.actor, entry.target, entry.reason);
    }
  }

  console.log('\n🎉 Seed complete!\n');
  console.log('Credentials:');
  console.log('  Admin:   admin@plxyground.local / Internet2026@');
  console.log('  Creator: sarahjohnson@plxyground.local / Password1!');
  console.log('  Business: nike@plxyground.local / Password1!');
}

seed().catch(console.error);
