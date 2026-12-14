-- ============================================================
-- ListenUp! Seed Data: 48 CEFR Exercises (72 CBM Assessment Items)
-- 18 Listening + 12 Reading (36 CBM Qs) + 18 Speaking + Team Placeholders
-- ============================================================

-- ==================== LISTENING (18 EXERCISES) ====================

INSERT INTO public.exercises (slug, skill, level, cefr, title, description, content) VALUES
('lis-beg-01', 'listening', 'Beginner', 'A1', 'A Morning Walk in the Park', 'Listen to a short daily routine sentence about the weather and outdoor plans.', $${
  "transcript": "The weather is sunny today. I want to walk in the park and enjoy the fresh air.",
  "context_hint": "Daily routine & weather",
  "duration_label": "15 sec",
  "key_focus": "Basic present tense & common nouns"
}$$::jsonb),

('lis-beg-02', 'listening', 'Beginner', 'A1', 'Ordering at a Coffee Shop', 'Practice listening to polite requests when ordering a drink.', $${
  "transcript": "Good morning. Can I have a cup of hot tea, please? I would like it without sugar.",
  "context_hint": "Cafe conversation",
  "duration_label": "16 sec",
  "key_focus": "Polite requests (Can I / I would like)"
}$$::jsonb),

('lis-beg-03', 'listening', 'Beginner', 'A1', 'Catching the Morning Bus', 'Listen carefully to time expressions and daily commuting vocabulary.', $${
  "transcript": "My bus arrives at seven thirty every morning, so I always leave my house early.",
  "context_hint": "Commuting to campus",
  "duration_label": "16 sec",
  "key_focus": "Time expressions & frequency adverbs"
}$$::jsonb),

('lis-beg-04', 'listening', 'Beginner', 'A2', 'Buying Fresh Groceries', 'Distinguish singular and plural nouns in a supermarket list.', $${
  "transcript": "We need two loaves of bread, six fresh eggs, and a bottle of cold milk from the market.",
  "context_hint": "Shopping list",
  "duration_label": "18 sec",
  "key_focus": "Quantifiers & plural forms"
}$$::jsonb),

('lis-beg-05', 'listening', 'Beginner', 'A2', 'Library Opening Hours', 'Listen to an announcement about campus library schedules.', $${
  "transcript": "The university library opens at eight o clock and closes at six in the evening on weekdays.",
  "context_hint": "Campus announcement",
  "duration_label": "18 sec",
  "key_focus": "Prepositions of time (at / on / in)"
}$$::jsonb),

('lis-beg-06', 'listening', 'Beginner', 'A2', 'Talking About a Hobby', 'Practice hearing past and present ideas in casual speech.', $${
  "transcript": "Last weekend I started reading a new mystery novel, and now I cannot put it down.",
  "context_hint": "Personal hobbies",
  "duration_label": "17 sec",
  "key_focus": "Simple past & contractions"
}$$::jsonb),

('lis-int-01', 'listening', 'Intermediate', 'B1', 'Making Weekend Plans', 'Follow a natural invitation between close friends.', $${
  "transcript": "Are you free this Saturday afternoon? I was thinking we could visit the new history museum and grab lunch nearby.",
  "context_hint": "Friends planning an outing",
  "duration_label": "22 sec",
  "key_focus": "Polite suggestions (I was thinking we could)"
}$$::jsonb),

('lis-int-02', 'listening', 'Intermediate', 'B1', 'Preparing for a Presentation', 'Listen for cause-and-effect connectors in an academic context.', $${
  "transcript": "I have an important presentation this afternoon, so I need to review my slides carefully before the seminar begins.",
  "context_hint": "University seminar preparation",
  "duration_label": "22 sec",
  "key_focus": "Connectors (so / before) & academic nouns"
}$$::jsonb),

('lis-int-03', 'listening', 'Intermediate', 'B1', 'Train Platform Announcement', 'Pay close attention to numbers, destinations, and travel updates.', $${
  "transcript": "Attention passengers. The express train to Brighton has been delayed by fifteen minutes and will now depart from platform four.",
  "context_hint": "Railway station announcement",
  "duration_label": "24 sec",
  "key_focus": "Passive voice & travel vocabulary"
}$$::jsonb),

('lis-int-04', 'listening', 'Intermediate', 'B2', 'Homophones in Everyday Speech', 'Watch out for similar-sounding English words that test your confidence.', $${
  "transcript": "Their new office is right over there, and they believe their team will write the right report before Friday.",
  "context_hint": "Tricky homophones (their/there, write/right)",
  "duration_label": "23 sec",
  "key_focus": "Homophone spelling discrimination (CBM test)"
}$$::jsonb),

('lis-int-05', 'listening', 'Intermediate', 'B2', 'Managing Study Habits', 'Listen to practical advice on staying productive without burnout.', $${
  "transcript": "Studying for thirty focused minutes with short breaks is often far more effective than reading tiredly for three straight hours.",
  "context_hint": "Academic study tips",
  "duration_label": "24 sec",
  "key_focus": "Comparative structures & adverbs"
}$$::jsonb),

('lis-int-06', 'listening', 'Intermediate', 'B2', 'Weather Warning Update', 'Capture specific details from a local weather broadcast.', $${
  "transcript": "Although the morning skies look clear, meteorologists expect heavy rainfall and strong coastal winds later tonight.",
  "context_hint": "News weather forecast",
  "duration_label": "23 sec",
  "key_focus": "Contrast clauses (Although) & weather terms"
}$$::jsonb),

('lis-adv-01', 'listening', 'Advanced', 'C1', 'Learning from Mistakes', 'Transcribe a reflective statement with complex clause structures.', $${
  "transcript": "Making mistakes is an unavoidable part of mastering any language. What matters most is taking the time to examine why they happened and adjusting your strategy.",
  "context_hint": "Metacognitive learning lecture",
  "duration_label": "28 sec",
  "key_focus": "Cleft sentences (What matters most is...)"
}$$::jsonb),

('lis-adv-02', 'listening', 'Advanced', 'C1', 'Technology and Human Connection', 'Listen carefully to nuanced arguments and academic vocabulary.', $${
  "transcript": "Digital technology has undeniably transformed how people collaborate across continents, yet genuinely meaningful conversations still demand patience, empathy, and undivided attention.",
  "context_hint": "Sociology seminar excerpt",
  "duration_label": "29 sec",
  "key_focus": "Academic adverbs & parallel nouns"
}$$::jsonb),

('lis-adv-03', 'listening', 'Advanced', 'C1', 'Confidence vs. Competence', 'A lecture excerpt directly connected to Confidence-Based Marking.', $${
  "transcript": "True expertise is not merely knowing the right answer, but accurately recognizing the boundaries between what you genuinely understand and what you are simply guessing.",
  "context_hint": "Educational psychology talk",
  "duration_label": "28 sec",
  "key_focus": "Abstract nouns & contrastive structures"
}$$::jsonb),

('lis-adv-04', 'listening', 'Advanced', 'C1', 'Urban Sustainability Policy', 'Practice transcribing dense formal English from a policy briefing.', $${
  "transcript": "Unless municipalities invest heavily in accessible public transit and green corridors, rapid urban expansion will continue to strain both air quality and public health.",
  "context_hint": "Environmental policy briefing",
  "duration_label": "28 sec",
  "key_focus": "Conditional clauses (Unless) & formal lexis"
}$$::jsonb),

('lis-adv-05', 'listening', 'Advanced', 'C1', 'Critical Media Literacy', 'Distinguish subtle academic phrasing in a media studies talk.', $${
  "transcript": "Whenever an online headline provokes an immediate emotional reaction, responsible readers should pause to verify the original source before sharing it further.",
  "context_hint": "Media literacy workshop",
  "duration_label": "27 sec",
  "key_focus": "Complex adverbial clauses & verbs"
}$$::jsonb),

('lis-adv-06', 'listening', 'Advanced', 'C1', 'The Value of Deep Reading', 'Transcribe a nuanced paragraph on attention and literature.', $${
  "transcript": "Skimming brief updates keeps us informed quickly, whereas immersing ourselves in long narratives cultivates the analytical patience needed to understand complex perspectives.",
  "context_hint": "Literature seminar",
  "duration_label": "29 sec",
  "key_focus": "Contrastive conjunctions (whereas) & formal vocabulary"
}$$::jsonb)
ON CONFLICT (slug) DO NOTHING;

-- ==================== READING (12 STORIES x 3 CBM QUESTIONS = 36 ITEMS) ====================

INSERT INTO public.exercises (slug, skill, level, cefr, title, description, content) VALUES
('read-beg-01', 'reading', 'Beginner', 'A1', 'The Lost Library Card', 'Read a short campus story and identify the main character, moral, and key detail.', $${
  "author_note": "Everyday Campus Fiction · ~110 words",
  "story": "Every Tuesday afternoon, Maya walked to the town library to borrow storybooks. One rainy day, she noticed a small blue library card lying near the front door. The name on the card was Daniel Pratama. Maya wanted to hurry home because her shoes were wet, and her friend Leo suggested leaving the card on the bench. However, Maya remembered how sad she felt last year when she lost her own card. She walked back inside and handed it to Mrs. Sari, the librarian. The next afternoon, Daniel found Maya in the reading corner and thanked her warmly. From that day on, Maya and Daniel often recommended great books to each other.",
  "questions": [
    {
      "key": "q1",
      "category": "Character",
      "prompt": "Who showed empathy by returning the lost library card despite the rain?",
      "options": ["Maya", "Leo", "Mrs. Sari", "Daniel"],
      "correctIndex": 0,
      "explanation": "Maya remembered how sad it felt to lose her own card, so she walked back inside to return Daniel's card to Mrs. Sari."
    },
    {
      "key": "q2",
      "category": "Moral",
      "prompt": "What is the main moral (amanat) of this story?",
      "options": [
        "Never visit the library when it is raining outside.",
        "Small acts of honesty and kindness can build meaningful friendships.",
        "Friends always give the best advice in difficult moments.",
        "Librarians are responsible for keeping students' shoes dry."
      ],
      "correctIndex": 1,
      "explanation": "Maya's small, honest act of returning the card helped Daniel and even led to a new friendship."
    },
    {
      "key": "q3",
      "category": "Comprehension",
      "prompt": "Why did Maya decide not to follow Leo's suggestion?",
      "options": [
        "Because Mrs. Sari was watching her from the window.",
        "Because she wanted a reward from Daniel.",
        "Because she remembered how sad she felt when she lost her own card.",
        "Because the bench outside was broken."
      ],
      "correctIndex": 2,
      "explanation": "The text explicitly states that Maya remembered her own sadness when she lost her card last year."
    }
  ]
}$$::jsonb),

('read-beg-02', 'reading', 'Beginner', 'A1', 'The Patient Baker', 'Discover what sets Grandfather Hasan apart from his hurried apprentice.', $${
  "author_note": "Short Folktale · ~115 words",
  "story": "In a quiet village stood a small bakery owned by Grandfather Hasan. His young apprentice, Raka, loved baking but hated waiting. One morning, Raka turned the oven heat much higher than usual so the bread would finish quickly. Twenty minutes later, the outside of the loaves looked dark brown, so Raka proudly pulled them out. When Grandfather Hasan sliced one open, the inside was still raw dough. Smiling gently, Hasan did not scold Raka. Instead, he mixed a fresh batch and showed Raka how steady, gentle heat baked the bread evenly from crust to center. That evening, the warm scent of perfect bread filled the whole street, and Raka finally understood his teacher's secret.",
  "questions": [
    {
      "key": "q1",
      "category": "Character",
      "prompt": "Which character rushed the baking process because he disliked waiting?",
      "options": ["Grandfather Hasan", "Raka", "The village mayor", "A customer"],
      "correctIndex": 1,
      "explanation": "Raka was the young apprentice who turned the oven heat too high because he hated waiting."
    },
    {
      "key": "q2",
      "category": "Moral",
      "prompt": "What lesson does the story teach?",
      "options": [
        "Higher heat always produces better and faster results.",
        "Good work requires patience and care; rushing often ruins quality.",
        "Apprentices should never touch an oven on their own.",
        "Bread tastes best only in the evening."
      ],
      "correctIndex": 1,
      "explanation": "Rushing with high heat burned the outside while leaving the inside raw; steady patience created perfect bread."
    },
    {
      "key": "q3",
      "category": "Comprehension",
      "prompt": "How did Grandfather Hasan respond when Raka's bread failed?",
      "options": [
        "He became angry and sent Raka home.",
        "He sold the raw bread at a lower price.",
        "He calmly guided Raka by baking a fresh batch together.",
        "He bought a brand-new oven."
      ],
      "correctIndex": 2,
      "explanation": "Hasan smiled gently, did not scold Raka, and taught him properly with a fresh batch."
    }
  ]
}$$::jsonb),

('read-beg-03', 'reading', 'Beginner', 'A2', 'The Crow and the Painted Pitcher', 'A classic-style fable testing careful character and moral analysis.', $${
  "author_note": "Modern Fable · ~120 words",
  "story": "During a dry summer, a thirsty crow named Kiko spotted a tall clay pitcher in a garden. Water shimmered at the bottom, far beyond Kiko's beak. Nearby, a boastful magpie laughed and said, 'Give up! Even my strong wings cannot knock that heavy jar over.' Kiko ignored the mocking voice and looked around calmly. He noticed dozens of smooth pebbles along the garden path. One by one, Kiko picked up the pebbles and dropped them into the pitcher. With every stone, the water rose higher. Ten minutes later, Kiko drank deeply while the surprised magpie watched in silence from the fence.",
  "questions": [
    {
      "key": "q1",
      "category": "Character",
      "prompt": "How can Kiko the crow best be described based on his actions?",
      "options": [
        "Boastful and impatient",
        "Resourceful and persistent",
        "Timid and easily discouraged",
        "Careless and loud"
      ],
      "correctIndex": 1,
      "explanation": "Instead of giving up or using brute force, Kiko calmly observed his surroundings and steadily used pebbles to solve the problem."
    },
    {
      "key": "q2",
      "category": "Moral",
      "prompt": "What is the central message of this fable?",
      "options": [
        "Physical strength is the only way to overcome obstacles.",
        "Clever thinking and persistence succeed where brute force fails.",
        "Never drink water from garden pitchers.",
        "Always listen when others tell you to quit."
      ],
      "correctIndex": 1,
      "explanation": "Kiko solved the challenge through calm observation, creativity, and persistence."
    },
    {
      "key": "q3",
      "category": "Comprehension",
      "prompt": "What did the magpie do while Kiko first tried to reach the water?",
      "options": [
        "Helped Kiko carry pebbles to the jar.",
        "Mocked Kiko and told him to give up.",
        "Pushed the clay pitcher over with its wings.",
        "Flew away to find a river."
      ],
      "correctIndex": 1,
      "explanation": "The boastful magpie laughed and told Kiko to give up because the jar was too heavy to knock over."
    }
  ]
}$$::jsonb),

('read-beg-04', 'reading', 'Beginner', 'A2', 'Two Seeds in the Garden', 'Identify contrasting characters and the quiet moral behind growth.', $${
  "author_note": "Short Parable · ~120 words",
  "story": "Two sunflower seeds lay side by side in warm soil after a spring shower. The first seed, Sunny, felt afraid of the dark earth. 'If I push out my roots, rocks might hurt me, and storms might break my stem,' Sunny whispered. So Sunny stayed tightly closed inside its shell. Beside it, the second seed, Pip, also felt nervous about the unknown, yet Pip was curious about the light above. Pip slowly stretched a tiny root downward and pushed a green shoot toward the sky. Weeks later, Pip blossomed into a bright golden flower that sheltered butterflies, while Sunny remained buried underground, safe from storms but never seeing the sun.",
  "questions": [
    {
      "key": "q1",
      "category": "Character",
      "prompt": "Which character refused to grow because of fear of getting hurt?",
      "options": ["Pip", "Sunny", "The butterfly", "The gardener"],
      "correctIndex": 1,
      "explanation": "Sunny stayed tightly closed inside its shell because it feared rocks and storms."
    },
    {
      "key": "q2",
      "category": "Moral",
      "prompt": "What moral does this parable express?",
      "options": [
        "Staying completely comfortable prevents you from growing and reaching your potential.",
        "Flowers should only grow indoors away from rain.",
        "Courage means never feeling nervous at all.",
        "Small seeds cannot survive in soil with rocks."
      ],
      "correctIndex": 0,
      "explanation": "Even though Pip also felt nervous, taking the risk to grow led to blossoming, whereas Sunny's avoidance kept it stuck underground."
    },
    {
      "key": "q3",
      "category": "Comprehension",
      "prompt": "What did Sunny and Pip have in common at the beginning of the story?",
      "options": [
        "Both refused to open their shells.",
        "Both were already tall golden flowers.",
        "Both felt some fear or nervousness about the unknown.",
        "Both were planted in separate gardens."
      ],
      "correctIndex": 2,
      "explanation": "The story notes that Pip 'also felt nervous about the unknown', showing courage is acting despite nervousness."
    }
  ]
}$$::jsonb),

('read-int-01', 'reading', 'Intermediate', 'B1', 'The Unfinished Mural', 'A story about teamwork, pride, and listening to quieter voices.', $${
  "author_note": "Campus Realistic Fiction · ~155 words",
  "story": "To celebrate Language Week, four university students were asked to paint a wall mural in the hallway. Nadia, an experienced painter, immediately sketched the entire design alone and assigned the others to simply fill in background colors. Dito and Clara felt hesitant to speak up, while Arfan noticed that Nadia's layout left almost no space for the cultural quotes requested by the committee. When Arfan politely pointed this out, Nadia initially grew defensive, insisting her composition looked cleaner. Seeing the project stall, Clara suggested combining Nadia's central globe with ribbon banners around the edges for the quotes. Nadia paused, stepped back from the wall, and realized Clara's layout was far stronger than her own. Once Nadia welcomed everyone's ideas, the team finished ahead of schedule, and their mural won first place for both beauty and meaning.",
  "questions": [
    {
      "key": "q1",
      "category": "Character",
      "prompt": "Who proposed the creative compromise that saved the mural design?",
      "options": ["Nadia", "Dito", "Clara", "Arfan"],
      "correctIndex": 2,
      "explanation": "Arfan spotted the missing quotes, while Clara proposed combining Nadia's globe with ribbon banners around the edges."
    },
    {
      "key": "q2",
      "category": "Moral",
      "prompt": "What is the primary moral of this story?",
      "options": [
        "The most experienced person should always make every decision alone.",
        "True collaboration succeeds when skilled leaders set aside pride and listen to others.",
        "Art competitions care more about speed than meaning.",
        "Avoid working in groups if people have different opinions."
      ],
      "correctIndex": 1,
      "explanation": "Nadia's talent became truly effective only after she stepped back from pride and welcomed her teammates' perspectives."
    },
    {
      "key": "q3",
      "category": "Comprehension",
      "prompt": "What problem did Arfan identify in Nadia's initial sketch?",
      "options": [
        "The paint colors were too dark for the hallway.",
        "It left almost no room for the committee's required cultural quotes.",
        "The central globe was drawn upside down.",
        "They did not have enough brushes for four people."
      ],
      "correctIndex": 1,
      "explanation": "Arfan noticed that Nadia's layout omitted adequate space for the cultural quotes requested by the committee."
    }
  ]
}$$::jsonb),

('read-int-02', 'reading', 'Intermediate', 'B1', 'The Borrowed Umbrella', 'Examine character assumptions and hasty judgments in everyday life.', $${
  "author_note": "Slice-of-Life Story · ~155 words",
  "story": "On a stormy Monday, Reza lent his favorite green umbrella to his new classmate, Farid. When Friday arrived and Farid still had not returned it, Reza grew annoyed. He told his roommate, Kevin, that Farid was careless and probably intended to keep the umbrella. On Saturday morning, Reza spotted Farid near the campus gate carrying a bright yellow umbrella instead. Frustrated, Reza walked straight up to him. Before Reza could speak, Farid apologized warmly and handed him a brand-new green umbrella—identical to the original. 'I am so sorry for the delay,' Farid explained. 'The wind snapped one of the ribs on your umbrella on Tuesday, so I spent three evenings visiting shops until I found the exact same model to replace it.' Reza's face turned red as he thanked Farid, silently promising never to judge a classmate before hearing the whole story.",
  "questions": [
    {
      "key": "q1",
      "category": "Character",
      "prompt": "Which character demonstrated quiet responsibility despite being misunderstood?",
      "options": ["Reza", "Kevin", "Farid", "The shopkeeper"],
      "correctIndex": 2,
      "explanation": "Farid spent three evenings searching for an exact replacement after the wind accidentally broke Reza's umbrella."
    },
    {
      "key": "q2",
      "category": "Moral",
      "prompt": "What lesson did Reza learn by the end of the story?",
      "options": [
        "Never lend personal belongings to new classmates.",
        "Avoid jumping to harsh conclusions before knowing the full facts.",
        "Green umbrellas are stronger than yellow umbrellas.",
        "Always complain to roommates before talking to someone directly."
      ],
      "correctIndex": 1,
      "explanation": "Reza realized his assumption about Farid was completely wrong and promised never to judge before hearing the whole story."
    },
    {
      "key": "q3",
      "category": "Comprehension",
      "prompt": "Why did it take Farid until Saturday to return an umbrella to Reza?",
      "options": [
        "He forgot where Reza lived.",
        "He was using it every day during the storm.",
        "The wind damaged the original, and he searched several shops to replace it with the exact model.",
        "Kevin advised him to wait until the weekend."
      ],
      "correctIndex": 2,
      "explanation": "Farid explained that the wind snapped a rib on Tuesday, and he visited shops for three evenings to find the identical model."
    }
  ]
}$$::jsonb),

('read-int-03', 'reading', 'Intermediate', 'B2', 'The Silent Violinist', 'A nuanced story about mentoring, stage fright, and redefining success.', $${
  "author_note": "Literary Short Story · ~165 words",
  "story": "For three semesters, Elena sat in the back row of the university orchestra. Although her technical skill was remarkable, her hands trembled whenever Professor Alan asked her to play a solo passage. Her section leader, Marco, assumed Elena lacked ambition and stopped inviting her to extra rehearsals. Professor Alan, however, noticed that Elena arrived twenty minutes early every Tuesday simply to help first-year students tune their instruments and read difficult sheet music. Before the winter concert, instead of forcing Elena into a spotlight solo, Professor Alan invited her to lead a small four-person chamber ensemble. Surrounded by trusted peers rather than staring eyes, Elena played with breathtaking warmth and precision. Afterward, Marco admitted he had mistaken quietness for a lack of passion. Elena smiled; she had not conquered fear by pretending it did not exist, but by finding a way to share music that felt honest to her.",
  "questions": [
    {
      "key": "q1",
      "category": "Character",
      "prompt": "Who misjudged Elena's quiet personality as a lack of ambition?",
      "options": ["Professor Alan", "Marco", "The first-year students", "The concert audience"],
      "correctIndex": 1,
      "explanation": "Marco, the section leader, assumed Elena lacked ambition and even stopped inviting her to extra rehearsals."
    },
    {
      "key": "q2",
      "category": "Moral",
      "prompt": "Which statement best captures the message of the story?",
      "options": [
        "Quiet people are unsuitable for performing arts.",
        "Good mentors recognize hidden strengths and create supportive environments where talent can flourish.",
        "Solo performances are always less valuable than group music.",
        "Stage fright disappears automatically once you practice enough."
      ],
      "correctIndex": 1,
      "explanation": "Professor Alan observed Elena's quiet dedication and designed a supportive chamber setting where she thrived."
    },
    {
      "key": "q3",
      "category": "Comprehension",
      "prompt": "What evidence showed Professor Alan that Elena truly cared about music?",
      "options": [
        "She demanded a solo spot before the winter concert.",
        "She arrived early every Tuesday to help first-year students tune and read music.",
        "She practiced loudly in the hallway after rehearsals.",
        "She asked Marco to make her the new section leader."
      ],
      "correctIndex": 1,
      "explanation": "Professor Alan noticed Elena consistently came 20 minutes early to mentor first-year orchestra students."
    }
  ]
}$$::jsonb),

('read-int-04', 'reading', 'Intermediate', 'B2', 'The Clockmaker of Harbor Street', 'Analyze the tension between speed, convenience, and craftsmanship.', $${
  "author_note": "Reflective Fiction · ~165 words",
  "story": "When a gleaming electronics mall opened across from Harbor Street, almost everyone predicted Mr. Taufik's tiny clock repair shop would vanish within months. His nephew, Bram, urged him to close the shop and sell inexpensive digital watches online instead. 'Nobody fixes old things anymore, Uncle,' Bram argued. Yet Mr. Taufik kept his brass magnifying glass on the counter. One afternoon, a young doctor named Dr. Sinta walked in holding a tarnished silver pocket watch that had stopped ticking a decade earlier. 'It belonged to my grandmother,' she said softly. 'Three stores told me to throw it away and buy a smartwatch.' Working patiently for four days, Mr. Taufik cleaned every gear and replaced a tiny worn spring. When Dr. Sinta heard the steady tick return, tears filled her eyes. Watching from the doorway, Bram quietly put away his business brochure; he realized some value can never be measured by price tags alone.",
  "questions": [
    {
      "key": "q1",
      "category": "Character",
      "prompt": "Whose perspective changed significantly after witnessing Dr. Sinta's reaction?",
      "options": ["Mr. Taufik", "Bram", "Dr. Sinta's grandmother", "The mall manager"],
      "correctIndex": 1,
      "explanation": "Bram originally pushed his uncle to abandon repairs for cheap digital watches, but put away his brochure after seeing the watch's emotional worth."
    },
    {
      "key": "q2",
      "category": "Moral",
      "prompt": "What is the deeper theme/moral of this passage?",
      "options": [
        "Modern technology is always inferior to older inventions.",
        "Careful craftsmanship preserves memories and human value that mass-produced replacements cannot replicate.",
        "Small businesses should never listen to younger relatives.",
        "Pocket watches keep more accurate time than smartwatches."
      ],
      "correctIndex": 1,
      "explanation": "The story contrasts disposable convenience with the irreplaceable sentimental and human value preserved through patient craftsmanship."
    },
    {
      "key": "q3",
      "category": "Comprehension",
      "prompt": "Why did Dr. Sinta refuse to replace the pocket watch with a smartwatch?",
      "options": [
        "Smartwatches were sold out at the new mall.",
        "She could not afford a digital watch.",
        "The pocket watch carried deep sentimental value from her grandmother.",
        "Mr. Taufik offered to repair it in ten minutes."
      ],
      "correctIndex": 2,
      "explanation": "Dr. Sinta specifically noted that the watch belonged to her grandmother, making it irreplaceable."
    }
  ]
}$$::jsonb),

('read-adv-01', 'reading', 'Advanced', 'C1', 'The Footnote That Changed the Debate', 'An advanced academic narrative with subtle distractors designed for CBM.', $${
  "author_note": "Academic Fiction · ~190 words",
  "story": "During the regional university debate finals, Team Horizon appeared unstoppable. Their lead speaker, Adrian, delivered statistics with effortless charisma, citing a widely shared article claiming that bilingual students struggled with early vocabulary retention. Across the aisle, Maya's teammate, Jonas, whispered nervously that they should abandon their counterargument and pivot to emotional appeals. Maya, however, remembered reading the original longitudinal study cited in Adrian's source two weeks earlier. Checking her annotated notebook, she noticed a critical footnote Adrian had overlooked: the initial vocabulary gap disappeared entirely by age eight, after which bilingual learners outperformed monolingual peers in executive control and cognitive flexibility. When Maya calmly presented the full context—quoting the exact methodology rather than attacking Adrian personally—the judges leaned forward immediately. After the finals, Adrian shook Maya's hand and admitted he had relied on a secondary summary without verifying the primary data. Maya's victory did not come from speaking louder, but from respecting the discipline of evidence.",
  "questions": [
    {
      "key": "q1",
      "category": "Character",
      "prompt": "What was Adrian's decisive flaw as a debater in this passage?",
      "options": [
        "He lacked confidence and spoke too quietly before the judges.",
        "He relied on a secondary summary without verifying the original study's full findings.",
        "He refused to congratulate the opposing team after losing.",
        "He invented fake numbers that did not appear in any article."
      ],
      "correctIndex": 1,
      "explanation": "Adrian did not fabricate data; rather, he quoted a widely shared secondary article without checking the original study's crucial footnote."
    },
    {
      "key": "q2",
      "category": "Moral",
      "prompt": "Which principle best expresses the moral of this narrative?",
      "options": [
        "Emotional persuasion is more effective than statistical evidence in academic debates.",
        "Charismatic delivery cannot substitute for rigorous verification of primary evidence.",
        "Bilingual children never experience any temporary vocabulary differences.",
        "Debaters should always attack their opponent's credibility personally."
      ],
      "correctIndex": 1,
      "explanation": "Maya won not through volume or personal attacks, but through disciplined verification of primary evidence."
    },
    {
      "key": "q3",
      "category": "Comprehension",
      "prompt": "What did Jonas want to do right after Adrian's speech?",
      "options": [
        "Check the original footnote in the library.",
        "Abandon their counterargument and rely on emotional appeals instead.",
        "Ask the judges to disqualify Team Horizon.",
        "Agree with Adrian's interpretation of the study."
      ],
      "correctIndex": 1,
      "explanation": "Jonas whispered nervously that they should drop their counterargument and pivot to emotional appeals."
    }
  ]
}$$::jsonb),

('read-adv-02', 'reading', 'Advanced', 'C1', 'The Mapmaker of Uncharted Roads', 'Explore subtle character motivations and epistemic humility.', $${
  "author_note": "Philosophical Short Story · ~190 words",
  "story": "In a mountainous province where landslides frequently reshaped narrow passes, Governor Darma hired two surveyors to draft a new road map. The first surveyor, Victor, returned in only five days with an immaculate, brightly colored map showing every route as open and dependable. Proud of his speed, Victor filled in foggy valleys using ten-year-old archives rather than trekking through the mud. The second surveyor, Laila, arrived three days later with a weathered notebook covered in pencil marks—and two unmistakable blank spaces labeled 'Unverified after recent rain.' Initially, Governor Darma frowned at Laila's incomplete pages and praised Victor's polished chart. That night, however, a medical supply truck following Victor's smooth eastern highway struck a collapsed bridge that had washed away two winters prior. Fortunately, the driver stopped in time and rerouted safely using Laila's cautious warnings. The next morning, the Governor hung Laila's map in the council hall, remarking that an honest gap is infinitely safer than a confident illusion.",
  "questions": [
    {
      "key": "q1",
      "category": "Character",
      "prompt": "Why did Victor's map look complete despite being dangerously inaccurate?",
      "options": [
        "He intentionally wanted to sabotage the medical truck.",
        "He copied outdated ten-year-old archives to finish quickly instead of inspecting muddy terrain.",
        "Laila gave him the wrong coordinates for the eastern highway.",
        "Governor Darma forbade him from visiting the foggy valleys."
      ],
      "correctIndex": 1,
      "explanation": "Prioritizing speed and appearance, Victor filled in unseen areas using ten-year-old archives rather than verifying current conditions."
    },
    {
      "key": "q2",
      "category": "Moral",
      "prompt": "What central moral connects directly to intellectual honesty (and CBM)?",
      "options": [
        "Acknowledging what you do not know is far safer and wiser than pretending certainty.",
        "Maps should never be drawn during rainy seasons.",
        "Fast work is always dishonest work.",
        "Leaders should ignore visual presentation completely."
      ],
      "correctIndex": 0,
      "explanation": "As the Governor concluded, 'an honest gap is infinitely safer than a confident illusion'—the exact core philosophy of Confidence-Based Marking."
    },
    {
      "key": "q3",
      "category": "Comprehension",
      "prompt": "How did Governor Darma initially react before the supply truck incident?",
      "options": [
        "He immediately fired Victor for working too fast.",
        "He praised Victor's polished map and frowned at Laila's blank sections.",
        "He refused to pay either surveyor.",
        "He drove the medical supply truck himself."
      ],
      "correctIndex": 1,
      "explanation": "Initially, Darma was impressed by Victor's polished chart and frowned at Laila's 'incomplete' pages until reality proved Laila right."
    }
  ]
}$$::jsonb),

('read-adv-03', 'reading', 'Advanced', 'C1', 'The Translator''s Dilemma', 'Examine cultural nuance, fidelity, and empathy in translation.', $${
  "author_note": "Literary & Linguistic Fiction · ~195 words",
  "story": "When a prestigious publishing house commissioned an English translation of an Indonesian coastal novella, senior editor Clara paired two translators: Julian, a stickler for literal dictionary equivalence, and Santi, who had grown up listening to fishermen along the Java Sea. Halfway through chapter four, they collided over a single proverb spoken by an elderly boatbuilder. Julian insisted on translating every word strictly as 'the salt knows the wood,' arguing that changing a single noun betrayed the author. Santi gently pointed out that to an English reader unfamiliar with boatbuilding, the literal phrase sounded puzzlingly abstract, whereas the original dialect carried both warmth and warning—that experience quietly reveals hidden flaws over time. Rather than discarding Julian's fidelity or Santi's cultural intuition, they crafted a rhythmic rendering accompanied by a brief translator's preface explaining the coastal idiom. When the book launched internationally, critics specifically praised chapter four for preserving the author's voice without alienating new readers.",
  "questions": [
    {
      "key": "q1",
      "category": "Character",
      "prompt": "How did Julian's approach to translation differ from Santi's?",
      "options": [
        "Julian prioritized strict word-for-word literalism, whereas Santi prioritized cultural resonance and reader comprehension.",
        "Julian wanted to delete the proverb entirely, whereas Santi wanted to keep it.",
        "Julian spoke the coastal dialect fluently, whereas Santi relied only on dictionaries.",
        "Julian wanted to rewrite the plot of chapter four."
      ],
      "correctIndex": 0,
      "explanation": "Julian clung to strict literal equivalence, while Santi focused on how the dialect's emotional warmth and warning would land with English readers."
    },
    {
      "key": "q2",
      "category": "Moral",
      "prompt": "What insight about communication and translation does the story convey?",
      "options": [
        "Literal word-for-word translation is always the most faithful method.",
        "Meaningful translation balances respect for the original text with empathy for the target audience's cultural context.",
        "Idioms should always be removed when publishing internationally.",
        "Two translators with different perspectives can never collaborate productively."
      ],
      "correctIndex": 1,
      "explanation": "True fidelity merged Julian's respect for the source with Santi's cultural intuition, creating a bridge between both worlds."
    },
    {
      "key": "q3",
      "category": "Comprehension",
      "prompt": "How did Julian and Santi ultimately resolve their disagreement?",
      "options": [
        "Editor Clara dismissed Julian from the project.",
        "They flipped a coin to choose between the two sentences.",
        "They combined a rhythmic translation with a brief preface explaining the coastal idiom.",
        "They asked the author to rewrite chapter four in English."
      ],
      "correctIndex": 2,
      "explanation": "They synthesized both strengths: a rhythmic rendering plus a concise translator's preface illuminating the idiom."
    }
  ]
}$$::jsonb),

('read-adv-04', 'reading', 'Advanced', 'C1', 'The Orchard Without a Fence', 'A nuanced social fable examining trust, reciprocity, and leadership.', $${
  "author_note": "Contemporary Parable · ~190 words",
  "story": "After inheriting a hillside mango orchard, Henrik faced an immediate complaint from his estate manager, Marcus. Several neighborhood teenagers had been climbing the low stone wall at dusk to steal unripe fruit. Marcus recommended installing a tall barbed-wire fence and hiring night guards. Henrik considered the proposal carefully; the cost of fencing and guards would consume half the season's harvest revenue—and turn the entire neighborhood into adversaries. Instead, Henrik walked down to the village square and invited the local youth association to help prune branches and harvest ripe mangoes on weekends in exchange for a fair share of the fruit and a modest stipend. Skeptical at first, Marcus warned that inviting the culprits inside was naive. Yet within a month, not a single unripe mango was stolen. Even more surprisingly, the teenagers chased away stray goats and repaired a leaking irrigation pipe on their own initiative. Watching the harvest baskets fill, Marcus admitted that people rarely destroy what they are trusted to help build.",
  "questions": [
    {
      "key": "q1",
      "category": "Character",
      "prompt": "Which character initially advocated a purely defensive, control-based solution?",
      "options": ["Henrik", "Marcus", "The youth association leader", "The previous owner"],
      "correctIndex": 1,
      "explanation": "Marcus recommended building a tall barbed-wire fence and hiring night guards, viewing Henrik's cooperative idea as naive."
    },
    {
      "key": "q2",
      "category": "Moral",
      "prompt": "What is the core moral expressed in the final line of the story?",
      "options": [
        "Strict surveillance is the cheapest way to protect property.",
        "Shared ownership and dignified trust inspire responsibility far more effectively than walls and suspicion.",
        "Teenagers will always steal unless paid large salaries.",
        "Estate managers rarely understand agricultural economics."
      ],
      "correctIndex": 1,
      "explanation": "Henrik turned potential adversaries into caretakers—proving that people protect what they are trusted to help build."
    },
    {
      "key": "q3",
      "category": "Comprehension",
      "prompt": "What unexpected extra benefit occurred after Henrik invited the youth to join the harvest?",
      "options": [
        "The orchard produced twice as many mangoes overnight.",
        "The teenagers voluntarily protected the orchard from stray goats and fixed a leaking pipe.",
        "Marcus resigned and moved to another village.",
        "The village built a tall stone wall for free."
      ],
      "correctIndex": 1,
      "explanation": "Because they felt genuine ownership, the teenagers went beyond their task by chasing away stray goats and repairing an irrigation leak."
    }
  ]
}$$::jsonb)
ON CONFLICT (slug) DO NOTHING;

-- ==================== SPEAKING (18 EXERCISES) ====================

INSERT INTO public.exercises (slug, skill, level, cefr, title, description, content) VALUES
('spk-beg-01', 'speaking', 'Beginner', 'A1', 'Friendly Self-Introduction', 'Practice clear, steady rhythm when introducing yourself in English.', $${
  "sentence": "Hello everyone, my name is Sarah and I am excited to practice speaking English today.",
  "phonetic_tip": "Stress 'EX-ci-ted' and pronounce the final '-s' clearly in 'everyone' / 'is'.",
  "focus_area": "Basic intonation & clear consonant endings",
  "sample_context": "First day in an English class"
}$$::jsonb),

('spk-beg-02', 'speaking', 'Beginner', 'A1', 'Polite Directions Request', 'Focus on rising intonation at the end of a polite question.', $${
  "sentence": "Excuse me, could you tell me how to get to the nearest train station?",
  "phonetic_tip": "Link 'could you' smoothly (/kʊdʒuː/) and raise your pitch slightly on 'station?'.",
  "focus_area": "Polite question intonation",
  "sample_context": "Asking for directions while traveling"
}$$::jsonb),

('spk-beg-03', 'speaking', 'Beginner', 'A1', 'Daily Morning Routine', 'Practice simple present verbs with smooth pacing.', $${
  "sentence": "I usually wake up at six in the morning and drink a glass of warm water.",
  "phonetic_tip": "Pronounce 'usually' as 3 smooth syllables (/ˈjuː.ʒu.ə.li/) without rushing.",
  "focus_area": "Frequency adverbs & natural rhythm",
  "sample_context": "Describing your daily habits"
}$$::jsonb),

('spk-beg-04', 'speaking', 'Beginner', 'A2', 'Ordering Food Clearly', 'Practice /θ/ and /r/ sounds in a restaurant phrase.', $${
  "sentence": "Thank you for the menu. I would like grilled chicken with fresh vegetables and rice.",
  "phonetic_tip": "Place your tongue gently between your teeth for 'Thank' and 'with' (/θ/ and /ð/).",
  "focus_area": "TH sounds (/θ/, /ð/) & word stress",
  "sample_context": "Ordering dinner at a restaurant"
}$$::jsonb),

('spk-beg-05', 'speaking', 'Beginner', 'A2', 'Talking About Weather', 'Distinguish short and long vowel sounds clearly.', $${
  "sentence": "It looks like it might rain this afternoon, so please remember to bring your umbrella.",
  "phonetic_tip": "Hold the vowel in 'please' (/pliːz/) longer than the short vowel in 'this' (/ðɪs/).",
  "focus_area": "Long vs. short vowels (/iː/ vs /ɪ/)",
  "sample_context": "Casual conversation before leaving home"
}$$::jsonb),

('spk-beg-06', 'speaking', 'Beginner', 'A2', 'Sharing a Weekend Story', 'Practice regular past-tense ''-ed'' endings accurately.', $${
  "sentence": "Yesterday we visited the botanical garden, walked under tall trees, and talked for hours.",
  "phonetic_tip": "'visited' ends with /ɪd/, while 'walked' and 'talked' end with a crisp /t/ sound!",
  "focus_area": "Past tense -ed pronunciation (/ɪd/ vs /t/)",
  "sample_context": "Telling a friend about your weekend"
}$$::jsonb),

('spk-int-01', 'speaking', 'Intermediate', 'B1', 'Expressing a Thoughtful Opinion', 'Practice smooth pausing at commas in longer sentences.', $${
  "sentence": "In my opinion, learning a second language opens new doors to culture, friendship, and career growth.",
  "phonetic_tip": "Pause briefly after 'opinion,' and use steady listing intonation on 'culture, friendship, and career growth.'",
  "focus_area": "Thought groups & listing intonation",
  "sample_context": "Classroom group discussion"
}$$::jsonb),

('spk-int-02', 'speaking', 'Intermediate', 'B1', 'Pronouncing Challenging Consonants', 'Master /v/ vs /f/ and /p/ vs /b/ distinctions clearly.', $${
  "sentence": "Five vibrant volunteers provided helpful feedback before the evening festival began.",
  "phonetic_tip": "Let your top teeth touch your bottom lip with voice vibration for 'v' in 'five', 'vibrant', 'volunteers', 'provided'.",
  "focus_area": "/f/ vs /v/ articulation",
  "sample_context": "Reporting a community event"
}$$::jsonb),

('spk-int-03', 'speaking', 'Intermediate', 'B1', 'Starting a Group Presentation', 'Deliver a confident, well-paced opening statement.', $${
  "sentence": "Good afternoon everyone. Today our group is going to present three practical ways to reduce plastic waste on campus.",
  "phonetic_tip": "Stress 'pre-SENT' (verb, second syllable) rather than 'PRE-sent' (noun).",
  "focus_area": "Verb/noun syllable stress & projection",
  "sample_context": "University presentation opening"
}$$::jsonb),

('spk-int-04', 'speaking', 'Intermediate', 'B2', 'Politely Disagreeing in Discussion', 'Use diplomatic tone and clear stress on contrast words.', $${
  "sentence": "I completely understand your perspective, although I think we should also consider the long-term impact on younger students.",
  "phonetic_tip": "Give gentle emphasis to 'understand' and 'although' to sound respectful yet firm.",
  "focus_area": "Contrastive stress & diplomatic tone",
  "sample_context": "Academic debate or seminar"
}$$::jsonb),

('spk-int-05', 'speaking', 'Intermediate', 'B2', 'Handling Consonant Clusters', 'Articulate complex consonant clusters without dropping endings.', $${
  "sentence": "The strict professor expects clear scripts and accurate drafts before the next workshop.",
  "phonetic_tip": "Pronounce every final cluster cleanly: 'strict', 'expects', 'scripts', 'drafts', 'next'.",
  "focus_area": "Final consonant clusters (-cts, -pts, -fts)",
  "sample_context": "Discussing assignment deadlines"
}$$::jsonb),

('spk-int-06', 'speaking', 'Intermediate', 'B2', 'Explaining Cause and Result', 'Practice natural linking across a two-clause explanation.', $${
  "sentence": "Because we rehearsed our dialogue several times together, we felt much calmer during the final interview.",
  "phonetic_tip": "Silent 'l' in 'calmer' (/ˈkɑː.mər/) and crisp stress on 're-HEARSED'.",
  "focus_area": "Silent letters & clause rhythm",
  "sample_context": "Reflecting on exam preparation"
}$$::jsonb),

('spk-adv-01', 'speaking', 'Advanced', 'C1', 'Articulating Academic Precision', 'Deliver multi-syllable academic words with accurate primary stress.', $${
  "sentence": "Sustainable educational innovation requires both technological adaptability and consistent pedagogical empathy.",
  "phonetic_tip": "Check primary stress: sus-TAIN-a-ble, in-no-VA-tion, a-dap-ta-BIL-i-ty, ped-a-GOG-i-cal.",
  "focus_area": "Polysyllabic academic word stress",
  "sample_context": "Education conference keynote"
}$$::jsonb),

('spk-adv-02', 'speaking', 'Advanced', 'C1', 'Nuanced Contrast and Cadence', 'Control pacing and contrastive emphasis across a complex thesis.', $${
  "sentence": "While memorizing isolated vocabulary lists may help in the short term, genuine fluency emerges only through active, meaningful communication.",
  "phonetic_tip": "Contrast 'short term' (slight rise) with 'genuine fluency' (strong, clear focus).",
  "focus_area": "Contrastive intonation & cadence",
  "sample_context": "Applied linguistics seminar"
}$$::jsonb),

('spk-adv-03', 'speaking', 'Advanced', 'C1', 'Metacognitive Reflection (CBM)', 'Speak fluently on self-awareness and calibrated confidence.', $${
  "sentence": "Reflecting honestly on our level of certainty transforms every assessment from a simple score into a powerful diagnostic mirror.",
  "phonetic_tip": "Articulate 'CER-tain-ty' and 'di-ag-NOS-tic' cleanly with a brief pause after 'certainty'.",
  "focus_area": "Rhythmic phrasing & academic clarity",
  "sample_context": "Defending a CBM research project"
}$$::jsonb),

('spk-adv-04', 'speaking', 'Advanced', 'C1', 'Mastering Subtle Sound Contrasts', 'A challenging pronunciation drill mixing /θ/, /s/, /ʃ/, and /r/.', $${
  "sentence": "Through thorough research, the scholars shared fresh theories regarding regional pronunciation shifts.",
  "phonetic_tip": "Notice 'Through' (/θruː/) vs 'thorough' (/ˈθʌr.oʊ/ or /ˈθɜːr.oʊ/)—do not pronounce them identically!",
  "focus_area": "Minimal sound distinctions (through vs thorough)",
  "sample_context": "Phonetics & phonology practice"
}$$::jsonb),

('spk-adv-05', 'speaking', 'Advanced', 'C1', 'Summarizing Complex Research', 'Maintain steady breath control across a formal academic sentence.', $${
  "sentence": "Preliminary findings indicate that collaborative feedback loops significantly strengthen both critical reading comprehension and spoken confidence.",
  "phonetic_tip": "Take a calm breath before starting and pause slightly after 'indicate' and 'loops'.",
  "focus_area": "Breath control & formal presentation pacing",
  "sample_context": "Thesis defense presentation"
}$$::jsonb),

('spk-adv-06', 'speaking', 'Advanced', 'C1', 'Closing a Formal Presentation', 'Deliver a warm, authoritative concluding statement.', $${
  "sentence": "Thank you sincerely for your thoughtful attention today; I would be delighted to answer any questions or hear your reflections.",
  "phonetic_tip": "Use a warm falling tone on 'reflections' to signal a polished, confident ending.",
  "focus_area": "Formal closing intonation",
  "sample_context": "End of thesis or seminar presentation"
}$$::jsonb)
ON CONFLICT (slug) DO NOTHING;

-- ==================== PLACEHOLDER TEAM MEMBERS (ABOUT US) ====================
-- Only inserts if the table is currently empty; Admin can edit/delete/add unlimited members anytime.

INSERT INTO public.team_members (name, role_title, nim_or_info, bio, photo_url, display_order)
SELECT v.name, v.role_title, v.nim_or_info, v.bio, v.photo_url, v.display_order
FROM (
  VALUES
    ('Member Name 1 (Edit in Admin)', 'Project Lead & Curriculum Designer', 'English Education Dept.', 'Designed the CEFR-aligned listening, reading, and speaking modules with Confidence-Based Marking pedagogy.', '', 1),
    ('Member Name 2 (Edit in Admin)', 'Content & Reading Specialist', 'English Education Dept.', 'Authored engaging narratives, character analyses, and moral comprehension rubrics across three proficiency levels.', '', 2),
    ('Member Name 3 (Edit in Admin)', 'Assessment & Quality Coordinator', 'English Education Dept.', 'Focused on CBM calibration feedback and user-friendly learning experiences for English students.', '', 3)
) AS v(name, role_title, nim_or_info, bio, photo_url, display_order)
WHERE NOT EXISTS (SELECT 1 FROM public.team_members);