import type { DayPlan } from "../types";

/**
 * Curated seven-day content for the bundled sample sermon
 * ("We Are Known for our Love"). Shaped by Matthew 22:34-40,
 * 1 Corinthians 13:1-7, Romans 5:1-5, Luke 10:25-37, and
 * Hebrews 10:19-25. Supporting passages are explicitly marked;
 * the sermon's principal texts remain the Matthew passages.
 */
export const SAMPLE_CURATED_DAYS: DayPlan[] = [
  {
    id: "day1",
    title: "Read in context",
    purpose:
      "Let Scripture set the agenda before application. Hear Jesus' answer about the greatest commandment inside the story Matthew actually tells.",
    scripture: "Matthew 22:34-40 (read all of Matthew 22)",
    scriptureNote:
      "Principal passage. The sermon preached Matthew 22:37-40; today read the wider exchange that begins at verse 34.",
    timeEstimate: "20 minutes",
    steps: [
      "Pray one line before reading: \"Lord, teach me through your Word; I am listening.\"",
      "Read all of Matthew 22 in one sitting so you hear verses 34-40 in context. Notice the string of controversies and where the question about the greatest commandment lands in it.",
      "Re-read verses 34-40 slowly, twice.",
      "Skim Matthew 7:15-23 from the sermon and notice how love and fruit belong together there.",
      "Write one sentence stating only what the passage says — before any application to your own life.",
    ],
    prompts: [
      "What do you notice in Matthew 22 that you would have missed if you had only read verses 37-40?",
      "What does Jesus hold together in this chapter that we tend to pull apart?",
    ],
    prayer:
      "Lord Jesus, you said that all the Law and the Prophets hang on love of God and neighbour. Stay with me as I read this week; keep me from handling your words without hearing you. Amen.",
    completed: false,
  },
  {
    id: "day2",
    title: "Receive grace",
    purpose:
      "Begin from God's prior love. Practices respond to grace; they never purchase it. This ordering guards the whole week.",
    scripture: "Romans 5:1-5 in its context (read Romans 5:1-11)",
    scriptureNote:
      "Supporting passage — this is not the sermon's main text; it grounds the week in the gospel.",
    timeEstimate: "15 minutes",
    steps: [
      "Read Romans 5:1-11 twice, unhurried.",
      "Make two lists side by side. FACTS: what the passage says God has already done. FEELINGS: what you actually feel today.",
      "Hold both lists before God without editing either one.",
      "Sit silently for two minutes, letting the facts stand even where feelings disagree.",
    ],
    prompts: [
      "Facts: what does Paul say God has already done for us — before any response from us?",
      "Feelings are data, not verdicts. What do you feel today — peace, numbness, distraction? Name it honestly to God without grading yourself for it.",
      "Identity: how does this passage describe believers apart from their performance?",
    ],
    prayer:
      "Father, thank you that peace with you comes through our Lord Jesus Christ and is a gift, not a wage. The Holy Spirit has poured your love into our hearts; where my feelings argue with your facts today, let him speak truth again. Amen.",
    completed: false,
  },
  {
    id: "day3",
    title: "Examine motives without shame",
    purpose:
      "Honest examination held by grace: name practices detached from love without spiralling into shame or self-scorning.",
    scripture: "1 Corinthians 13:1-3 in its context (read 1 Corinthians 13:1-7)",
    scriptureNote:
      "Supporting passage — quoted in the sermon, not its main text.",
    timeEstimate: "15 minutes",
    steps: [
      "Ask the Holy Spirit to search you — to illuminate, not to accuse.",
      "Review this week's spiritual practices plainly: reading, praying, serving, giving, defending doctrine.",
      "Walk through the five lenses below, writing briefly under each.",
      "Bring one finding to God directly. Receive Christ's forgiveness for what he names.",
      "Stop here even if things feel unfinished; conviction can continue another day.",
    ],
    prompts: [
      "Facts: what did I actually do this week? List it without adjectives.",
      "Interpretations: what story am I telling myself about why I did it?",
      "Feelings: what did I feel before, during, and after?",
      "Responsibility: what is mine to own or change?",
      "Identity: what remains true of me in Christ regardless of what I find?",
    ],
    prayer:
      "Search me, Holy Spirit, and speak gently but truly. Conviction that leads to Christ I welcome; shame that only isolates I refuse. Thank you that nothing found today changes your welcome of me. Amen.",
    completed: false,
  },
  {
    id: "day4",
    title: "Practise neighbour-love concretely",
    purpose:
      "Love becomes visible in one concrete act toward one actual person this week.",
    scripture: "Luke 10:25-37",
    scriptureNote:
      "Supporting passage — not the sermon's main text; it shows love defined by action across a social divide.",
    timeEstimate: "15 minutes plus the act itself",
    steps: [
      "Read Luke 10:25-37 in its context in Luke 10.",
      "Identify one neighbour by name or face — near you, easy to overlook, or across some line.",
      "Choose one act within your actual power this week: presence, practical help, provision, or advocacy.",
      "Do it, or put it in your calendar now with a specific day and hour.",
      "Do it quietly, without announcing it.",
    ],
    prompts: [
      "The Samaritan crossed the road toward a man he had reasons to avoid. Whom might you currently be walking past?",
      "Affection is optional; love acts anyway, and feelings often follow. What act fits your real life this week — not an idealised one?",
    ],
    prayer:
      "Lord Jesus, you came to me when I could not come to you. Send me across the road to someone today, and let your love, not my image, do the choosing. Amen.",
    completed: false,
  },
  {
    id: "day5",
    title: "Attend to relationships and responsibility",
    purpose:
      "Name one relationship needing honesty, patience, or repair — without forcing reconciliation on anyone, including yourself.",
    scripture: "Matthew 22:39, with Romans 12:9-18 in its context",
    scriptureNote:
      "Supporting passage — Romans 12; the sermon's principal text remains in Matthew.",
    timeEstimate: "20 minutes",
    steps: [
      "Read Matthew 22:39 and then Romans 12:9-18 slowly.",
      "Choose one relationship. Just one.",
      "Separate responsibility from control: what is yours ('as far as it depends on you'), and what belongs to the other person or to God?",
      "Take one faithful step available now — an honest word, an apology, a boundary held kindly, patient waiting, or intercession.",
      "If reconciliation feels unsafe or beyond this week, that is honest, not faithless; raise it with a pastor or wise friend rather than forcing it alone.",
    ],
    prompts: [
      "Facts versus interpretations: what actually happened in this relationship, and what am I assuming about the other person's heart?",
      "What does 'as far as it depends on you' include here — and what does it explicitly not include?",
    ],
    prayer:
      "Father, you loved me while I was still far off. Give me courage for my part in this relationship, humility about my share of it, and freedom from carrying what was never mine to carry. Amen.",
    completed: false,
  },
  {
    id: "day6",
    title: "Practise in community",
    purpose:
      "Love is stirred among God's people, not manufactured alone. Take one step toward and within the congregation.",
    scripture: "Hebrews 10:19-25 in its context (read all of Hebrews 10)",
    scriptureNote:
      "Supporting passage — quoted in the sermon's final section, not its main text.",
    timeEstimate: "20 minutes plus gathering",
    steps: [
      "Read Hebrews 10, noting how confidence to draw near rests on Jesus' finished work, and how that becomes 'consider how to stir up one another to love'.",
      "Take one concrete step into community this week: attend a service, join or rejoin a group, or accept an invitation.",
      "Encourage one named believer today with something true and specific — a message, call, or word in person.",
      "Offer one gift or task in your church as love animated service, not performance.",
    ],
    prompts: [
      "Who stirs your love for God? Thank God for them by name.",
      "Whose love might God be asking you to stir — and what would that look like smaller than you first imagined?",
    ],
    prayer:
      "Lord Jesus, thank you that access to the Father is yours before it is mine. Use me among your people to stir love, and let others stir mine. Amen.",
    completed: false,
  },
  {
    id: "day7",
    title: "Sabbath review and rule of life",
    purpose:
      "Rest. Review the week gently, without scores. Commit to one small, sustainable practice going forward.",
    scripture: "Matthew 11:28-30 in its context, returning to Matthew 22:37-40",
    scriptureNote:
      "Supporting passage — Matthew 11; close by returning to the sermon's principal text.",
    timeEstimate: "30 minutes across the day",
    steps: [
      "Rest deliberately: set aside work and productivity for a protected stretch, whatever restoration looks like for you.",
      "Return to Matthew 22:34-40 once more, then review the week with three questions: Where did I sense God's kindness? Where did love come easily, and where was it hard? What one thing will I carry forward?",
      "Write a one-line rule of life small enough to survive a bad week — for example: 'Each morning this month: one verse, one breath of prayer, before tasks.'",
      "Optionally share your rule with one trusted person.",
      "Close by thanking God that his love never depended on this week's completion.",
    ],
    prompts: [
      "No streaks, no scores: completion is not maturity, and Christ is your standing before the Father. How does that free your review?",
      "Is your rule small enough to keep when you are tired, sad, or busy? If not, shrink it until it is.",
    ],
    prayer:
      "Father, Son, and Holy Spirit, thank you for a week held in your grace. Teach me the unforced rhythms of your kingdom; keep what you have sown, and let small faithfulness grow at your pace. Amen.",
    completed: false,
  },
];
